"""Opt-in API requests. Publish links and dates only, never post bodies."""
import datetime as dt
import os
import re
from urllib.parse import urlsplit
from collectors import fetch, SIGNAL, valid_url

SETTINGS={'x':('X',['X_BEARER_TOKEN'],{'sama','karpathy','elonmusk'}),
          'reddit':('Reddit',['REDDIT_ACCESS_TOKEN','REDDIT_USER_AGENT'],{'openai','samaltman','kevinweil','markchen90'})}

def links(row,kind,day):
    name,_,authors=SETTINGS[kind]
    who=row['author']
    handle=who.removeprefix('@').removeprefix('u/').lower()
    if handle not in authors or not SIGNAL.search(row['document']+' '+row['excerpt']):
        return
    date=dt.date.fromisoformat(row['published'])
    if not 0<=(day-date).days<=7:return
    u=urlsplit(valid_url(row['url']))
    if kind=='x':
        if u.hostname!='x.com' or not re.fullmatch('/'+handle+r'/status/\d+',u.path.lower()):return
        url='https://x.com'+u.path
    else:
        m=re.match(r'/r/chatgpt/comments/([a-z0-9]+)/',u.path.lower())
        if u.hostname!='www.reddit.com' or not m:return
        url='https://www.reddit.com/r/ChatGPT/comments/'+m[1]+'/'
    return dict(origin=name,title=who+' · '+name,url=url,published=date.isoformat(),forecast=True)

def append_social(result,feeds,day,getter=fetch):
    for conf in feeds:
        kind=conf['kind']
        if kind not in SETTINGS:continue
        name,keys,_=SETTINGS[kind]
        if not all(os.getenv(k) for k in keys):
            print(name,'skipped: credentials missing')
            continue
        try:
            rows=[links(row,kind,day) for row in getter(conf)]
            unique={r['url']:r for r in rows if r}
            result['items'].extend(list(unique.values())[:10])
            print(name,'candidate links',len(unique))
            ok=True
        except Exception as exc:
            print(name,'unavailable',type(exc).__name__,getattr(exc,'code',''))
            ok=False
        result['sources'].append(dict(origin=name,ok=ok))
    result['items'].sort(key=lambda r:(r['forecast'],r['published']),reverse=True)
