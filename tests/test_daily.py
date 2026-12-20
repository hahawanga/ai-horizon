import datetime as dt
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
import archive
import daily


class DailyTests(unittest.TestCase):
    def setUp(self):
        tmp=TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root=Path(tmp.name)
        self.db=archive.connect(root/'editor.db')
        self.addCleanup(self.db.close)
        self.out=root/'public'
        self.history=root/'cache.json'
        self.now=dt.datetime(2026,12,20,8,tzinfo=daily.ZONE)
        self.feed={'origin':'OpenAI','kind':'feed','channel':'前沿实验室'}
        self.row=dict(url='https://openai.com/index/test/?utm_source=feed',origin='OpenAI',
                      published='2026-12-19',document='New AI tools',excerpt='AGI SECRET-TEXT',
                      channel='前沿实验室',author='Not an approved author')
    def run_job(self, rows):
        def source(conf):
            if rows is None:raise TimeoutError()
            return rows
        with patch('builtins.print'):
            return daily.refresh(self.db,[self.feed],self.out,self.history,self.now,source,wait=lambda _:None)
    def test_separate_private_material_and_deduplication(self):
        before=archive.snapshot(self.db)
        result=self.run_job([self.row,self.row])
        self.assertEqual(len(result['items']),1)
        self.assertEqual(result['items'][0]['url'],'https://openai.com/index/test')
        self.assertEqual(self.db.execute('SELECT count(*) FROM inbox').fetchone()[0],1)
        self.assertEqual(before,archive.snapshot(self.db))
        js=(self.out/'daily.js').read_text('utf8')
        self.assertNotIn('SECRET-TEXT',js)
        self.assertNotIn('approved author',js)
        self.assertEqual(result,json.loads(js.split('=',1)[1].strip(';\n')))
    def test_cache_and_expiration(self):
        result=self.run_job([self.row])
        self.now+=dt.timedelta(days=1)
        failed=self.run_job(None)
        self.assertEqual(failed['lastSuccess'],result['checked'])
        self.assertFalse(failed['sources'][0]['ok'])
        self.assertEqual(result['items'],failed['items'])
        self.now+=dt.timedelta(days=90)
        self.assertEqual(self.run_job(None)['items'],[])
    def test_allowlist_dates_and_html(self):
        rows=[dict(self.row,**item) for item in
              [dict(url='https://example.com/'),dict(published=''),
               dict(published='2099-01-01'),dict(document='</script><script>alert(1)'),
               dict(url='https://openai.com.fake.example.org/'),dict(published='2025-01-01')]]
        self.assertEqual(self.run_job(rows)['items'],[])
    def test_retry(self):
        with patch('builtins.print'),patch('daily.fetch',side_effect=[TimeoutError(),[self.row]]) as getter:
            waits=[]
            response=daily.get_batch(self.feed,getter,waits.append)
            self.assertEqual(response,[self.row])
            self.assertEqual(waits,[3])

    def test_secondary_google_feed(self):
        google=dict(self.feed,origin='Google DeepMind')
        verified=dict(self.row,url='https://blog.google/innovation-and-ai/models-and-research/google-deepmind/ai-a/')
        with patch('builtins.print'),patch('daily.fetch',side_effect=[ValueError(),ValueError(),[verified,self.row]]) as getter:
            self.assertEqual(daily.get_batch(google,getter,lambda seconds:None),[verified])

    def test_topic_and_priority(self):
        regular=dict(self.row,url='https://openai.com/index/newer',document='AI research',published='2026-12-20')
        other=dict(self.row,url='https://openai.com/index/off',document='Dataset calendar',excerpt='AI will change')
        predicted=dict(self.row,excerpt='AI will change in the next three years')
        data=self.run_job([regular,other,predicted])
        self.assertEqual([i['forecast'] for i in data['items']],[True,False])
        self.assertEqual(data['items'],self.run_job(None)['items'])
        agenda=dict(self.row,document='Shape the future of AI',excerpt='')
        self.assertFalse(daily.public_link(agenda,'OpenAI',self.now.date())['forecast'])
        article=dict(agenda,url='https://openai.com/index/enterprise-ai-in-2027')
        self.assertTrue(daily.public_link(article,'OpenAI',self.now.date())['forecast'])

    def test_unverified_social_never_public(self):
        self.feed.update(kind='x',origin='X')
        self.assertFalse(self.run_job([self.row])['items'])
