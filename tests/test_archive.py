import copy
import json
import sqlite3
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
import archive as a
import collectors as c


class Pipeline(unittest.TestCase):
    def setUp(self):
        self.tmp=TemporaryDirectory()
        self.path=Path(self.tmp.name)
        self.db=a.connect(self.path/'db')
        self.seed=a.read(a.BASE/'data/archive.json')
        self.rows=a.read(a.BASE/'examples/inbox.json')
        self.form=a.read(a.BASE/'examples/approved.json')

    def tearDown(self):
        self.db.close()
        self.tmp.cleanup()

    def test_seed(self):
        self.assertEqual(a.snapshot(self.db),self.seed)
        self.assertTrue(all(s['url'].startswith('https://') for s in self.seed['sources'].values()))

    def test_merge(self):
        self.assertEqual(a.intake(self.db,self.rows),1)
        self.rows[0]['url']+='?utm_source=rss'
        self.assertEqual(a.intake(self.db,self.rows),0)
        self.assertEqual(a.draft(self.db,1)['source'],self.form['source'])
        self.assertEqual(a.snapshot(self.db),self.seed)
        a.approve(self.db,self.form,'原出处一致')
        self.assertEqual(a.intake(self.db,self.rows),0)
        self.assertEqual(len(a.snapshot(self.db)['claims']),len(self.seed['claims'])+1)
        with self.assertRaises(ValueError):
            a.approve(self.db,self.form,'重复')
        d=copy.deepcopy(self.form['claims'][0])
        d['title']='测试修改'
        a.change(self.db,d['id'],'修正文字',d)
        self.assertEqual(a.snapshot(self.db)['claims'][-1]['title'],d['title'])
        a.change(self.db,d['id'],'测试撤稿')
        self.assertEqual(a.snapshot(self.db)['claims'],self.seed['claims'])

    def test_roster_and_evidence(self):
        with self.assertRaises(ValueError):
            a.validate_source('other',dict(self.form['source'],author='名录外评论者'))
        d=copy.deepcopy(self.seed['claims'][0])
        s=self.seed['sources'][d['source']]
        d['evidence']['url']=s['url']
        with self.assertRaises(ValueError):
            a.validate_claim(d,s)
        d['evidence']['url']='https://example.com/proof'
        d['type']='概率预测'
        with self.assertRaises(ValueError):
            a.validate_claim(d,s)
        d['type']='个人预测'
        d['years']=[2200,2201]
        d['evidence']['verdict']='到期未实现'
        with self.assertRaises(ValueError):
            a.validate_claim(d,s)

    def test_rollback(self):
        a.intake(self.db,self.rows)
        self.form['claims'][0]['related']=['unknown-key']
        with self.assertRaises(ValueError):
            a.approve(self.db,self.form,'测试未完成的关联')
        self.assertEqual(a.snapshot(self.db),self.seed)
        self.assertEqual(a.draft(self.db,1)['inbox'],1)

    def test_reject_invalid(self):
        for field,bad in [('url','http://unsafe.invalid'),('published','2024-13'),
                          ('published','2026-02-29'),('indirect',True),('access_token','bad')]:
            s=dict(self.form['source']);s[field]=bad
            with self.assertRaises(ValueError):
                a.validate_source('check',s)
        for field,bad in [('years',[2024,2023]),('years',[2022,2027]),('title',''),
                          ('id','"><img>'),('evidence',{'verdict':'有据支持'})]:
            d=dict(self.form['claims'][0]);d[field]=bad
            with self.assertRaises(ValueError):
                a.validate_claim(d,self.form['source'])

    def test_links(self):
        self.assertNotEqual(c.canonical('https://weibo.com/p?id=123'),c.canonical('https://weibo.com/p?id=124'))
        self.assertEqual(c.canonical('https://a.example/x/?utm_content=test'), 'https://a.example/x')
        with self.assertRaises(ValueError):
            c.valid_url('javascript:bad')
        with self.assertRaises(ValueError):
            c.valid_url('https://a.example@bad.example')

    def test_rss_atom(self):
        conf={'origin':'test','channel':'个人博客','url':'https://example.org/feed'}
        rss=b'<rss><channel><item><title>AI 2029</title><pubDate>Sun, 01 Feb 2026 10:10:10 GMT</pubDate><link>https://example.org/p</link></item></channel></rss>'
        atom=b'<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>AI</title><updated>2026-01-01T13:00:00Z</updated><link href="/other"/></entry></feed>'
        rows=list(c.parse_feed(rss,conf))+list(c.parse_feed(atom,conf))
        self.assertEqual(rows[0]['published'],'2026-02-01')
        self.assertEqual(rows[1]['published'],'')
        self.assertEqual(a.intake(self.db,rows,True),1)
        with self.assertRaises(ValueError):
            list(c.parse_feed(b'<!DOCTYPE f><feed/>',conf))

    def test_malformed_item_isolated(self):
        conf={'origin':'test','channel':'个人博客','url':'https://example.org/feed'}
        xml=b'<rss><channel><item><link>https://example.org/fail</link><pubDate>wrong</pubDate></item><item><link>https://example.org/pass</link><pubDate>2026-12-18</pubDate></item></channel></rss>'
        rows=list(c.parse_feed(xml,conf))
        self.assertEqual([r['url'] for r in rows],['https://example.org/pass'])

    def test_social(self):
        x={'data':[dict(author_id='1',id='12',text='AGI 2027',created_at='2025-02-02T00:00:00Z')],
           'includes':{'users':[{'id':'1','username':'test'}]}}
        xs=list(c.parse_x(x,dict(channel='X',origin='X')))[0]
        self.assertEqual(xs['url'],'https://x.com/test/status/12')
        one={'data':dict(author='test',created_utc=1704067200,permalink='/r/abc/test',title='forecast')}
        red=list(c.parse_reddit({'data':{'children':[one]}},dict(channel='Reddit',origin='test')))[0]
        self.assertEqual(red['published'],'2024-01-01')
        wb={'statuses':[dict(idstr='1234567',text='预测',user=dict(screen_name='测试'),created_at='Tue Oct 13 12:56:00 +0800 2026')]}
        self.assertTrue(list(c.weibo_export(wb))[0]['url'].endswith('1234567'))

    def test_network_failure_isolation(self):
        path=self.path/'feeds.json'
        a.write(path,json.dumps([{'origin':'failed'},{'origin':'ok'}]))
        self.rows[0]['excerpt']='未来'
        with patch.object(a,'fetch',side_effect=[TimeoutError(),self.rows]):
            self.assertEqual(a.collect(self.db,path),2)
        self.assertEqual(a.draft(self.db,1)['inbox'],1)

    def test_public_export(self):
        self.rows[0]['excerpt']='private-payload'
        a.intake(self.db,self.rows)
        data=a.snapshot(self.db)
        data['claims'][0]['title']='</script><script>test</script>'
        a.bundle(data,self.path)
        s=(self.path/'archive.js').read_text('utf-8')
        self.assertNotIn('</script>',s)
        self.assertNotIn('private-payload',s)
        self.assertEqual(json.loads(s.split('=',1)[1].rstrip(';\n')),data)

    def test_reference_integrity(self):
        with self.assertRaises(ValueError):
            a.change(self.db,'race-ending','仍有引用时不得删除')
        self.assertEqual(a.snapshot(self.db),self.seed)


if __name__=='__main__':
    unittest.main()
