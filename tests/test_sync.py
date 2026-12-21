import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from sync_pages import sync, PREFIX
from social_links import append_social
from datetime import date

class SyncTest(unittest.TestCase):
    def test_sync(self):
        now='2026-01-01T12:00+08:00'
        o=dict(checked=now,lastSuccess=now,sources=[dict(origin='OpenAI',ok=True)],items=[])
        def raw():return (PREFIX+json.dumps(o)+';').encode()
        with tempfile.TemporaryDirectory() as t:
            p=Path(t)/'daily.js'
            sync(raw(),p)
            before=p.read_bytes()
            with self.assertRaises(ValueError):sync(raw()+b'alert(1);',p)
            o['items']=[dict(origin='OpenAI',url='https://example.com/',title='AI',forecast=True,published='2026-01-01')]
            with self.assertRaises(ValueError):sync(raw(),p)
            self.assertEqual(before,p.read_bytes())

    @patch.dict('os.environ',{'X_BEARER_TOKEN':'mock','REDDIT_ACCESS_TOKEN':'mock','REDDIT_USER_AGENT':'mock'})
    def test_links_only(self):
        o=dict(items=[],sources=[])
        def get(c):
            x=c['kind']=='x'
            return [dict(author='@sama' if x else 'u/OpenAI',published='2026-01-01',
                         url='https://x.com/sama/status/123' if x else 'https://www.reddit.com/r/ChatGPT/comments/test/post/',
                         document='AGI by 2030',excerpt='private')]
        append_social(o,[dict(kind='x'),dict(kind='reddit')],date(2026,1,2),get)
        self.assertEqual(len(o['items']),2)
        self.assertNotIn('private',str(o))
        self.assertNotIn('2030',str(o))
