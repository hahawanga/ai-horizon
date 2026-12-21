"""Fetch a single recent page per trusted source. Raw content never becomes a public claim."""
import datetime as dt
from email.utils import parsedate_to_datetime
from html import unescape
import json
import os
import re
from urllib import request, parse
from xml.etree import ElementTree as ET

LIMIT = 4 * 1024 * 1024
SIGNAL = re.compile(r'预测|预计|未来|到20[2-9]\d|明年|取代|失控|灭绝|风险|[一二三四五十\d]+年内|'
                    r'\b(20[2-9]\d|predictions?|forecast\w*|AGI|superintelligence|'
                    r'extinction|within|next year|by the end|will|could|risk\w*)\b', re.I)


def valid_url(value):
    u = parse.urlsplit(value)
    if (u.scheme != 'https' or not u.hostname or u.username is not None or
            re.search(r'[\s\\\x00-\x1f]', value) or len(value) > 2600 or u.port not in (None, 443)):
        raise ValueError('需要无账号信息的 HTTPS 原始链接')
    return value


def canonical(url):
    p = parse.urlsplit(valid_url(url))
    params = [(k, v) for k, v in parse.parse_qsl(p.query, keep_blank_values=True)
              if not k.lower().startswith('utm_') and k.lower() not in ('fbclid','gclid')]
    return parse.urlunsplit(('https',p.hostname.lower(),p.path.rstrip('/') or '/',
                             parse.urlencode(params),p.fragment))


def iso(value):
    if not value:
        return ''
    if re.fullmatch(r'\d{4}-\d\d(?:-\d\d)?', value):
        return value
    try:
        t = dt.datetime.fromisoformat(value.replace('Z','+00:00'))
    except ValueError:
        t = parsedate_to_datetime(value)
    return t.isoformat()


def record(url, author, published, title, excerpt, conf):
    stamp = iso(published)
    text = ' '.join(unescape(re.sub('<[^>]*>', ' ', excerpt or '')).split())
    return dict(url=valid_url(url), author=author or '', published=stamp.split('T')[0],
                raw_time=published, document=(title or text[:70])[:240],
                excerpt=text[:600], origin=conf['origin'], channel=conf['channel'])


def parse_feed(blob, conf, limit=LIMIT):
    if len(blob)>limit or b'<!DOCTYPE' in blob.upper() or b'<!ENTITY' in blob.upper() or b'\0' in blob:
        raise ValueError('仅接受限定大小、无 DTD 的常规 XML')
    root = ET.fromstring(blob)
    if root.tag.split('}')[-1].lower() not in ('rss','feed','rdf'):
        raise ValueError('响应不是 RSS 或 Atom')
    for el in root.iter():
        el.tag = el.tag.split('}')[-1]
    for item in (x for x in root.iter() if x.tag in ('entry','item')):
        link = next((x.get('href') or x.text for x in item.findall('link')
                     if x.get('rel', 'alternate')=='alternate'),None)
        if not link:
            continue
        url = parse.urljoin(conf['url'],link.strip())
        if not url.startswith('https://'):
            continue
        author = item.findtext('author/name') or item.findtext('creator') or item.findtext('author')
        def get(*names):
            for n in names:
                v=item.findtext(n)
                if v and v.strip():
                    return v.strip()
            return ''
        # Atom updated is a modification date. Never assume it is a publication date.
        try:
            yield record(url,author,get('published','pubDate','date'),get('title'),
                         get('summary','description','content','encoded'),conf)
        except (ValueError,TypeError,OverflowError):
            # A malformed article must not discard all other dated records in a feed.
            continue


def parse_x(obj, conf):
    if obj.get('errors'):
        raise ValueError('X 返回错误，检查访问范围和额度')
    authors={u['id']:u['username'] for u in obj.get('includes',{}).get('users',[])}
    for tw in obj.get('data',[]):
        user=authors.get(tw['author_id'],'')
        url='https://x.com/'+(user or 'i')+'/status/'+tw['id']
        yield record(url,'@'+user if user else '',tw.get('created_at',''),'',tw['text'],conf)


def parse_reddit(obj, conf):
    for leaf in obj['data']['children']:
        entry=leaf['data']
        if entry.get('author') in ('[deleted]',None) or entry.get('selftext') in ('[removed]','[deleted]'):
            continue
        instant=dt.datetime.fromtimestamp(entry['created_utc'],dt.timezone.utc).isoformat()
        yield record('https://www.reddit.com'+entry['permalink'],'u/'+entry['author'],
                     instant,entry['title'],entry.get('selftext',''),conf)


def weibo_export(obj):
    """Locally supplied authorized statuses JSON, including status IDs as strings."""
    for post in obj['statuses']:
        mid=str(post.get('idstr') or post['id'])
        if not mid.isdigit():
            raise ValueError('微博 ID 无效')
        who=post['user']['screen_name']
        yield record('https://weibo.com/2/detail/'+mid,who,post['created_at'],'',post['text'],
                     {'origin':who+' · 微博','channel':'微博'})


class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def fetch(conf):
    kind=conf['kind']
    if kind in ('feed','digest'):
        from discovery import SITES, BLOGS, read_public
        if conf['origin'] in SITES or conf['origin'] in BLOGS:
            return read_public(conf)
    headers={'User-Agent':'ForecastArchive/1.0 (curated feed reader)'}
    if kind=='feed':
        headers['Accept']='application/rss+xml, application/atom+xml, application/xml, text/xml, */*'
        headers['Accept-Language']='en'
        url=valid_url(conf['url'])
    elif kind=='x':
        headers['Authorization']='Bearer '+os.environ['X_BEARER_TOKEN']
        url='https://api.x.com/2/tweets/search/recent?'+parse.urlencode({
            'query':conf['query'],'tweet.fields':'created_at,author_id',
            'expansions':'author_id','user.fields':'username','max_results':50})
    elif kind=='reddit':
        com=conf['community']
        if not re.fullmatch(r'[A-Za-z0-9_]+',com):
            raise ValueError('社区标识无效')
        headers['Authorization']='Bearer '+os.environ['REDDIT_ACCESS_TOKEN']
        headers['User-Agent']=os.environ['REDDIT_USER_AGENT']
        url='https://oauth.reddit.com/r/'+com+'/search?'+parse.urlencode({
            'q':conf['query'],'sort':'new','limit':50,'restrict_sr':'on','raw_json':1})
    else:
        raise ValueError('未知采集器')
    with request.build_opener(NoRedirect()).open(request.Request(url,headers=headers),timeout=12) as r:
        blob=r.read(LIMIT+1)
    if len(blob)>LIMIT:
        raise ValueError('响应超限')
    if kind=='feed':
        return list(parse_feed(blob,conf))
    return list((parse_x if kind=='x' else parse_reddit)(json.loads(blob),conf))
