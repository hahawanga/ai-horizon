"""Pull only structured daily metadata from GitHub Pages. Never execute remote code."""
import datetime as dt
import json
import os
from pathlib import Path
import re
import tempfile
from urllib.parse import urlsplit
from urllib.request import build_opener, Request

from collectors import NoRedirect, valid_url
from daily import PUBLIC, ZONE, MAX_DAYS
from discovery import AGG, CROSSPOSTS, post_link

URL='https://hahawanga.github.io/ai-horizon/daily-v2.js'
LIMIT=512*1024
PREFIX='window.DAILY='
SOCIAL={'X':'x.com','Reddit':'www.reddit.com'}

def check(condition):
    if not condition:
        raise ValueError('invalid public feed')

def parse(blob):
    raw=blob.decode('utf8').strip()
    check(raw.startswith(PREFIX) and raw.endswith(';'))
    obj=json.loads(raw[len(PREFIX):-1])
    check(set(obj)=={'sources','items','checked','lastSuccess'})
    now=dt.datetime.now(ZONE)
    stamp=dt.datetime.fromisoformat(obj['checked'])
    check(stamp.tzinfo and stamp<=now+dt.timedelta(minutes=10))
    check(obj['sources'] and len(obj['sources'])<=len(PUBLIC)+len(SOCIAL))
    origins=set()
    for row in obj['sources']:
        check(set(row)=={'origin','ok'} and type(row['ok']) is bool)
        key=row['origin']
        check(key in PUBLIC or key in SOCIAL)
        check(key not in origins)
        origins.add(key)
    check(any(row['ok'] for row in obj['sources']))
    check(isinstance(obj['items'],list) and len(obj['items'])<=20*len(origins))
    for row in obj['items']:
        check(set(row)-{'via','related'}=={'origin','url','published','title','forecast'})
        key=row['origin']
        check(key in origins and type(row['forecast']) is bool)
        host=urlsplit(valid_url(row['url'])).hostname
        check(host in PUBLIC.get(key,{SOCIAL.get(key)}) or (key in AGG and post_link(row['url'])==row['url']))
        if 'related' in row:
            check(key=='Elad Gil' and row['url'] in CROSSPOSTS and CROSSPOSTS[row['url']]==row['related'])
        if 'via' in row:
            via=row['via']
            check(isinstance(via,list) and 0<len(via)<=len(origins) and set(via)<=origins-{key})
            check(len(set(via))==len(via) and set(via)<=AGG|{'X'})
        check(isinstance(row['title'],str) and 0<len(row['title'])<=200)
        check(0<=(stamp.date()-dt.date.fromisoformat(row['published'])).days<=MAX_DAYS)
    check(obj['lastSuccess']==obj['checked'])
    return obj

def sync(blob,path):
    obj=parse(blob)
    if path.exists():
        try:
            prev=parse(path.read_bytes())
        except (ValueError,TypeError,KeyError,AttributeError):
            prev=None
        if prev and prev['checked']>=obj['checked']:
            print('Already current:',prev['checked'])
            return
    path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as f:
        f.write((PREFIX+json.dumps(obj,ensure_ascii=True).replace('<',r'\u003c')+';\n').encode())
    os.replace(f.name,path)
    print('Updated:',obj['checked'],len(obj['items']),'links')

if __name__=='__main__':
    with build_opener(NoRedirect()).open(Request(URL,headers={'Cache-Control':'no-cache'}),timeout=25) as r:
        blob=r.read(LIMIT+1)
    check(len(blob)<=LIMIT)
    sync(blob,Path(os.environ.get('DAILY_FILE','runtime/public/daily.js')))
