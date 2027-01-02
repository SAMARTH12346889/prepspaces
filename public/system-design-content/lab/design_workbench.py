"""Deterministic instructional models, not distributed-system measurements.
Python 3 stdlib. No network activity. Each fixture documents fixed assumptions."""
import argparse, json, math, itertools, hashlib, bisect

def capacity(dau=250_000, requests=60, peak_multiplier=6, kib=20, tested_rps=250, target=.65):
    daily=dau*requests
    peak=daily/86400*peak_multiplier
    per=tested_rps*target
    if per<=0 or daily<0 or peak_multiplier<0: raise ValueError("invalid workload")
    active=math.ceil(peak/per)
    return dict(daily_requests=daily,average_rps=daily/86400,peak_rps=peak,
                daily_gib=daily*kib/2**20,peak_mib_s=peak*kib/1024,
                instance_safe_rps=per,active_instances=active,n_plus_one=active+1,
                remaining_capacity_if_one_fails=active*per)

def little_law(rate,seconds):
    if min(rate,seconds)<0:raise ValueError('nonnegative inputs required')
    return rate*seconds

def fanout(n=10,fast_probability=.99):
    return dict(branches=n,per_branch_fast=fast_probability,all_fast=fast_probability**n,
                at_least_one_slow=1-fast_probability**n)

def nearest_rank(samples,p):
    if not samples or not 0<p<=1: raise ValueError("require samples and 0<p<=1")
    return sorted(samples)[math.ceil(p*len(samples))-1]

def queue_model(arrivals=(4,5,1,0,0),capacity=5,service=3):
    q=0;rows=[]
    for tick,a in enumerate(arrivals):
        accepted=min(a,capacity-q); dropped=a-accepted;q+=accepted
        completed=min(service,q);q-=completed
        rows.append(dict(tick=tick,arrive=a,accepted=accepted,rejected=dropped,completed=completed,queued=q))
    return dict(rows=rows,arrived=sum(arrivals),completed=sum(x['completed'] for x in rows),
                rejected=sum(x['rejected'] for x in rows),remaining=q)

def bucket(events=(0,0,0,0,0,.5,1,1,2),burst=3,rate=2):
    tokens=float(burst);last=0;rows=[]
    for t in events:
        if t<last:raise ValueError('events must be sorted')
        tokens=min(burst,tokens+(t-last)*rate)
        accept=tokens>=1
        if accept: tokens-=1
        rows.append(dict(time=t,accepted=accept,tokens_after=tokens));last=t
    return dict(rows=rows,accepted=sum(x['accepted'] for x in rows),rejected=sum(not x['accepted'] for x in rows))

def cache_race():
    # Compare a stale-fill race and a version-aware conditional cache update.
    read_db_version=1;db_version=2;cached_version=read_db_version
    safe_version=None
    if read_db_version==db_version:safe_version=read_db_version
    # An explicit next read fetches the current authoritative version.
    safe_version=db_version if safe_version is None else safe_version
    return dict(database_version=db_version,naive_cached_version=cached_version,conditional_cached_version=safe_version)

def h(s):return int.from_bytes(hashlib.sha256(s.encode()).digest()[:8],'big')
def ring_owner(key,nodes,vnodes=64):
    ring=sorted((h(f'{node}:{i}'),node) for node in nodes for i in range(vnodes))
    index=bisect.bisect_left(ring,(h(key),''))
    return ring[index%len(ring)][1]
def sharding():
    keys=[f'obj-{i}' for i in range(1000)];old=['A','B','C'];new=old+['D']
    mod=sum(h(k)%3!=h(k)%4 for k in keys)
    changes=[k for k in keys if ring_owner(k,old)!=ring_owner(k,new)]
    return dict(keys=len(keys),modulo_moved=mod,ring_moved=len(changes),
                all_ring_moves_to_new=all(ring_owner(k,new)=='D' for k in changes))

def quorum(n=5,r=3,w=3):
    if not(1<=r<=n and 1<=w<=n):raise ValueError('invalid quorum')
    replicas=range(n)
    minimum=min(len(set(a)&set(b)) for a in itertools.combinations(replicas,r)
                for b in itertools.combinations(replicas,w))
    return dict(N=n,R=r,W=w,min_intersection=minimum,guaranteed_intersection=minimum>0,
                warning='Intersection alone does not establish linearizability.')

def fencing():
    latest=0;rows=[]
    for token,value in [(41,'initial'),(42,'new leader'),(41,'delayed old leader')]:
        accepted=token>=latest
        if accepted:latest=token
        rows.append(dict(token=token,description=value,accepted=accepted,last_token=latest))
    return rows

def retries():
    # 100ms deadline including attempts and backoffs; fixed fixture (not jitter).
    deadline=100; elapsed=0; attempted=[]
    for delay,duration in [(0,35),(10,35),(20,35)]:
        if elapsed+delay+duration>deadline:break
        elapsed+=delay+duration;attempted.append(elapsed)
    return dict(deadline_ms=deadline,attempts=len(attempted),completed_at_ms=attempted,remaining_ms=deadline-elapsed)

def storage():
    uploads=10000;original_mib=100;renditions_mib=60;retention=30
    return dict(uploads_per_day=uploads,object_total_mib=original_mib+renditions_mib,
                daily_gib=uploads*(original_mib+renditions_mib)/1024,
                retained_tib=uploads*(original_mib+renditions_mib)*retention/1024**2)

def recovery():
    # Last durable cross-region write t=90s; failure at 120s. Recovery t=165s.
    return dict(failure_s=120,recovery_s=165,last_recoverable_write_s=90,
                observed_rto_s=45,observed_rpo_age_s=30)

def slo(total=100_000,bad=350,objective=.999):
    budget=total*(1-objective);rate=bad/total
    return dict(total=total,bad=bad,sli=1-rate,budget=round(budget,8),
                budget_used=round(bad/budget,8),burn_rate=round(rate/(1-objective),8))

def realtime():
    conns=20_000;rate=2;bytes_=400
    return dict(connections=conns,messages_s=conns*rate,payload_bytes_s=conns*rate*bytes_,
                payload_mbit_s=conns*rate*bytes_*8/1e6, reconnects_per_s=conns/40)

def retrieval():
    relevant={'d1','d2','d3','d4'};ranked=['d2','d8','d4','d5','d1'];k=3
    hits=len(relevant&set(ranked[:k]))
    return dict(relevant=len(relevant),k=k,hits=hits,precision_at_k=hits/k,recall_at_k=hits/len(relevant))

def inference():
    # Simplified, independent measured-service-capacity assumptions.
    req=4;prompt=800;generated=200
    # 32 layers, 8 KV heads, 128 dims, 2 K/V tensors, fp16 2 bytes.
    kv_bytes_token=2*32*8*128*2
    return dict(requests_s=req,input_tokens_s=req*prompt,output_tokens_s=req*generated,
                kv_bytes_per_token=kv_bytes_token,kv_mib_per_1024_token_sequence=kv_bytes_token*1024/2**20,
                kv_gib_for_16_sequences=kv_bytes_token*1024*16/2**30)

def url_codes():
    space=62**7;writes=1000000
    # Approximate probability of at least one collision under independent uniform draws.
    return dict(space=space,writes=writes,approx_any_collision=-math.expm1(-writes*(writes-1)/(2*space)))

MODELS={'capacity':capacity,'fanout':fanout,'queue':queue_model,'bucket':bucket,'cache':cache_race,'sharding':sharding,
        'quorum':quorum,'fencing':fencing,'retries':retries,'storage':storage,'recovery':recovery,
        'slo':slo,'realtime':realtime,'retrieval':retrieval,'inference':inference,'url_codes':url_codes,
        'little_law':lambda: {'rate_per_second':800,'mean_seconds':.12,'mean_in_flight':little_law(800,.12)},
        'percentiles':lambda: {'samples_ms':[10]*95+[1000]*5,'p95_ms':nearest_rank([10]*95+[1000]*5,.95),
                                'p99_ms':nearest_rank([10]*95+[1000]*5,.99)}}

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('model',choices=['all',*MODELS]);a=p.parse_args()
    print(json.dumps({k:v() for k,v in MODELS.items()} if a.model=='all' else MODELS[a.model](),indent=2))
