"""Exercise two isolated Chromium profiles on loopback, with a simulated mailbox."""
import datetime as dt
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import threading
import time
from wsgiref.simple_server import make_server

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import server

def run(tmp):
    out=Path(tmp)
    now=[dt.datetime(2030,5,27,10,tzinfo=server.ZONE)]
    sent=[]
    def local_inbox(to,subject,body):
        assert to=='reader@example.com'
        sent.append(body)
        item=out/('letter'+str(len(sent)))
        item.with_suffix('.tmp').write_text(body,'utf8')
        item.with_suffix('.tmp').replace(item)
    app=server.Community(out/'test.db',send=local_inbox,clock=lambda:now[0])
    with make_server('127.0.0.1',0,app,handler_class=server.Quiet) as http:
        app.base='http://127.0.0.1:'+str(http.server_port)
        threading.Thread(target=http.serve_forever,daemon=True).start()
        proc=subprocess.Popen(['node',str(Path(__file__).with_name('live.cjs')),app.base,tmp])
        try:
            start=time.monotonic()
            while proc.poll() is None:
                if time.monotonic()-start>60:raise TimeoutError()
                if (out/'advance').exists():now[0]=dt.datetime(2030,5,29,9,tzinfo=server.ZONE)
                app.tick()
                time.sleep(.1)
            if proc.returncode:raise RuntimeError('browser test failed')
            assert len(sent)==2 and '你到期前的选择：相信' in sent[-1]
            with app.connection() as db:
                assert not db.execute('SELECT 1 FROM subs').fetchone()
                assert db.execute('SELECT COUNT(*) FROM votes').fetchone()[0]==3
        finally:
            if proc.poll() is None:proc.kill()
            http.shutdown()
if __name__=='__main__':
    with TemporaryDirectory() as tmp:
        run(tmp)
