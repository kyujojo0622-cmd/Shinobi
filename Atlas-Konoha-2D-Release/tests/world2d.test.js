const assert = require('assert');
const fs = require('fs');
const path = require('path');
const A = require('./load.js');
global.Image = class { constructor(){ this.complete=false; this.naturalWidth=0; this.src=''; } };
require('../app/js/world2d_art.js');require('../app/js/world2d.js');
A.seed(25001);
let ok=0;
const T=(label,fn)=>{fn();ok++;console.log('✓',label);};
const make=(village='konoha')=>A.E.newCampaign({pc:A.E.makePC({name:'Ren',sex:'m',age:23,village,clan:'uchiha',origin:'orphelin',rank:'Chunin',aff:['katon'],traits:['prudent','loyal']}),settings:{}});

let S=make('konoha');
T('la carte Konoha contient la tour de l’Hokage et les trois commerces spécialisés',()=>{
 const ids=A.W2D.layout('konoha').map(x=>x.id);
 ['tour','armurerie','tailleur','forge','terrain','academie','rue'].forEach(x=>assert(ids.includes(x),x));
});
T('la Tour du Hokage est le centre géométrique exact de Konoha',()=>{
 const center=A.W2D.mapCenter(),tower=A.W2D.buildingAt('konoha','tour');
 assert.deepEqual({x:tower.x,y:tower.y},center);
});
T('les bâtiments de Konoha sont répartis autour de la tour sans chevauchement',()=>{
 assert.deepEqual(A.W2D.checkBuildingOverlaps('konoha'),[]);
 const tower=A.W2D.buildingAt('konoha','tour');
 A.W2D.layout('konoha').filter(x=>x.id!=='tour').forEach(b=>assert(Math.hypot(b.x-tower.x,b.y-tower.y)>400,b.id));
});
T('les domaines des clans forment une couronne extérieure',()=>{
 const c=A.W2D.mapCenter(),domains=A.W2D.layout('konoha').filter(b=>b.kind==='clan');
 assert(domains.length>=8);
 domains.forEach(b=>assert(Math.abs(Math.hypot(b.x-c.x,b.y-c.y)-1500)<2,b.id));
});
T('les cartes des dix villages restent sans chevauchement',()=>A.VILLAGE_IDS.forEach(v=>assert.deepEqual(A.W2D.checkBuildingOverlaps(v),[],v)));
T('le quartier résidentiel de départ garde la tour visible à proximité',()=>{
 const c=A.W2D.mapCenter(),home=A.W2D.buildingAt('konoha','maison');
 assert(Math.hypot(home.x-c.x,home.y+home.h/2+92-c.y)<800);
});
T('les trois commerces sont ajoutés à tous les villages',()=>A.VILLAGE_IDS.forEach(v=>['armurerie','tailleur','forge'].forEach(id=>assert(A.PLACES[v].some(p=>p[0]===id)))));
T('les commerces ont chacun leurs propres actions',()=>{
 assert.equal(A.E.placeAction(S,'weapons').a.t,'w2_shop');
 assert.equal(A.E.placeAction(S,'clothes').a.arg,'clothes');
 assert.equal(A.E.placeAction(S,'forged').a.arg,'forged');
});
T('le personnage possède exactement les cinq emplacements d’équipement demandés',()=>{
 assert.deepEqual(A.SLOTS.map(x=>x[0]),['haut','bas','bottes','tete','arme']);
 assert.deepEqual(A.M2.slots(S).map(x=>x.slot),['haut','bas','bottes','tete','arme']);
});
T('les pièces vendues sont classées dans le bon emplacement',()=>{
 for(const id of ['gilet_ninja','pantalon_shinobi','sandales_ninja','bandeau_front','katana']) assert(A.GEAR[id]);
 assert.equal(A.GEAR.gilet_ninja.slot,'haut');
 assert.equal(A.GEAR.pantalon_shinobi.slot,'bas');
 assert.equal(A.GEAR.sandales_ninja.slot,'bottes');
 assert.equal(A.GEAR.bandeau_front.slot,'tete');
 assert.equal(A.GEAR.katana.slot,'arme');
});
T('l’armurerie ne vend que les armes et outils ninja',()=>{
 A.M2.specialShop(S,'weapons');
 assert(S.menu.items.some(x=>x.arg==='katana'));
 assert(S.menu.items.some(x=>x.arg==='kunai'));
 assert(S.menu.items.every(x=>!x.arg || (A.GEAR[x.arg]&&A.GEAR[x.arg].slot==='arme') || !!A.ITEMS[x.arg]));
});
T('le tailleur ne vend que les quatre catégories de vêtements',()=>{
 A.M2.specialShop(S,'clothes');
 assert(S.menu.items.some(x=>x.arg==='gilet_ninja'));
 assert(S.menu.items.every(x=>!x.arg || ['haut','bas','bottes','tete'].includes(A.GEAR[x.arg].slot)));
});
T('la forge vend des pièces de qualité supérieure uniquement',()=>{
 A.M2.specialShop(S,'forged');
 assert(S.menu.items.some(x=>x.arg==='armure_jonin'));
 assert(S.menu.items.every(x=>!x.arg || A.GEAR[x.arg].quality==='forge'));
});
T('achat d’un outil de lancer ajoute bien l’article au sac',()=>{
 const before=S.pc.inv.kunai||0, money=S.pc.ryo;
 A.E.act(S,{t:'w2_buy_tool',arg:'kunai'});
 assert.equal(S.pc.inv.kunai,before+1);
 assert(S.pc.ryo<money);
});
T('acheter des vivres ajoute six rations utilisables dans le sac',()=>{
 const before=S.pc.inv.vivres||0, pantry=A.M2.ecoSt(S).pantry;
 A.M2.buyFood(S);
 assert.equal(S.pc.inv.vivres,before+6);
 assert.equal(A.M2.ecoSt(S).pantry,pantry);
});
T('le moteur de carte retrouve des PNJ selon leur emploi du temps',()=>{
 const people=A.W2D.scheduledNpcs(S);
 assert(people.length>0);
 assert(people.every(x=>x.id&&x.place&&Number.isInteger(x.age)));
});
T('les dialogues ordinaires ne proposent plus de demander une mission',()=>{
 const n=A.E.genNpc(S,{village:'konoha',role:'ninja',age:25,make:1});
 S.scene.talk=n.id;S.mode='dialogue';
 assert(!A.E.dialogueChoices(S).some(x=>x.a.t==='npc_job'));
});
T('seul le Kage peut remettre une mission depuis un dialogue',()=>{
 S.scene.talk=S.cast.kage; S.scene.sub='biz';
 assert(A.E.dialogueChoices(S).some(x=>x.a.t==='npc_job'));
 S.scene.talk='not-a-kage';
});
T('la position du personnage est persistable',()=>{
 S.pc.world2d={x:880,y:730,dir:2};
 const saved=JSON.parse(JSON.stringify(S));
 assert.deepEqual(saved.pc.world2d,{x:880,y:730,dir:2});
});
T('chaque type de bâtiment possède une carte intérieure aux dimensions cohérentes et des murs',()=>{
 ['tower','academy','weaponshop','tailor','forge','hospital','market','temple','training','clan','home','inn'].forEach(kind=>{
  const plan=A.W2D.interiorPlan(kind,kind);
  assert.equal(plan.w,1100);assert.equal(plan.h,760);assert(plan.door&&plan.partitions.length>=4,kind);
 });
});
T('les domaines de clan ont des intérieurs spécifiques à leurs fonctions',()=>{
 const u=A.W2D.interiorPlan('clan','dom_uchiha'),h=A.W2D.interiorPlan('clan','dom_hyuga'),a=A.W2D.interiorPlan('clan','dom_aburame'),i=A.W2D.interiorPlan('clan','dom_inuzuka'),z=A.W2D.interiorPlan('clan','dom_uzumaki');
 assert(u.furniture.some(x=>x.type==='weaponwall'));
 assert(h.furniture.some(x=>x.type==='tatami'));
 assert(a.furniture.some(x=>x.type==='terrarium'));
 assert(i.furniture.some(x=>x.type==='kennel'));
 assert(z.furniture.some(x=>x.type==='seals'));
});
T('seuls les clans avec symbole établi reçoivent un motif intérieur',()=>{
 assert.equal(A.W2D.interiorPlan('clan','dom_uchiha').compoundMark,'fan');
 assert.equal(A.W2D.interiorPlan('clan','dom_uzumaki').compoundMark,'spiral');
 assert.equal(A.W2D.interiorPlan('clan','dom_akimichi').compoundMark,'shoku');
 assert.equal(A.W2D.interiorPlan('clan','dom_nara').compoundMark,null);
});
T('les PNJ visibles conservent sexe, âges variés, rôles et activités différents',()=>{
 const rows=A.W2D.scheduledNpcs(S),sexes=new Set(rows.map(x=>x.sex)),activities=new Set(rows.map(x=>x.activity)),ages=rows.map(x=>x.age);
 assert(sexes.has('m')&&sexes.has('f'));
 assert(Math.max(...ages)-Math.min(...ages)>=25);
 assert(activities.has('work'));
 assert([...activities].some(x=>['patrol','wander','play','study','train'].includes(x)));
});
T('les événements occupent une fenêtre plein écran avec choix verticaux',()=>{
 const css=fs.readFileSync(path.join(__dirname,'../app/css/style.css'),'utf8');
 assert(/\.w2d-event-overlay\s*\{[^}]*position:\s*fixed;[^}]*inset:\s*0;[^}]*z-index:\s*10000/s.test(css));
 assert(/\.w2d-event-choices\s*\{[^}]*flex-direction:\s*column/s.test(css));
 assert(css.includes('.w2d-event-art')&&css.includes('.w2d-event-content'));
});

T('chaque village possède son biome, avec palette et décor propres',()=>{
 const Ar=A.W2DArt;A.VILLAGE_IDS.forEach(v=>{const b=Ar.biomeOf(v);assert(b&&b.base.length===3&&b.outer&&b.prop,v);});
 const sigs=new Set(A.VILLAGE_IDS.map(v=>Ar.biomeOf(v).base[0]+Ar.biomeOf(v).outer));assert.equal(sigs.size,A.VILLAGE_IDS.length);
});
T('la lumière varie avec l’heure (nuit, aube, jour)',()=>{
 const Ar=A.W2DArt;assert(Ar.nightness(2)>.95);assert.equal(Ar.nightness(12),0);assert(Ar.nightness(19)>0&&Ar.nightness(19)<1);assert(Ar.tint(12).a===0&&Ar.tint(23).a>.4);
});
T('les lieux sauvages ont un décor déterministe selon leurs étiquettes',()=>{
 const Ar=A.W2DArt,a=Ar.wild('w_foret','konoha',['foret','insectes']),b=Ar.wild('w_foret','konoha',['foret','insectes']),c=Ar.wild('w_cairns','konoha',['roche','eau']);
 assert.strictEqual(a,b);assert(a.props.length>200&&c.stream.length>0&&a.stream.length===0);
});
T('les intérieurs ont décor, cloisons franchissables et plans mis en cache',()=>{
 ['tower','academy','weaponshop','tailor','forge','hospital','market','temple','training','clan','home','inn','archive'].forEach(k=>{const p=A.W2D.interiorPlan(k,k);assert(p.decor&&p.decor.length>0,k);assert.strictEqual(p,A.W2D.interiorPlan(k,k));});
 const h=A.W2D.interiorPlan('hospital','x');assert(h.partitions.filter(q=>q[0]===700).length===2);
});
T('les PNJ ont des apparences procédurales variées (cheveux, tenue, rôle)',()=>{
 const Ar=A.W2DArt,ids=Object.values(S.npcs).slice(0,200),looks=ids.map(n=>Ar.lookOf(n,'#6a9a54'));
 assert(new Set(looks.map(l=>l.hair)).size>=5&&new Set(looks.map(l=>l.top)).size>=6&&new Set(looks.map(l=>l.style)).size>=4);
 assert(looks.some(l=>l.apron)&&looks.some(l=>l.vest)&&looks.some(l=>l.cane));
});
// Verify randomized Kage selection is not hard-coded to Senju.
const clans=new Set();
for(let i=0;i<18;i++){A.seed(7000+i);const t=make('konoha');clans.add(t.npcs[t.cast.kage].clan);}
T('le clan du Hokage est tiré au sort et varie entre campagnes',()=>assert(clans.size>1));
console.log('WORLD2D OK',ok,'assertions');
