"""Run with python -m unittest discover -s tests. No external mail or network."""
import datetime as dt
from io import BytesIO
import json
import os
from pathlib import Path
import re
import tempfile
import unittest
from unittest.mock import patch
import server

class CommunityTests(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path=Path(tmp.name)/'test.db'
        self.mail=[]
        self.data=server.load_archive()
        self.cid='junior-jobs'
        self.d=next(d for d in self.data['claims'] if d['id']==self.cid)
        self.at=dt.datetime(2030,5,27,10,tzinfo=server.ZONE)
        self.site='https://demo.example.com'
        self.app=server.Community(self.path,lambda *args:self.mail.append(args),self.site,
                                  lambda:self.data,lambda:self.at)
    def request(self,action,visitor='a',**kw):
        return self.app.act({'action':action,'visitor':visitor*32,'id':self.cid,**kw})
    def vote(self,choice,visitor='a',poll='belief'):
        return self.request('vote',visitor,choice=choice,poll=poll)['totals'][self.cid][poll]
    def sub(self):
        return self.request('subscribe',email='Reader@EXAMPLE.COM ',consent=True)
    def token(self):
        self.sub()
        self.assertEqual(self.app.tick(),1)
        self.assertEqual(self.mail[0][0],'reader@example.com')
        return re.search(r'#confirm/([\w-]+)',self.mail[0][2])[1]
    def test_votes_are_independent_and_reversible(self):
        self.assertEqual(self.vote('yes'),{'yes':1,'mine':'yes'})
        self.assertEqual(self.vote('yes'),{'yes':1,'mine':'yes'})
        self.assertEqual(self.vote('no','b'),{'yes':1,'no':1,'mine':'no'})
        self.assertEqual(self.vote('no'),{'no':2,'mine':'no'})
        self.assertNotIn('mine',self.request('state','c')['totals'][self.cid]['belief'])
        with self.assertRaises(ValueError):self.vote('met',poll='review')
        with self.assertRaises(ValueError):self.vote('met')
        with self.assertRaises(ValueError):self.request('vote',id='unknown',poll='belief',choice='yes')
    def test_due_mail_followup_and_review(self):
        self.vote('yes')
        self.vote('no')
        token=self.token()
        self.request('confirm','c',token=token)
        self.sub()
        self.at=dt.datetime(2030,5,29,8,59,tzinfo=server.ZONE)
        self.assertEqual(self.app.tick(),0)
        self.assertEqual(self.vote('yes')['mine'],'yes')
        self.assertEqual(self.vote('part',poll='review')['mine'],'part')
        self.at+=dt.timedelta(minutes=1)
        self.assertEqual(self.app.tick(),1)
        body=self.mail[-1][2]
        for s in ('到期前的选择：不相信','到期待核验',self.d['check'],self.d['summary'],'复核日 2030-05-28',self.site+'/#claim/'+self.cid,'#unsubscribe/'+token):
            self.assertIn(s,body)
        self.assertEqual(self.app.tick(),0)
        self.d['evidence']=dict(verdict='已实现',note='演练记录',url='https://example.com/proof')
        self.at+=dt.timedelta(days=3)
        self.assertEqual(self.app.tick(),1)
        self.assertIn('编辑核验：已实现',self.mail[-1][2])
        self.assertIn('https://example.com/proof',self.mail[-1][2])
        self.assertEqual(self.app.tick(),0)
        self.assertEqual(len(self.mail),3)
        self.at+=dt.timedelta(days=31)
        self.app.tick()
        with self.app.connection() as db:
            self.assertEqual(db.execute('SELECT COUNT(*) FROM subs').fetchone()[0],0)
    def test_expiry_no_implicit_opt_in(self):
        token=self.token()
        self.at+=dt.timedelta(days=2)
        with self.assertRaises(ValueError):self.request('confirm',token=token)
        self.assertEqual(self.app.tick(),0)
        self.assertEqual(len(self.mail),1)
        with self.assertRaises(ValueError):self.sub()
    def test_explicit_unsubscribe(self):
        token=self.token()
        self.request('confirm',token=token)
        self.request('unsubscribe','c',token=token)
        with self.assertRaises(ValueError):self.request('confirm',token=token)
        self.at+=dt.timedelta(days=4)
        self.assertEqual(self.app.tick(),0)
        with self.app.connection() as db:
            self.assertFalse(db.execute('SELECT email FROM subs').fetchall())
    def test_mail_disabled_and_consent(self):
        with patch.dict(os.environ,{},clear=True):
            plain=server.Community(self.path)
            self.assertFalse(plain.act(dict(visitor='a'*32,action='state'))['mail'])
            with self.assertRaises(ValueError):
                plain.act(dict(visitor='a'*32,action='subscribe',consent=True,id=self.cid,email='a@example.com'))
        for consent,email in [(True,'q'),(True,'a@b.cn\nx'),(False,'a@b.cn'),(1,'a@b.cn')]:
            with self.assertRaises(ValueError):
                self.request('subscribe',email=email,consent=consent)
        self.assertEqual(self.app.tick(),0)
        with self.assertRaises(ValueError):
            self.request('subscribe',id='gpt-five',email='a@b.cn',consent=True)
    def test_retry_and_known_outcome(self):
        self.sub()
        with patch.object(self.app,'send',side_effect=OSError('mock offline')),patch('sys.stderr'):
            self.assertEqual(self.app.tick(),0)
        self.assertEqual(self.app.tick(),0)
        self.at+=dt.timedelta(minutes=1)
        self.assertEqual(self.app.tick(),1)
        token=re.search(r'#confirm/([\w-]+)',self.mail[0][2])[1]
        self.request('confirm',token=token)
        self.at+=dt.timedelta(days=3)
        self.d['evidence']=dict(verdict='到期未实现',note='演练',url='https://example.com/proof')
        self.assertEqual(self.app.tick(),1)
        self.assertIn('到期未实现',self.mail[1][2])
        self.assertEqual(self.app.tick(),0)
    def test_deadlines(self):
        self.assertIsNone(server.cutoff({'years':None}))
        self.assertEqual(server.cutoff({'years':[2033,2035]}).isoformat(),'2036-01-01T00:00:00+08:00')
        self.assertEqual(server.cutoff(self.d).isoformat(),'2030-05-29T00:00:00+08:00')
    def test_http_boundary(self):
        def send(path,method='GET',origin=None,tag='1'):
            payload=json.dumps({'visitor':'a'*32,'action':'state'}).encode()
            env={'REQUEST_METHOD':method,'PATH_INFO':path,'CONTENT_TYPE':'application/json',
                 'CONTENT_LENGTH':str(len(payload)),'wsgi.input':BytesIO(payload),
                 'HTTP_ORIGIN':origin or self.site,'HTTP_X_ARCHIVE_REQUEST':tag}
            statuses=[]
            result=b''.join(self.app(env,lambda status,headers:statuses.append(status)))
            return int(statuses[0][:3]),result
        self.assertEqual(send('/')[0],200)
        with patch.dict(os.environ,{'DAILY_FILE':str(self.path.with_suffix('.js'))}):
            self.assertEqual(send('/daily.js')[0],200)
            self.path.with_suffix('.js').write_text('window.DAILY={};','utf8')
            self.assertEqual(send('/daily.js'),(200,b'window.DAILY={};'))
        for path in ['/runtime/community.db','/.env','/../server.py','/api/community']:
            self.assertEqual(send(path)[0],404)
        for origin,header in [('https://other.example','1'),(self.site,'')]:
            self.assertEqual(send('/api/community','POST',origin,header)[0],400)
        self.sub()
        code,body=send('/api/community','POST')
        self.assertEqual(code,200)
        self.assertTrue(json.loads(body)['mail'])
        self.assertNotIn(b'reader@',body)
