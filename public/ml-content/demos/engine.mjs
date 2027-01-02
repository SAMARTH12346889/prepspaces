// Dependency-free deterministic educational ML computations. No network, eval, storage or server training.
export const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
export const mse=(y,p)=>mean(y.map((v,i)=>(v-p[i])**2));
const sum=a=>a.reduce((s,x)=>s+x,0);
const fmt=(v,d=4)=>Number.isFinite(v)?String(Number(v.toFixed(d))):'undefined';
const std=a=>Math.sqrt(mean(a.map(v=>(v-mean(a))**2)));
const median=a=>{const s=[...a].sort((x,y)=>x-y);return(s[Math.floor((s.length-1)/2)]+s[Math.floor(s.length/2)])/2};
const seq=(lo,hi,n=101)=>Array.from({length:n},(_,i)=>lo+(hi-lo)*i/(n-1));
const sigmoid=x=>1/(1+Math.exp(-x));
const result=(status,rows,note,chart=null,table=null)=>({status,rows,note,chart,table});
const series=(label,points,type='line',color='#c55324')=>({label,points,type,color});
const plot=(title,x,y,lines)=>({type:'plot',title,xLabel:x,yLabel:y,series:lines});
const bar=(title,y,labels,values)=>({type:'bar',title,yLabel:y,labels,values});
export function split(n,trainPct,valPct,seed){
 let a=Array.from({length:n},(_,i)=>i),s=seed>>>0;
 for(let i=n-1;i>0;i--){s=(Math.imul(1664525,s)+1013904223)>>>0;let j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}
 const nt=Math.floor(n*trainPct/100),nv=Math.floor(n*valPct/100);return [a.slice(0,nt),a.slice(nt,nt+nv),a.slice(nt+nv)];
}
export function gradient(rate,steps){
 const x=[-2,-1,0,1,2],y=x.map(v=>2*v+1);let w=0,b=0;const history=[mse(y,x.map(v=>w*v+b))];
 for(let i=0;i<steps;i++){const r=x.map((v,j)=>w*v+b-y[j]);const dw=2*mean(r.map((v,j)=>v*x[j])),db=2*mean(r);w-=rate*dw;b-=rate*db;history.push(mse(y,x.map(v=>w*v+b)))}
 return {w,b,history,x,y}
}
export const gini=points=>{if(!points.length)return 0;let p=mean(points.map(v=>v[1]));return 1-p*p-(1-p)**2};
const majority=points=>mean(points.map(v=>v[1]))>.5?1:0;
export function bestSplit(points){
 const xs=[...new Set(points.map(v=>v[0]))].sort((a,b)=>a-b);let best=null;
 for(let i=1;i<xs.length;i++){
  const t=(xs[i-1]+xs[i])/2,l=points.filter(v=>v[0]<=t),r=points.filter(v=>v[0]>t);
  if(!l.length||!r.length)continue;const weighted=(l.length*gini(l)+r.length*gini(r))/points.length;const gain=gini(points)-weighted;
  if(!best||gain>best.gain+1e-12)best={t,l,r,gain,weighted};
 }
 return best
}
export function buildTree(points,depth){
 const nodes=[{id:'R',level:0,points}];let expanded=0;
 for(let i=0;i<nodes.length;i++){
  let node=nodes[i];node.pred=majority(node.points);node.gini=gini(node.points);
  const best=bestSplit(node.points);
  if(node.level>=depth||!best||best.gain<=1e-12)continue;
  node.split=best.t;node.gain=best.gain;node.weighted=best.weighted;node.expand=++expanded;
  nodes.push({id:node.id+'L',parent:node.id,level:node.level+1,reveal:node.expand,points:best.l},{id:node.id+'R',parent:node.id,level:node.level+1,reveal:node.expand,points:best.r});
 }
 return {nodes,expanded}
}
export function treePredict(tree,x){let id='R';for(;;){const n=tree.nodes.find(n=>n.id===id);if(n.split===undefined)return n.pred;id+=x<=n.split?'L':'R'}}
const td=[[1,0],[2,0],[3,0],[4,1],[5,0],[6,1],[7,1],[8,1],[9,0],[10,1]];
function solve(A,b){
 const m=A.map((r,i)=>[...r,b[i]]),n=b.length;
 for(let k=0;k<n;k++){let p=k;for(let j=k+1;j<n;j++)if(Math.abs(m[j][k])>Math.abs(m[p][k]))p=j;
  [m[k],m[p]]=[m[p],m[k]];let q=m[k][k];if(Math.abs(q)<1e-12)throw Error('Singular fit');for(let j=k;j<=n;j++)m[k][j]/=q;
  for(let i=0;i<n;i++)if(i!==k){let q=m[i][k];for(let j=k;j<=n;j++)m[i][j]-=q*m[k][j]}
 }
 return m.map(r=>r[n])
}
export function poly(degree,alpha){
 const x=[-.9,-.65,-.4,-.15,.15,.4,.65,.9],noise=[.3,-.2,.2,-.3,.2,-.1,.25,-.25];const y=x.map((v,i)=>Math.sin(3*v)+noise[i]),vx=[-1,-.8,-.5,-.25,0,.25,.5,.8,1],vy=vx.map(v=>Math.sin(3*v));
 const A=Array.from({length:degree+1},(_,i)=>Array.from({length:degree+1},(_,j)=>sum(x.map(v=>v**(i+j)))+(i===j&&i>0?alpha:0)));
 const b=Array.from({length:degree+1},(_,i)=>sum(x.map((v,j)=>v**i*y[j])));
 const w=solve(A,b),predict=x=>sum(w.map((v,i)=>v*x**i));
 return {w,predict,x,y,vx,vy,train:mse(y,x.map(predict)),val:mse(vy,vx.map(predict))};
}
export function confusion(labels,scores,threshold){
 let tp=0,tn=0,fp=0,fn=0;labels.forEach((v,i)=>{let p=scores[i]>=threshold;if(v&&p)tp++;else if(v&&!p)fn++;else if(!v&&p)fp++;else tn++});
 const ratio=(a,b)=>b?a/b:NaN;return {tp,tn,fp,fn,accuracy:(tp+tn)/labels.length,precision:ratio(tp,tp+fp),recall:ratio(tp,tp+fn),f1:ratio(2*tp,2*tp+fp+fn)}
}
function corr(xs,ys){let a=mean(xs),b=mean(ys);return mean(xs.map((v,i)=>(v-a)*(ys[i]-b)))/(std(xs)*std(ys))}
const cp=[[0,0],[0,2],[1,1],[8,8],[8,10],[9,9],[4,1],[4,3]];
export function kmeans(k,steps){
 let centers=k===2?[[0,0],[8,8]]:[[0,0],[8,8],[4,1]];let assignment=[];
 function assign(){return cp.map(p=>centers.map(c=>(c[0]-p[0])**2+(c[1]-p[1])**2).reduce((best,v,i,a)=>v<a[best]?i:best,0))}
 for(let i=0;i<steps;i++){assignment=assign();centers=centers.map((c,j)=>{let a=cp.filter((_,i)=>assignment[i]===j);return a.length?[mean(a.map(p=>p[0])),mean(a.map(p=>p[1]))]:c})}
 assignment=assign();return {centers,assignment,inertia:sum(cp.map((p,i)=>(p[0]-centers[assignment[i]][0])**2+(p[1]-centers[assignment[i]][1])**2))};
}
function betaDensity(x,a,b){let logB=0;for(let i=1;i<a;i++)logB+=Math.log(i);for(let i=1;i<b;i++)logB+=Math.log(i);for(let i=1;i<a+b;i++)logB-=Math.log(i);return Math.exp((a-1)*Math.log(x)+(b-1)*Math.log1p(-x)-logB)}
export const animated=new Set([5,8,15]);
export const maxStep=(n,s)=>n===5?25:n===8?buildTree(td,+s.depth).expanded:n===15?6:0;
export function evaluate(n,s,step=0){
 switch(n){
 case 1:{
  let [tr,va,te]=split(100,+s.train,+s.val,+s.seed);let disjoint=new Set([...tr,...va,...te]).size===100;
  return result('SPLIT READY',[['Training',tr.length],['Validation',va.length],['Untouched test',te.length],['Disjoint IDs',disjoint?'Yes':'No'],['First five training IDs',tr.slice(0,5).join(', ')]],'Seeded illustrative shuffle for independent rows. Group/time-aware splits need different strategy.',bar('Actual partition counts','Rows',['Train','Validation','Test'],[tr.length,va.length,te.length]));
 }
 case 2:{
  const w=[+s.w1,+s.w2],X=[[1,2],[3,4]],y=[2,2],p=X.map(r=>r[0]*w[0]+r[1]*w[1]+1),r=p.map((v,i)=>v-y[i]),g=[sum(r.map((v,i)=>v*X[i][0])),sum(r.map((v,i)=>v*X[i][1]))];
  return result('MATRIX COMPUTED',[['Predictions',p.map(v=>fmt(v)).join(', ')],['Residuals',r.map(v=>fmt(v)).join(', ')],['MSE',fmt(mse(y,p))],['Weight gradient',g.map(v=>fmt(v)).join(', ')],['Bias gradient',fmt(2*mean(r))]],'X shape 2×2, w length 2, fixed b=1; gradient of mean squared error.',bar('Prediction vs target','Value',['Prediction 1','Target 1','Prediction 2','Target 2'],[p[0],2,p[1],2]));
 }
 case 3:{
  let a=[2,4,null,10,10];if(s.dup==='remove')a.pop();const observed=a.filter(x=>x!==null),v=s.method==='median'?median(observed):mean(observed);
  return result('CLEANING COMPUTED',[['Rows',a.length],['Missing',1],['Statistic',fmt(v)],['Imputed values',a.map(x=>fmt(x===null?v:x)).join(', ')]],'The last row repeats a synthetic record ID. Compute statistic on training records only.',bar('Imputed training values','Value',a.map((_,i)=>String(i+1)),a.map(x=>x===null?v:x)));
 }
 case 4:{
  let x=[1,2,3,4],y=[2,4,6,8];if(s.outlier==='yes'){x.push(5);y.push(-3)}
  let r=corr(x,y);
  return result('ASSOCIATION COMPUTED',[['Pairs',x.length],['Pearson r',fmt(r)],['Interpretation','Association, not causation']],'One observation can substantially change the estimated correlation.',plot('Paired observations','x','y',[series('Observations',x.map((v,i)=>[v,y[i]]),'scatter')]));
 }
 case 5:{
  const g=gradient(+s.rate,step),last=g.history.at(-1);let status=last>g.history[0]*2?'DIVERGING':step===0?'INITIAL':last<.01?'NEAR OPTIMUM':'TRAINING';
  return result(status,[['Iteration',step],['Weight w',fmt(g.w)],['Bias b',fmt(g.b)],['Training MSE',fmt(last,6)],['Initial MSE','9'],['Optimum w,b','2, 1']],'Actual simultaneous batch updates; loss axis is log10(MSE), floored at 1e-12 for display.',
   plot('Gradient descent loss','Iteration','log10(MSE)',[series('Actual loss',g.history.map((v,i)=>[i,Math.log10(Math.max(v,1e-12))]))]),
   {headers:['x','Actual y','Current prediction'],rows:g.x.map((v,i)=>[v,g.y[i],fmt(g.w*v+g.b)])});
 }
 case 6:{
  let p=poly(+s.degree,+s.alpha);return result('FIT COMPUTED',[['Degree',s.degree],['Ridge penalty',s.alpha],['Training MSE',fmt(p.train,6)],['Validation MSE',fmt(p.val,6)],['Gap: val − train',fmt(p.val-p.train,6)]],'Actual small polynomial fit with unpenalized intercept. Validation uses distinct synthetic points; no final test here.',plot('Training fit and separate validation points','x','y',[series('Fitted curve',seq(-1,1).map(x=>[x,p.predict(x)])),series('Train',p.x.map((v,i)=>[v,p.y[i]]),'scatter','#305d80'),series('Validation',p.vx.map((v,i)=>[v,p.vy[i]]),'scatter','#26876a')]));
 }
 case 7:{
  let z=+s.z,p=sigmoid(z),t=+s.threshold;return result(p>=t?'CLASS 1':'CLASS 0',[['Logit',s.z],['Probability',fmt(p)],['Threshold',s.threshold],['Predicted class',p>=t?1:0]],'Probability unchanged when threshold changes; calibration is a separate evaluation.',plot('Logistic sigmoid and threshold','Logit','Probability',[series('Sigmoid',seq(-6,6).map(v=>[v,sigmoid(v)])),series('Threshold',[[-6,t],[6,t]],'line','#526d82'),series('Current score',[[z,p]],'scatter','#26876a')]));
 }
 case 8:{
  let tree=buildTree(td,+s.depth),visible=tree.nodes.filter(v=>(v.reveal??0)<=step),root=tree.nodes[0];let revealed=visible.filter(v=>v.expand!==undefined&&v.expand<=step);
  return result(step>=tree.expanded?'TREE COMPLETE':step?'GROWING':'ROOT READY',[['Maximum depth',s.depth],['Root Gini',fmt(root.gini)],['Best root threshold',root.split??'none'],['Root gain',fmt(root.gain??0)],['Expanded splits',step+' / '+tree.expanded],['Visible nodes',visible.length]],'Greedy midpoint split search; equal gain selects smaller threshold. A node displays its majority class until split is revealed.',
    {type:'tree',title:'Actual greedy split tree',nodes:visible.map(v=>({id:v.id,parent:v.parent,level:v.level,n:v.points.length,gini:fmt(v.gini),label:v.expand!==undefined&&v.expand<=step?'x ≤ '+v.split:'class '+v.pred}))},
    {headers:['Node','Samples','Gini','Decision'],rows:visible.map(v=>[v.id,v.points.length,fmt(v.gini),v.expand!==undefined&&v.expand<=step?'x ≤ '+v.split:'class '+v.pred])});
 }
 case 9:{
  let p=[2,4,6,3,5].slice(0,+s.count),avg=mean(p);return result('AGGREGATED',[['Predictions',p.join(', ')],['Mean prediction',fmt(avg)],['True target',4],['Squared ensemble error',fmt((avg-4)**2)],['Mean individual squared error',fmt(mean(p.map(x=>(x-4)**2)))]],'Fixed predictions illustrate averaging; no claim all ensembles improve.',bar('Estimator predictions vs average','Prediction',[...p.map((_,i)=>'Model '+(i+1)),'Mean','Truth'],[...p,avg,4]));
 }
 case 10:{
  const w=+s.w,C=+s.c,pts=[[-2,-1],[-1,-1],[-.2,1],[.3,-1],[1,1],[2,1]],losses=pts.map(([x,y])=>Math.max(0,1-y*w*x));let obj=.5*w*w+C*sum(losses);
  return result('OBJECTIVE COMPUTED',[['Candidate weight',w],['C',C],['Margin width',fmt(2/Math.abs(w))],['Hinge sum',fmt(sum(losses))],['Objective',fmt(obj)],['Violations',losses.filter(v=>v>0).length]],'Fixed 1D candidate and b=0, not solving SVM training. Compare objective tradeoffs.',plot('Hinge loss per signed margin','Signed margin','Loss',[series('Hinge',seq(-2,3).map(x=>[x,Math.max(0,1-x)])),series('Fixture points',pts.map(([x,y],i)=>[y*w*x,losses[i]]),'scatter','#26876a')]));
 }
 case 11:{
  const points=[[0,0,0],[1,0,0],[0,1,0],[2,2,1],[3,2,1],[2,3,1]],qx=+s.x,qy=+s.y,k=+s.k;
  const sorted=points.map((p,i)=>({p,i,d:s.metric==='manhattan'?Math.abs(qx-p[0])+Math.abs(qy-p[1]):Math.hypot(qx-p[0],qy-p[1])})).sort((a,b)=>a.d-b.d||a.i-b.i);
  let chosen=sorted.slice(0,k),votes=sum(chosen.map(v=>v.p[2])),pred=votes>k/2?1:0;
  return result('CLASS '+pred,[['Query',qx+', '+qy],['Neighbors',k],['Class 1 votes',votes],['Class 0 votes',k-votes],['Prediction',pred]],'Distances computed on fixed data; ties broken by row order, vote ties to class 0.',plot('Nearest-neighbor fixture','x','y',[series('Class 0',points.filter(p=>p[2]===0).map(p=>p.slice(0,2)),'scatter','#305d80'),series('Class 1',points.filter(p=>p[2]===1).map(p=>p.slice(0,2)),'scatter','#c55324'),series('Query',[[qx,qy]],'scatter','#26876a')]),{headers:['Rank','Point','Class','Distance'],rows:chosen.map((v,i)=>[i+1,v.p.slice(0,2).join(', '),v.p[2],fmt(v.d)])});
 }
 case 12:{
  const labels=[1,0,1,0,0,1,1,0],scores=[.95,.85,.8,.6,.45,.4,.2,.1],x=confusion(labels,scores,+s.threshold),cost=x.fp*(+s.fp)+x.fn*(+s.fn);
  return result('METRICS COMPUTED',[['TP',x.tp],['FP',x.fp],['FN',x.fn],['TN',x.tn],['Accuracy',fmt(x.accuracy)],['Precision',fmt(x.precision)],['Recall',fmt(x.recall)],['F1',fmt(x.f1)],['Total cost',cost]],'Undefined ratios shown explicitly. Change only the validation operating threshold, not final test.',bar('Actual confusion counts','Count',['TP','FP','FN','TN'],[x.tp,x.fp,x.fn,x.tn]));
 }
 case 13:{
  const train=[2,4,6],q=+s.value,mu=mean(train),sd=std(train),v=s.method==='standard'?(q-mu)/sd:(q-2)/4;
  return result('TRANSFORMED',[['Training mean',mu],['Population σ',fmt(sd)],['Training min/max','2 / 6'],['Incoming value',q],['Transformed',fmt(v)]],'Incoming data is transformed, never used to fit statistics.',bar('Training and query before transform','Value',['Train 1','Train 2','Train 3','Incoming'],[...train,q]));
 }
 case 14:{
  let invalid=s.fit==='global',a=invalid?[2,4,6,20,22]:[2,4,6],mu=mean(a);
  return result(invalid?'LEAKAGE COUNTEREXAMPLE':'TRAIN-ONLY FIT',[['Fit records',a.length],['Fitted mean',fmt(mu)],['Transform 20',fmt(20-mu)],['Holdout included in fit',invalid?'Yes — invalid':'No']],'Global fitting is intentionally invalid. Actual pipelines must fit only training within each fold.',bar('Fit statistics comparison','Value',['Train-only mean','Selected mean'],[4,mu]));
 }
 case 15:{
  let k=+s.k,r=kmeans(k,step),colors=['#305d80','#c55324','#26876a'];return result(step>=6?'ITERATION LIMIT':step?'CENTROIDS UPDATED':'INITIAL CENTROIDS',[['Iteration',step],['Clusters',k],['Inertia',fmt(r.inertia)],['Centers',r.centers.map(v=>'('+v.map(x=>fmt(x,2)).join(', ')+')').join(' · ')]],'Actual Lloyd assignment/update with fixed seed centers. Empty cluster retains previous center.',plot('Fixed points and current centroids','x','y',[...r.centers.map((_,i)=>series('Cluster '+(i+1),cp.filter((p,j)=>r.assignment[j]===i),'scatter',colors[i])),series('Centroids',r.centers,'scatter','#172b3d')]));
 }
 case 16:{
  const c=+s.cov,lambda1=3+Math.abs(c),lambda2=3-Math.abs(c),v=c<0?[Math.SQRT1_2,-Math.SQRT1_2]:c>0?[Math.SQRT1_2,Math.SQRT1_2]:[1,0],score=2*v[0],p=v.map(x=>x*score);
  return result(c===0?'DEGENERATE EIGENVALUES':'EIGENPAIRS COMPUTED',[['Covariance','[[3,'+c+'],['+c+',3]]'],['Eigenvalues',lambda1+', '+lambda2],['First variance fraction',fmt(lambda1/6)],['Chosen first axis',v.map(x=>fmt(x)).join(', ')],['Projection of (2,0)',p.map(x=>fmt(x)).join(', ')]],'At equal eigenvalues there is no unique leading axis; signs are arbitrary.',plot('Principal-axis projection','x','y',[series('Leading axis',[v.map(x=>-3*x),v.map(x=>3*x)],'line','#305d80'),series('Point',[[2,0]],'scatter','#c55324'),series('Projection',[p],'scatter','#26876a')]));
 }
 case 17:{
  let q=+s.value,t=+s.threshold,z=(q-10)/Math.sqrt(8/3);return result(Math.abs(z)>=t?'REVIEW FLAG':'NO THRESHOLD FLAG',[['Reference mean',10],['Reference σ',fmt(Math.sqrt(8/3))],['z-score',fmt(z)],['Absolute threshold',t]],'Score is unusualness in a toy reference population, not an incident probability.',bar('Absolute deviation vs threshold','z units',['|z|','Threshold'],[Math.abs(z),t]));
 }
 case 18:{
  const profile=s.profile==='math'?[1,1,0]:[0,1,1],items=[['A',[1,0,0]],['B',[1,1,0]],['C',[0,0,1]],['D',[0,1,1]]];
  const norm=a=>Math.hypot(...a),rank=items.filter(x=>x[0]!==s.seen).map(([name,v])=>[name,sum(v.map((x,i)=>x*profile[i]))/(norm(v)*norm(profile))]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  return result('RANKED',[['Profile',profile.join(', ')],['Filtered seen',s.seen],['Top item',rank[0][0]],['Top score',fmt(rank[0][1])]],'Actual cosine similarity on fixed vectors; similarity is not proof of relevance.',bar('Eligible item cosine similarity','Similarity',rank.map(x=>x[0]),rank.map(x=>x[1])),{headers:['Rank','Item','Cosine'],rows:rank.map((x,i)=>[i+1,x[0],fmt(x[1])])});
 }
 case 19:{
  const y=[10,12,11,13,12,14,13,15,14,16,15,17],start=6;let t=Array.from({length:y.length-start},(_,i)=>i+start),p=t.map(i=>s.method==='seasonal'?y[i-2]:s.method==='mean'?mean(y.slice(i-3,i)):y[i-1]),actual=t.map(i=>y[i]);
  return result('FORECAST EVALUATED',[['Forecast type','Rolling one-step'],['Method',s.method],['Holdout steps',t.length],['MAE',fmt(mean(actual.map((v,i)=>Math.abs(v-p[i]))))]],'Actual previous readings available at each forecast origin. Not multi-step prediction.',plot('Chronological actual vs forecast','Period','Value',[series('Actual',t.map((v,i)=>[v,actual[i]]),'line','#305d80'),series('Forecast',t.map((v,i)=>[v,p[i]]))]));
 }
 case 20:{
  const a=+s.prior+(+s.success),b=+s.prior+(+s.fail),pr=+s.prior;
  return result('POSTERIOR COMPUTED',[['Prior','Beta('+pr+','+pr+')'],['Posterior','Beta('+a+','+b+')'],['Posterior mean',fmt(a/(a+b))],['Posterior variance',fmt(a*b/((a+b)**2*(a+b+1)),6)],['MLE',fmt(+s.success/(+s.success + +s.fail))]],'Integer-parameter beta density under independent Bernoulli model; not a real-world calibrated probability.',plot('Prior and posterior density','θ','Density',[series('Prior',seq(.001,.999).map(x=>[x,betaDensity(x,pr,pr)]),'line','#305d80'),series('Posterior',seq(.001,.999).map(x=>[x,betaDensity(x,a,b)]))]));
 }
 case 21:{
  let H=+s.h,n=+s.n,d=+s.delta,f=t=>Math.min(1,Math.sqrt(Math.log(2*H/d)/(2*t)));return result('BOUND COMPUTED',[['Hypothesis count',H],['Independent samples',n],['Failure probability δ',d],['Risk gap bound',fmt(f(n))]],'Finite fixed class, iid samples, bounded loss [0,1]. Not a measured error or bound for unbounded MSE.',plot('Bound vs independent sample count','n','Risk gap bound',[series('Bound',seq(50,1000,60).map(t=>[t,f(t)])),series('Selected n',[[n,f(n)]],'scatter','#26876a')]));
 }
 case 22:{
  let pts=[[1,0],[2,0],[3,1],[4,0],[5,1],[6,1],[7,0],[8,1],[9,1],[10,0],[11,1],[12,1]],depth=+s.depth,scores=[];
  for(let fold=0;fold<3;fold++){let tr=pts.filter((_,i)=>i%3!==fold),va=pts.filter((_,i)=>i%3===fold),tree=buildTree(tr,depth);scores.push(mean(va.map(([x,y])=>treePredict(tree,x)===y?1:0)))}
  return result('CV COMPUTED',[['Depth',depth],['Fold accuracies',scores.map(x=>fmt(x)).join(', ')],['CV mean',fmt(mean(scores))],['Fold std (population)',fmt(std(scores))]],'Actual toy interleaved 3-fold tree fits, no held-out test exposed. Real split strategy must match data.',bar('Independent validation folds','Accuracy',['Fold 1','Fold 2','Fold 3'],scores));
 }
 case 23:{
  let ref=[1,2,3,4],incoming=ref.map(v=>v+(+s.shift)),delta=Math.abs(mean(ref)-mean(incoming));let status=s.schema==='bad'?'BLOCK: SCHEMA':s.labels==='missing'?'REVIEW: LABELS PENDING':delta>1?'REVIEW: DRIFT':'GATE SATISFIED IN MODEL';
  return result(status,[['Reference mean',fmt(mean(ref))],['Incoming mean',fmt(mean(incoming))],['Absolute shift',fmt(delta)],['Allowed shift',1],['Schema',s.schema],['Label evidence',s.labels]],'Drift is an input signal, not proof of concept drift or real model release readiness.',bar('Feature means','Mean',['Reference','Incoming'],[mean(ref),mean(incoming)]));
 }
 case 24:{
  const tr=[[1,0],[2,0],[3,0],[4,1],[5,0],[6,1],[7,1],[8,1]],va=[[1.5,0],[3.5,0],[4.5,1],[5.5,1],[7.5,1],[8.5,0]];
  let rates=[['Majority',va.map(()=>majority(tr))],...([1,3].map(d=>{let t=buildTree(tr,d);return ['Tree depth '+d,va.map(p=>treePredict(t,p[0]))]}))];
  const scores=rates.map(([name,p])=>{let m=confusion(va.map(x=>x[1]),p,.5);return [name,s.metric==='f1'?m.f1:m.accuracy]}).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));let ready=s.evidence==='yes';
  return result(ready?'CANDIDATE LOCKED IN MODEL':'VALIDATION ONLY',[['Declared metric',s.metric],['Best candidate',scores[0][0]],['Best validation score',fmt(scores[0][1])],['Final holdout','Not exposed in this browser model'],['Evidence checklist',ready?'Recorded in fixture':'Pending']], 'Actual small model fits on fixed training data; test is intentionally not available. Complete real capstone notebook separately.',bar('Candidate validation metrics',s.metric,scores.map(x=>x[0]),scores.map(x=>x[1])));
 }
 default:throw Error('Unknown module')
 }
}
