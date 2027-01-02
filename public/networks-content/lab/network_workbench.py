"""Deterministic, offline networking teaching models. Python 3 standard library only."""
import argparse
import ipaddress as ip
import json
import math
import heapq
import csv
from pathlib import Path

def delay(packet_bytes, bandwidth_mbps, km, hops, queue_ms, processing_ms, speed=200_000_000):
    if packet_bytes<=0 or bandwidth_mbps<=0 or km<0 or hops<1 or min(queue_ms,processing_ms)<0 or speed<=0:
        raise ValueError("invalid link input")
    # km is total one-way path length; per-hop constant rate & per-hop overhead.
    t_tx=1000*packet_bytes*8/(bandwidth_mbps*1e6)*hops
    t_prop=1000*km*1000/speed
    total=t_tx+t_prop+hops*(queue_ms+processing_ms)
    return {'tx_ms':t_tx,'prop_ms':t_prop,'queue_ms':hops*queue_ms,'processing_ms':hops*processing_ms,'one_way_ms':total}
def bdp(rate_mbps,rtt_ms):
    if rate_mbps<=0 or rtt_ms<0: raise ValueError("invalid rate/RTT")
    return rate_mbps*1e6*rtt_ms/1000/8

def allocate(parent, requests):
    p=ip.IPv4Network(parent,strict=True)
    if not requests or any(not isinstance(v,int) or v<=0 for _,v in requests):raise ValueError("invalid request")
    if len({n for n,_ in requests})!=len(requests):raise ValueError("duplicate segment")
    cursor=int(p.network_address); limit=int(p.broadcast_address)+1; out=[]
    for name,hosts in sorted(requests,key=lambda x:-x[1]):
        size=1<<(hosts+1).bit_length() # traditional LAN reserve network+broadcast
        start=(cursor+size-1)//size*size
        if size>p.num_addresses or start+size>limit: raise ValueError("parent exhausted")
        net=ip.IPv4Network((start,32-int(math.log2(size))))
        out.append({'name':name,'requested':hosts,'cidr':str(net),'first':str(net.network_address+1),'last':str(net.broadcast_address-1),'broadcast':str(net.broadcast_address),'usable':size-2,'allocated':size})
        cursor=start+size
    return out

def lpm(destination,routes):
    addr=ip.ip_address(destination)
    candidates=[(ip.ip_network(prefix,strict=True),hop) for prefix,hop in routes]
    matches=[(p,h) for p,h in candidates if p.version==addr.version and addr in p]
    if not matches:return None
    best=max(p.prefixlen for p,h in matches)
    return sorted([{'prefix':str(p),'next_hop':h} for p,h in matches if p.prefixlen==best],key=lambda x:x['next_hop'])

def shortest(edges,source,target):
    graph={}
    for a,b,cost in edges:
        if cost<=0:raise ValueError("positive link cost required")
        graph.setdefault(a,[]).append((b,cost)); graph.setdefault(b,[]).append((a,cost))
    q=[(0,(source,),source)]; seen=set()
    while q:
        d,path,u=heapq.heappop(q)
        if u in seen:continue
        seen.add(u)
        if u==target:return {'cost':d,'path':list(path)}
        for v,w in graph.get(u,[]):
            if v not in seen:heapq.heappush(q,(d+w,path+(v,),v))
    return None

def queue(arrivals,capacity,service):
    if capacity<=0 or service<0 or any(x<0 for x in arrivals):raise ValueError("bad model input")
    q=done=dropped=0; rows=[]
    for t,a in enumerate(arrivals):
        accepted=min(a,capacity-q); dropped+=a-accepted; q+=accepted
        sent=min(q,service);done+=sent;q-=sent
        rows.append({'tick':t,'arrivals':a,'accepted':accepted,'dropped':a-accepted,'sent':sent,'queued':q})
    assert sum(arrivals)==done+dropped+q
    return {'steps':rows,'sent':done,'drop':dropped,'remaining':q}

def confusion(tp,fp,fn,tn):
    if min(tp,fp,fn,tn)<0:raise ValueError("negative count")
    return {'precision':tp/(tp+fp) if tp+fp else None,'recall':tp/(tp+fn) if tp+fn else None,'false_positive_rate':fp/(fp+tn) if fp+tn else None}

def policy(proposal,approved):
    return {'add':sorted(set(proposal)-set(approved)),'remove':sorted(set(approved)-set(proposal))}

REQ=[('Engineering',100),('Operations',50),('Support',25),('Management',12),('Transit LAN',2)]
EDGES=[('A','B',2),('A','C',5),('B','C',1),('B','D',7),('C','D',2)]
ROUTES=[('0.0.0.0/0','default'),('10.20.0.0/16','aggregate'),('10.20.16.0/20','branch'),('10.20.18.0/24','specific')]
def examples():
    return {'delay':delay(1500,100,100,2,0.4,0.1),'bdp_bytes':bdp(100,40),'vlsm':allocate('10.20.0.0/24',REQ),
            'lpm':lpm('10.20.18.45',ROUTES),'before':shortest(EDGES,'A','D'),'after':shortest([e for e in EDGES if set(e[:2])!={'B','C'}],'A','D'),
            'queue':queue([2,5,1,0,0],4,2),'detection':confusion(36,9,4,951),
            'diff':policy(['client->web:443','web->api:8443'],['client->web:443','web->db:5432'])}

def main():
    p=argparse.ArgumentParser();p.add_argument('mode',choices=['all','delay','bdp_bytes','vlsm','lpm','before','after','queue','detection','diff']);a=p.parse_args()
    result=examples();print(json.dumps(result if a.mode=='all' else result[a.mode],indent=2))
if __name__=='__main__':main()
