/* PrepSpaces Phase 7 educational models. No host shell, cloud API or network execution. */
export const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const basename=p=>p.split('/').at(-1)||'/';
const dirname=p=>p==='/'?'/':p.slice(0,p.lastIndexOf('/'))||'/';
export function normalPath(cwd,p){const parts=(p.startsWith('/')?p:cwd+'/'+p).split('/'),stack=[];for(const x of parts){if(!x||x==='.')continue;if(x==='..')stack.pop();else stack.push(x)}return '/'+stack.join('/')}
const dir=(mode='0755')=>({type:'dir',mode,content:''});
const file=(content,mode='0644')=>({type:'file',mode,content});
export function newTerminal(scenario='down'){
 const fs={'/':dir(),'/home':dir(),'/home/learner':dir(),'/home/learner/notes.txt':file('web incident\ncheck logs\n'),'/var':dir(),'/var/log':dir(),'/var/log/web.log':file(''),'/etc':dir(),'/etc/web.conf':file('port=8080\nuser=web\n'),'/tmp':dir()};
 const state={fs,cwd:'/home/learner',scenario,service:scenario==='healthy'?'active':'failed',restarts:0};
 updateLog(state);return state;
}
function updateLog(s){const logs={healthy:'INFO web listening on 8080\nINFO readiness OK\n',down:'ERROR web process exited unexpectedly\nWARN service inactive\n',disk:'ERROR write failed: no space left on device\nWARN service inactive\n',permission:'ERROR cannot read configuration: permission denied\nWARN service inactive\n'};s.fs['/var/log/web.log'].content=s.service==='active'?logs.healthy:logs[s.scenario]}
const help='Supported: pwd, ls [-l] [path], cd PATH, cat FILE, mkdir DIR, touch FILE, echo TEXT [> or >> FILE], grep TEXT FILE, wc -l FILE, chmod 644 FILE, stat PATH, ps, df, free, ss, systemctl status|restart web, journalctl -u web, whoami, clear, help. One pipe: cat FILE | grep TEXT or | wc -l. Synthetic filesystem and diagnostics only.';
function tokenize(src){const out=[];let cur='',quote=null,started=false;for(let i=0;i<src.length;i++){const c=src[i];if(quote){if(c===quote)quote=null;else cur+=c;started=true;continue}if(c==='"'||c==="'"){quote=c;started=true;continue}if(/\s/.test(c)){if(started){out.push(cur);cur='';started=false}continue}if(c==='|'||c==='>'){if(started){out.push(cur);cur='';started=false}if(c==='>'&&src[i+1]==='>'){out.push('>>');i++}else out.push(c);continue}cur+=c;started=true}if(quote)throw Error('Unclosed quote');if(started)out.push(cur);return out}
export function terminalExec(s,line){
 if(typeof line!=='string'||line.length>350)return 'Error: command too long.';
 let a;try{a=tokenize(line.trim())}catch(e){return 'Error: '+e.message}if(!a.length)return '';
 // Explicit command grammar. Nothing is ever passed to an interpreter.
 if(a.some(t=>/[;&`$\n\r]/.test(t)))return 'Unsupported shell syntax in this training terminal.';
 const path=p=>normalPath(s.cwd,p||'.'),exists=p=>Object.hasOwn(s.fs,p),get=p=>exists(p)?s.fs[p]:null;
 const canWrite=p=>p==='/home/learner'||p.startsWith('/home/learner/')||p==='/tmp'||p.startsWith('/tmp/');
 const read=p=>{let f=get(path(p));return f?.type==='file'?f.content:null};
 const readErr=p=>'Error: file not found or not a file: '+p;
 const lines=t=>t===''?0:t.split('\n').length-(t.endsWith('\n')?1:0);
 const grep=(t,q)=>t.split('\n').filter(x=>x.includes(q)).join('\n');
 const validPath=p=>p&&p.length<=120&&!p.split('/').some(x=>x==='__proto__'||x==='constructor'||x==='prototype');
 if(a.includes('|')){let i=a.indexOf('|'),left=a.slice(0,i),right=a.slice(i+1);if(left.length!==2||left[0]!=='cat')return 'Unsupported pipe; use cat FILE | grep TEXT or | wc -l.';let t=read(left[1]);if(t===null)return readErr(left[1]);if(right.length===2&&right[0]==='grep')return grep(t,right[1]);if(right.join(' ')==='wc -l')return String(lines(t));return 'Unsupported pipe.'}
 const [c,...args]=a;
 if(c==='help'&&args.length===0)return help;
 if(c==='clear'&&args.length===0)return '';
 if(c==='pwd'&&!args.length)return s.cwd;
 if(c==='whoami'&&!args.length)return 'learner';
 if(c==='ls'){let long=args[0]==='-l',rest=long?args.slice(1):args;if(rest.length>1)return 'Usage: ls [-l] [path]';let p=path(rest[0]),n=get(p);if(!n)return 'Error: path not found';let items=n.type==='file'?[p]:Object.keys(s.fs).filter(x=>x!==p&&dirname(x)===p).sort();return items.map(x=>long?(s.fs[x].type==='dir'?'d':'-')+s.fs[x].mode+' '+basename(x):basename(x)).join(long?'\n':'  ')}
 if(c==='cd'&&args.length===1){let p=path(args[0]);if(get(p)?.type!=='dir')return 'Error: not a directory';s.cwd=p;return ''}
 if(c==='cat'&&args.length===1){let t=read(args[0]);return t===null?readErr(args[0]):t.trimEnd()}
 if(c==='grep'&&args.length===2){let t=read(args[1]);return t===null?readErr(args[1]):grep(t,args[0])}
 if(c==='wc'&&args[0]==='-l'&&args.length===2){let t=read(args[1]);return t===null?readErr(args[1]):String(lines(t))+' '+args[1]}
 if(c==='stat'&&args.length===1){let n=get(path(args[0]));return n?'Type: '+n.type+'  Mode: '+n.mode+'  Bytes: '+new TextEncoder().encode(n.content).length:'Error: path not found'}
 if((c==='mkdir'||c==='touch')&&args.length===1&&validPath(args[0])){let p=path(args[0]);if(!canWrite(p)||get(dirname(p))?.type!=='dir')return 'Error: write not allowed or parent missing';if(exists(p))return c==='touch'&&get(p).type==='file'?'':'Error: path already exists';if(Object.keys(s.fs).length>=80)return 'Virtual filesystem limit reached';s.fs[p]=c==='mkdir'?dir():file('');return ''}
 if(c==='chmod'&&args.length===2&&/^[0-7]{3}$/.test(args[0])){let p=path(args[1]);if(!canWrite(p)||!get(p))return 'Error: write not allowed or path missing';s.fs[p].mode='0'+args[0];return ''}
 if(c==='echo'){let i=args.findIndex(x=>x==='>'||x==='>>');if(i===-1)return args.join(' ');if(i!==args.length-2||!validPath(args.at(-1)))return 'Usage: echo TEXT > FILE (or >>)';let p=path(args.at(-1));if(!canWrite(p)||get(dirname(p))?.type!=='dir'||get(p)?.type==='dir')return 'Error: write not allowed or invalid path';if(!exists(p)&&Object.keys(s.fs).length>=80)return 'Virtual filesystem limit reached';let content=(args[i]==='>>'&&get(p)?get(p).content:'')+args.slice(0,i).join(' ')+'\n';if(content.length>4096)return 'Virtual file size limit reached';s.fs[p]=file(content,get(p)?.mode||'0644');return ''}
 if(c==='ps'&&!args.length)return 'PID  USER     COMMAND\n1    root     init\n22   learner  training-shell'+(s.service==='active'?'\n808  web      web-server':'');
 if(c==='df'&&!args.length)return 'Filesystem   Used%   Mount\nvirtual-disk '+(s.scenario==='disk'?'100%':' 42%')+'    /';
 if(c==='free'&&!args.length)return '             total  used  available\nMem (MiB)     2048   768       1280';
 if(c==='ss'&&!args.length)return s.service==='active'?'LISTEN  0  128  127.0.0.1:8080':'No modeled listener on :8080';
 if(c==='journalctl'&&args.join(' ')==='-u web')return s.fs['/var/log/web.log'].content.trimEnd();
 if(c==='systemctl'&&args.length===2&&args[1]==='web'){if(args[0]==='status')return 'web.service\nActive: '+s.service;if(args[0]==='restart'){s.restarts++;if(s.scenario==='disk'||s.scenario==='permission')return 'Restart failed: resolve underlying cause; inspect journalctl -u web.';s.service='active';updateLog(s);return 'Restarted web.service in simulator.'}}
 return 'Unsupported command or arguments. Type help. No real shell or host execution.';
}
export function newGit(){return{nodes:[{id:'C0',parents:[],value:'baseline',message:'Initial commit'}],branches:{main:'C0'},current:'main',work:'baseline',staged:null,conflict:null}}
export function gitNode(s,id){return s.nodes.find(n=>n.id===id)}
export function gitAncestor(s,a,b){if(a===b)return true;let n=gitNode(s,b);return !!n&&n.parents.some(p=>gitAncestor(s,a,p))}
function gitDirty(s){return s.work!==gitNode(s,s.branches[s.current]).value||s.staged!==null}
function gitCommit(s,value,message,parents){if(s.nodes.length>=25)throw Error('History full; reset lab');let id='C'+s.nodes.length;s.nodes.push({id,parents,value,message});s.branches[s.current]=id;s.work=value;s.staged=null;return id}
export function gitAction(s,op,value=''){
 if(op==='resolve'){if(!s.conflict)return 'No merge to resolve';if(!value.trim())return 'Provide a resolution';let p=s.conflict,id=gitCommit(s,value,'Merge resolution',[p.ours,p.theirs]);s.conflict=null;return 'Resolved merge as '+id}
 if(s.conflict)return 'Resolve pending conflict first';
 if(op==='edit'){s.work=value;return 'Working tree edited'}
 if(op==='stage'){s.staged=s.work;return 'Staged snapshot'}
 if(op==='commit'){if(s.staged===null)return 'Nothing staged';if(s.staged===gitNode(s,s.branches[s.current]).value){s.staged=null;return 'No staged change'}let work=s.work,id=gitCommit(s,s.staged,'Commit on '+s.current,[s.branches[s.current]]);s.work=work;return 'Committed '+id}
 if(op==='branch'){if(!/^[a-z][a-z0-9-]{0,18}$/.test(value)||Object.hasOwn(s.branches,value)||Object.keys(s.branches).length>=6)return 'Invalid or existing branch (limit 6)';s.branches[value]=s.branches[s.current];return 'Created branch '+value}
 if(op==='switch'){if(!Object.hasOwn(s.branches,value))return 'Unknown branch';if(gitDirty(s))return 'Commit or reset changes first';s.current=value;s.work=gitNode(s,s.branches[value]).value;return 'Switched to '+value}
 if(op==='merge'){if(!Object.hasOwn(s.branches,value)||value===s.current)return 'Select another branch';if(gitDirty(s))return 'Clean working tree required';let ours=s.branches[s.current],theirs=s.branches[value];if(gitAncestor(s,theirs,ours))return 'Already up to date';if(gitAncestor(s,ours,theirs)){s.branches[s.current]=theirs;s.work=gitNode(s,theirs).value;return 'Fast-forward to '+theirs}let base=s.nodes.slice().reverse().find(n=>gitAncestor(s,n.id,ours)&&gitAncestor(s,n.id,theirs)),a=gitNode(s,ours).value,b=gitNode(s,theirs).value;if(a!==b&&a!==base.value&&b!==base.value){s.conflict={ours,theirs,base:base.id};return 'MERGE CONFLICT: both branches changed the same training file'}let v=a===base.value?b:a;return 'Merged as '+gitCommit(s,v,'Three-way merge',[ours,theirs])}
 return 'Unknown action';
}
export function dockerBuild(previous,next){const keys=['base','deps','source'];let invalid=false;return keys.map(key=>{if(previous[key]!==next[key])invalid=true;return{key,reused:!invalid}})}
export function dockerRuntime({running,published,listen,hostLoopback}){return running&&published&&listen==='0.0.0.0'?{reachable:true,reason:hostLoopback?'Loopback-published port reachable in model':'Published on all modeled host interfaces'}:{reachable:false,reason:!running?'Container stopped':!published?'No host port published':'App only listens on container loopback'};}
export function rolloutNew(desired){return{desired,oldReady:desired,newReady:0,pending:0,phase:'rolling',ticks:0}}
export function rolloutStep(s,healthy){
 let r={...s,ticks:s.ticks+1};if(r.phase==='complete'||r.phase==='rolled back')return r;
 if(r.pending){if(healthy){r.pending=0;r.newReady++;if(r.oldReady>0)r.oldReady--;r.phase=r.newReady===r.desired?'complete':'rolling'}else r.phase='blocked by readiness'}
 else if(r.newReady<r.desired){r.pending=1;r.phase='warming'}
 return r;
}
export function rolloutRollback(s){return{...s,oldReady:s.desired,newReady:0,pending:0,phase:'rolled back (instant model)'}}
export function planDiff(current,desired){let out=[];for(const id of [...new Set([...Object.keys(current),...Object.keys(desired)])].sort()){let a=current[id],b=desired[id];if(!a)out.push({id,action:'create'});else if(!b)out.push({id,action:'delete'});else if(a.region!==b.region)out.push({id,action:'replace'});else if(a.size!==b.size)out.push({id,action:'update'});else out.push({id,action:'no-op'})}return out}
export const planToken=(current,desired)=>JSON.stringify([current,desired]);
export const pipelineStages=['Checkout','Test','Build','Scan','Approval','Deploy staging','Smoke test','Promote candidate'];
export function pipelineNew(){return{states:pipelineStages.map(()=> 'waiting'),next:0,done:false,blocked:false}}
export function pipelineStep(s,{fail='none',approved=false}={}){
 if(s.done||s.blocked)return s;
 let r={...s,states:[...s.states]};let stage=pipelineStages[r.next];
 if(stage==='Approval'&&!approved){r.states[r.next]='approval needed';return r}
 if(stage===fail){r.states[r.next]='failed';r.blocked=true;return r}
 r.states[r.next]='passed';r.next++;r.done=r.next===pipelineStages.length;return r
}
export function canary({requests,percent,stableError,candidateError,threshold}){let newN=Math.round(requests*percent/100),oldN=requests-newN,badNew=Math.round(newN*candidateError/100),badOld=Math.round(oldN*stableError/100),rate=requests?(badNew+badOld)*100/requests:0,candidateRate=newN?badNew*100/newN:null;return{newN,oldN,badNew,badOld,rate,candidateRate,decision:newN===0?'no candidate traffic':candidateRate>threshold?'rollback':'hold or advance after verification'}}
export function slo({total,bad,target,longTotal,longBad,shortTotal,shortBad}){if(total<=0||bad>total||target>=100||target<=0||longTotal<=0||shortTotal<=0||longBad>longTotal||shortBad>shortTotal)throw Error('Invalid SLI inputs');let allowed=total*(1-target/100),remaining=allowed-bad,budgetRate=1-target/100,longBurn=(longBad/longTotal)/budgetRate,shortBurn=(shortBad/shortTotal)/budgetRate;return{sli:(total-bad)/total*100,allowed,remaining,longBurn,shortBurn,page:longBurn>=14.4-1e-9&&shortBurn>=14.4-1e-9}}
export function retryModel({incoming,admission,capacity,failPercent,retries}){let accepted=Math.min(incoming,admission),shed=incoming-accepted,first=Math.min(accepted,capacity),success=Math.floor(first*(1-failPercent/100)+1e-9),failed=accepted-success,attempts=accepted,rounds=[];rounds.push({round:0,attempts:accepted,completed:success,remaining:failed});for(let i=1;i<=retries&&failed;i++){let successR=Math.floor(Math.min(failed,capacity)*(1-failPercent/100)+1e-9);attempts+=failed;rounds.push({round:i,attempts:failed,completed:successR,remaining:failed-successR});success+=successR;failed-=successR}return{accepted,shed,attempts,success,failed,amplification:incoming?attempts/incoming:0,rounds}}
export function policyGate({critical,high,sbom,signature,provenance,exception}){let reasons=[];if(critical>0)reasons.push('Critical findings block release');if(high>0&&!exception)reasons.push('High findings require approved, time-bound exception');if(!sbom)reasons.push('Missing SBOM');if(!signature)reasons.push('Missing verified signature');if(!provenance)reasons.push('Untrusted provenance');return{allowed:!reasons.length,reasons}}
export function platformRequest({name,owner,env,template,replicas,publicAdmin}){let errors=[];if(!/^[a-z][a-z0-9-]{2,29}$/.test(name))errors.push('Invalid service name');if(!/^[a-z][a-z0-9-]{2,29}$/.test(owner))errors.push('Required owner team slug');if(env!=='staging')errors.push('Only staging allowed in training');if(!['api','worker'].includes(template))errors.push('Unknown golden path');if(!Number.isInteger(replicas)||replicas<1||replicas>5)errors.push('Replicas must be 1–5');if(publicAdmin)errors.push('Public administrative access blocked');return{errors,spec:errors.length?null:{apiVersion:'training.prepspaces/v1',kind:'ServiceRequest',metadata:{name,owner},spec:{environment:env,template,replicas,publicAdmin:false}}}}
export const incidents={
 rollout:{signal:'5xx errors rose immediately after v2 canary',evidence:'Stable 0.1%; v2 8%; readiness green; no database saturation.',correct:'rollback',verify:'Errors return to baseline; candidate traffic zero; compare timestamps.'},
 dependency:{signal:'Latency and upstream timeouts rose without deployment',evidence:'Dependency saturated; retries amplified request load; healthy app pods.',correct:'shed',verify:'Upstream attempts and queue age fall; accepted requests recover.'},
 disk:{signal:'Write errors and host disk alert',evidence:'Filesystem 100%; write failures; restart alone did not change capacity.',correct:'disk',verify:'Approved cleanup or capacity recovery; writes succeed, disk headroom restored.'}
};
export function incidentAction(s,op){if(op==='inspect')return{...s,inspected:true,message:incidents[s.scenario].evidence};if(!s.inspected)return{...s,message:'Inspect evidence before changing anything'};if(op==='verify')return s.mitigated?{...s,verified:true,message:incidents[s.scenario].verify}:{...s,message:'No correct mitigation yet'};if(op==='rollback'||op==='shed'||op==='disk'||op==='restart'){let correct=incidents[s.scenario].correct===op;return{...s,mitigated:correct,verified:false,message:correct?'Modeled mitigation applied; verify recovery before closing.':'Wrong mitigation for evidence; incident remains open.'}}return s}
