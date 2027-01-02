"""Tiny teaching service. Loopback ONLY, disposable SQLite, no auth or production deployment.
Run --serve for optional local k6. The benchmark starts its own ephemeral server.
"""
import argparse, json, sqlite3, hashlib, tempfile, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from http import HTTPStatus

def initialize(path):
    with sqlite3.connect(path) as db:
        db.executescript("""
CREATE TABLE IF NOT EXISTS sessions(id INTEGER PRIMARY KEY, idem TEXT UNIQUE NOT NULL,
    fingerprint TEXT NOT NULL, topic TEXT NOT NULL, state TEXT NOT NULL CHECK(state IN ('CREATED','COMPLETED')));
CREATE TABLE IF NOT EXISTS outbox(event_id TEXT PRIMARY KEY, session_id INTEGER NOT NULL REFERENCES sessions(id));
""")
def create(path,key,topic):
    fingerprint=hashlib.sha256(topic.encode()).hexdigest()
    with sqlite3.connect(path,timeout=5) as db:
        db.execute('BEGIN IMMEDIATE')
        p=db.execute('SELECT id,fingerprint,state FROM sessions WHERE idem=?',(key,)).fetchone()
        if p:
            if p[1]!=fingerprint:return 409,{'error':'idempotency_conflict'}
            return 200,{'id':p[0],'state':p[2],'replayed':True}
        id_=db.execute('INSERT INTO sessions(idem,fingerprint,topic,state) VALUES(?,?,?,?)',
                        (key,fingerprint,topic,'CREATED')).lastrowid
        return 201,{'id':id_,'state':'CREATED','replayed':False}
def complete(path,id_,fault=False):
    if fault:return 503,{'error':'simulated_dependency_unavailable','retryable':True}
    with sqlite3.connect(path,timeout=5) as db:
        db.execute('PRAGMA foreign_keys=ON');db.execute('BEGIN IMMEDIATE')
        r=db.execute('SELECT state FROM sessions WHERE id=?',(id_,)).fetchone()
        if not r:return 404,{'error':'not_found'}
        if r[0]=='COMPLETED':return 200,{'id':id_,'state':'COMPLETED','replayed':True}
        db.execute("UPDATE sessions SET state='COMPLETED' WHERE id=? AND state='CREATED'",(id_,))
        db.execute('INSERT INTO outbox VALUES (?,?)',(f'session-{id_}-completed',id_))
        return 200,{'id':id_,'state':'COMPLETED','replayed':False}
def read_session(path,id_):
    with sqlite3.connect(path) as db:
        r=db.execute('SELECT id,topic,state FROM sessions WHERE id=?',(id_,)).fetchone()
    return (200,dict(zip(('id','topic','state'),r))) if r else (404,{'error':'not_found'})
def new_server(path,port=0):
    initialize(path)
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):pass
        def send_json(self,code,body):
            raw=json.dumps(body).encode();self.send_response(code)
            self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(raw)))
            self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(raw)
        def parse_body(self):
            try:n=int(self.headers.get('Content-Length','0'))
            except ValueError:raise ValueError('invalid content length')
            if not 0<n<=4096:raise ValueError('body must be 1..4096 bytes')
            d=json.loads(self.rfile.read(n))
            if not isinstance(d,dict):raise ValueError('JSON object required')
            return d
        def do_GET(self):
            if self.path=='/health':self.send_json(200,{'status':'ok'});return
            p=self.path.split('/')
            if len(p)==3 and p[1]=='sessions' and p[2].isascii() and p[2].isdigit():
                self.send_json(*read_session(path,int(p[2])));return
            self.send_json(404,{'error':'not_found'})
        def do_POST(self):
            try:
                data=self.parse_body()
                if self.path=='/sessions':
                    key=self.headers.get('Idempotency-Key','');topic=data.get('topic')
                    if not key or len(key)>80 or not isinstance(topic,str) or not 1<=len(topic)<=80:raise ValueError('invalid topic or key')
                    self.send_json(*create(path,key,topic));return
                p=self.path.split('/')
                if len(p)==4 and p[1]=='sessions' and p[2].isascii() and p[2].isdigit() and p[3]=='complete':
                    fault=data.get('simulate_failure',False)
                    if not isinstance(fault,bool):raise ValueError('invalid simulated fault flag')
                    self.send_json(*complete(path,int(p[2]),fault));return
                self.send_json(404,{'error':'not_found'})
            except (ValueError,TypeError,UnicodeError):self.send_json(400,{'error':'invalid_request'})
            except sqlite3.OperationalError:self.send_json(503,{'error':'database_temporarily_unavailable'})
    return ThreadingHTTPServer(('127.0.0.1',port),Handler)
def start(path,port=0):
    server=new_server(path,port);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    return server,thread
def stop(server,thread):
    server.shutdown();server.server_close();thread.join(timeout=5)

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--serve',action='store_true');a=p.parse_args()
    if not a.serve:p.error('use --serve (loopback demo) or run lab/benchmark.py')
    with tempfile.TemporaryDirectory() as d:
        s=new_server(Path(d)/'demo.sqlite',8765)
        print('Teaching service: http://127.0.0.1:8765 ; temporary DB; Ctrl+C to stop',flush=True)
        try:s.serve_forever()
        except KeyboardInterrupt:pass
        finally:s.server_close()
