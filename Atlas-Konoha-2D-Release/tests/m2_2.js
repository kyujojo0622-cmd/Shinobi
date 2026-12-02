// Monde vivant (2) : économie, reliques de clan, lames en combat, ermites révélés, vols d’artefacts
const A=require('./load.js'),E=A.E,M2=A.M2,L=A.L;A.seed(21);
const warns=[];console.warn=(...a)=>warns.push(a.map(String).join(' ').slice(0,200));
const abs=(S)=>S.world.year*360+S.world.day;
const mk=(o)=>{const pc=E.makePC(Object.assign({name:'Ren',sex:'m',age:20,village:'konoha',clan:'aucun',origin:'orphelin',rank:'Genin',aff:['futon'],traits:['prudent','loyal']},o));const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);let g=0;while(S.mode!=='free'&&g++<20){E.pick(S,S.cur[0].id);}return S;};
let ok=0,ko=0;const T=(n,c,x)=>{if(c){ok++;}else{ko++;console.log('✘',n,x===undefined?'':x);}};
const go=(S,place,hr)=>{S.menu=null;S.mode='free';E.act(S,{t:'move',arg:place});E.choices(S);let g=0;while(S.mode!=='free'&&g++<15){E.pick(S,S.cur[0].id);}S.world.hour=hr||10;E.choices(S);};
// ---------- économie ----------
global.Image = global.Image || class { constructor(){ this.complete=false; this.naturalWidth=0; this.src=''; } };
require('../app/js/world2d.js');
let S=mk({});
T('orphelin adulte : chambre louée',S.m2.eco.house.type==='chambre');
T('chez-soi = maison',A.P.homeId(S)==='maison');
go(S,'rue',10);
T('menu vie matérielle au marché',S.cur.some(c=>c.a.t==='m2_menu'));
E.actDirect(S,{t:'m2_menu'});T('menu a 5 entrées (commerces spécialisés séparés)',S.menu&&S.menu.items.length===5,S.menu&&S.menu.items.length);
const r0=S.pc.ryo, food0=S.pc.inv.vivres||0;E.actDirect(S,{t:'m2_food'});T('vivres −28 et six portions dans le sac',S.pc.ryo===r0-28&&(S.pc.inv.vivres||0)===food0+6,[S.pc.ryo,S.pc.inv.vivres,S.m2.eco.pantry]);
S.menu=null;S.world.hour=12.2;E.actDirect(S,{t:'m2_eat_out'});T('gargote −14',S.pc.ryo===r0-28-14,S.pc.ryo);
E.actDirect(S,{t:'w2_shop',arg:'weapons'});
const kat=A.GEAR.wakizashi;const r1=S.pc.ryo;E.actDirect(S,{t:'w2_buy_weapon',arg:'wakizashi'});
T('wakizashi équipé',S.pc.gear.arme&&S.pc.gear.arme.id==='wakizashi'&&S.pc.ryo===r1-kat.prix,S.pc.gear);
T('bonus crit appliqué',S.pc.mods.crit>=0.02,S.pc.mods);
E.actDirect(S,{t:'w2_buy_weapon',arg:'katana'});T('katana refusé (grade)',S.pc.gear.arme.id==='wakizashi');
S.menu=null;
// loyer impayé -> expulsion
for(let i=0;i<75;i++){S.pc.ryo=0;S.pc.hp=S.pc.hpMax;S.pc.fatigue=10;E.advance(S,24);}
console.log('logement après impayés :',S.m2.eco.house.type,'homeless',S.flags.homeless);
T('expulsé',S.m2.eco.house.type==='rue');
go(S,'maison',22);E.actDirect(S,{t:'sleep'});console.log('dormir sans toit :',S.log[S.log.length-1].t.slice(0,80));
// garde-manger vide
S=mk({});S.m2.eco.pantry=0;S.world.hour=19;go(S,'maison',19);S.flags={};E.choices(S);
const eat=S.cur.find(c=>c.a.t==='eat');if(eat){E.pick(S,eat.id);console.log('manger sans vivres :',S.log[S.log.length-1].t.slice(0,90));T('refus de manger',/garde-manger/.test(S.log[S.log.length-1].t));}else console.log('pas de choix manger',S.cur.map(c=>c.a.t).join());
// munitions
S=mk({rank:'Chunin'});S.pc.inv.kunai=1;
C=A.C;C.start(S,{kind:'bandit',nom:'Bandit',lvl:1});E.choices(S);
const lance=S.cur.find(c=>String(c.a.arg)==='tech:lancer');
if(lance){E.pick(S,lance.id);T('kunai consommé',!S.pc.inv.kunai||S.pc.inv.kunai===0);const l2=S.cur.find(c=>String(c.a.arg)==='tech:lancer');if(l2){const before=S.log.length;E.pick(S,l2.id);T('plus de kunai : refus',/Plus de kunai/.test(S.log[S.log.length-1].t),S.log[S.log.length-1].t);}}
else console.log('pas de lancer',S.cur.map(c=>c.a.arg).join());
// ---------- reliques de clan : héritage ----------
S=mk({village:'konoha',clan:'uchiha',origin:'chef_clan',age:19,rank:'Chunin'});
const it=S.m2.art.items;const rel=it.cl_uchiha;
console.log('relique uchiha',rel.st,rel.h&&S.npcs[rel.h]&&S.npcs[rel.h].full,'chef?',S.npcs[rel.h]&&S.npcs[rel.h].chef);
T('relique portée par le chef (parent)',rel.st==='held'&&S.npcs[rel.h]&&S.npcs[rel.h].chef);
const head=S.npcs[rel.h];L.die(S,head,'maladie');M2.artTick(S);
console.log('après mort du chef : relique',it.cl_uchiha.st,it.cl_uchiha.h==='pc'?'PC':(S.npcs[it.cl_uchiha.h]||{}).full);
T('héritée par quelqu’un',it.cl_uchiha.st==='held');
// héritier PNJ : le meilleur selon force/affinité
const hs=M2.heirs(S,'cl_hozuki'||'x');
// ---------- lames en combat ----------
S=mk({village:'kiri',clan:'hoshigaki',origin:'orphelin',specs:['epeiste'],rank:'Chunin',age:22});
S.pc.stats.volonte=6;S.pc.stats.force=6;S.pc.stats.endurance=5;S.pc.chakraMax=120;E.derive(S.pc);
M2.pcGet(S,'samehada',true);E.derive(S.pc);
T('Samehada débloquée',!!S.pc.tech.lame_samehada,M2.bladeReq(S,'samehada'));
S.pc.chakra=S.pc.chakraMax;C.start(S,{kind:'bandit',nom:'Cible',lvl:3});E.choices(S);S.cb.foe.ck=60;S.pc.chakra=40;
const sm=S.cur.find(c=>String(c.a.arg)==='tech:lame_samehada');T('grimoire de combat contient la lame',!!sm);
if(sm){const ck0=S.pc.chakra;E.pick(S,sm.id);console.log('Samehada: ck',ck0,'->',S.pc.chakra,'ennemi ck',S.cb&&S.cb.foe?S.cb.foe.ck:'fin', 'fed',S.m2.art.items.samehada.fed===abs(S));}
// drain horaire
S.mode='free';S.cb=null;E.choices(S);const c1=S.pc.chakra;E.advance(S,4);console.log('drain horaire samehada ck',Math.round(c1),'->',Math.round(S.pc.chakra));
// faim de Samehada
S.pc.chakra=S.pc.chakraMax;S.m2.art.items.samehada.fed=abs(S)-20;E.advance(S,24);console.log('Samehada affamée : ck',Math.round(S.pc.chakra),'stress',S.pc.stress);
// entretien Kubikiribocho
M2.pcGet(S,'kubikiribocho',true);S.pc.ryo=0;for(let i=0;i<32;i++)E.advance(S,24);
console.log('entretien impayé : brisée?',JSON.stringify(S.pc.artBroken));
// ---------- ermites révélés ----------
S=mk({});go(S,'terrain',10);
const sages=M2.sageInfo(S,'konoha');const sm0=sages[0].master;
S.scene.npcs=[sm0.id];E.choices(S);E.act(S,{t:'talk',arg:sm0.id});
const lines=S.log.filter(e=>/souffla/.test(e.t));console.log('révélation :',lines.length?lines[0].t.slice(0,100):'aucune');T('titre révélé à la rencontre',lines.length>0&&sm0.tseen===1);
// ---------- vol d’artefact ----------
S=mk({rank:'Chunin'});const id=Object.keys(S.m2.art.items).find(k=>S.m2.art.items[k].st==='held'&&A.ART_ALL[k].v==='konoha'&&A.ART_ALL[k].kind==='village');
if(id){M2.steal(S,id);console.log('vol',id,S.m2.art.items[id].st,S.m2.art.ops.length,'guerres',M2.activeWars(S).length);
 go(S,'tour',9);E.act(S,{t:'menu_missions'});console.log('board:',(S.offers.list||[]).map(o=>o.nom).join(' | '));T('mission de récupération proposée',(S.offers.list||[]).some(o=>o.op));}
console.log('warns',warns.length,warns.slice(0,3));console.log('OK',ok,'KO',ko);
