#!/usr/bin/env python3
"""Original, standard-library, deterministic teaching models. No network or privileged operations."""
from __future__ import annotations
from collections import deque
from dataclasses import dataclass
import argparse, json

@dataclass(frozen=True)
class Job:
    name: str
    arrival: int
    burst: int
    priority: int = 0

WORKLOAD = [Job("P1",0,6,2),Job("P2",1,2,1),Job("P3",2,4,3),Job("P4",4,1,2)]

def schedule(jobs, algo, quantum=2):
    """Single core, zero context-switch cost, integer time. Lower priority number wins.
    Ties: arrival then input order; RR admits arrivals at a quantum boundary before requeue."""
    if not jobs or quantum <= 0 or any(j.arrival < 0 or j.burst <= 0 for j in jobs):
        raise ValueError("positive bursts and quantum, nonnegative arrivals, nonempty workload required")
    if len({j.name for j in jobs}) != len(jobs): raise ValueError("duplicate process names")
    if algo not in ("fcfs","sjf","srtf","priority","rr"): raise ValueError("invalid algorithm")
    order = {j.name:i for i,j in enumerate(jobs)}
    remaining = {j.name:j.burst for j in jobs}
    starts, end, timeline = {}, {}, []
    current=None; t=0; used=0; q=deque(); admitted=set()
    while len(end)<len(jobs):
        if algo=="rr":
            for j in sorted(jobs,key=lambda j:(j.arrival,order[j.name])):
                if j.arrival<=t and j.name not in admitted:
                    q.append(j); admitted.add(j.name)
            if current is not None and used >= quantum:
                q.append(current); current=None; used=0
            if current is None and q: current=q.popleft(); used=0
        else:
            available=[j for j in jobs if j.arrival<=t and remaining[j.name]>0]
            if algo in ("srtf","priority") or current is None:
                key = {"fcfs": lambda j:(j.arrival,order[j.name]),
                       "sjf": lambda j:(j.burst,j.arrival,order[j.name]),
                       "srtf": lambda j:(remaining[j.name],j.arrival,order[j.name]),
                       "priority":lambda j:(j.priority,j.arrival,order[j.name])}[algo]
                current=min(available,key=key) if available else None
        if current is None:
            timeline.append("IDLE"); t+=1; continue
        n=current.name; starts.setdefault(n,t); timeline.append(n)
        remaining[n]-=1; used+=1; t+=1
        if remaining[n]==0: end[n]=t; current=None; used=0
    rows=[]
    for j in jobs:
        tat=end[j.name]-j.arrival
        rows.append(dict(name=j.name,arrival=j.arrival,burst=j.burst,start=starts[j.name],completion=end[j.name],turnaround=tat,waiting=tat-j.burst,response=starts[j.name]-j.arrival))
    avg=lambda field: sum(r[field] for r in rows)/len(rows)
    groups=[]
    for start,n in enumerate(timeline):
        if groups and groups[-1][0]==n: groups[-1][2]=start+1
        else: groups.append([n,start,start+1])
    return dict(algorithm=algo,quantum=quantum if algo=="rr" else None,timeline=groups,
                rows=rows,total=t,turnaround=avg("turnaround"),waiting=avg("waiting"),
                response=avg("response"),throughput=len(jobs)/t,utilization=sum(j.burst for j in jobs)/t)

def replace_pages(refs,capacity,policy):
    if capacity<=0 or policy not in ("fifo","lru","optimal","clock"): raise ValueError("invalid capacity/policy")
    frames=[]; ages={}; refbits={}; hand=0; faults=0; log=[]
    for i,p in enumerate(refs):
        hit=p in frames
        if not hit:
            faults+=1
            if len(frames)<capacity: frames.append(p)
            elif policy=="fifo": frames.pop(0); frames.append(p)
            elif policy=="lru":
                victim=min(frames,key=lambda v:ages[v]); frames[frames.index(victim)]=p
            elif policy=="optimal":
                def next_use(v):
                    try: return refs.index(v,i+1)
                    except ValueError: return float("inf")
                victim=max(frames,key=next_use); frames[frames.index(victim)]=p
            else:
                while refbits[frames[hand]]:
                    refbits[frames[hand]]=False; hand=(hand+1)%capacity
                frames[hand]=p; hand=(hand+1)%capacity
        ages[p]=i; refbits[p]=True
        log.append(dict(page=p,hit=hit,frames=frames.copy()))
    return dict(policy=policy,capacity=capacity,faults=faults,hits=len(refs)-faults,trace=log)

def translate(address,page_size,table):
    if address<0 or page_size<=0 or page_size & (page_size-1): raise ValueError("address >= 0 and power-of-two page size")
    vpn,offset=divmod(address,page_size)
    frame=table.get(vpn)
    return dict(address=hex(address),vpn=vpn,offset=offset,frame=frame,
      physical=None if frame is None else hex(frame*page_size+offset),
      status="not mapped in model" if frame is None else "translated")

def process_queue(capacity,arrivals,service):
    if capacity<0 or service<0 or any(a<0 for a in arrivals): raise ValueError("nonnegative values")
    q=0; accepted=0; rejected=0; drained=0; trace=[]
    for tick,n in enumerate(arrivals):
        take=min(n,capacity-q); accepted+=take; rejected+=n-take; q+=take
        done=min(q,service); q-=done; drained+=done
        trace.append(dict(tick=tick,accepted=take,rejected=n-take,completed=done,queued=q))
        assert 0<=q<=capacity and accepted==drained+q
    return dict(accepted=accepted,rejected=rejected,completed=drained,queued=q,trace=trace)

def selftest():
    import math
    s=schedule(WORKLOAD,"srtf"); assert s["timeline"]==[["P1",0,1],["P2",1,3],["P3",3,4],["P4",4,5],["P3",5,8],["P1",8,13]]
    assert (s["total"],s["turnaround"],s["waiting"],s["response"])==(13,5.5,2.25,.25)
    r=schedule(WORKLOAD,"rr"); assert (r["total"],r["turnaround"],r["waiting"],r["response"])==(13,7.5,4.25,1.75)
    for algo in ("fcfs","sjf","srtf","priority","rr"):
        s=schedule([Job("late",3,2),Job("later",7,1)],algo)
        assert s["timeline"][0]==["IDLE",0,3] and s["total"]==8
        assert all(r["turnaround"]==r["waiting"]+r["burst"] for r in s["rows"])
    refs=[1,2,3,4,1,2,5,1,2,3,4,5]
    assert replace_pages(refs,3,"fifo")["faults"]==9
    assert replace_pages(refs,4,"fifo")["faults"]==10
    assert replace_pages(refs,3,"lru")["faults"]==10
    assert replace_pages(refs,3,"optimal")["faults"]==7
    assert replace_pages(refs,3,"clock")["faults"]==9
    assert translate(0x12345,4096,{0x12:0x2a})["physical"]=="0x2a345"
    assert translate(0x12345,4096,{})["physical"] is None
    q=process_queue(4,[3,3,0],1);assert(q["accepted"],q["rejected"],q["completed"],q["queued"])==(5,1,3,2)
    print("PASS: scheduling (5 algorithms), idle time, metric invariants, page replacement (4 algorithms), translation, bounded queue")

def main():
    p=argparse.ArgumentParser(); p.add_argument("demo",choices=["schedule","paging","translation","queue","test"])
    p.add_argument("--algorithm",default="srtf",choices=["fcfs","sjf","srtf","priority","rr","fifo","lru","optimal","clock"])
    p.add_argument("--frames",type=int,default=3);p.add_argument("--quantum",type=int,default=2)
    a=p.parse_args()
    if a.demo=="test": selftest(); return
    if a.demo=="schedule": out=schedule(WORKLOAD,a.algorithm,a.quantum)
    elif a.demo=="paging": out=replace_pages([1,2,3,4,1,2,5,1,2,3,4,5],a.frames,a.algorithm if a.algorithm in ("fifo","lru","optimal","clock") else "fifo")
    elif a.demo=="translation": out=translate(0x12345,4096,{0x12:0x2a})
    else: out=process_queue(4,[3,3,0],1)
    print(json.dumps(out,indent=2))

if __name__=="__main__": main()
