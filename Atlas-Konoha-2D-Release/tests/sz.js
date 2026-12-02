const A=require('./load.js'),E=A.E;A.seed(5);
const pc=E.makePC({name:'Ren',sex:'m',age:20,village:'konoha',clan:'aucun',origin:'ninja',rank:'Genin',aff:['futon'],traits:['calme'],orient:'hetero'});
const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);
const rep=()=>{const o={};Object.keys(S).forEach(k=>o[k]=JSON.stringify(S[k]).length);return Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x.join(':')).join(' ')};
console.log('start',JSON.stringify(S).length,rep());
for(let y=0;y<20;y++){for(let d=0;d<360;d++){E.advance(S,24);S.mode='free';S.cb=null;S.ev=null;S.pc.hp=S.pc.hpMax;}}
console.log('20y',JSON.stringify(S).length,rep());
const n=Object.values(S.npcs); console.log('npcs',n.length,'dead',n.filter(x=>x.alive===false).length);
const keys={};n.forEach(x=>Object.keys(x).forEach(k=>keys[k]=(keys[k]||0)+(JSON.stringify(x[k])||"").length));console.log(Object.entries(keys).sort((a,b)=>b[1]-a[1]).slice(0,14).map(x=>x.join(':')).join(' '));
console.log('life',Object.keys(S.life).map(k=>k+':'+JSON.stringify(S.life[k]).length).sort((a,b)=>parseInt(b.split(':')[1])-parseInt(a.split(':')[1])).slice(0,6).join(' '));
console.log('dg',Object.keys(S.dg).map(k=>k+':'+JSON.stringify(S.dg[k]).length).join(' '));
const lf=S.life;console.log(Object.keys(lf).map(k=>k+':'+JSON.stringify(lf[k]).length+(typeof lf[k]==='object'?'('+Object.keys(lf[k]).length+')':'')).join(' '));
const r=Object.values(lf.rel);console.log('rel sample',JSON.stringify(Object.entries(lf.rel)[40]),'zero-ish',r.filter(x=>!x.rs&&Math.abs(x.fr||0)<3&&!(x.rom>0)).length);
console.log('log',S.log.length,JSON.stringify(S.log[3]).slice(0,200));
