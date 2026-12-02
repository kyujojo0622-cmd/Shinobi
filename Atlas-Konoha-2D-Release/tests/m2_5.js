// Simulation du monde : clans, carrières, recensement, approches de PNJ sur plusieurs années
const A=require('./load.js'),E=A.E,M2=A.M2,SIM=M2.sim,L=A.L;A.seed(+process.argv[2]||12);
const warns=[];console.warn=(...a)=>warns.push(a.map(String).join(' ').slice(0,260));
const years=+process.argv[3]||6;
const pc=E.makePC({name:'Ren',sex:'m',age:20,village:'konoha',clan:'aucun',origin:'ninja',rank:'Chunin',aff:['futon'],traits:['prudent','loyal']});
const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);
const abs=()=>S.world.year*360+S.world.day;
let ok=0,ko=0;const T=(n,c,x)=>{if(c){ok++;}else{ko++;console.log('✘',n,x===undefined?'':x);}};
const t0=Date.now();let appr=0;const kinds={};
const origStart=A.EV.start;A.EV.start=function(S2,id){if(/^m2_ap_/.test(id)){appr++;kinds[id]=(kinds[id]||0)+1;}return origStart.apply(this,arguments);};
const resolve=()=>{let g=0;while(S.mode!=='free'&&g++<30){E.choices(S);if(S.mode==='battle'){const a=S.cur.find(c=>c.a.arg==='act:atk');E.pick(S,a.id);}else E.pick(S,S.cur[0].id);}};
for(let m=0;m<years*12;m++){
  S.pc.hp=S.pc.hpMax;S.pc.fatigue=10;S.pc.ryo=Math.max(S.pc.ryo,500);S.flags.fed=abs()*24+S.world.hour;
  // vivre un peu : passer par quelques lieux pour que les PNJ viennent à toi
  for(const pl of ['rue','terrain','maison']){ S.menu=null;resolve();try{E.act(S,{t:'move',arg:pl});}catch(e){} E.afterAction(S);resolve(); }
  for(let d=0;d<30;d++){ if(M2.dutyPending&&M2.dutyPending(S)&&0){} E.advance(S,24); resolve(); S.pc.hp=S.pc.hpMax; S.flags.fed=abs()*24+S.world.hour; }
}
console.log('simulé',years,'ans en',((Date.now()-t0)/1000).toFixed(0),'s | année',S.world.year);
const sim=SIM.st(S);
console.log('approches de PNJ :',appr,JSON.stringify(kinds));
const cl=Object.keys(sim.clans).map(c=>[c,Math.round(sim.clans[c].loy),sim.clans[c].pst,sim.clans[c].v]).sort((a,b)=>a[1]-b[1]);
console.log('clans les plus mécontents :',cl.slice(0,5).map(x=>x.join(':')).join(' | '));
console.log('alliances :',Object.keys(sim.rel).filter(k=>sim.rel[k]>=55).map(k=>k+'='+sim.rel[k]).join(' ; '));
console.log('rivalités :',Object.keys(sim.rel).filter(k=>sim.rel[k]<=-45).map(k=>k+'='+sim.rel[k]).join(' ; '));
console.log('recensement :',SIM.census(S).map(c=>c.v+' pop'+c.pop+' b'+c.b+' d'+c.d+' m'+c.m).join(' | '));
const news=S.life.news.filter(n=>['clan','carriere','guerre','rumeur','relique','ermite'].includes(n.k));
const byk={};news.forEach(n=>byk[n.k]=(byk[n.k]||0)+1);console.log('actualités par type (80 dernières)',JSON.stringify(byk));
console.log(news.slice(0,12).map(n=>'  · '+n.t).join('\n'));
console.log('guerres',S.m2.war.hist.length,'actives',S.m2.war.list.filter(c=>c.on).length);
console.log('chefs de clan présents :',Object.keys(sim.clans).filter(c=>M2.reg(S,sim.clans[c].v).some(n=>n.clan===c&&n.chef)).length,'/',Object.keys(sim.clans).length);
console.log('rang du héros',S.pc.rankIdx,'| âge',S.pc.age,'| vivant',S.pc.hp>0);
T('pas d’exception',warns.length===0,warns.slice(0,4));
T('des approches ont eu lieu',appr>0);
T('chaque clan a un chef',Object.keys(sim.clans).filter(c=>M2.reg(S,sim.clans[c].v).filter(n=>n.clan===c).length>=3).every(c=>M2.reg(S,sim.clans[c].v).some(n=>n.clan===c&&n.chef)));
console.log('OK',ok,'KO',ko);
