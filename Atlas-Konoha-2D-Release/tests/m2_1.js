// Monde vivant : artefacts, ermites, guerre, obligations, économie, peuplement, annuaire, carte
const A=require('./load.js'),E=A.E,M2=A.M2;A.seed(7);
const warns=[];console.warn=(...a)=>warns.push(a.map(String).join(' ').slice(0,200));
const abs=(S)=>S.world.year*360+S.world.day;
const mk=(o)=>{const pc=E.makePC(Object.assign({name:'Ren',sex:'m',age:14,village:'konoha',clan:'aucun',origin:'orphelin',rank:'Genin',aff:['futon'],traits:['prudent','loyal']},o));const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);return S;};
let ok=0,ko=0;const T=(n,c,x)=>{if(c){ok++;}else{ko++;console.log('✘',n,x===undefined?'':x);}};
// 1. monde
let S=mk({});
T('state',!!S.m2&&!!S.m2.art.items,'art items');
const held=Object.values(S.m2.art.items).filter(o=>o.st==='held').length;
console.log('artefacts portés au départ :',held,'/',Object.keys(S.m2.art.items).length);
T('blades 4 held',A.BLADE_IDS.filter(id=>S.m2.art.items[id].st==='held').length<=4 && A.BLADE_IDS.filter(id=>S.m2.art.items[id].st==='vacant').length>=3);
// 2. ermites : exactement 2 par village
A.VILLAGE_IDS.forEach(v=>{const n=A.M2.sageInfo(S,v).length;T('2 ermites '+v,n===2,n);});
const kn=M2.sageInfo(S,'konoha').map(s=>s.nom+':'+(s.master?s.master.full:'—')+'/'+(s.pupil?s.pupil.full:'—'));console.log('Konoha :',kn.join(' | '));
// 3. clan relic heads
const cl=A.CRELICS.filter(r=>S.m2.art.items[r.id].st==='held').length;console.log('reliques de clan portées',cl,'/',A.CRELICS.length);
// 4. peuplement
E.act(S,{t:'move',arg:'rue'});E.choices(S);
console.log('lieu',E.here(S).nom,'présents',S.scene.npcs.length,S.scene.npcs.map(i=>S.npcs[i].full).join(', '));
T('scène sans inconnus tirés au hasard',S.scene.npcs.every(i=>{const n=S.npcs[i];return n.reg||n.resident||n.fixed;}));
// 5. annuaire + carte
const dir=M2.directory(S);console.log('annuaire groupes',dir.map(g=>g.h+':'+g.people.length).join(' '));
const map=M2.mapData(S);console.log('carte',map.nodes.length,'lieux',map.nodes.map(n=>n.id+'@'+n.x+','+n.y).join(' '));
T('carte sans doublons de position',new Set(map.nodes.map(n=>n.x+','+n.y)).size===map.nodes.length);
// 6. obligations
S=mk({rank:'Genin'});S.world.hour=8;
console.log('devoir',JSON.stringify(S.m2.duty));
E.advance(S,24);
console.log('devoir après 1 j',JSON.stringify(S.m2.duty), 'rep', JSON.stringify(S.pc.rep));
let d0=S.m2.duty;
for(let i=0;i<9;i++){S.pc.hp=S.pc.hpMax;S.flags.fed=S.world.year*360*24+S.world.day*24+S.world.hour;E.advance(S,24);}
console.log('après 10 jours sans répondre : rang',S.pc.rankIdx,'manquements',(S.m2.duty.misses||[]).length,'ryo',S.pc.ryo,'dock',S.m2.eco.dock);
// répondre à une convocation
S=mk({rank:'Chunin',age:20});S.world.hour=8;E.advance(S,24);
let guard=0;while(!(S.m2.duty.kind&&!S.m2.duty.rest)&&guard++<10)E.advance(S,24);
const kind=S.m2.duty.kind;console.log('convocation',kind);
E.act(S,{t:'move',arg:A.placesOf('konoha').find(p=>p.type==='pouvoir').id});S.world.hour=8.5;E.choices(S);
T('hub montre la convocation',S.cur.some(c=>c.a.t==='m2_duty_go'));
E.actDirect(S,{t:'m2_duty_go'});
console.log('mode',S.mode,'mission',!!S.mission,'done',S.m2.duty.done);
// 7. statut : jinchuriki et enfant du kage
S=mk({rank:'Chunin',age:20,jin:'shukaku',clan:'aucun'});E.advance(S,24);
const offers=A.M.board(S)||null;E.act(S,{t:'move',arg:A.placesOf('konoha').find(p=>p.type==='pouvoir').id});S.world.hour=9;
E.act(S,{t:'menu_missions'});
console.log('jinchuriki, missions :',(S.offers&&S.offers.list||[]).map(o=>o.nom+(o.escort?' ['+o.escort.length+' escorte]':'')).join(' | '));
T('jinchuriki jamais seul',(S.offers.list||[]).every(o=>o.escort&&o.escort.length>0));
T('jinchuriki : pas de missions secrètes',(S.offers.list||[]).every(o=>!['assassinat','sabotage','infiltration','traque'].includes(o.id)));
S=mk({rank:'Genin',origin:'enfant_kage',clan:'aucun',age:14});S.menu=null;E.act(S,{t:'move',arg:A.placesOf('konoha').find(p=>p.type==='pouvoir').id});S.world.hour=9;E.act(S,{t:'menu_missions'});
console.log('enfant du Kage :',(S.offers&&S.offers.list||[]).map(o=>o.nom).join(' | '));
// 8. guerre
S=mk({});for(let i=0;i<14;i++){E.advance(S,24*30);}
const w=S.m2.war;console.log('guerres: actives',w.list.filter(c=>c.on).length,'terminées',w.hist.length,'points konoha',M2.ptsOf(S,'konoha').length,'mult',M2.mult(S,'konoha'));
console.log(M2.warPanel(S)[2].rows.map(r=>r.join(' → ')).slice(0,3).join(' || '));
// 9. économie
S=mk({});console.log('logement',S.m2.eco.house.type,'ryo',S.pc.ryo);
E.advance(S,24*70);console.log('après 70 jours : logement',S.m2.eco.house.type,'ryo',S.pc.ryo,'rang',S.pc.rankIdx);
// 10. épéiste de Kiri
S=mk({village:'kiri',clan:'hoshigaki',origin:'orphelin',specs:['epeiste'],rank:'Genin',age:16});
console.log('cérémonie en attente :',S.m2.art.pending);
T('cérémonie lame',S.m2.art.pending==='blade'&&S.cur.some(c=>c.a.t==='m2_blade_menu'));
E.actDirect(S,{t:'m2_blade_menu'});console.log('lames',S.menu.items.map(i=>i.label+' ['+i.hint.slice(0,60)+']').join('\n   '));
const id=S.menu.items[0].arg;E.actDirect(S,{t:'m2_blade',arg:id});console.log('porte',S.pc.art,'tech',Object.keys(S.pc.tech).filter(k=>/^lame_/.test(k)));
// 11. démographie : combien de PNJ par village ?
console.log('habitants par village :',A.VILLAGE_IDS.map(v=>v+':'+A.L.resOf(S,v).length).join(' '));
console.log('warns',warns.length,warns.slice(0,4));
console.log('OK',ok,'KO',ko);
