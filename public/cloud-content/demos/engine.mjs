// Deterministic teaching models; no provider API, credentials or billable resources.
export const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
export function hostCapacity(cores, ram, vcpu, memory, ratio, hosts=2) {
 const perHost=Math.min(Math.floor(cores*ratio/vcpu),Math.floor(ram/memory));
 return {perHost,total:hosts*perHost,afterFailure:Math.max(0,hosts-1)*perHost,limiter:Math.floor(cores*ratio/vcpu)<Math.floor(ram/memory)?'vCPU':Math.floor(cores*ratio/vcpu)>Math.floor(ram/memory)?'RAM':'Both'};
}
export function ipNumber(s){const a=s.split('.').map(Number);if(a.length!==4||a.some(n=>!Number.isInteger(n)||n<0||n>255))throw Error('Invalid IPv4');return a.reduce((n,x)=>n*256+x,0);}
export function routeFor(ip,routes){const n=ipNumber(ip);return routes.map(r=>({...r,prefix:+r.cidr.split('/')[1]})).filter(r=>Math.floor(n/2**(32-r.prefix))===Math.floor(ipNumber(r.cidr.split('/')[0])/2**(32-r.prefix))).sort((a,b)=>b.prefix-a.prefix)[0]||null;}
export function networkTrace(flow,{ingress=true,nat=true,endpoint=true}={}) {
 const routes=[{cidr:'10.20.0.0/16',target:'local'},{cidr:'10.20.30.0/24',target:'inspection'}];if(nat)routes.push({cidr:'0.0.0.0/0',target:'NAT'});
 if(flow==='public'){return ingress?{allowed:true,path:['Internet','Public load balancer :443','Private app :8080'],reason:'HTTPS ingress and app rule allow modeled flow'}:{allowed:false,path:['Internet','Public load balancer'],reason:'Ingress rule denies HTTPS'};}
 if(flow==='direct')return {allowed:false,path:['Internet','Private app'],reason:'No direct inbound path / public address'};
 if(flow==='private-storage')return endpoint?{allowed:true,path:['Private app','Private service endpoint','Object storage'],reason:'Endpoint and modeled policy allow'}:{allowed:false,path:['Private app'],reason:'No endpoint for this private-only route'};
 const dest=flow==='inspection'?'10.20.30.15':'203.0.113.10', r=routeFor(dest,routes);
 return r?{allowed:true,path:['Private app',r.target,dest],reason:'Longest matching route '+r.cidr}:{allowed:false,path:['Private app'],reason:'No route to '+dest};
}
export const workloads={steady:[120,120,120,120,120,120,120,120],spike:[120,120,520,520,520,160,160,120],ramp:[100,180,260,340,420,500,220,100]};
export function scaleSeries(demand,{min=2,max=6,target=70,capacity=100,warmup=2}={}){
 if(min>max||target<=0||capacity<=0||warmup<1)throw Error('Invalid scale parameters');
 let ready=min,pending=[],rows=[];
 demand.forEach((load,t)=>{
   ready+=pending.filter(p=>p===t).length;pending=pending.filter(p=>p>t);
   const served=Math.min(load,ready*capacity), rejected=load-served;
   const desired=clamp(Math.ceil(load/(capacity*target/100)),min,max);
   let count=ready+pending.length;
   if(desired>count)for(let j=0;j<desired-count;j++)pending.push(t+warmup);
   // For teaching: no scale-in during warmup; scale-in takes effect next interval.
   const record={minute:t+1,load,ready,pending:pending.length,desired,served,rejected,utilization:ready?Math.round(100*served/(ready*capacity)):0};
   if(desired<count&&!pending.length)ready=desired;
   rows.push(record);
 });return rows;
}
export function storageModel(logical,scheme,lost,backup){
 const cfg=scheme==='replicate'?{n:3,k:1,label:'3 full copies'}:{n:6,k:4,label:'4 data + 2 parity shards'};
 return {physical:logical*cfg.n/cfg.k,tolerated:cfg.n-cfg.k,available:cfg.n-lost>=cfg.k,restore:backup?'Independent backup can be restored after validation':'No independent backup in this model',...cfg};
}
export function dbRecovery({lag,backupAge,mode,restoreMinutes}){return {loss:mode==='replica'?lag:backupAge,rto:mode==='replica'?5:restoreMinutes,method:mode==='replica'?'Promote replica':'Restore a separate database'};}
export function architectureModel({zones,perZone,failed,traffic}){let live=Math.max(0,zones-failed)*perZone;return{capacity:live,unserved:Math.max(0,traffic-live),surviving:Math.max(0,zones-failed),healthy:traffic<=live};}
export function validatePlan(config){let errors=[];if(!/^[a-z][a-z0-9-]{2,24}$/.test(config.name))errors.push('Use a 3–25 character lowercase lab name.');if(!config.location)errors.push('Select a location.');if(config.ingress==='world')errors.push('Training policy blocks broad inbound administration. Use private access.');if(config.disk<10||config.disk>200)errors.push('Disk must be 10–200 GiB.');if(!config.scope)errors.push('Select a training scope.');return errors;}
export function multiCloud({failure,commonIdentity,secondaryReady,lag,detect,switchTime,rpoTarget,rtoTarget}) {
 const viable=secondaryReady&&!(failure==='identity'&&commonIdentity);
 const rto=viable?detect+switchTime:null;
 return {viable,rto,rpo:lag,meetsRpo:viable&&lag<=rpoTarget,meetsRto:viable&&rto<=rtoTarget,reason:!secondaryReady?'Secondary not ready':failure==='identity'&&commonIdentity?'Shared identity dependency failed':'Secondary reachable under modeled assumptions'};
}
export function authorize({role,scope,resource,action,deny}){const permits={reader:['read'],operator:['read','restart'],admin:['read','restart','delete']};return deny?{allowed:false,reason:'Explicit deny in this toy policy'}:scope!==resource?{allowed:false,reason:'Scope mismatch'}:permits[role].includes(action)?{allowed:true,reason:'Role permits action at matching scope'}:{allowed:false,reason:'No matching allow'};}
export function estimateCost({instances,hours,computeRate,storage,storageRate,egress,egressRate,requests,requestRate,fixed}){const compute=instances*hours*computeRate, disk=storage*storageRate, transfer=egress*egressRate, api=requests*requestRate, total=compute+disk+transfer+api+fixed;return{compute,disk,transfer,api,fixed,total};}
export function quorumModel({nodes,reachable,edgeCached,originUp}){let q=Math.floor(nodes/2)+1;return{quorum:q,write:reachable>=q,edge:edgeCached?'Cached response (may be stale)':originUp?'Origin response':'Unavailable',reachable};}
