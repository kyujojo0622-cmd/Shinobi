const A=require('./load.js'),E=A.E,L=A.L,D=A.G,POL=A.POL;
const village=process.argv[2]||'konoha'; A.seed(+process.argv[3]||11);
const warns=[];console.warn=(...a)=>warns.push(a.join(' ').slice(0,300));
const pc=E.makePC({name:'Ren',sex:'m',age:27,village,clan:'aucun',origin:'ninja',rank:'Jonin',aff:['futon'],traits:['charismatique','ambitieux'],orient:'bi'});
const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);
const say=(...a)=>console.log(...a);
S.pc.rankIdx=Math.max(S.pc.rankIdx,8);
// aller au lieu de pouvoir
const pp=A.placesOf(village).find(p=>p.type==='pouvoir'); S.loc.place=pp.id; E.populate&&E.populate(S); E.choices(S);
say('hub items', S.cur.filter(c=>/Pouvoir/.test(c.label)).map(c=>c.label));
E.act(S,{t:'menu_pol'}); say('menu', S.menu.items.map(i=>i.label));
E.act(S,{t:'pol_do',arg:'report'}); say(S.log.slice(-6).map(l=>(l.t||l.text||JSON.stringify(l)).slice(0,160)).join('\n'));
// persuader : trouver membres du conseil, parler, influence
const vs=POL.voters(S,village); say('voters',vs.length);
let sup=0;
vs.forEach(x=>{ E.act(S,{t:'pol_pick',arg:'aud:'+x.n.id}); const n=S.npcs[S.scene.talk]; n.disp=60; L.rel(S,'pc',n.id).fr=60; n.met=3;
  E.choices(S); const hasPol=S.cur.find(c=>c.a.t==='d_sub'&&c.a.arg==='pol'); if(!hasPol){say('NO pol sub for',n.full);} else { E.act(S,hasPol.a); E.choices(S); const items=S.cur.filter(c=>c.a.t==='pix'); say(n.full,items.map(i=>i.a.arg).join(','));
    for(const arg of ['soutien','service','defendre']){ E.act(S,{t:'pix',arg}); E.choices(S); S.scene.sub='pol'; } if(n.pledge==='pc')sup++; }
  E.leave&&E.leave(S); S.mode='free'; S.menu=null; });
say('pledges',sup,'merit',JSON.stringify(POL.merit(S,'pc')));
// Kage meurt
const k=POL.kageNpc(S,village); L.die(S,k,'de maladie'); say('vac',JSON.stringify(S.pol[village].vac));
E.act(S,{t:'menu_pol'}); say('menu vac',S.menu.items.map(i=>i.label));
E.act(S,{t:'pol_do',arg:'claim'}); say('claimed',S.pol[village].vac&&S.pol[village].vac.pc);
for(let i=0;i<40&&S.pol[village].vac;i++){ E.advance(S,24); S.mode==='free'||(S.mode='free'); }
say('after', S.pol[village].kage, POL.kageNpc(S,village)&&POL.kageNpc(S,village).full, S.w.status, S.pol[village].hist[0].how);
if(S.pol[village].vac&&S.pol[village].vac.duelFoe){ E.act(S,{t:'pol_do',arg:'duel'}); say('mode',S.mode, S.ev&&S.ev.id); }
say('warns',warns.length,warns[0]);
