import {configs,initial} from './config.mjs';
import {decide,cryptoDemo} from './engine.mjs';
const number=Number(document.body.dataset.module);
const cfg=configs[number],form=document.querySelector('#controls'),result=document.querySelector('#result'),verdict=document.querySelector('#verdict'),note=document.querySelector('#note'),run=document.querySelector('#run'),reset=document.querySelector('#reset');
const el=(tag,text)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x};
for(const c of cfg.controls){
 const wrap=el('div');wrap.className='field';const label=el('label',c.label);label.htmlFor=c.id;const select=el('select');select.id=c.id;select.name=c.id;
 for(const [v,t] of c.values){const o=el('option',t);o.value=v;select.append(o)}select.value=c.initial;wrap.append(label,select);form.append(wrap)
}
function state(){return Object.fromEntries(cfg.controls.map(c=>[c.id,document.getElementById(c.id).value]))}
function show(r){
 verdict.textContent=r.verdict;
 verdict.dataset.state=/FAIL|STOP|DENY|BLOCK|OPEN|REVIEW|GAP|INVESTIGATE|INCOMPLETE|VALIDATE/.test(r.verdict)?'review':'ok';
 result.replaceChildren();
 for(const [k,v] of r.rows){const row=el('tr');const th=el('th',k);th.scope='row';const td=el('td',String(v));row.append(th,td);result.append(row)}
 note.textContent=r.note;
}
let busy=false;
async function evaluate(){
 if(busy)return;busy=true;run.disabled=true;reset.disabled=true;verdict.textContent='Evaluating…';
 try{const s=state();show(number===12?await cryptoDemo(s.tamper==='yes'):decide(number,s))}
 catch(e){show({verdict:'LAB UNAVAILABLE',rows:[['Reason',e.message]],note:'Use a modern browser on HTTPS or localhost. No external call was attempted.'})}
 finally{busy=false;run.disabled=false;reset.disabled=false}
}
run.addEventListener('click',evaluate);
reset.addEventListener('click',()=>{for(const [k,v] of Object.entries(initial(number)))document.getElementById(k).value=v;evaluate()});
evaluate();
