const A=require('./load.js'),E=A.E,L=A.L,POL=A.POL;
const warns=[];console.warn=(...a)=>warns.push(a.join(' ').slice(0,300));
let wins=0,fails=0;
for(let sd=1;sd<=12;sd++){
  A.seed(sd); const village=['konoha','oto','kiri','kumo'][sd%4];
  const pc=E.makePC({name:'Ren',sex:'m',age:30,village,clan:'aucun',origin:'ninja',rank:'Jonin',aff:['futon'],traits:['calme'],orient:'hetero'});
  const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);
  const pol=S.pol[village]; S.pc.rankIdx=8; POL.install(S,village,'pc','test'); 
  const cand=POL.candidates(S,village,3).filter(n=>n.id!==pol.regent); if(!cand.length){console.log(sd,'no cand');continue;}
  pol.plot={leader:cand[0].id,since:0,ids:L.resOf(S,village).filter(n=>n.reg&&(n.rk||0)>=4).slice(0,20).map(n=>n.id),rumored:1,due:0};
  const before=S.log.length; POL.npcCoup(S,village);
  const lost=pol.kage!=='pc'; lost?wins++:fails++;
  E.choices(S); 
  if(lost){ if(S.w.status==='kage')console.log('STATUS STILL KAGE'); if(S.cast.kage&&S.npcs[S.cast.kage]&&S.npcs[S.cast.kage].isPC)console.log('cast.kage pc?'); 
    for(let i=0;i<30;i++){E.advance(S,24);S.mode='free';S.cb=null;S.ev=null;S.pc.hp=S.pc.hpMax;}
    E.choices(S); console.log(sd,village,'deposed ->',S.w.status,'hunted',S.flags.hunted,'new kage',POL.kageNpc(S,village)&&POL.kageNpc(S,village).full,S.log.slice(before).map(l=>l.t).join(' ').slice(0,160)); }
}
console.log('wins',wins,'fails',fails,'warns',warns.length,warns[0]);
