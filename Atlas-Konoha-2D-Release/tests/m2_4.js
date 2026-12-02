// Batailles par unités : ordres, obéissance, plusieurs fronts, conséquences sur la guerre
const A=require('./load.js'),E=A.E,M2=A.M2,BT=M2.bt;A.seed(+process.argv[2]||9);
const warns=[];console.warn=(...a)=>warns.push(a.map(String).join(' ').slice(0,200));
let ok=0,ko=0;const T=(n,c,x)=>{if(c){ok++;}else{ko++;console.log('✘',n,x===undefined?'':x);}};
const mk=(o)=>{const pc=E.makePC(Object.assign({name:'Ren',sex:'m',age:22,village:'konoha',clan:'aucun',origin:'ninja',rank:'Chunin',aff:['futon'],traits:['prudent']},o));const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);let g=0;while(S.mode!=='free'&&g++<20){E.pick(S,S.cur[0].id);}return S;};
const play=(S,pol)=>{let g=0;while(S.mode==='battle'&&g++<30){E.choices(S);const cur=S.cur;
  const ord=cur.filter(c=>/^order:/.test(c.a.arg)),st=cur.filter(c=>/^stance:/.test(c.a.arg));
  if(pol==='orders'&&ord.length){E.pick(S,ord[g%ord.length].id);} if(pol==='stance'&&st.length){E.pick(S,st[(g%3)+1>=st.length?1:(g%3)+1].id);} 
  E.choices(S);const act=S.cur.find(c=>String(c.a.arg).startsWith('act:tech:'))||S.cur.find(c=>c.a.arg==='act:atk');E.pick(S,act.id);} return g;};
for (const [rank,age] of [['Genin',14],['Chunin',22],['Jonin',32]]) {
  let S=mk({rank,age});M2.warCause(S,'territoire','konoha','kusa',{});
  S.m2.duty={day:S.world.year*360+S.world.day,kind:'guerre',done:0,dl:10};S.world.hour=9;
  E.act(S,{t:'move',arg:'tour'});E.choices(S);
  E.actDirect(S,{t:'m2_duty_go'});
  T(rank+' : bataille lancée',S.mode==='battle'&&!!S.bt,S.mode);
  if(S.mode!=='battle')continue;
  const bt=S.bt,u=bt.units.find(x=>x.id==='a0');const lead=bt.f.pc.role==='leader';
  console.log(rank,'→ rôle',bt.f.pc.role,'| unités',bt.units.map(x=>x.id+':'+x.members.length).join(' '),'| chef',lead?'toi':bt.f[u.leader].nm+' rk'+bt.f[u.leader].rk);
  const pol=lead?'orders':'stance';const g=play(S,pol);
  console.log('  tours',g,'| mode final',S.mode,'| score guerre',JSON.stringify(S.m2.war.list[0].score),'| log:',S.log.filter(e=>/Victoire|Défaite|nul/.test(e.t)).map(e=>e.t.slice(0,90)).pop());
  T(rank+' : bataille terminée',S.mode==='free');
  T(rank+' : devoir accompli',S.m2.duty.done===1);
}
// statistiques d'obéissance sur 30 tours simulés (héros chef, charisme faible vs fort)
for (const cha of [1,6]) { let dis=0,tot=0; for(let k=0;k<12;k++){const S=mk({rank:'Jonin',age:32});S.pc.stats.charisme=cha;M2.warCause(S,'territoire','konoha','kusa',{});BT.start(S,M2.activeWars(S,'konoha')[0],{lead:true});const bt=S.bt;const u=bt.units[0];bt.plan?0:0;
  bt.units[0].members.filter(i=>i!=='pc').forEach(i=>{const f=bt.f[i];tot++;dis+=1-BT.obey(S,f,u);});} console.log('charisme',cha,'→ désobéissance moyenne',(dis/tot*100).toFixed(0)+'%'); }
// guerre : plusieurs batailles font gagner ou perdre
let S=mk({rank:'Jonin',age:32});M2.warCause(S,'territoire','konoha','kusa',{});const c=M2.activeWars(S,'konoha')[0];
let wins=0,loss=0,nul=0;for(let k=0;k<8;k++){BT.start(S,c,{});play(S,'orders');const l=S.log.filter(e=>/Victoire|Défaite|nul/.test(e.t)).pop();if(/Victoire/.test(l.t))wins++;else if(/Défaite/.test(l.t))loss++;else nul++;S.pc.hp=S.pc.hpMax;}
console.log('8 batailles (héros chef, ordres tournants) : victoires',wins,'défaites',loss,'nuls',nul,'| score',JSON.stringify(c.score),'| morts alliés/ennemis',JSON.stringify(c.dead));
console.log('warns',warns.length,warns.slice(0,3));console.log('OK',ok,'KO',ko);
