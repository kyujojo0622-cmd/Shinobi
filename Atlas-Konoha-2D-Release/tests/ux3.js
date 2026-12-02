const A=require('./load.js'),E=A.E,U=A.UX;A.seed(11);console.warn=()=>{};
const mk=(o)=>{const pc=E.makePC(Object.assign({name:'Ren',sex:'m',age:12,village:'konoha',clan:'senju',origin:'branche_main',rank:'Genin',aff:['mokuton'],traits:['prudent','loyal']},o));const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);return S;};
const lab=(S)=>S.cur.map(c=>(c.off?'[OFF] ':'')+c.label);
const pickA=(S,t)=>{const c=S.cur.find(c=>c.a.t===t);if(!c)return false;E.pick(S,c.id);return true;};
let S=mk({});
console.log('--- parenté : inconnus au domaine ?', S.scene.npcs.map(i=>S.npcs[i]).filter(n=>!A.N.isKnown(n)).length);
console.log('--- maison : actions interdites présentes ?', S.cur.filter(c=>['menu_train','spar','academy','menu_shop','menu_missions','explore'].includes(c.a.t)).length);
// fatigue : 
S.pc.fatigue=80; E.choices(S); 
E.pick(S,S.cur.find(c=>c.a.t==='menu_move').id); const m=S.menu.items.map(i=>i.label); console.log('destinations',m.join(' | '));
S.menu=null;
const ph=S.world.hour;
// aller au terrain
const go=(re)=>{S.menu=null;E.choices(S);const mv=S.cur.find(c=>c.a.t==='menu_move');E.pick(S,mv.id);const it=S.menu.items.find(i=>re.test(i.label));if(!it){console.log('no dest',re);return false}E.act(S,{t:it.t,arg:it.arg});S.menu=null;E.choices(S);return true;};
go(/terrain|Terrain/); console.log('lieu',E.here(S).nom, lab(S).filter(l=>/OFF|Entra|S’entra/.test(l)));
// train from exhausted: 
let tr=S.cur.find(c=>c.a.t==='menu_train'); console.log('train off?',tr&&tr.off);
// fatigue 70 -> train allowed? 
S.pc.fatigue=40;E.choices(S);tr=S.cur.find(c=>c.a.t==='menu_train');console.log('train off at 40?',tr&&tr.off);
// collapse test
S.pc.fatigue=99; const r0=S.pc.ryo; E.advance(S,0.2); console.log('collapse -> fatigue',S.pc.fatigue,'ryo',r0,'->',S.pc.ryo,'hour',S.world.hour.toFixed(1));
// hunger
S=mk({}); S.world.hour=8; S.flags.fed=null; U.init(S); console.log('faim départ',U.hunger(S)); E.advance(S,16); console.log('faim après 16h:',Math.round(U.hunger(S)),'états',U.states(S).map(s=>s.t.slice(0,25)));
E.choices(S); console.log('effort off?',S.cur.filter(c=>c.off).map(c=>c.label.slice(0,25)));
// spam parler
S=mk({}); S.world.hour=9; E.choices(S);
const soc=S.cur.find(c=>c.id==='hub_soc'); E.pick(S,soc.id);
const tk=S.cur.find(c=>c.a.t==='talk'); E.pick(S,tk.id); const n=S.npcs[S.scene.talk]; const h0=S.world.hour, d0=n.disp, p0=S.soc&&S.soc.pts;
for(let i=0;i<14;i++){ const c=S.cur.find(c=>c.a.t==='d_menu'||c.a.t==='d_sub'||c.a.t==='tone'||c.a.t==='topic'||c.a.t==='ask')||S.cur[0]; E.pick(S,c.id);}
console.log('après 14 actions de dialogue: disp',d0,'->',n.disp,'temps +',(S.world.hour-h0).toFixed(1),'h soc pts',p0,'->',S.soc.pts);
// famille
S=mk({}); S.world.hour=7;E.choices(S); const fam=S.scene.npcs.map(i=>S.npcs[i]).filter(n=>n.fixed==='family'); const f0=fam.map(n=>n.disp); pickA(S,'family'); console.log('famille disp',f0,'->',fam.map(n=>n.disp),'soc',S.soc.pts); E.choices(S); console.log('famille encore ?',lab(S).filter(l=>/famille/.test(l)));
// objectifs
console.log('goals',U.goalInfo(S).map(g=>g.text+' '+Math.floor(g.cur)+'/'+Math.floor(g.max)));
// élève : absence
S=mk({rank:'Élève',age:10}); S.flags.startDay=abs=S.world.year*360+S.world.day-2; const st=S.pc.stress; E.advance(S,24*8); console.log('absences',S.flags.truant,'stress',st,'->',S.pc.stress);
// disciplines
const sk=mk({specs:['medecin']}); 
console.log('voies visibles médecin',A.PRG.visible(sk).map(t=>t.id)); 
const tj=mk({specs:['taijutsuka'],stats:{endurance:5}}); tj.pc.rankIdx=3; console.log('voies taijutsuka',A.PRG.visible(tj).map(t=>t.id));
const sak=mk({village:'suna',clan:'jishaku',aff:['doton']}); sak.pc.rankIdx=3; sak.pc.stats.endurance=9; console.log('voies sakin',A.PRG.visible(sak).map(t=>t.id));
console.log('specs sensor', A.SPECS.sensor.nom, Object.keys(A.TECH).filter(k=>A.TECH[k].spec==='sensor'));
console.log('porte learnable sakin?', U.techFits(sak.pc,'porte_1'), 'tj', U.techFits(tj.pc,'porte_1'));
