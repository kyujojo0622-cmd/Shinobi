const A=require('./load.js'),E=A.E,P=A.PRG,L=A.L;
A.seed(+process.argv[2]||11);
const errs=[];console.warn=(...a)=>errs.push(a.join(' ').slice(0,300));
const say=console.log;
const CFG={
 sharingan:{clan:'uchiha',village:'konoha'},rinnegan:{clan:'uchiha',village:'konoha'},byakugan:{clan:'hyuga',village:'konoha'},
 ermite:{clan:'senju',village:'konoha',sage:1},jin:{clan:'uzumaki',village:'konoha',jin:'kurama'},signature:{clan:'namikaze',village:'konoha'},
 mokuton:{clan:'senju',village:'konoha'},sakin:{clan:'',village:'suna'},fusion:{clan:'',village:'iwa',aff:['katon','doton']},fuin:{clan:'uzumaki',village:'konoha'},
 iryo:{clan:'',village:'konoha'},rasengan:{clan:'uzumaki',village:'konoha',aff:['futon','suiton']},chidori:{clan:'',village:'konoha',aff:['raiton','futon']},
 hachimon:{clan:'',village:'konoha'},juin:{clan:'',village:'oto'}};
function mk(o){const pc=E.makePC(Object.assign({name:'Ren',sex:'m',age:34,village:'konoha',clan:'',origin:'civil',rank:'Jonin',aff:['katon','raiton'],traits:['calme'],orient:'hetero'},o||{}));const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);return S;}
function goto(S,types){const vil=S.pc.village;const ps=A.placesOf(vil);for(const ty of types){const p=ps.find(x=>x.type===ty);if(p){S.loc.place=p.id;E.populate(S);return ty}}return null}
const only=process.argv[3];
Object.keys(CFG).forEach(tid=>{
 if(only&&only!==tid)return;
 const c=CFG[tid];let S=mk(Object.assign({},c));let pc=S.pc;
 const T=P.TRACKS[tid];
 // maximise
 ['force','vitesse','endurance','controle','esprit','volonte','perception'].forEach(k=>pc.stats[k]=12);pc.rankIdx=9;pc.age=40;pc.ryo=99999;pc.genie=1;
 if(c.sage&&!P.sage(pc)){E.addSpec&&0;}
 pc.prog=pc.prog||{};const sg=P.sage(pc);if(tid==='ermite'&&!sg){ // give a sage spec
   pc.specs=(pc.specs||[]).concat(['s_crapaud']);} 
 const sage=P.sage(pc);if(sage)pc.prog[sage]=100;
 if(tid==='rinnegan'){P.rel(pc).cellules_hashirama=1;P.get(pc,'sharingan').st=5;}
 if(tid==='jin'&&pc.jin){pc.jin.bond=100;pc.jin.rage=10;pc.jin.seal=100;pc.jin.talks=20;}
 if(tid==='fuin'){pc.specs=(pc.specs||[]).concat(['sceaux']);}
 if(tid==='iryo'){pc.specs=(pc.specs||[]).concat(['medecin']);}
 if(tid==='signature'&&!(pc.specs||[]).find(s=>A.SPECS[s]&&A.SPECS[s].kind==='signature')){pc.specs=(pc.specs||[]).concat(['eclair_dieu']);P.get(pc,'fuin').st=2;}
 if(tid==='mokuton'){pc.specs=(pc.specs||[]).concat(['mokuton']);P.get(pc,'ermite').st=3;}
 if(tid==='sakin'){pc.specs=(pc.specs||[]).concat(['sakin']);}
 if(tid==='rasengan'){P.get(pc,'ermite').st=3;}
 if(tid==='hachimon'){} 
 if(tid==='byakugan'){pc.tech.hakke_64=1;}
 E.derive(pc);
 if(!pc.pgv)pc.pgv=1;
 const log=[];
 let guard=0;
 while(guard++<400){
  S.mode='free';S.cb=null;S.ev=null;S.menu=null;pc.hp=pc.hpMax;pc.fatigue=0;pc.stress=0;pc.chakra=pc.chakraMax;S.dead=false;
  P.auto(S);
  const s=P.status(S,T);if(s.done)break;
  const stg=s.stg;
  const key=stg.nom;
  if(stg.how==='train'){
    const pl=stg.place===undefined?(T.place===undefined?P.PLACES.dojo:T.place):stg.place;if(pl)goto(S,pl);
    if(!s.pre){log.push('BLOCK pre '+key+' :: '+s.checks.filter(c=>!c.ok&&!c.late).map(c=>c.txt).join('|'));break;}
    for(let i=0;i<30&&P.status(S,T).stg===stg;i++){E.advance(S,24);S.mode='free';S.cb=null;S.ev=null;S.menu=null;pc.hp=pc.hpMax;pc.fatigue=0;E.act(S,{t:'prg_do',arg:tid});}
    if(P.status(S,T).stg===stg){log.push('STUCK train '+key+' xp '+P.st(pc,tid).xp+' '+P.status(S,T).checks.filter(c=>!c.ok).map(c=>c.txt).join('|'));break;}
  } else if(stg.how==='ritual'){
    const pl=stg.rit&&stg.rit.place!==undefined?stg.rit.place:P.PLACES.calme;if(pl)goto(S,pl);
    if(!s.ok){log.push('BLOCK rit '+key+' :: '+s.checks.filter(c=>!c.ok).map(c=>c.txt).join('|'));break;}
    for(let i=0;i<12&&P.status(S,T).stg===stg;i++){E.advance(S,24);S.mode='free';S.menu=null;S.dead=false;pc.hp=pc.hpMax;
      if(stg.rit&&stg.rit.cost&&stg.rit.cost.relic&&!P.rel(pc)[stg.rit.cost.relic])P.rel(pc)[stg.rit.cost.relic]=1;
      E.act(S,{t:'prg_rit',arg:tid+'|'});if(S.menu&&S.menu.items[0]&&S.menu.items[0].t==='prg_rit')E.act(S,{t:'prg_rit',arg:S.menu.items[0].arg});}
    if(P.status(S,T).stg===stg){log.push('STUCK rit '+key+' '+(S.log.slice(-2).map(x=>x.t.slice(0,80)).join('/')));break;}
  } else if(stg.how==='shock'){
    P.trigger(S,stg.on[0]);if(P.status(S,T).stg===stg){log.push('STUCK shock '+key+' '+P.status(S,T).checks.filter(c=>!c.ok).map(c=>c.txt).join('|'));break;}
  } else {log.push('BLOCK auto '+key+' :: '+s.checks.filter(c=>!c.ok).map(c=>c.txt).join('|'));break;}
 }
 const fin=P.status(S,T);
 say((fin.done?'DONE ':'PART ')+tid+' st '+P.st(pc,tid).st+'/'+T.stages.length,log.join(' ; '),'techs:',Object.keys(pc.tech).filter(k=>A.TECH[k]&&A.TECH[k].prg).length);
});
console.log('errs',errs.length,errs.slice(0,8));
