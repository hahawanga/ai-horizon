"""Refresh public source links separately from the human-reviewed forecast archive."""
import argparse
import datetime as dt
import json
import re
import time
from urllib.error import HTTPError
from pathlib import Path
from urllib.parse import urlsplit

import archive
from collectors import canonical, fetch

ZONE = dt.timezone(dt.timedelta(hours=8))
PUBLIC = {'OpenAI':{'openai.com','www.openai.com'},
          'Google DeepMind':{'deepmind.google','blog.google'},
          'Sam Altman':{'blog.samaltman.com'},
          'Simon Willison':{'simonwillison.net'}}
AI = re.compile(r'\b(ai|agi|llms?|gpt|claude|gemini|openai|agents?|codex|anthropic|chatgpt|'
                r'models?|inference|reasoning|intelligence|robotics|alphafold|lyria|'
                r'transcription|machine learning|deep learning|nano banana)\b|人工智能|大模型|智能体',re.I)
FORECAST = re.compile(r'\b(predict(?:s|ions?|ed)?|forecasts?|by (?:the year )?20\d\d|'
                      r'next (?:\w+ )?(?:decade|years?)|(?:ai|agents?|models?) will|'
                      r'within (?:\w+ )?years?)\b|未来|预测|到20\d\d年',re.I)
MAX_DAYS = 90

def public_link(row, source, day):
    """Accept only dated, first-party article metadata from the named allowlist."""
    try:
        day_published = dt.date.fromisoformat(row['published'])
        if not 0 <= (day-day_published).days <= MAX_DAYS:
            return None
        url = canonical(row['url'])
        if urlsplit(url).hostname not in PUBLIC[source]:
            return None
        title=' '.join(row['document'].split())[:200]
        if not title or any(c in title for c in '<>'):
            return None
        if not AI.search(title) or title.lower().startswith('quoting '):
            return None
        if re.search(r'\s\d+\.\d+(?:\.\d+)?(?:[a-z]\d+)?$',title,re.I) and ' ' not in title.rsplit(' ',1)[0]:
            return None
        potential=bool(FORECAST.search(title+' '+row.get('excerpt','')))
        years=re.findall(r'\b(?:in|by)[ -](20\d\d)\b',title+' '+urlsplit(url).path,re.I)
        potential=potential or any(int(y)>day_published.year for y in years)
        return {'origin':source,'published':day_published.isoformat(),'title':title,'url':url,'forecast':potential}
    except (TypeError,ValueError,AttributeError,KeyError):
        return None

def recover(path):
    if path.is_file():
        obj=archive.read(path)
        if isinstance(obj,dict) and isinstance(obj.get('items'),list):
            return obj
    return {'items':[]}

def read_feed(conf, getter, wait):
    for attempt in range(2):
        try:
            batch=list(getter(conf))
            if conf['kind']=='feed' and not batch:
                raise ValueError('empty feed')
            return batch
        except Exception as exc:
            if (attempt or conf['kind']!='feed' or
                (isinstance(exc,HTTPError) and exc.code<500 and exc.code!=408)):
                raise
            print(conf['origin'],'retry after',type(exc).__name__,flush=True)
            wait(3)

def get_batch(conf, getter, wait):
    try:
        return read_feed(conf,getter,wait)
    except ValueError:
        if conf.get('origin')!='Google DeepMind' or conf.get('kind')!='feed':
            raise
        # An HTML error page is never interpreted as XML. Consult Google's official
        # DeepMind category if the laboratory feed stopped returning valid entries.
        secondary='https://blog.google/innovation-and-ai/models-and-research/google-deepmind/rss/'
        print('Google DeepMind: checking the official Google Blog category',flush=True)
        rows=list(getter(dict(conf,url=secondary)))
        rows=[r for r in rows if urlsplit(r['url']).hostname in PUBLIC['Google DeepMind']]
        if not rows:raise ValueError('empty feed')
        return rows

def refresh(db, feeds, folder, history, now=None, getter=fetch, wait=time.sleep, social=False):
    now=(now or dt.datetime.now(ZONE)).astimezone(ZONE)
    day=now.date()
    old=recover(history)
    rows={}
    allowed={s['origin'] for s in feeds if s.get('enabled',True) and s['kind']=='feed' and s['origin'] in PUBLIC}
    for item in old['items']:
        if not isinstance(item,dict) or item.get('origin') not in allowed:continue
        row=public_link(dict(document=item.get('title',''),published=item.get('published'),url=item.get('url'),excerpt=''),item['origin'],day)
        if row:
            row['forecast']=item.get('forecast') is True
            rows[row['url']]=row
    status=[]
    success=0
    new_count=0
    for conf in feeds:
        if not conf.get('enabled',True):continue
        name=conf['origin']
        public=conf['kind']=='feed' and name in allowed
        try:
            batch=get_batch(conf,getter,wait)
            good=[]
            for item in batch:
                try: canonical(item['url'])
                except (TypeError,KeyError,ValueError):continue
                good.append(item)
            if public and not good:raise ValueError('no valid links')
            n=archive.intake(db,good,True)
            new_count+=n
            if public:
                for item in good:
                    entry=public_link(item,name,day)
                    if entry:rows[entry['url']]=entry
                success+=1
                status.append({'origin':name,'ok':True})
            print(name,'read',len(good),'new candidates',n,flush=True)
        except Exception as exc:
            if public:status.append({'origin':name,'ok':False})
            if type(exc)==ValueError and str(exc) in ('empty feed','no valid links','响应超限','响应不是 RSS 或 Atom','仅接受限定大小、无 DTD 的常规 XML'):
                print(name,'feed check:',str(exc),flush=True)
            print(name,'unavailable',type(exc).__name__,getattr(exc,'code',''),flush=True)
    # Only include public metadata, no raw excerpts, unreviewed opinions or private queues.
    out=[]
    for name in sorted(allowed):
        current=sorted((x for x in rows.values() if x['origin']==name),key=lambda r:(r['forecast'],r['published']),reverse=True)
        out.extend(current[:10])
    stamp=now.isoformat(timespec='minutes')
    result={'checked':stamp,'lastSuccess':stamp if success else old.get('lastSuccess',''),
            'sources':status,'items':sorted(out,key=lambda r:(r['forecast'],r['published']),reverse=True)}
    archive.snapshot(db)
    archive.write(history,archive.dump(result))
    if social and success:
        from social_links import append_social
        append_social(result,feeds,day)
    archive.write(folder/'daily.js','window.DAILY='+archive.dump(result).replace('<',r'\u003c')+';\n')
    print('Public feeds:',success,'/',len(status),'items:',len(out),'new candidates:',new_count)
    if len(status)>success:
        print('::warning::Some feeds unavailable. Recent cached links retained where possible.')
    return result

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--db',type=Path,default=archive.DB)
    p.add_argument('--feeds',type=Path,default=archive.BASE/'data/feeds.json')
    p.add_argument('--history',type=Path,default=archive.BASE/'runtime'/'daily-public.json')
    p.add_argument('--output',type=Path,default=archive.BASE/'dist')
    p.add_argument('--social-links',action='store_true')
    args=p.parse_args()
    db=archive.connect(args.db)
    try:
        result=refresh(db,archive.read(args.feeds),args.output,args.history,social=args.social_links)
        if not any(s['ok'] for s in result['sources']):
            print('::warning::No successful public feed response. Check source access.')
    finally:
        db.close()

if __name__=='__main__':
    main()
