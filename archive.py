"""AI 末日预言录 · 单编辑采集、审核、生成与归档。Python 3.11+，无外部依赖。"""
import argparse
from datetime import date, datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re
import sqlite3
import sys
import tempfile
from urllib.error import HTTPError

from collectors import canonical, valid_url, fetch, SIGNAL, weibo_export

BASE = Path(__file__).resolve().parent
DB = BASE / 'runtime' / 'editor-v2.db'
CHANNELS = ('前沿实验室','互联网公司','原始访谈','个人博客','研究机构','X','Reddit','微博')
TOPICS = ('就业冲击','技术突破','生存风险','安全隐患','社会变革')
TYPES = ('风险预警','个人预测','机构预测','情景推演','产品预告','概率预测','研究调查','趋势外推','企业目标')
VERDICTS = ('已实现','部分实现','证据不足','到期未实现')
ROSTER=json.loads((BASE/'data/experts.json').read_text('utf8'))
SCHEMA = """
CREATE TABLE IF NOT EXISTS inbox(
 id INTEGER PRIMARY KEY, url_key TEXT NOT NULL UNIQUE, payload TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
 fetched TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sources(
 id TEXT PRIMARY KEY, url_key TEXT NOT NULL UNIQUE, payload TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS claims(
 id TEXT PRIMARY KEY, source TEXT NOT NULL REFERENCES sources(id),
 payload TEXT NOT NULL, position INTEGER NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS log(
 id INTEGER PRIMARY KEY, action TEXT NOT NULL, item TEXT NOT NULL,
 reason TEXT NOT NULL, previous TEXT, current TEXT, at TEXT NOT NULL
);
"""

def stamp():
    return datetime.now(timezone.utc).isoformat(timespec='seconds')

def day():
    return datetime.now(timezone(timedelta(hours=8))).date().isoformat()

def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8-sig'))

def dump(value):
    return json.dumps(value,ensure_ascii=False,separators=(',',':'))

def require(ok,msg):
    if not ok:
        raise ValueError(msg)

def write(path,content):
    path=Path(path)
    path.parent.mkdir(exist_ok=True,parents=True)
    with tempfile.NamedTemporaryFile('w',encoding='utf-8',dir=path.parent,delete=False) as fp:
        fp.write(content)
        temp=Path(fp.name)
    try:
        os.replace(temp,path)
    finally:
        temp.unlink(missing_ok=True)

def check_date(value,month=False):
    require(isinstance(value,str) and re.fullmatch(r'\d{4}-\d{2}(-\d{2})?',value),'时间格式错误')
    if month and len(value)==7:
        value+='-01'
    require(len(value)==10 and date.fromisoformat(value)<=date.fromisoformat(day()),'日期缺少日或晚于今天')

def ident(value):
    require(isinstance(value,str) and re.fullmatch('[a-z][a-z0-9-]{0,60}',value),'ID 必须是小写英文字母开头的短标识')

def fields(obj,required,optional=''):
    require(isinstance(obj,dict),'需要 JSON 对象')
    keys=set(required.split())
    require(keys<=set(obj)<=keys.union(optional.split()),'缺少字段或有白名单外字段 '+str(set(obj)^keys))
    for k in keys:
        require(isinstance(obj[k],str) and 0<len(obj[k].strip())<=3000,'缺少有效内容 '+k)
    for k in ('note','time','support','spoken'):
        if k in obj:
            require(isinstance(obj[k],str) and len(obj[k])<=2000,'字段类型或长度错误 '+k)

def validate_source(key,s):
    ident(key)
    fields(s,'author origin channel published document url','time support note indirect spoken')
    require(s['author'] in ROSTER,'未列入科技人物或机构名录，请先核实身份并维护 data/experts.json')
    profile=ROSTER[s['author']]
    fields(profile,'role group alias')
    require(profile['group'] in ('大模型与 AI','科技企业领袖','机构与联合研究'),'身份类别不正确')
    check_date(s['published'],True)
    if 'spoken' in s:
        check_date(s['spoken'])
        require(s['spoken'][:len(s['published'])]<=s['published'],'发言日晚于发布日')
    require(s['channel'] in CHANNELS,'来源类型不在枚举内')
    valid_url(s['url'])
    require(type(s.get('indirect',False)) is bool,'indirect 必须为布尔值')
    if s.get('indirect'):
        require(s.get('support') and canonical(s['url'])!=canonical(s['support']),'间接印证必须另附旁证')
    if 'support' in s:
        valid_url(s['support'])

def validate_claim(d,s):
    fields(d,'id source topic type when title summary locate check','years related evidence deadline')
    ident(d['id']);ident(d['source'])
    require(d['topic'] in TOPICS and d['type'] in TYPES,'主题或性质不在枚举内')
    y=d['years']
    first=int(s.get('spoken',s['published'])[:4])
    require(y is None or (isinstance(y,list) and len(y)==2 and all(type(n) is int for n in y)
            and first<=y[0]<=y[1]<=2300),'时间窗口不合逻辑或超过显示范围')
    if 'deadline' in d:
        end=date.fromisoformat(d['deadline'])
        require(y and end.year==y[1] and end.isoformat()==d['deadline'] and end.isoformat()>=s['published'],'截止日期和目标窗口不一致')
    if 'related' in d:
        require(isinstance(d['related'],list) and d['id'] not in d['related'],'关联项不正确')
        for key in d['related']:
            ident(key)
    if 'evidence' in d:
        e=d['evidence']
        fields(e,'date label url note','verdict extraLabel extraUrl')
        if 'extraUrl' in e or 'extraLabel' in e:
            require(isinstance(e.get('extraLabel'),str) and e['extraLabel'].strip() and isinstance(e.get('extraUrl'),str),'需同时给出补充证据名称与链接')
            valid_url(e['extraUrl'])
        if e.get('verdict') in ('已实现','到期未实现'):
            require(canonical(e['url'])!=canonical(s['url']),'结论需要独立于发言的后续链接')
            require(d['type'] not in ('研究调查','情景推演','概率预测'),'情景与概率不作二元判定')
        if e.get('verdict')=='到期未实现':
            require(y and d.get('deadline',str(y[1])+'-12-31')<day(),'尚未到期')
        check_date(e['date']);valid_url(e['url'])
        require(e['date'][:len(s['published'])]>=s['published'],'进展日期早于资料发布')
        if 'verdict' in e:
            require(e['verdict'] in VERDICTS,'核验结论不在枚举内')

def validate(payload):
    check_date(payload['asOf'])
    docs=payload['sources'];claims=payload['claims']
    require(payload.get('profiles')=={s['author']:ROSTER.get(s['author']) for s in docs.values()},'人物名录与来源不一致')
    require(bool(docs) and bool(claims),'拒绝生成空站点')
    for key,s in docs.items():
        validate_source(key,s)
        require(s['published']<=payload['asOf'],'来源晚于快照')
    require(len({canonical(s['url']) for s in docs.values()})==len(docs),'来源 URL 重复')
    ids={d['id'] for d in claims}
    require(len(ids)==len(claims),'预言 ID 重复')
    require({d['source'] for d in claims}==set(docs),'存在孤立来源或未知引用')
    seen=set()
    for d in claims:
        validate_claim(d,docs[d['source']])
        require(set(d.get('related',[]))<=ids,'关联项不存在')
        require(d.get('evidence',{}).get('date','')<=payload['asOf'],'进展晚于快照')
        if d.get('evidence',{}).get('verdict')=='到期未实现':
            require(d.get('deadline',str(d['years'][1])+'-12-31')<payload['asOf'],'快照日期早于到期核验')
        dedup=(d['source'],d['title'].strip().casefold())
        require(dedup not in seen,'同一来源标题重复')
        seen.add(dedup)
    return payload

def add_doc(db,key,s):
    db.execute('INSERT INTO sources VALUES(?,?,?)',(key,canonical(s['url']),dump(s)))

def add_claim(db,d):
    require(not db.execute("SELECT 1 FROM log WHERE action='withdraw' AND item=?",(d['id'],)).fetchone(),
            '预言编号已撤下，禁止复用以免错配投票和提醒')
    db.execute('INSERT INTO claims SELECT ?,?,?,COALESCE(MAX(position),0)+1 FROM claims',
               (d['id'],d['source'],dump(d)))

def log(db,action,key,reason,old=None,new=None):
    require(reason.strip(),'操作须说明原因')
    db.execute('INSERT INTO log(action,item,reason,previous,current,at) VALUES(?,?,?,?,?,?)',
               (action,str(key),reason,dump(old),dump(new),stamp()))

def connect(path=DB):
    Path(path).parent.mkdir(exist_ok=True,parents=True)
    db=sqlite3.connect(path,timeout=10)
    db.execute('PRAGMA foreign_keys=ON')
    db.executescript(SCHEMA)
    try:
        with db:
            db.execute('BEGIN IMMEDIATE')
            if not db.execute("SELECT 1 FROM log WHERE action='init'").fetchone():
                a=read(BASE/'data/archive.json')
                a['profiles']={s['author']:ROSTER.get(s['author']) for s in a['sources'].values()}
                validate(a)
                for k,s in a['sources'].items():
                    add_doc(db,k,s)
                for d in a['claims']:
                    add_claim(db,d)
                log(db,'init','seed',a['asOf'])
        return db
    except Exception:
        db.close()
        raise

def snapshot(db):
    docs={k:json.loads(p) for k,p in db.execute('SELECT id,payload FROM sources ORDER BY rowid')}
    claims=[json.loads(p) for p, in db.execute('SELECT payload FROM claims ORDER BY position')]
    last=db.execute("SELECT action,reason,at FROM log WHERE action IN ('init','approve','revise','withdraw') ORDER BY id DESC LIMIT 1").fetchone()
    as_of=last[1] if last[0]=='init' else datetime.fromisoformat(last[2]).astimezone(timezone(timedelta(hours=8))).date().isoformat()
    return validate(dict(asOf=as_of,sources=docs,claims=claims,profiles={s['author']:ROSTER.get(s['author']) for s in docs.values()}))

def intake(db,rows,filtering=False):
    inserted=0
    with db:
        for r in rows:
            key=canonical(r['url'])
            if filtering and r.get('channel') in ('X','Reddit') and r.get('author','').casefold() not in {'@sama','@karpathy','@elonmusk','u/samaltman','u/kevinweil','u/openai','u/markchen90'}:
                continue
            if filtering and not SIGNAL.search(r.get('document','')+' '+r.get('excerpt','')):
                continue
            require(r.get('channel') in CHANNELS,'未知来源类型')
            if db.execute('SELECT 1 FROM sources WHERE url_key=?',(key,)).fetchone():
                continue
            fields_to_keep='author origin channel document url published raw_time excerpt'.split()
            safe={k:str(r.get(k,''))[:3000] for k in fields_to_keep}
            safe['excerpt']=safe['excerpt'][:600]
            inserted+=db.execute('INSERT OR IGNORE INTO inbox(url_key,payload,fetched) VALUES(?,?,?)',
                                 (key,dump(safe),stamp())).rowcount
    return inserted

def pending(db,n):
    row=db.execute("SELECT url_key,payload FROM inbox WHERE id=? AND status='pending'",(n,)).fetchone()
    require(row,'找不到待审记录')
    return row[0],json.loads(row[1])

def draft(db,n):
    _,r=pending(db,n)
    s={k:r[k] for k in ('author','origin','channel','document','url','published')}
    key='source-'+str(n)
    claim=dict(id='claim-'+str(n),source=key,topic='',type='',years=None,when='',
               title='',summary='',locate='',check='')
    return dict(inbox=n,sourceId=key,source=s,claims=[claim])

def approve(db,form,reason):
    with db:
        db.execute('BEGIN IMMEDIATE')
        n=form['inbox'];k=form['sourceId'];s=form['source'];claims=form['claims']
        key,_=pending(db,n)
        require(canonical(s['url'])==key,'原文链接与候选不符')
        validate_source(k,s)
        require(claims and all(d['source']==k for d in claims),'需要至少一条指向原资料的预言')
        add_doc(db,k,s)
        for d in claims:
            add_claim(db,d)
        db.execute("UPDATE inbox SET status='approved' WHERE id=?",(n,))
        log(db,'approve',n,reason,None,dict(source=s,claims=claims))
        snapshot(db)

def change(db,key,reason,replacement=None):
    with db:
        db.execute('BEGIN IMMEDIATE')
        row=db.execute('SELECT source,payload FROM claims WHERE id=?',(key,)).fetchone()
        require(row,'没有该预言')
        source,old=row
        if replacement is not None:
            require(replacement['id']==key and replacement['source']==source,'修改不能更换 ID 或原资料')
            db.execute('UPDATE claims SET payload=? WHERE id=?',(dump(replacement),key))
            log(db,'revise',key,reason,json.loads(old),replacement)
        else:
            db.execute('DELETE FROM claims WHERE id=?',(key,))
            db.execute('DELETE FROM sources WHERE id=? AND NOT EXISTS(SELECT 1 FROM claims WHERE source=?)',(source,source))
            log(db,'withdraw',key,reason,json.loads(old))
        snapshot(db)

def bundle(snapshot_data,folder,standalone=None):
    # Export a public whitelist only. Escape the HTML script terminator for portable output.
    dist=Path(folder)
    js='window.ARCHIVE='+dump(validate(snapshot_data)).replace('<',r'\u003c')+';'
    write(dist/'archive.js',js+'\n')
    if standalone:
        import base64
        def uri(name,mime):
            return 'data:'+mime+';base64,'+base64.b64encode((dist/name).read_bytes()).decode()
        mark=uri('mark.svg','image/svg+xml')
        css=(dist/'style.css').read_text('utf-8').replace('eclipse.webp',uri('eclipse.webp','image/webp'))
        html=(dist/'index.html').read_text('utf-8').replace('mark.svg',mark)
        html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
        html=html.replace('<script src="archive.js" defer></script>','').replace('<script src="app.js" defer></script>','')
        public=(dist/'daily.js').read_text('utf8')
        html=html.replace('<script src="daily.js" defer></script>','<script>'+public+'</script>')
        html=html.replace('<script src="i18n.js" defer></script>','')
        app=(dist/'i18n.js').read_text('utf-8')+'\n'+(dist/'app.js').read_text('utf-8')
        html=html.replace('</body>','<script>'+js+'</script><script>'+app+'</script></body>')
        write(standalone,html)

def collect(db,path):
    errors=0
    for src in read(path):
        if not src.get('enabled',True):
            continue
        try:
            rows=fetch(src)
            print(src['origin'],'读取',len(rows),'新增候选',intake(db,rows,True))
        except Exception as exc:
            errors+=1
            # Never print the request or its authorization data.
            print(src['origin'],'失败',type(exc).__name__,exc.code if isinstance(exc,HTTPError) else '',file=sys.stderr)
    return 2 if errors else 0

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--db',type=Path,default=DB)
    sub=parser.add_subparsers(dest='cmd',required=True)
    for name in ('init','pending','check','due','log'):
        sub.add_parser(name)
    sub.add_parser('fetch').add_argument('--feeds',default=BASE/'data/feeds.json')
    sub.add_parser('build').add_argument('--html',type=Path)
    for name in ('import','weibo','approve','revise','export'):
        p=sub.add_parser(name)
        p.add_argument('file')
        if name in ('approve','revise'):
            p.add_argument('--reason',required=True)
    for name in ('draft','reject'):
        p=sub.add_parser(name)
        p.add_argument('id',type=int)
        if name=='draft':
            p.add_argument('file')
        else:
            p.add_argument('--reason',required=True)
    p=sub.add_parser('withdraw')
    p.add_argument('key');p.add_argument('--reason',required=True)
    p=sub.add_parser('edit')
    p.add_argument('key');p.add_argument('file')
    args=parser.parse_args()
    db=connect(args.db)
    cmd=args.cmd
    try:
        if cmd=='fetch':
            return collect(db,args.feeds)
        if cmd in ('import','weibo'):
            obj=read(args.file)
            print('新增候选',intake(db,weibo_export(obj) if cmd=='weibo' else obj))
        elif cmd=='pending':
            for n,row in db.execute("SELECT id,payload FROM inbox WHERE status='pending' ORDER BY id"):
                print(n,row)
        elif cmd=='log':
            for r in db.execute('SELECT at,action,item,reason FROM log ORDER BY id DESC LIMIT 50'):
                print(*r)
        elif cmd=='draft':
            write(args.file,json.dumps(draft(db,args.id),ensure_ascii=False,indent=2))
        elif cmd=='approve':
            approve(db,read(args.file),args.reason)
        elif cmd=='reject':
            with db:
                db.execute('BEGIN IMMEDIATE')
                pending(db,args.id)
                db.execute("UPDATE inbox SET status='rejected' WHERE id=?",(args.id,))
                log(db,'reject',args.id,args.reason)
        elif cmd=='revise':
            d=read(args.file)
            change(db,d['id'],args.reason,d)
        elif cmd=='withdraw':
            change(db,args.key,args.reason)
        else:
            with db:
                db.execute('BEGIN IMMEDIATE')
                a=snapshot(db)
                if cmd=='build':
                    bundle(a,BASE/'dist',args.html)
                elif cmd=='edit':
                    d=next((d for d in a['claims'] if d['id']==args.key),None)
                    require(d,'未找到预言')
                    write(args.file,json.dumps(d,ensure_ascii=False,indent=2))
                elif cmd=='export':
                    write(args.file,json.dumps(a,ensure_ascii=False,indent=2))
                elif cmd=='due':
                    for d in a['claims']:
                        deadline=d.get('deadline') or (str(d['years'][1])+'-12-31' if d['years'] else None)
                        result=d.get('evidence',{}).get('verdict','到期待核验')
                        if deadline and deadline<day() and result not in ('已实现','到期未实现'):
                            print(d['id'],deadline,result,d['title'])
                else:
                    print('校验通过',a['asOf'],len(a['sources']),'份资料',len(a['claims']),'条预言')
    finally:
        db.close()
    return 0

if __name__=='__main__':
    try:
        sys.exit(main())
    except (KeyError,TypeError,ValueError,OSError,sqlite3.Error) as err:
        sys.exit('操作失败：'+str(err))
