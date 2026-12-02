const A=require('./load.js'),E=A.E,L=A.L,D=A.G,POL=A.POL,EV=A.EV;
const village=process.argv[2]||'oto'; A.seed(+process.argv[3]||4);
const warns=[];console.warn=(...a)=>warns.push(a.join(' ').slice(0,300));
const pc=E.makePC({name:'Ren',sex:'m',age:27,village,clan:'aucun',origin:'ninja',rank:'Jonin',aff:['futon'],traits:['charismatique','ambitieux'],orient:'bi'});
const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);
const say=(...a)=>console.log(...a);
S.pc.rankIdx=9; const pp=A.placesOf(village).find(p=>p.type==='pouvoir'); S.loc.place=pp.id; E.populate(S); E.choices(S);
E.act(S,{t:'menu_pol'}); say('menu',S.menu.items.map(i=>i.label));
// challenge
if(POL.reignOf(village)==='force'){ E.act(S,{t:'pol_do',arg:'challenge'}); say('mode',S.mode,S.ev&&S.ev.id,S.ev&&S.ev.npcId||S.flags.powFoe);
  E.choices(S); say(S.cur.map(c=>c.label)); const c=S.cur[0]; E.pick(S,c.id); say('after pick mode',S.mode,S.cb&&S.cb.foe&&S.cb.foe.nom);
  E.applyFx(S,{powAct:'duel_win'}); S.mode='free'; S.cb=null; say('kage now',S.pol[village].kage,S.w.status,S.pol[village].hist[0].how); }
else {
 // coup: recruter
 E.act(S,{t:'menu_pol'});
 const sup=L.resOf(S,village).filter(n=>(n.rk||0)>=6&&!n.pow).slice(0,6); sup.forEach(n=>n.plot='pc');
 E.act(S,{t:'pol_do',arg:'coupmenu'}); say(S.menu.title,S.menu.items.map(i=>i.label+' | '+i.hint));
 E.act(S,{t:'pol_do',arg:'coup_go'}); say('mode',S.mode,S.ev&&S.ev.id,'status',S.w.status);
 E.choices(S); const c=S.cur[0]; E.pick(S,c.id); say('combat',!!S.cb);
 const old=POL.kageNpc(S,village).full; E.applyFx(S,{powAct:'coup_win'}); S.mode='free';S.cb=null; say('after coup kage',S.pol[village].kage,S.w.status,S.pol[village].hist[0].how,'old dead',old, 'council',S.pol[village].council.length,'unrest',S.pol[village].unrest);
 // now NPC plot vs PC kage
 S.pol[village].unrest=90; S.pol[village].plot=null;
 for(let i=0;i<40&&S.pol[village].kage==='pc';i++){ POL.monthly(S); }
 say('PC kage?',S.pol[village].kage, S.w.status, S.pol[village].plot&&S.pol[village].plot.leader);
}
// quelque tours
for(let i=0;i<60;i++){E.advance(S,24);S.mode='free';S.cb=null;S.ev=null;S.pc.hp=S.pc.hpMax;}
say('warns',warns.length,warns[0]); say(S.life.news.filter(n=>/coup|pouvoir/.test(n.k)).map(n=>n.t).join('\n'));
const sv=JSON.stringify(S);const S2=JSON.parse(sv);E.choices(S2);say('reload ok',E.hub?S2.cur.length:0);
