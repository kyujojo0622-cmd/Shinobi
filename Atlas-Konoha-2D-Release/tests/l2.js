const A=require('./load.js'),E=A.E,L=A.L,N=A.N;
A.seed(21);
const pc=E.makePC({name:'Ren',sex:'m',age:22,village:'konoha',clan:'aucun',origin:'ninja',rank:'Chunin',aff:['futon'],traits:['curieux','prudent'],orient:'bi'});
const S=E.newCampaign({pc,settings:{}});
A.STORY.open(S); E.choices(S);
const show=()=>{ S.log.forEach(l=>console.log('['+l.k+']',l.t)); S.log.length=0; };
show();
let n=L.resOf(S,'konoha').find(x=>x.sex==='f'&&x.age>=20&&x.age<=34&&!x.mate&&!x.spouse&&L.eligibleRom(S,S.pc,x));
if(!n){ n=E.genNpc(S,{village:'konoha',sex:'f',age:25,role:'artisan'}); n.resident=true; n.res={home:'maison',work:'marche',leisure:['marche']}; n.birthAbs=-9000;n.parents=[];n.kids=[];S.life.rosters.konoha.push(n.id);}
n.ori='bi'; n.traits=['curieux','loyal']; n.met=3; n.known=1; n.knowsMe=1; n.disp=30;
console.log('NPC',n.full,'compat',L.compat(S.pc.traits,n.traits),L.tier(L.compat(S.pc.traits,n.traits)));
E.talkTo(S,n.id); show();
E.pick(S,E.choices(S).find(c=>c.a.t==='d_sub'&&c.a.arg==='rom').id); show();
console.log(E.choices(S).map(c=>c.label).join(' | '));
const act=(id,p)=>{ S.scene.sub=null; L.pcAct(S,n,id,p); show(); console.log('   rom',Math.round(n.rom||0),'fr',n.disp,n.rs||'-'); };
for(const id of ['flirter','galant','diner','lune','flirter','confesser']) { S.flags={}; act(id); }
if(n.rs!=='couple'){ n.rom=60; n.disp=60; S.flags={}; act('confesser'); }
n.rom=80; n.disp=70;
S.flags={}; act('embrasser'); 
console.log('rs',n.rs);
// nuits sans précautions jusqu'à conception
let tries=0; while(!L.pregOf(S,n.id)&&tries<60){ S.flags={}; S.log.length=0; L.pcAct(S,n,'nuit',0); tries++; }
show(); console.log('tries',tries,'preg',JSON.stringify(L.pregOf(S,n.id)));
S.flags={}; act('propose'); console.log('spouse',S.w.spouse===n.id, n.rel, n.home);
for(let d=0;d<300;d++){ E.advance(S,24); }
show();
console.log('kids',S.life.kids.map(k=>{const c=S.npcs[k];return [c.full,c.sex,c.age,c.traits,c.latent,c.clan,JSON.stringify(c.gen)].join(' ')}));
console.log('cast.family',S.cast.family.map(i=>S.npcs[i].nom+':'+S.npcs[i].rel));
// succession
for(let d=0;d<2400;d++){ E.advance(S,24); }
show();
const kid=S.npcs[S.life.kids[0]]; console.log('kid age',kid.age,kid.role,kid.traits,kid.ori);
S.dead=true;
console.log('heirs',L.heirs(S).map(h=>h.full));
L.succeed(S,kid.id); show();
console.log('new pc',S.pc.name,S.pc.age,S.pc.traits,S.pc.aff,S.pc.rankIdx,S.pc.stats);
console.log(E.choices(S).map(c=>c.label).join(' | '));
console.log('family',S.cast.family.map(i=>S.npcs[i].nom+':'+S.npcs[i].rel));
