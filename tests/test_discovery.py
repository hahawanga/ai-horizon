import datetime as dt
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import archive
import daily
import discovery as d
import sync_pages

ID='2133665154470683001'
POST='https://x.com/eladgil/status/'+ID
BLOG='https://blog.eladgil.com/p/ai-10x-in-2027'
RANK='<h3><a href="/zh-CN/rankings/articles/overseas/'+ID+'">AI 10X acceleration in 2027</a></h3><a href="/zh-CN/u/eladgil">Elad Gil</a>'
CONF={c['origin']:c for c in archive.read(archive.BASE/'data/feeds.json')}


class DiscoveryTests(unittest.TestCase):
    def test_strict_links(self):
        for bad in ('http://x.com/eladgil/status/'+ID,POST.replace('x.com','x.com.evil.test'),
                    POST.replace('eladgil','unrelated'),POST+'/photo/1','https://x.com/sama/status/99'):
            self.assertIsNone(d.post_link(bad))
        self.assertEqual(d.post_link(POST+'?s=20'),POST)

    def test_no_quotes_from_roundups(self):
        page='<p>SECRET summary</p><a href="'+POST+'">original</a>'
        row=d.parse_digest(page.encode(),CONF['Winter Research'])[0]
        self.assertEqual(row['published'],'2026-12-17')
        self.assertNotIn('SECRET',str(row))
        self.assertIn('20:46 UTC',row['document'])

    def test_post_diversity(self):
        rows=[dict(url='https://x.com/'+u+'/status/'+str(int(ID)+i),forecast=False)
              for i,u in enumerate(['sama','gdb','gdb','gdb'])]
        self.assertEqual(daily.diverse_posts(rows,2),[rows[-1],rows[0]])
        rows[1]['forecast']=True
        self.assertEqual(daily.diverse_posts(rows,1),[rows[1]])
        with self.assertRaises(ValueError):
            d.parse_digest(b'<html>login</html>',CONF['Winter Research'])

    def test_rank(self):
        row=d.parse_digest(RANK.encode(),CONF['XWorkMind'])[0]
        self.assertEqual(row['url'],POST)
        self.assertIn('10X',row['document'])
        self.assertEqual(d.parse_digest(RANK.replace('u/eladgil','u/person').encode(),CONF['XWorkMind']),[])
        with patch('discovery.permitted',return_value=False),patch('discovery.fetch_bytes') as fetch:
            with self.assertRaises(ValueError):
                d.read_public(CONF['XWorkMind'])
            fetch.assert_not_called()

    def test_rss_post_after_preview(self):
        raw=('<rss><channel><item><title>AI news</title><pubDate>2026-12-18</pubDate>'
             '<link>https://latent.space/news/story</link><description><![CDATA['+'x'*700+
             '<a href="'+POST+'">original</a>]]></description></item></channel></rss>')
        with patch('discovery.fetch_bytes',return_value=raw.encode()):
            self.assertEqual([r['url'] for r in d.read_public(CONF['Latent Space'])],
                             ['https://latent.space/news/story',POST])

    def test_merge_cache_and_sync(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)
            db=archive.connect(':memory:')
            self.addCleanup(db.close)
            initial=archive.snapshot(db)
            def read(c):
                if c['origin']=='Winter Research':
                    return [d.post_record(POST,c)]
                if c['origin']=='XWorkMind':
                    return d.parse_digest(RANK.encode(),c)
                return [d.record(BLOG,'Elad Gil','2026-12-17','AI 10X in 2027','',c)]
            configs=[CONF[k] for k in ('Elad Gil','Winter Research','XWorkMind')]
            with patch('builtins.print'):
                result=daily.refresh(db,configs,p,p/'cache',dt.datetime(2026,12,21,tzinfo=daily.ZONE),read)
                self.assertEqual(archive.snapshot(db),initial)
                self.assertEqual(len(result['items']),1)
                item=result['items'][0]
                self.assertEqual((item['url'],item['related'],item['forecast']),(BLOG,POST,True))
                self.assertEqual(item['via'],['Winter Research','XWorkMind'])
                with patch('sync_pages.dt.datetime',wraps=dt.datetime) as clock:
                    clock.now.return_value=dt.datetime(2026,12,21,1,tzinfo=daily.ZONE)
                    daily.publish_feeds(p)
                    self.assertNotIn('Elad Gil',(p/'daily.js').read_text())
                    self.assertEqual(sync_pages.parse((p/'daily-v2.js').read_bytes()),result)
                    for key,value in [('related','https://evil.test'),('via',['unknown']),('url','https://evil.test')]:
                        bad=dict(result,items=[dict(item,**{key:value})])
                        with self.assertRaises(ValueError):
                            sync_pages.parse(('window.DAILY='+json.dumps(bad)+';').encode())
                def fail(c):
                    raise TimeoutError()
                cached=daily.refresh(db,configs,p,p/'cache',dt.datetime(2026,12,22,tzinfo=daily.ZONE),fail,lambda _:None)
                self.assertEqual(cached['items'],result['items'])
