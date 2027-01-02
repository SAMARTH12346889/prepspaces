import { isCourse } from './types-runtime.js';
const $=id=>document.getElementById(id);
const set=(id,value)=>{$(id).textContent=value;};
const click=(id,fn)=>$(id).addEventListener('click',fn);
const listen=(id,event,fn)=>$(id).addEventListener(event,fn);
const num=n=>Math.round(n*10)/10;
const demo=Number(document.body.dataset.demo);
const fixtures=[{id:'c1',title:'HTML Foundations'},{id:'c2',title:'CSS Layout'},{id:'c3',title:'React Components'}];
if(demo===1){
 const t=$('target');let wide=false,moved=false;
 function show(active){const r=t.getBoundingClientRect();set('geometry', 'offsetWidth: '+t.offsetWidth+' px\nVisual width: '+num(r.width)+' px\nVisual left: '+num(r.left)+' px\nTransform: '+getComputedStyle(t).transform);for(const el of $('pipeline').children)el.classList.toggle('active',el.textContent.includes(active));}
 click('resize',()=>{wide=!wide;t.style.width=wide?'320px':'220px';show('layout')});
 click('translate',()=>{moved=!moved;t.style.transform=moved?'translateX(20px)':'none';show('Composite')});
 click('reset',()=>{wide=moved=false;t.style.width='220px';t.style.transform='none';show('none')});
 click('resource',()=>{const rows=performance.getEntriesByType('resource').map(e=>({file:new URL(e.name).pathname.split('/').pop(),duration_ms:num(e.duration),transfer_bytes:e.transferSize}));set('resources',JSON.stringify(rows,null,2))});show('none');
}
if(demo===2){
 const f=$('form');f.addEventListener('submit',e=>{e.preventDefault();set('form-status','Valid — local submission only');set('data',JSON.stringify(Object.fromEntries(new FormData(f)),null,2));});
 f.addEventListener('invalid',()=>set('form-status','Invalid — review required fields and email format'),true);
 click('example',()=>{$('student').value='Demo Learner';$('email').value='learner@example.invalid';});
 function heading(){set('preview-heading',$('heading').value);set('html-source',$('preview-heading').outerHTML);}
 listen('heading','input',heading);heading();
}
if(demo===3){
 const grid=$('layout'),box=$('box-target');
 const update=()=>{const mode=$('mode').value,gap=$('gap').value;grid.classList.toggle('flex',mode==='flex');grid.style.gap=gap+'px';set('gap-val',gap);const sizes=[...grid.children].map(v=>num(v.getBoundingClientRect().width));set('layout-info','display: '+getComputedStyle(grid).display+'\ngap: '+getComputedStyle(grid).gap+'\nMeasured card widths: '+sizes.join(', ')+' px');}
 const boxUpdate=()=>{box.style.boxSizing=$('box').value;set('box-info','box-sizing: '+getComputedStyle(box).boxSizing+'\nMeasured border-box width: '+num(box.getBoundingClientRect().width)+' px');}
 listen('mode','change',update);listen('gap','input',update);listen('box','change',boxUpdate);window.addEventListener('resize',()=>{update();boxUpdate()});update();boxUpdate();
}
if(demo===4){
 const preview=$('preview');const report=()=>{set('responsive-info','Actual container width: '+num(preview.getBoundingClientRect().width)+' px\nGrid tracks: '+getComputedStyle($('adaptive')).gridTemplateColumns);};
 listen('width','input',()=>{preview.style.width=$('width').value+'px';set('width-label',$('width').value+' px');report()});
 new ResizeObserver(report).observe(preview);
 click('open',()=>{$('dialog').showModal();set('focus-status','Dialog open.');});
 $('dialog').addEventListener('close',()=>{ $('open').focus();set('focus-status','Dialog closed; focus returned to trigger.');});
}
if(demo===5){
 const makeCounter=()=>{let count=0;return()=>++count;};
 let a=makeCounter(),b=makeCounter(),ac=0,bc=0;
 const counters=()=>set('closure-info','A='+ac+', B='+bc);
 click('counter-a',()=>{ac=a();counters()});click('counter-b',()=>{bc=b();counters()});click('reset',()=>{a=makeCounter();b=makeCounter();ac=bc=0;counters()});
 function render(){const term=$('filter').value.toLowerCase(),list=fixtures.filter(c=>c.title.toLowerCase().includes(term));$('course-list').replaceChildren(...list.map(c=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.className='secondary';b.dataset.id=c.id;b.textContent=c.title;li.append(b);return li}));set('filter-info',JSON.stringify(list.map(({id,title})=>({id,title})),null,2));}
 listen('filter','input',render);$('course-list').addEventListener('click',e=>{const btn=e.target.closest('button[data-id]');if(btn)set('selection','Selected '+btn.dataset.id+' — '+btn.textContent)});render();
}
if(demo===6){
 click('run-loop',()=>{const lines=[];const log=x=>{lines.push(x);set('loop-log',lines.join('\n'));};$('run-loop').disabled=true;log('1 sync start');setTimeout(()=>{log('4 timer task');$('run-loop').disabled=false;},0);Promise.resolve().then(()=>log('3 promise microtask'));log('2 sync end')});
 let controller=null,sequence=0;
 function begin(){controller?.abort();controller=new AbortController();return {signal:controller.signal,n:++sequence};}
 function finish(n,state,data){if(n!==sequence)return;set('fetch-status',state);set('fetch-result',data?JSON.stringify(data,null,2):'');}
 async function actual(delay=0){const {signal,n}=begin();finish(n,'Loading');try{if(delay)await new Promise((resolve,reject)=>{const timer=setTimeout(resolve,delay);signal.addEventListener('abort',()=>{clearTimeout(timer);reject(new DOMException('Aborted','AbortError'))},{once:true});});const res=await fetch('./courses.json',{signal});if(!res.ok)throw new Error('HTTP '+res.status);const data=await res.json();finish(n,'Success: '+data.length+' courses',data);}catch(e){finish(n,e.name==='AbortError'?'Cancelled':'Error: '+e.message);}}
 click('fetch',()=>actual());click('slow',()=>actual(1000));click('cancel',()=>{controller?.abort();sequence++;set('fetch-status','Cancelled');set('fetch-result','')});click('fail',()=>{begin();finish(sequence,'Error: modeled offline response');});
}
if(demo===7){
 function check(){try{const v=JSON.parse($('json').value);set('ts-result',isCourse(v)?'Valid course: '+v.title:'Invalid course shape');}catch{set('ts-result','Invalid JSON');}}
 click('ts-check',check);click('ts-invalid',()=>{$('json').value='{"id":42,"title":null}';check()});fetch('./typecheck-evidence.json').then(r=>r.json()).then(e=>set('ts-diagnostic',e.diagnostic)).catch(()=>set('ts-diagnostic','See the downloadable compiler evidence.'));
}
if(demo===12){
 click('run-tests',()=>{const bug=$('bug').checked;const remain=(total,completed)=>total-completed-(bug?1:0);
 const results=[[5,2,3],[3,3,0],[4,0,4]].map(([t,c,expected])=>({actual:remain(t,c),expected,t,c}));
 $('test-results').replaceChildren(...results.map(r=>{const li=document.createElement('li');li.textContent=(r.actual===r.expected?'PASS':'FAIL')+' • '+r.t+' total, '+r.c+' completed → '+r.actual+'; expected '+r.expected;return li;}));
 set('summary',results.filter(r=>r.actual===r.expected).length+'/3 passed');
 });
}
if(demo===13){
 click('measure',()=>{const area=$('reservation');area.style.height=$('reserve').checked?'100px':'0px';const before=$('moving').getBoundingClientRect().top;area.style.height='100px';const after=$('moving').getBoundingClientRect().top;set('movement','Before: '+num(before)+' px\nAfter: '+num(after)+' px\nVertical movement: '+num(after-before)+' px');});
 click('safe',()=>set('safe-output',$('raw').value));
}
