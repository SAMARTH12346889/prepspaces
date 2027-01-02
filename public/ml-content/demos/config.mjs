// All controls are finite, bounded values. No arbitrary code inputs.
const S=(id,label,values,initial=values[0])=>({id,label,values:values.map(v=>Array.isArray(v)?v:[String(v),String(v)]),initial:String(initial)});
const yes=(id,label,initial='no')=>S(id,label,[['no','No'],['yes','Yes']],initial);
export const configs={
1:{controls:[S('train','Training percent',[50,60,70],60),S('val','Validation percent',[10,20],20),S('seed','Seed',[42,7])],check:['Training','60'],changes:[['train','70','Training','70'],['val','10','Validation','10']]},
2:{controls:[S('w1','Coefficient w1',[1,2,3],2),S('w2','Coefficient w2',[-2,-1,0],-1)],check:['MSE','1'],changes:[['w1','1','Predictions','0, 0'],['w2','0','Predictions','2, 4']]},
3:{controls:[S('dup','Repeated record',['keep','remove'],'remove'),S('method','Imputation',['mean','median'])],check:['Statistic','5.3333'],changes:[['method','median','Statistic','4'],['dup','keep','Statistic','7']]},
4:{controls:[yes('outlier','Include extreme point')],check:['Pearson r','1'],changes:[['outlier','yes','Pairs','5'],['outlier','no','Pearson r','1']]},
5:{controls:[S('rate','Learning rate',[.02,.1,.6],.1)],check:['Training MSE','9'],changes:[['rate','0.6','Training MSE','9']],animation:true},
6:{controls:[S('degree','Polynomial degree',[1,3,7]),S('alpha','Ridge penalty',[0,.1,1])],check:['Degree','1'],changes:[['degree','7','Degree','7'],['alpha','1','Ridge penalty','1']]},
7:{controls:[S('z','Logit z',[-2,0,1.0986,2],1.0986),S('threshold','Decision threshold',[.3,.5,.7,.8],.7)],check:['Probability','0.75'],changes:[['threshold','0.8','Predicted class','0'],['z','2','Predicted class','1']]},
8:{controls:[S('depth','Maximum split depth',[1,2,3],2)],check:['Visible nodes','1'],changes:[['depth','3','Maximum depth','3']],animation:true},
9:{controls:[S('count','Estimator count',[1,3,5])],check:['Mean prediction','2'],changes:[['count','3','Squared ensemble error','0'],['count','5','Mean prediction','4']]},
10:{controls:[S('w','Candidate weight',[.5,1,2],1),S('c','Regularization tradeoff C',[.1,1,10],1)],check:['Margin width','2'],changes:[['w','2','Margin width','1'],['c','10','C','10']]},
11:{controls:[S('x','Query x',[0,1,2,3],0),S('y','Query y',[0,1,2,3],0),S('k','Neighbor count',[1,3,5],3),S('metric','Distance',['euclidean','manhattan'])],check:['Prediction','0'],changes:[['x','3','Query','3, 0'],['y','3','Prediction','1'],['metric','manhattan','Prediction','1']]},
12:{controls:[S('threshold','Classification threshold',[.2,.5,.8,1],.5),S('fp','False positive cost',[1,2,4],1),S('fn','False negative cost',[1,2,4],4)],check:['TP','2'],changes:[['threshold','1','Precision','undefined'],['threshold','0.8','TP','2'],['fn','1','Total cost','3']]},
13:{controls:[S('method','Training-fit transform',['standard','minmax']),S('value','Incoming value',[2,4,8,10],8)],check:['Transformed','2.4495'],changes:[['method','minmax','Transformed','1.5'],['value','4','Transformed','0.5']]},
14:{controls:[S('fit','Fit scope',[['train','Training only'],['global','Global (invalid counterexample)']])],check:['Fitted mean','4'],changes:[['fit','global','Fitted mean','10.8'],['fit','train','Transform 20','16']]},
15:{controls:[S('k','Cluster count',[2,3])],check:['Iteration','0'],changes:[['k','3','Clusters','3']],animation:true},
16:{controls:[S('cov','Off-diagonal covariance',[-2,0,1,2],2)],check:['Eigenvalues','5, 1'],changes:[['cov','0','Eigenvalues','3, 3'],['cov','-2','Projection of (2,0)','1, -1']]},
17:{controls:[S('value','Incoming observation',[8,10,12,15],15),S('threshold','Absolute z threshold',[2,3,4],3)],check:['z-score','3.0619'],changes:[['threshold','4','Absolute threshold','4'],['value','10','z-score','0']]},
18:{controls:[S('profile','Profile',['math','systems']),S('seen','Already seen item',['none','A','B','C','D'])],check:['Top item','B'],changes:[['seen','B','Top item','A'],['profile','systems','Top item','D']]},
19:{controls:[S('method','Forecast method',[['persistence','Persistence'],['seasonal','Seasonal lag 2'],['mean','Trailing mean 3']])],check:['MAE','1.5'],changes:[['method','seasonal','MAE','1'],['method','mean','Method','mean']]},
20:{controls:[S('prior','Symmetric prior strength',[1,3,5]),S('success','Observed successes',[0,5,8,10],8),S('fail','Observed failures',[0,2,5],2)],check:['Posterior','Beta(9,3)'],changes:[['prior','5','Posterior mean','0.65'],['success','0','Posterior','Beta(5,7)']]},
21:{controls:[S('h','Hypothesis count',[10,100,1000],100),S('n','Sample count',[50,200,800],200),S('delta','δ',[.01,.05,.1],.05)],check:['Risk gap bound','0.144'],changes:[['n','800','Risk gap bound','0.072'],['h','1000','Hypothesis count','1000']]},
22:{controls:[S('depth','Tree depth',[1,2,3])],check:['Depth','1'],changes:[['depth','2','Depth','2'],['depth','3','Depth','3']]},
23:{controls:[S('shift','Incoming feature shift',[0,1,3],3),S('schema','Schema',['ok','bad']),S('labels','Label evidence',['missing','available'])],check:['Absolute shift','3'],changes:[['labels','available','Label evidence','available'],['shift','0','Absolute shift','0'],['schema','bad','Schema','bad']]},
24:{controls:[S('metric','Declared selection metric',['f1','accuracy']),yes('evidence','Evidence checklist completed')],check:['Final holdout','Not exposed in this browser model'],changes:[['metric','accuracy','Declared metric','accuracy'],['evidence','yes','Evidence checklist','Recorded in fixture']]}
};
export const initial=n=>Object.fromEntries(configs[n].controls.map(c=>[c.id,c.initial]));
