// Deterministic teaching models. Only fixed fixture values; no network, targets, shell or DOM.
export const events=[
 {time:'09:00:00Z',actor:'A',action:'login',outcome:'denied',id:'t01'},
 {time:'09:00:30Z',actor:'A',action:'login',outcome:'denied',id:'t02'},
 {time:'09:01:00Z',actor:'B',action:'login',outcome:'denied',id:'t03'},
 {time:'09:02:00Z',actor:'A',action:'login',outcome:'denied',id:'t04'},
 {time:'09:03:00Z',actor:'A',action:'login',outcome:'allowed',id:'t05'},
 {time:'09:04:00Z',actor:'A',action:'read-other-note',outcome:'denied',id:'t06'}
];
const yes=(x)=>x==='yes';
const status=(ok)=>ok?'PASS':'REVIEW';
const allowed=(ok)=>ok?'ALLOW':'DENY';
function outcome(verdict, rows, note){return {verdict,rows,note}}
function controlRows(s,ks){return ks.map(([key,label])=>[label,yes(s[key])?'Verified in model':'Missing in model'])}
function missing(s,ks){return ks.filter(([key])=>!yes(s[key])).map(([,l])=>l)}
function checklist(s,ks,pass='PASS',fail='REVIEW'){let gaps=missing(s,ks);return outcome(gaps.length?fail:pass,[['Checks satisfied',`${ks.length-gaps.length}/${ks.length}`],...controlRows(s,ks)],gaps.length?'Review missing evidence: '+gaps.join(', ')+'.':'All selected toy requirements satisfied; real implementation needs independent evidence.')}
export function decide(n,s){
 switch(n){
 case 1:{
 const gaps=missing(s,[['owner','Owner check'],['input','Input validation'],['restore','Recovery drill']]);
 const risk=yes(s.owner)?4:12;
 return outcome(gaps.length?'REVIEW':'PASS',[['Illustrative note-disclosure score',risk],['Confidentiality',yes(s.owner)?'Owner control selected':'Exposed in model'],['Integrity',yes(s.input)?'Input control selected':'Review'],['Availability',yes(s.restore)?'Recovery checked':'Review'],['Gaps',gaps.join(', ')||'None in fixture']],'Ordinal risk example: impact 4 × modeled likelihood '+(risk/4)+'. Not a probability or all-system score.');
 }
 case 2:{
 const permitted=(s.source==='guest'&&s.target==='edge')||(s.source==='edge'&&s.target==='api')||(s.source==='api'&&s.target==='db');
 return outcome(allowed(permitted),[['Source zone',s.source],['Destination',s.target],['Transport',({edge:'TCP/443',api:'TCP/8443',db:'TCP/5432'})[s.target]],['Default-deny decision',allowed(permitted)]],'Static teaching allowlist; real routing and stateful firewalls differ. Object authorization is separate.');
 }
 case 3:{
 const idx={owner:0,group:1,other:2}[s.role],bit={read:4,write:2,execute:1}[s.action];const digit=Number(s.mode[idx]);const ok=(digit&bit)!==0;
 return outcome(allowed(ok),[['Mode',s.mode],['Selected identity',s.role],['Selected octal digit',digit],['Requested permission',s.action],['Mode bit',bit]],'Regular-file discretionary rule only; ACL, directory traversal, root and mount policy are not represented.');
 }
 case 4:{
 const map={spoof:'session',tamper:'validation',repudiation:'audit',disclosure:'owner',dos:'capacity',elevation:'role'};const match=s.control===map[s.threat];const risk=match?8:16;
 return outcome(match?'MITIGATED IN MODEL':'REVIEW',[['STRIDE category',s.threat],['Selected mitigation',s.control],['Illustrative risk before',16],['Illustrative residual risk',risk],['Negative test required',({spoof:'Invalid session denied',tamper:'Invalid input rejected',repudiation:'Decision audit present',disclosure:'Other owner denied',dos:'Capacity policy enforced',elevation:'Unauthorized operation denied'})[s.threat]]],'Score is a qualitative classroom example: 4 × '+(match?2:4)+'. Not CVSS.');
 }
 case 5:{
 let ok=yes(s.permission)&&s.asset==='approved'&&yes(s.window);
 return outcome(ok?'OFFLINE REVIEW ALLOWED':'STOP',[['Written authorization',yes(s.permission)?'Present':'Missing'],['Asset scope',s.asset],['Time window',yes(s.window)?'In scope':'Out of scope'],['Method','Offline fixture only']],ok?'Proceed with the authorized fictional fixture only.':'Pause; seek scope clarification before doing any work.');
 }
 case 6:{
 const records={register:['Asset register','2 days','Current / authoritative'],brochure:['Service brochure','90 days','Stale / corroborate'],rumor:['Unverified claim','Unknown','Unverified']};const r=records[s.record];
 return outcome(s.record==='register'&&yes(s.minimize)?'CURRENT MINIMIZED':'REVIEW',[['Source',r[0]],['Age',r[1]],['Evidence status',r[2]],['Personal-looking fixture field',yes(s.minimize)?'Omitted':'Must be omitted before share'],['Review window','30 days']],'No real personal data or external lookup; this is an invented record.');
 }
 case 7:{
 const approved=['edge HTTPS','private API'];const observed=s.snapshot==='A'?['edge HTTPS','private API']:['edge HTTPS','debug service'];const expected=observed.filter(x=>approved.includes(x)),unexpected=observed.filter(x=>!approved.includes(x)),absent=approved.filter(x=>!observed.includes(x));
 return outcome(unexpected.length||absent.length?'DRIFT REVIEW':'INVENTORY MATCH',[['Expected',expected.length+' — '+expected.join(', ')],['Unexpected',unexpected.length+' — '+(unexpected.join(', ')||'none')],['Missing',absent.length+' — '+(absent.join(', ')||'none')]],'Set comparison of supplied lists, not a scan or proof of a vulnerability.');
 }
 case 8:{
 const r=({A:{severity:'9.0',exposed:true,threat:true},B:{severity:'7.5',exposed:false,threat:false},C:{severity:'6.0',exposed:false,threat:false}})[s.record];const confirmed=s.record!=='C'&&yes(s.confirm);
 const priority=!confirmed?'VALIDATE APPLICABILITY':r.exposed&&r.threat?'URGENT REVIEW':'SCHEDULED REVIEW';
 return outcome(priority,[['Training record',s.record],['Illustrative severity',r.severity],['Affected component confirmed',confirmed?'Yes':'No'],['Exposure',r.exposed?'External':'Restricted'],['Threat context',r.threat?'Known in fixture':'Not established']],'Not an official CVSS calculation or current CVE. Review business impact, owners and evidence.');
 }
 case 9:{
 const permitted=s.flow!=='guest-db';const alert=permitted&&yes(s.indicator);const blocked=!permitted||(alert&&s.mode==='IPS');
 return outcome(blocked?'BLOCK':'ALLOW',[['Firewall',permitted?'ALLOW':'DENY'],['Detection mode',s.mode],['Pre-labeled indicator',yes(s.indicator)?'Present':'Absent'],['Detection',alert?'ALERT':'No alert from modeled sensor'],['Final decision',blocked?'BLOCK':'ALLOW']],'A denied flow here is evaluated before the sensor. Real sensor placement and visibility differ.');
 }
 case 10:return checklist(s,[['patch','Patch evidence'],['admin','Restricted administration'],['identity','Least privilege service'],['logs','Audit collection']]);
 case 11:{
 const ok=s.session==='valid'&&(s.object==='own'||!yes(s.owner));const bad=ok&&s.object==='other';
 return outcome(bad?'FAIL: IMPROPER ALLOW':allowed(ok),[['Session',s.session],['Resource relation',s.object],['Ownership check',yes(s.owner)?'Enforced':'Intentionally missing in toy'],['Decision',allowed(ok)],['Expected policy',allowed(s.session==='valid'&&s.object==='own')]],bad?'A negative authorization test failed. Turn on the ownership check.':'Compare allowed and denied cases; authentication is not object authorization.');
 }
 case 13:{
 const read=s.origin==='same'||yes(s.cors);const write=yes(s.auth)&&yes(s.csrf);
 return outcome(write?'WRITE ALLOWED':'WRITE DENIED',[['Browser read',read?'READ ALLOWED':'READ DENIED'],['Origin',s.origin],['CORS permission',yes(s.cors)?'Explicit allowed origin':'Not granted'],['Server authorization',yes(s.auth)?'Verified':'Denied'],['CSRF token',yes(s.csrf)?'Verified':'Missing/invalid']], 'Simplified independent read and state-change checks. CORS is not authorization.');
 }
 case 14:return checklist(s,[['bind','Bound SQL parameters'],['validate','Semantic validation'],['encode','Context-aware output']]);
 case 15:{
 const valid=s.token==='valid';const field=s.operation!=='owner';const ok=valid&&field&&(s.object==='own'||!yes(s.owner)); const expected=valid&&field&&s.object==='own';
 return outcome(ok&&!expected?'FAIL: IMPROPER ALLOW':allowed(ok),[['Token validation',valid?'Valid':'Invalid'],['Object',s.object],['Requested operation',s.operation],['Property policy',field?'Permitted field/action':'Owner field denied'],['Ownership policy',yes(s.owner)?'Enforced':'Intentionally missing in toy'],['Expected result',allowed(expected)]],'Fixed fixture only. Each server-side policy has an independent negative test.');
 }
 case 16:{
 const confirmed=yes(s.evidence);const done=confirmed&&s.retest==='pass';
 return outcome(!confirmed?'INVESTIGATE':done?'RETEST PASS':'CONFIRMED / OPEN',[['Candidate',s.finding],['Evidence established',confirmed?'Yes':'No'],['Regression',s.retest],['Required control',({owner:'Object ownership',query:'Parameterized query',dependency:'Component applicability'})[s.finding]]],'Review evidence before triage; a pass applies only to the specific fixture and tests.');
 }
 case 17:{
 const ks=[['modern','Approved modern mode'],['pmf','Protected management frames'],['guest','Guest isolation']];if(s.profile==='enterprise')ks.push(['cert','Server certificate validation']);else ks.push(['credential','Approved credential handling']);
 return checklist(s,ks);
 }
 case 18:{
 const narrow=(s.actor==='app'&&s.action==='read-notes')||(s.actor==='operator'&&s.action==='monitor');
 const ok=narrow||(s.actor==='app'&&yes(s.broad));
 return outcome(ok&&!narrow?'FAIL: EXCESS GRANT':allowed(ok),[['Identity',s.actor],['Action',s.action],['Grant',yes(s.broad)?'Overbroad app grant':'Narrow grant'],['Expected narrow decision',allowed(narrow)]],'Toy identity policy; provider-specific evaluation includes more conditions.');
 }
 case 19:{
 const match=s.record==='match';const corroborated=yes(s.corroboration);
 return outcome(match&&corroborated?'ESCALATE FOR REVIEW':'INVESTIGATE',[['Inert metadata fixture',s.record],['Reference digest flag',match?'Fixture match':'No match'],['Independent evidence',corroborated?'Present':'Absent'],['Execution','None']], 'Confidence signal only; not malware execution, attribution, or confirmed infection.');
 }
 case 20:{
 const records=events.filter(e=>e.actor===s.actor);
 const count=records.filter(e=>e.action==='login'&&e.outcome==='denied').length;
 const success=records.some(e=>e.action==='login'&&e.outcome==='allowed');const alert=count>=Number(s.threshold);
 return outcome(alert?'REVIEW ALERT':'NO COUNT ALERT',[['Actor',s.actor],['Failed authentications',count],['Threshold',s.threshold],['Later success',success?'Observed':'Not observed'],['Time window','09:00–09:05 UTC (fixture)'],...records.map(e=>[e.time+' '+e.id,e.action+' / '+e.outcome])],'This alert is a review signal, not an incident verdict.');
 }
 case 21:{
 let ks=[['scope','Signed scope'],['contact','Liaison'],['window','Time window'],['stop','Stop conditions']];let gaps=missing(s,ks);let pass=!gaps.length&&!yes(s.outage);
 return outcome(pass?'OFFLINE REVIEW ALLOWED':'STOP',[...controlRows(s,ks),['Operational incident',yes(s.outage)?'Active':'None in fixture']],pass?'Only the defined local exercise is approved.':'Pause and coordinate with the owner.');
 }
 case 22:{
 const seen=yes(s.telemetry),alert=seen&&yes(s.rule),respond=alert&&yes(s.runbook);
 return outcome(respond?'FIXTURE VALIDATED':'GAP REVIEW',[['Synthetic event','Available'],['Telemetry',seen?'Observed':'Not observed'],['Detection',alert?'Alert produced':'No alert'],['Response',respond?'Runbook ready':'Not validated']], 'Replay fixed data, improve the missing defensive stage and retest.');
 }
 case 23:{
 let state=!yes(s.fix)?'OPEN':s.negative==='untested'||s.positive==='untested'?'AWAITING RETEST':s.positive==='pass'&&s.negative==='pass'?'RETEST PASS':'OPEN';
 return outcome(state,[['Finding','Missing owner check (fictional)'],['Fix evidence',yes(s.fix)?'Provided':'Not provided'],['Allowed behavior test',s.positive],['Forbidden behavior test',s.negative]],'Only this fixture finding can be marked retest-pass, with evidence.');
 }
 case 24:{
 const ks=[['scope','Scope'],['threat','Threat model'],['access','Access tests'],['data','Data safety'],['monitor','Log review'],['retest','Retest and recovery']];const gaps=missing(s,ks);
 return outcome(!yes(s.scope)?'STOP':gaps.length?'EVIDENCE INCOMPLETE':'FIXTURE READY',[['Evidence score',`${6-gaps.length}/6`],...controlRows(s,ks)],'Self-check only. Attach test outputs and worksheet; this score is not a certificate.');
 }
 default:throw new Error('Unknown teaching model');
 }
}
// Real Web Crypto, ephemeral generated key and fresh nonce; only fixed synthetic plaintext.
// Decryption failure releases no plaintext. No network or persistence.
export async function cryptoDemo(tamper=false,webcrypto=globalThis.crypto){
 if(!webcrypto?.subtle)throw new Error('Web Crypto unavailable: open this lab on HTTPS or localhost.');
 const text=new TextEncoder().encode('PrepSpaces synthetic note A');
 const hex=a=>Array.from(new Uint8Array(a),b=>b.toString(16).padStart(2,'0')).join('');
 const digest=await webcrypto.subtle.digest('SHA-256',text);
 const key=await webcrypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const iv=webcrypto.getRandomValues(new Uint8Array(12));const ciphertext=await webcrypto.subtle.encrypt({name:'AES-GCM',iv},key,text);
 // Two encryptions under the same ephemeral key, fresh independently generated nonce.
 let iv2;do{iv2=webcrypto.getRandomValues(new Uint8Array(12))}while(hex(iv2)===hex(iv));
 const second=await webcrypto.subtle.encrypt({name:'AES-GCM',iv:iv2},key,text);
 const secondPlain=await webcrypto.subtle.decrypt({name:'AES-GCM',iv:iv2},key,second);
 const copy=new Uint8Array(ciphertext.slice(0));if(tamper)copy[0]^=1;
 let recovered=null;
 try{recovered=new TextDecoder().decode(await webcrypto.subtle.decrypt({name:'AES-GCM',iv},key,copy))}catch(e){if(e.name!=='OperationError')throw e}
 return outcome(recovered===null?'AUTHENTICATION FAILED':'VERIFIED',[['Mode','Actual AES-256-GCM'],['SHA-256 digest',hex(digest)],['Fresh nonce',hex(iv)],['Ciphertext + tag',hex(ciphertext)],['Second nonce',hex(iv2)],['Second ciphertext + tag',hex(second)],['Different ciphertext',hex(ciphertext)!==hex(second)?'Yes':'No'],['Second decryption',new TextDecoder().decode(secondPlain)==='PrepSpaces synthetic note A'?'Verified':'Unexpected'],['Recovered plaintext',recovered??'Not released'],['Tamper fixture',tamper?'One bit changed in copy':'Original ciphertext']], 'Generated key remains non-extractable in memory; fresh nonce each encryption. This demonstrates a primitive, not TLS or production key management.');
}
