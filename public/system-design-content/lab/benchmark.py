"""Bounded actual localhost HTTP test; never accepts a URL or touches staging/production."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request,urlopen,build_opener,ProxyHandler
from urllib.error import HTTPError
import tempfile,time,json,sqlite3
from local_service import start,stop
from design_workbench import nearest_rank

def call(port,path,body=None,key=None):
    hdr={'Content-Type':'application/json'}
    if key:hdr['Idempotency-Key']=key
    req=Request(f'http://127.0.0.1:{port}{path}',
                data=json.dumps(body).encode() if body is not None else None,headers=hdr)
    begin=time.perf_counter()
    opener=build_opener(ProxyHandler({}))
    try:
        with opener.open(req,timeout=10) as r: code=r.status;data=json.load(r)
    except HTTPError as e:code=e.code;data=json.load(e)
    return code,data,(time.perf_counter()-begin)*1000

def run():
    with tempfile.TemporaryDirectory() as d:
        path=Path(d)/'service.sqlite'
        server,thread=start(path);port=server.server_port
        try:
            code,body,_=call(port,'/sessions',{'topic':'design'},'reference')
            assert code==201;id_=body['id']
            replay,replay_body,_=call(port,'/sessions',{'topic':'design'},'reference')
            conflict,_,_=call(port,'/sessions',{'topic':'different'},'reference')
            failure,_,_=call(port,f'/sessions/{id_}/complete',{'simulate_failure':True})
            _,before,_=call(port,f'/sessions/{id_}')
            recovered,result,_=call(port,f'/sessions/{id_}/complete',{})
            repeated,repeat_body,_=call(port,f'/sessions/{id_}/complete',{})
            assert replay==200 and replay_body['id']==id_
            assert conflict==409 and failure==503 and before['state']=='CREATED'
            assert recovered==200 and result['state']=='COMPLETED' and repeated==200 and repeat_body['replayed']
            begin=time.perf_counter()
            with ThreadPoolExecutor(max_workers=4) as pool:
                samples=list(pool.map(lambda i:call(port,'/sessions',{'topic':'design'},f'load-{i}'),range(40)))
            elapsed=time.perf_counter()-begin
            codes=[x[0] for x in samples];times=[x[2] for x in samples]
            assert codes==[201]*40
        finally:stop(server,thread)
        # Restart server against same temporary SQLite file; actual persistence across server instances.
        server,thread=start(path);port=server.server_port
        try:read_code,persisted,_=call(port,f'/sessions/{id_}')
        finally:stop(server,thread)
        assert read_code==200 and persisted['state']=='COMPLETED'
        with sqlite3.connect(path) as db:
            rows=db.execute('SELECT COUNT(*) FROM sessions').fetchone()[0]
            outbox=db.execute('SELECT COUNT(*) FROM outbox').fetchone()[0]
        assert rows==41 and outbox==1
        return {'scope':'measured locally only; not a production capacity benchmark','load':{'requests':40,'concurrency':4,'http_201':codes.count(201),
            'elapsed_s':round(elapsed,4),'observed_rps':round(40/elapsed,2),'p50_ms':round(nearest_rank(times,.5),3),'p95_ms':round(nearest_rank(times,.95),3)},
            'fault':{'initial_create':201,'replay':replay,'conflicting_payload':conflict,'simulated_dependency_failure':failure,'state_after_failure':before['state'],
            'recovery':recovered,'repeat_complete':repeated,'state_after_restart':persisted['state'],'session_rows':rows,'outbox_rows':outbox}}
if __name__=='__main__':print(json.dumps(run(),indent=2))
