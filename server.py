"""WSGI website, anonymous voting and opt-in email reminders. Python 3.11+."""
import argparse
import datetime as dt
from email.message import EmailMessage
import hashlib
import json
import os
from pathlib import Path
import re
import secrets
import smtplib
import sqlite3
import ssl
import sys
import threading
import time
from urllib.parse import urlsplit
from wsgiref.simple_server import make_server, WSGIRequestHandler
from contextlib import contextmanager

ROOT = Path(__file__).resolve().parent
DIST = ROOT/'dist'
ZONE = dt.timezone(dt.timedelta(hours=8))
STATIC = {'daily.js':'text/javascript; charset=utf-8','index.html':'text/html; charset=utf-8','style.css':'text/css; charset=utf-8',
          'i18n.js':'text/javascript; charset=utf-8','app.js':'text/javascript; charset=utf-8','archive.js':'text/javascript; charset=utf-8',
          'eclipse.webp':'image/webp','mark.svg':'image/svg+xml'}
CLOSED = {'已实现','到期未实现'}
POLLS = {'belief':('yes','no'),'review':('met','part','miss','unsure')}
SQL = """
CREATE TABLE IF NOT EXISTS votes (
  claim TEXT, visitor TEXT, poll TEXT, choice TEXT NOT NULL, changed INTEGER NOT NULL,
  PRIMARY KEY(claim,visitor,poll)
);
CREATE TABLE IF NOT EXISTS original_vote (
  visitor TEXT, claim TEXT, choice TEXT NOT NULL, PRIMARY KEY(visitor,claim)
);
CREATE TABLE IF NOT EXISTS subs (
  token TEXT PRIMARY KEY, claim TEXT NOT NULL, email TEXT NOT NULL, visitor TEXT NOT NULL,
  created INTEGER NOT NULL, state TEXT NOT NULL, next_attempt INTEGER NOT NULL DEFAULT 0,
  failures INTEGER NOT NULL DEFAULT 0, notified INTEGER,
  UNIQUE(claim,email)
);
CREATE TABLE IF NOT EXISTS limits (id TEXT PRIMARY KEY,n INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS expires_limits ON limits(expires);
CREATE INDEX IF NOT EXISTS pending_mail ON subs(state,next_attempt);
"""
def check(ok,msg):
    if not ok:
        raise ValueError(msg)

def digest(value):
    return hashlib.sha256(value.encode('utf8')).hexdigest()

def load_archive():
    content=(DIST/'archive.js').read_text('utf8').strip()
    return json.loads(content.removeprefix('window.ARCHIVE=').removesuffix(';'))

def cutoff(claim):
    if not claim.get('years'):
        return None
    day=dt.date.fromisoformat(claim.get('deadline') or str(claim['years'][1])+'-12-31')
    return dt.datetime.combine(day+dt.timedelta(days=1),dt.time(),ZONE)

def mail_ready():
    root=os.getenv('PUBLIC_URL','')
    u=urlsplit(root)
    return (u.scheme=='https' and bool(u.hostname) and not u.username and not u.query and not u.fragment
            and u.path in ('','/') and all(os.getenv(k) for k in ('SMTP_HOST','SMTP_USER','SMTP_PASSWORD','SMTP_FROM')))

def smtp_send(to,subject,content):
    msg=EmailMessage()
    msg['From']=os.environ['SMTP_FROM']
    msg['To']=to
    msg['Subject']=subject
    msg.set_content(content)
    ctx=ssl.create_default_context()
    mode=os.getenv('SMTP_MODE','starttls')
    check(mode in ('ssl','starttls'),'SMTP_MODE 无效')
    port=int(os.getenv('SMTP_PORT','465' if mode=='ssl' else '587'))
    host=os.environ['SMTP_HOST']
    with (smtplib.SMTP_SSL(host,port,timeout=18,context=ctx) if mode=='ssl'
          else smtplib.SMTP(host,port,timeout=18)) as server:
        if mode=='starttls':
            server.starttls(context=ctx)
        server.login(os.environ['SMTP_USER'],os.environ['SMTP_PASSWORD'])
        server.send_message(msg)

class Community:
    def __init__(self,db=None,send=None,base=None,archive=load_archive,clock=None):
        self.db=Path(db or os.getenv('COMMUNITY_DB') or ROOT/'runtime'/'community.db')
        self.db.parent.mkdir(parents=True,exist_ok=True)
        self.archive=archive
        self.now=clock or (lambda:dt.datetime.now(ZONE))
        self.base=(base or os.getenv('PUBLIC_URL','')).rstrip('/')
        self.send=send or (smtp_send if mail_ready() else None)
        with self.connection() as con:
            con.executescript(SQL)
        if os.name=='posix':
            self.db.chmod(0o600)

    @contextmanager
    def connection(self):
        db=sqlite3.connect(self.db,timeout=8)
        db.row_factory=sqlite3.Row
        try:
            with db:
                yield db
        finally:
            db.close()

    def throttle(self,db,key,limit,seconds,now):
        k=digest(key)
        old=db.execute('SELECT n,expires FROM limits WHERE id=?',(k,)).fetchone()
        if not old or old['expires']<=now:
            db.execute('INSERT OR REPLACE INTO limits VALUES (?,?,?)',(k,1,now+seconds))
        else:
            check(old['n']<limit,'操作过于频繁，请稍后再试。')
            db.execute('UPDATE limits SET n=n+1 WHERE id=?',(k,))

    def counts(self,db,visitor,claims):
        totals={}
        for row in db.execute("""SELECT claim,poll,choice,COUNT(*) AS n, MAX(visitor=?) AS mine
                                 FROM votes GROUP BY claim,poll,choice""",(visitor,)):
            if row['claim'] not in claims:
                continue
            group=totals.setdefault(row['claim'],{}).setdefault(row['poll'],{})
            group[row['choice']]=row['n']
            if row['mine']:
                group['mine']=row['choice']
        return totals

    def act(self,arg,ip='local'):
        key=arg.get('visitor','')
        check(isinstance(key,str) and re.fullmatch('[0-9a-f]{32,64}',key),'需要有效的浏览器标识。')
        visitor=digest(key)
        action=arg.get('action')
        at=self.now()
        now=int(at.timestamp())
        data=self.archive()
        claims={d['id']:d for d in data['claims']}
        cid=arg.get('id','')
        check(isinstance(cid,str),'无效的预言编号。')
        with self.connection() as db:
            if action=='state':
                return {'totals':self.counts(db,visitor,claims),'mail':bool(self.send),'today':at.date().isoformat()}
            db.execute('BEGIN IMMEDIATE')
            db.execute('DELETE FROM limits WHERE expires<=?',(now,))
            self.throttle(db,'action'+ip,180,60,now)
            if action in ('confirm','unsubscribe'):
                token=arg.get('token','')
                check(isinstance(token,str) and re.fullmatch('[a-zA-Z0-9_-]{32,80}',token),'链接格式无效。')
                row=db.execute('SELECT * FROM subs WHERE token=?',(token,)).fetchone()
                check(row,'链接已失效或已退订。')
                if action=='unsubscribe':
                    db.execute('DELETE FROM subs WHERE token=?',(token,))
                    return {'message':'已退订，并删除这条订阅中的邮箱。'}
                check(row['state']!='queued' and row['state']!='sending-confirm','确认邮件尚未发送成功。')
                if row['state']=='pending':
                    check(row['created']+86400>now,'确认链接已过期，请重新订阅。')
                    db.execute("UPDATE subs SET state='active',failures=0,next_attempt=0 WHERE token=?",(token,))
                return {'message':'邮箱已确认。我们将在约定时间发送核验提醒。','id':row['claim']}
            check(cid in claims,'这条预言已下线，请刷新页面。')
            d=claims[cid]
            deadline=cutoff(d)
            settled=d.get('evidence',{}).get('verdict') in CLOSED
            if action=='vote':
                poll=arg.get('poll')
                choice=arg.get('choice')
                check(isinstance(poll,str) and poll in POLLS and choice in POLLS[poll],'选项无效。')
                check(poll!='review' or settled or (deadline and at>=deadline),'尚未到复核时间。')
                db.execute("""INSERT INTO votes VALUES(?,?,?,?,?)
                              ON CONFLICT(claim,visitor,poll) DO UPDATE SET choice=excluded.choice,changed=excluded.changed""",
                           (cid,visitor,poll,choice,now))
                if poll=='belief' and deadline and at<deadline and not settled:
                    db.execute('INSERT OR REPLACE INTO original_vote VALUES(?,?,?)',(visitor,cid,choice))
                return {'totals':self.counts(db,visitor,claims)}
            check(action=='subscribe','操作无效。')
            check(self.send,'站点尚未配置发信服务。')
            check(arg.get('consent') is True,'请先同意本条预言的邮件提醒。')
            check(deadline and at<deadline and not settled,'本条没有可订阅的未来核验时间。')
            email=arg.get('email','')
            check(isinstance(email,str),'邮箱格式有误。')
            email=email.strip().lower()
            check(len(email)<=254 and re.fullmatch(r"[a-z0-9.!#$%&'*+/=?^_{}|~-]{1,64}@[a-z0-9-]+(?:\.[a-z0-9-]+)+",email)
                  and '..' not in email and not email.startswith('.') and '.@' not in email,'请输入有效的邮箱。')
            self.throttle(db,'subip'+ip,20,3600,now)
            self.throttle(db,'email'+email,6,3600,now)
            row=db.execute('SELECT * FROM subs WHERE claim=? AND email=?',(cid,email)).fetchone()
            if row and row['state'] in ('pending','queued') and row['created']+86400<=now:
                db.execute('DELETE FROM subs WHERE token=?',(row['token'],))
            db.execute("""INSERT OR IGNORE INTO subs(token,claim,email,visitor,created,state)
                          VALUES(?,?,?,?,?,'queued')""",(secrets.token_urlsafe(32),cid,email,visitor,now))
            return {'message':'已受理。新订阅请在 24 小时内通过邮件确认。已有订阅不会重复发送。'}

    def tick(self):
        """One pass. A DB lease guards against concurrent workers. SMTP delivery is at least once."""
        if not self.send:
            return 0
        at=self.now()
        now=int(at.timestamp())
        a=self.archive()
        claims={d['id']:d for d in a['claims']}
        with self.connection() as db:
            db.execute("DELETE FROM limits WHERE expires<=?",(now,))
            db.execute("""DELETE FROM subs WHERE (state IN ('queued','pending','sending-confirm') AND created<=?)
                      OR (state='done' AND notified<=?) OR (state='waiting' AND notified<=?)""",
                      (now-86400,now-30*86400,now-365*86400))
            db.execute("""UPDATE subs SET state=CASE state WHEN 'sending-confirm' THEN 'queued'
                       WHEN 'sending-due' THEN 'active' ELSE 'waiting' END
                       WHERE state LIKE 'sending-%' AND next_attempt<=?""",(now,))
            queue=db.execute("""SELECT * FROM subs WHERE state IN ('queued','active','waiting')
                             AND next_attempt<=? ORDER BY created""",(now,)).fetchall()
        n=0
        for row in queue:
            if n>=50:break
            token=row['token']
            claim=claims.get(row['claim'])
            if not claim or not cutoff(claim):
                with self.connection() as db:
                    db.execute('DELETE FROM subs WHERE token=?',(token,))
                continue
            due=cutoff(claim)+dt.timedelta(hours=9)
            e=claim.get('evidence') or {}
            final=e.get('verdict') in CLOSED
            state=row['state']
            if state=='active' and due>at:continue
            if state=='waiting' and not final:continue
            part={'active':'due','queued':'confirm','waiting':'update'}[state]
            lock='sending-'+part
            with self.connection() as db:
                if not db.execute("UPDATE subs SET state=?,next_attempt=? WHERE token=? AND state=? AND next_attempt<=?",
                                  (lock,now+600,token,state,now)).rowcount:
                    continue
                vote=db.execute("""SELECT choice FROM votes WHERE visitor=? AND claim=? AND poll='belief' AND changed<?""",
                                (row['visitor'],row['claim'],int(cutoff(claim).timestamp()))).fetchone()
            s=a['sources'][claim['source']]
            title=' '.join(claim['title'].splitlines())
            lines=[title,s['author']+' · '+s['published'],claim['summary'],'原文 '+s['url'],
                   '时间口径 '+claim['when'],'复核日 '+(cutoff(claim).date()-dt.timedelta(days=1)).isoformat(),'']
            if state=='queued':
                subject='请确认到期提醒 · '+title[:60]
                lines+=['预计于北京时间 '+due.strftime('%Y-%m-%d %H:%M')+' 起发送。','请在 24 小时内打开以下链接并点击确认。',self.base+'/#confirm/'+token,'如果并非你发起，可忽略本邮件。']
                target='pending'
            else:
                subject=('AI 预言已有核验结果' if state=='waiting' else '你关注的 AI 预言已到复核时间')+' · '+title[:60]
                archived=vote['choice'] if vote else None
                # A post-deadline change must not replace the historic choice.
                with self.connection() as db:
                    recorded=db.execute('SELECT choice FROM original_vote WHERE visitor=? AND claim=?',(row['visitor'],row['claim'])).fetchone()
                if recorded:archived=recorded['choice']
                lines+=['你到期前的选择：'+{'yes':'相信','no':'不相信'}.get(archived,'没有记录到期前的投票'),
                        '编辑核验：'+e.get('verdict','到期待核验'),'核验标准 '+claim['check'],
                        e.get('note','尚无充分资料，暂不判定成败。'),e.get('url',''),e.get('extraUrl',''),
                        '阅读原预测、核验证据并给出你自己的判断：',self.base+'/#claim/'+row['claim']]
                target='done' if final else 'waiting'
                if not final:lines+=['如在一年内补齐明确结论，将再通知一次。']
            lines+=['','取消此条订阅并删除邮箱：',self.base+'/#unsubscribe/'+token]
            try:
                self.send(row['email'],subject,'\n'.join(lines))
            except Exception as exc:
                with self.connection() as db:
                    retry=min(21600,60*2**min(9,row['failures']))
                    db.execute("""UPDATE subs SET state=?,next_attempt=?,failures=failures+1
                                  WHERE token=? AND state=?""",(state,now+retry,token,lock))
                print('邮件暂未送达，将重试',type(exc).__name__,file=sys.stderr)
            else:
                with self.connection() as db:
                    db.execute("""UPDATE subs SET state=?,next_attempt=0,failures=0,notified=?
                                  WHERE token=? AND state=?""",(target,now,token,lock))
                n+=1
        return n

    def __call__(self,env,start):
        method=env['REQUEST_METHOD']
        path=env['PATH_INFO']
        status='200 OK'
        mime='application/json; charset=utf-8'
        try:
            if path=='/api/community' and method=='POST':
                check(env.get('HTTP_X_ARCHIVE_REQUEST')=='1' and
                      env.get('CONTENT_TYPE','').split(';')[0]=='application/json','无效的请求类型。')
                if env.get('HTTP_ORIGIN') and self.base:
                    check(env['HTTP_ORIGIN']==self.base,'请求域名不符。')
                length=int(env.get('CONTENT_LENGTH') or 0)
                check(0<length<=4096,'请求长度无效。')
                arg=json.loads(env['wsgi.input'].read(length))
                check(isinstance(arg,dict),'请求无效。')
                result=self.act(arg,env.get('REMOTE_ADDR','local'))
                body=json.dumps(result,ensure_ascii=False).encode()
            elif method=='GET' and (path=='/' or path[1:] in STATIC):
                key=path[1:] or 'index.html'
                resource=DIST/key
                if key=='daily.js' and os.getenv('DAILY_FILE'):
                    published=Path(os.environ['DAILY_FILE'])
                    if published.is_file():
                        resource=published
                body=resource.read_bytes()
                mime=STATIC[key]
            else:
                status='404 Not Found'
                body=b'{}'
        except (ValueError,TypeError,KeyError,OverflowError) as exc:
            status='400 Bad Request'
            body=json.dumps({'error':str(exc) if type(exc)==ValueError and str(exc).endswith('。') else '请求无效。'}).encode()
        except Exception as exc:
            status='503 Service Unavailable'
            print('Service error:',type(exc).__name__,file=sys.stderr)
            body=b'{}'
        start(status,[('Content-Type',mime),('Cache-Control','no-store'),('Content-Length',str(len(body))),
                      ('Referrer-Policy','no-referrer'),('X-Content-Type-Options','nosniff'),
                      ('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")])
        return [body]

class Quiet(WSGIRequestHandler):
    def log_message(self,*args):
        pass

def run_worker(app):
    while True:
        try:
            app.tick()
        except Exception as exc:
            print('通知任务失败',type(exc).__name__,file=sys.stderr)
        time.sleep(30)

def create_app():
    return Community()

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode',nargs='?',default='serve',choices=['serve','worker','once'])
    parser.add_argument('--port',type=int,default=8765)
    parser.add_argument('--host',default='127.0.0.1')
    parser.add_argument('--open',action='store_true',help='Open the local website in the browser')
    args=parser.parse_args()
    app=create_app()
    if args.mode!='serve' and not app.send:
        sys.exit('尚未配置 PUBLIC_URL 与 SMTP，无法启动邮件工作进程。')
    if args.mode=='once':print('已处理邮件',app.tick())
    elif args.mode=='worker':run_worker(app)
    else:
        if app.send:
            threading.Thread(target=run_worker,args=(app,),daemon=True).start()
        with make_server(args.host,args.port,app,handler_class=Quiet) as server:
            print('http://'+args.host+':'+str(server.server_port)+'/',flush=True)
            print('邮件已配置' if app.send else '未配置邮件，页面提供日历提醒。',flush=True)
            if args.open and args.host in ('localhost','127.0.0.1'):
                import webbrowser
                webbrowser.open('http://'+args.host+':'+str(server.server_port)+'/')
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
