import {configs,initial} from './config.mjs';
import {evaluate,maxStep,animated} from './engine.mjs';
const n=Number(document.body.dataset.module),cfg=configs[n],by=id=>document.getElementById(id);
const el=(tag,t)=>{let x=document.createElement(tag);if(t!==undefined)x.textContent=String(t);return x};
const svg=(tag,attrs={},content)=>{let x=document.createElementNS('http://www.w3.org/2000/svg',tag);for(let [k,v] of Object.entries(attrs))x.setAttribute(k,String(v));if(content!==undefined)x.textContent=content;return x};
const f=v=>Number.isFinite(v)?String(Number(v.toFixed(2))):'undefined';
for(const c of cfg.controls){
 const wrap=el('div');wrap.className='field';const label=el('label',c.label);label.htmlFor=c.id;
 const sel=el('select');sel.id=c.id;sel.name=c.id;
 for(const [v,t] of c.values){const opt=el('option',t);opt.value=v;sel.append(opt)}sel.value=c.initial;wrap.append(label,sel);by('controls').append(wrap);
}
let step=0,timer=null,state=()=>Object.fromEntries(cfg.controls.map(c=>[c.id,by(c.id).value]));
function rows(container,a){container.replaceChildren();for(const [k,v] of a){const r=el('tr'),h=el('th',k);h.scope='row';r.append(h,el('td',v));container.append(r)}}
function detail(t){
 const host=by('detail');host.replaceChildren();if(!t)return;
 const table=el('table');table.setAttribute('aria-label','Computed data detail');let thead=el('thead'),r=el('tr');for(const v of t.headers){let h=el('th',v);h.scope='col';r.append(h)}thead.append(r);table.append(thead);const body=el('tbody');
 for(const vs of t.rows){let r=el('tr');for(const v of vs)r.append(el('td',v));body.append(r)}table.append(body);host.append(table)
}
function chart(c){
 const host=by('chart');host.replaceChildren();if(!c)return;
 host.append(el('h3',c.title));const W=480,H=c.type==='tree'?330:280;
 const v=svg('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':c.title,focusable:'false'});host.append(v);
 const line=(x1,y1,x2,y2,color='#a8b3bb',width=1)=>v.append(svg('line',{x1,y1,x2,y2,stroke:color,'stroke-width':width}));
 const label=(x,y,t,anchor='middle',size=12,color='#25394b')=>v.append(svg('text',{x,y,'text-anchor':anchor,'font-size':size,fill:color,'font-family':'system-ui, sans-serif'},String(t)));
 if(c.type==='tree'){
  const max=Math.max(1,...c.nodes.map(x=>x.level));const coords=new Map();
  for(const node of c.nodes){let level=node.level,path=node.id.slice(1);let index=[...path].reduce((a,x)=>a*2+(x==='R'?1:0),0);
   let x=W*(index+.5)/2**level,y=36+level*(H-77)/max;coords.set(node.id,[x,y]);
  }
  for(const node of c.nodes)if(node.parent){const p=coords.get(node.parent),q=coords.get(node.id);line(p[0],p[1]+19,q[0],q[1]-19,'#7895a6',1.5)}
  for(const node of c.nodes){const [x,y]=coords.get(node.id),width=Math.min(100,(W/2**node.level)-8);
   v.append(svg('rect',{x:x-width/2,y:y-19,width,height:44,rx:7,fill:node.label.startsWith('class')?'#e4f3ea':'#e3eef7',stroke:'#8199a9'}));
   label(x,y-2,node.label,'middle',width<65?10:12);label(x,y+14,'n='+node.n,'middle',10);
  }
  host.append(el('p','Each node below also appears in the computed detail table. Labels show sample count and current split or class.'));return
 }
 const margin={l:57,r:18,t:14,b:c.type==='bar'?63:54},pw=W-margin.l-margin.r,ph=H-margin.t-margin.b;
 let all=c.type==='plot'?c.series.flatMap(s=>s.points):[],xmin=c.type==='plot'?Math.min(...all.map(p=>p[0])):0,xmax=c.type==='plot'?Math.max(...all.map(p=>p[0])):c.labels.length;
 let ymin=c.type==='plot'?Math.min(...all.map(p=>p[1])):Math.min(0,...c.values),ymax=c.type==='plot'?Math.max(...all.map(p=>p[1])):Math.max(0,...c.values);
 if(xmin===xmax){xmin-=1;xmax+=1}if(ymin===ymax){ymin-=1;ymax+=1}
 let pad=(ymax-ymin)*.08;if(c.type==='plot'){ymin-=pad;ymax+=pad}else{if(ymin<0)ymin-=pad;ymax+=pad}
 const px=x=>margin.l+(x-xmin)/(xmax-xmin)*pw,py=y=>margin.t+ph-(y-ymin)/(ymax-ymin)*ph;
 for(let i=0;i<=4;i++){let y=ymin+(ymax-ymin)*i/4;line(margin.l,py(y),W-margin.r,py(y),'#d9e0e4');label(margin.l-6,py(y)+4,f(y),'end',11)}
 line(margin.l,margin.t,margin.l,margin.t+ph,'#8698a3');line(margin.l,margin.t+ph,W-margin.r,margin.t+ph,'#8698a3');
 let yl=svg('text',{x:14,y:margin.t+ph/2,transform:`rotate(-90 14 ${margin.t+ph/2})`,'text-anchor':'middle',fill:'#25394b','font-size':12},c.yLabel);v.append(yl)
 if(c.type==='plot'){
  for(let i=0;i<=4;i++){let x=xmin+(xmax-xmin)*i/4;label(px(x),margin.t+ph+17,f(x),'middle',11)}
  label(margin.l+pw/2,H-8,c.xLabel,'middle',12);
  for(const s of c.series){
   if(s.type==='line'&&s.points.length>1){v.append(svg('polyline',{points:s.points.map(p=>px(p[0])+','+py(p[1])).join(' '),fill:'none',stroke:s.color,'stroke-width':2.5,'stroke-linejoin':'round'}))}
   if(s.type==='scatter'||s.points.length===1){for(let p of s.points)v.append(svg('circle',{cx:px(p[0]),cy:py(p[1]),r:4.6,fill:s.color,stroke:'#fff','stroke-width':1.1}))}
  }
  const legend=el('ul');legend.className='legend';for(const s of c.series){let li=el('li'),sample=svg('svg',{viewBox:'0 0 18 14',width:18,height:14,'aria-hidden':'true'});sample.append(s.type==='scatter'?svg('circle',{cx:9,cy:7,r:5,fill:s.color}):svg('line',{x1:1,y1:7,x2:17,y2:7,stroke:s.color,'stroke-width':3}));li.append(sample,el('span',s.label));legend.append(li)}host.append(legend)
 }else{
  const bw=Math.min(54,pw/c.labels.length*.57);
  c.values.forEach((val,i)=>{
   const x=margin.l+(i+.5)*pw/c.labels.length,yy=py(val),base=py(0);
   v.append(svg('rect',{x:x-bw/2,y:Math.min(yy,base),width:bw,height:Math.max(1,Math.abs(base-yy)),rx:2,fill:i%2?'#3c7898':'#c55324'}));
   label(x,val<0?yy+13:yy-4,f(val),'middle',10);
   const words=String(c.labels[i]).split(' ');let lines=words.length>1?[words[0],words.slice(1).join(' ')]:words;
   lines.forEach((l,j)=>label(x,margin.t+ph+16+j*13,l,'middle',10))
  })
 }
}
function stop(){if(timer!==null){clearInterval(timer);timer=null}if(by('play'))by('play').disabled=step>=maxStep(n,state());if(by('pause'))by('pause').disabled=true}
function render(){
 const r=evaluate(n,state(),step);
 if(by('verdict').textContent!==r.status)by('verdict').textContent=r.status;
 by('verdict').dataset.state=/DIVERGING|COUNTEREXAMPLE|BLOCK|REVIEW|PENDING/.test(r.status)?'warn':'normal';
 rows(by('result'),r.rows);by('note').textContent=r.note;chart(r.chart);detail(r.table);
 if(n===24){const locked=state().evidence==='yes';by('metric').disabled=locked;by('evidence').disabled=locked;by('run').disabled=locked}
 if(animated.has(n)){const end=maxStep(n,state());by('step').disabled=step>=end;by('play').disabled=timer!==null||step>=end;by('pause').disabled=timer===null;by('progress').textContent='Step '+step+' of '+end;if(step>=end)stop()}
}
function next(){if(step<maxStep(n,state())){step++;render()}else stop()}
if(animated.has(n)){
 by('play').addEventListener('click',()=>{if(timer!==null||step>=maxStep(n,state()))return;timer=setInterval(next,500);render()});
 by('pause').addEventListener('click',()=>{stop();render()});
 by('step').addEventListener('click',()=>{stop();next()});
}else by('run').addEventListener('click',render);
by('reset').addEventListener('click',()=>{stop();for(const[k,v]of Object.entries(initial(n)))by(k).value=v;step=0;render()});
for(const c of cfg.controls)by(c.id).addEventListener('change',()=>{if(animated.has(n)){stop();step=0;render()}});
window.addEventListener('pagehide',stop);
render();
