"""Link discovery from public AI digests. Do not publish repost text or infer quotes."""
import datetime as dt
import gzip
from html.parser import HTMLParser
import io
import re
from urllib import request, parse, robotparser, error
from xml.etree import ElementTree as ET

from collectors import NoRedirect, valid_url, parse_feed, record

AGG = {'Winter Research', 'XWorkMind', 'Techmeme', 'Latent Space'}
BLOGS = {'Elad Gil': {'blog.eladgil.com'}, 'Sebastian Raschka': {'magazine.sebastianraschka.com'},
         'Lilian Weng': {'lilianweng.github.io'}}
SITES = {'Winter Research': {'app.winterresearch.com'}, 'XWorkMind': {'xworkmind.com'},
         'Latent Space': {'latent.space', 'www.latent.space'},
         'Techmeme': {'www.techmeme.com','techmeme.com'}}
HANDLES = set('sama karpathy elonmusk eladgil gdb demishassabis ylecun drfeifei geoffreyhinton '
              'ilyasut goodfellow_ian fchollet AndrewYNg soumith sraschka lilianweng simonw '
              'dotey justinlin610 clementdelangue nathanbenaich aravinds '
              'satyanadella sundarpichai jeffdean reach_vb adcock_brett '
              'openai anthropicai googledeepmind mistralai xai deepseek_ai qwenlm '
              'tencenthunyuan metaai huggingface'.lower().split())
# Reviewed cross-posts only. Never conflate two predictions by title similarity.
CROSSPOSTS = {
    'https://blog.eladgil.com/p/ai-10x-in-2027': 'https://x.com/eladgil/status/2133665154470683001'
}
AGENT = 'ForecastArchive/1.1 (+https://github.com/hahawanga/ai-horizon)'
CAP = 20 * 1024 * 1024
POST = re.compile(r'/(?:@)?([A-Za-z0-9_]{1,15})/status/([1-9]\d{17,18})/?')
TOPIC = re.compile(r'\b(?:AI|AGI|LLM|GPT|Claude|agents?|robots?|robotics|superintelligence|'
                   r'models?|intelligence|openai|anthropic|gemini|inference)\b|人工智能|大模型|智能体|AI技术',re.I)

def post_link(url):
    u=parse.urlsplit(url)
    m=POST.fullmatch(u.path)
    if u.scheme!='https' or u.netloc.lower() not in {'x.com','twitter.com','www.twitter.com','www.x.com'} or not m:
        return None
    user,post=m[1].lower(),m[2]
    if user not in HANDLES:
        return None
    return f'https://x.com/{user}/status/{post}'

def timestamp(link):
    # UTC from the X Snowflake ID, independent of the date of the digest.
    ms=(int(link.rsplit('/',1)[1])>>22)+1288834974657
    return dt.datetime.fromtimestamp(ms/1000,dt.timezone.utc)

def post_label(link):
    return '@'+link.split('/')[3]+' · X · '+timestamp(link).strftime('%H:%M UTC')

def post_record(url, conf, title=''):
    link=post_link(url)
    if not link:
        return None
    who=link.split('/')[3]
    text='@'+who+' · '+title if title else post_label(link)
    return record(link,'@'+who,timestamp(link).isoformat(),text,'',conf)

class DigestLinks(HTMLParser):
    """Keep only public anchors. XWorkMind pairs the heading and next profile in each card."""
    def __init__(self,conf):
        super().__init__()
        self.conf=conf
        self.rows={}
        self.heading=False
        self.current=None
        self.pending=None
        self.context=0

    def keep(self,url,title=''):
        row=post_record(url,self.conf,title)
        if row:
            self.rows[row['url']]=row

    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if tag=='h3':
            self.heading=True
            self.pending=None
        if tag!='a':
            return
        href=attrs.get('href') or ''
        if len(href)>2600:
            return
        try:
            part=parse.urlsplit(href)
        except ValueError:
            return
        if self.conf['origin']!='XWorkMind':
            self.keep(href)
            return
        if part.netloc and part.netloc!='xworkmind.com':
            return
        match=re.fullmatch(r'/(?:zh-CN/|en/)?rankings/articles/overseas/(\d{18,19})/?',part.path)
        if self.heading and match:
            self.current=[match[1],'']
        user=re.fullmatch(r'/(?:zh-CN/|en/)?u/([A-Za-z0-9_]{1,15})/?',part.path)
        if user and self.pending:
            post,title=self.pending
            self.pending=None
            self.context+=1
            if TOPIC.search(title):
                self.keep('https://x.com/'+user[1]+'/status/'+post,title[:175])

    def handle_data(self,text):
        if self.current:
            self.current[1]+=text[:200]

    def handle_endtag(self,tag):
        if tag=='a' and self.current:
            self.pending=(self.current[0],' '.join(self.current[1].split()))
            self.current=None
        if tag=='h3':
            self.heading=False

def parse_digest(blob,conf):
    parser=DigestLinks(conf)
    parser.feed(blob.decode('utf-8'))
    parser.close()
    if not parser.rows and not parser.context:
        raise ValueError('no public digest links')
    return list(parser.rows.values())

def fetch_bytes(url,hosts,limit=CAP):
    opener=request.build_opener(NoRedirect())
    for _ in range(4):
        if parse.urlsplit(valid_url(url)).hostname not in hosts:
            raise ValueError('unexpected source host')
        req=request.Request(url,headers={'User-Agent':AGENT,'Accept-Encoding':'gzip'})
        try:
            response=opener.open(req,timeout=18)
        except error.HTTPError as exc:
            if exc.code not in {301,302,303,307,308} or not exc.headers.get('Location'):
                raise
            url=parse.urljoin(url,exc.headers['Location'])
            continue
        with response as r:
            blob=r.read(limit+1)
            if len(blob)>limit:
                raise ValueError('响应超限')
            if r.headers.get('Content-Encoding','').lower()=='gzip':
                with gzip.GzipFile(fileobj=io.BytesIO(blob)) as f:
                    blob=f.read(limit+1)
                if len(blob)>limit:
                    raise ValueError('响应超限')
            return blob
    raise ValueError('too many redirects')

def permitted(url,hosts):
    try:
        rules=fetch_bytes(parse.urljoin(url,'/robots.txt'),hosts,512*1024)
    except error.HTTPError as exc:
        if exc.code in (404,410):
            return True
        raise
    rp=robotparser.RobotFileParser()
    rp.parse(rules.decode('utf8','replace').splitlines())
    return rp.can_fetch('ForecastArchive',url)

def read_public(conf):
    url=conf['url']
    name=conf['origin']
    hosts={**BLOGS,**SITES}[name]
    if conf['kind']=='digest':
        if not permitted(url,hosts):
            raise ValueError('robots denied')
        return parse_digest(fetch_bytes(url,hosts),conf)
    blob=fetch_bytes(url,hosts)
    rows=list(parse_feed(blob,conf,limit=CAP))
    if name in ('Latent Space','Techmeme'):
        # RSS embeds anchors in HTML descriptions, sometimes beyond the text preview.
        links=DigestLinks(conf)
        for node in ET.fromstring(blob).iter():
            if node.tag.split('}')[-1] in {'description','encoded','content','summary'} and node.text:
                links.feed(node.text)
        links.close()
        rows.extend(links.rows.values())
    return rows
