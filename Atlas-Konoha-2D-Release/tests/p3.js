const A=require('./load.js'),E=A.E,L=A.L,D=A.G,POL=A.POL;
const village=process.argv[2]||'kiri',age=+process.argv[3]||24; A.seed(+process.argv[4]||8);
const warns=[];console.warn=(...a)=>warns.push(a.join(' ').slice(0,300));
const dyn=POL.dynOf(village);
const pc=E.makePC({name:'Ren',sex:'m',age,village,clan:dyn,origin:'branche_main',rank:age>=20?'Jonin':'Genin',aff:['suiton'],traits:['calme','loyal'],orient:'hetero'});
const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);
const say=(...a)=>console.log(...a);
const pol=S.pol[village]; say('reign',POL.reignOf(village),'dyn',dyn,'kage',POL.kageNpc(S,village).full,'heir',pol.heir,'heirs',POL.heirs(S,village).slice(0,3));
S.pc.rankIdx=Math.max(S.pc.rankIdx,age>=20?7:1);
const k=POL.kageNpc(S,village); L.die(S,k,'maladie');
say('vac',JSON.stringify(pol.vac),'regent',pol.regent,'kage',pol.kage);
S.loc.place=A.placesOf(village).find(p=>p.type==='pouvoir').id; E.populate(S);E.choices(S);
E.act(S,{t:'menu_pol'}); say(S.menu.items.map(i=>i.label));
const claim=S.menu.items.find(i=>/revendiquer|candidat|trône|Se porter/i.test(i.label)); if(claim){E.act(S,{t:claim.t,arg:claim.arg});say('claimed',S.log.slice(-1)[0].t.slice(0,160));}
for(let i=0;i<40;i++){E.advance(S,24);S.mode='free';S.cb=null;S.ev=null;S.pc.hp=S.pc.hpMax;}
say('after: kage',pol.kage,'regent',pol.regent,'vac',!!pol.vac,'hist',JSON.stringify(pol.hist.slice(0,2)),'status',S.w.status);
// PC kage dies -> succeed
if(pol.kage==='pc'){ pol.unrest=95; for(let i=0;i<120&&pol.kage==='pc';i++)POL.monthly(S); say('overthrown?',pol.kage!=='pc'); }
say('warns',warns.length,warns[0]);
