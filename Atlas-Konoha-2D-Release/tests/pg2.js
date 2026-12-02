const A=require('./load.js'),E=A.E,P=A.PRG,L=A.L;
A.seed(+process.argv[2]||5);
const errs=[];console.warn=(...a)=>errs.push(a.join(' ').slice(0,300));
const say=console.log;
function mk(o){const pc=E.makePC(Object.assign({name:'Ren',sex:'m',age:24,village:'konoha',clan:'uchiha',origin:'branche_main',rank:'Jonin',aff:['katon','raiton'],traits:['calme'],orient:'hetero'},o||{}));const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);return S;}
function tmenu(S){return S.menu?S.menu.items.map(i=>i.label):null}
// ---- Sharingan
let S=mk();let pc=S.pc;
say('SH st',P.st(pc,'sharingan').st,'techs',Object.keys(pc.tech).filter(k=>A.TECH[k].prg=='sharingan'));
P.trigger(S,'loss');say('after loss st',P.st(pc,'sharingan').st,pc.pg.sharingan,'mk tech',!!pc.tech.mangekyo,Object.keys(pc.tech).filter(k=>A.TECH[k].prg=='sharingan'));
// use drains
S.mode='combat';S.cb={foe:{hp:100,hpMax:100,st:{},nom:'X'},pcSt:{},uses:{}};
const t=A.TECH.amaterasu;pc.tech.amaterasu=1;
for(let i=0;i<12&&!pc.pg.sharingan.blind;i++){const txt=[];P.onTech(S,'amaterasu',t,txt);}
say('vision',pc.pg.sharingan.vision,'blind',pc.pg.sharingan.blind,'mk',!!pc.tech.mangekyo,'perc mod',pc.mods&&pc.mods.chk);
S.cb=null;S.mode='free';
// donors: a related Uchiha with ms
const N=Object.values(S.npcs).filter(n=>n.clan==='uchiha'&&n.id!==pc.id);say('uchiha npcs',N.length);
let d=N.find(n=>(S.cast.family||[]).indexOf(n.id)>=0);
if(!d){d=N[0]; (S.cast.family=S.cast.family||[]).push(d.id);}
d.ms=1;d.disp=90;d.alive=true;
say('donors',P.donors(S).map(x=>x.n.full+':'+x.mode));
pc.pg.sharingan.blind=0;pc.pg.sharingan.vision=50;pc.ryo=2000;
S.loc.place=A.placesOf('konoha').find(p=>p.type==='maison')?.id||S.loc.place;E.populate(S);
say('place',E.here(S).type);
E.act(S,{t:'menu_prg'});say(tmenu(S));
E.act(S,{t:'prg_pick',arg:'sharingan'});say(tmenu(S));
E.act(S,{t:'prg_rit',arg:'sharingan|'});say(tmenu(S));
if(S.menu&&S.menu.items[0].t==='prg_rit'){E.act(S,{t:'prg_rit',arg:S.menu.items[0].arg});}
say('st',P.st(pc,'sharingan').st,'vision',pc.pg.sharingan.vision,'d blind',d.blind,'disp',d.disp);
say(S.log.slice(-3).map(x=>x.t.slice(0,140)));
// Rinnegan
say('rinn avail',P.avail(S,P.TRACKS.rinnegan));
// ---- Byakugan
S=mk({clan:'hyuga',aff:['doton'],rank:'Chunin'});pc=S.pc;say('BY st',P.st(pc,'byakugan').st,Object.keys(pc.tech).filter(k=>A.TECH[k].prg=='byakugan'));
// ---- Jin
S=mk({clan:'uzumaki',rank:'Jonin',jin:'kurama'});pc=S.pc;say('JIN',!!pc.jin,P.visible(S).map(t=>t.id+':'+P.st(pc,t.id).st));
if(pc.jin){pc.jin.bond=95;pc.jin.talks=9;pc.jin.rage=20;pc.jin.seal=85;P.auto(S);say('jin st',P.st(pc,'jin').st);
 pc.rankIdx=8;S.loc.place=A.placesOf('konoha').find(p=>p.type==='temple')?.id||S.loc.place;E.populate(S);
 for(let i=0;i<4;i++){S.menu=null;S.flags={};E.act(S,{t:'prg_rit',arg:'jin|'});say(' ritual',i,P.st(pc,'jin').st,E.here(S).type);}
}
// ---- Huit portes
S=mk({clan:'hyuga',rank:'Jonin'});pc=S.pc;pc.stats.endurance=11;pc.stats.force=10;pc.stats.volonte=10;E.derive(pc);
say('HM visible',P.visible(S).map(t=>t.id));
console.log('errs',errs.length,errs.slice(0,8));
