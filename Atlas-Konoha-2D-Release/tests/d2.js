const A=require('./load.js'),E=A.E,L=A.L,D=A.G,POL=A.POL;
const seed=+process.argv[2]||5, years=+process.argv[3]||30; A.seed(seed);
const warn=console.warn; let warns=[]; console.warn=(...a)=>warns.push(a.map(x=>x&&x.stack||x).join(' '));
const pc=E.makePC({name:'Ren',sex:'f',age:20,village:process.argv[4]||'konoha',clan:'aucun',origin:'ninja',rank:'Chunin',aff:['futon'],traits:['curieux','prudent'],orient:'hetero'});
const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);
const pop0={};A.VILLAGE_IDS.forEach(v=>pop0[v]=D.census(S,v).total);
let t0=Date.now();
for(let d=0;d<360*years;d++){ E.advance(S,24); if(S.dead)break; if(S.mode!=='free'){S.mode='free';S.cb=null;S.ev=null;} S.pc.hp=S.pc.hpMax;
  if(d%720===0){ S.menu=null; }
}
console.log('ms',Date.now()-t0,'year',S.world.year,'warns',warns.length, warns[0]&&warns[0].slice(0,400));
console.log('pop',A.VILLAGE_IDS.map(v=>v+':'+pop0[v]+'→'+D.census(S,v).total).join(' '));
// births per cohort vs Ng
const g=D.now(S);
for(const v of ['konoha','kiri','taki']){const R=S.dg.v[v];console.log(v,Object.values(R.gens).filter(c=>!c.old&&c.g>=g-2&&c.g<=g).map(c=>'g'+c.g+':'+c.q+':'+c.n+'/'+c.Ng).join(' '));}
// uniques constraints
let bad=0;
for(const v of A.VILLAGE_IDS){const R=S.dg.v[v], by={};
  Object.values(R.gens).forEach(c=>(c.u||[]).forEach(r=>{ if(!D.UQ[r.id])return; if(r.st==='lost')return; (by[r.id]=by[r.id]||[]).push(c.g); }));
  for(const id in by){ const gs=by[id].sort((a,b)=>a-b); for(let i=1;i<gs.length;i++){ const gap=R.gap[id]; if(gs[i]-gs[i-1]<gap+1){bad++;console.log('GAP VIOL',v,id,gs.join(','),'gap',gap);} if(id==='mokuton'&&gs[i]-gs[i-1]!==5){bad++;console.log('MOK PERIOD',gs.join(','));} } if(gs.length!==new Set(gs).size){bad++;console.log('DUP same coh',v,id);} }
}
console.log('unique violations',bad);
// per cohort count of uniques
const cnt={great:[],mid:[],poor:[]}; for(const v of A.VILLAGE_IDS){Object.values(S.dg.v[v].gens).forEach(c=>{if(!c.old)cnt[c.q].push(c.u.length)});} for(const q in cnt)console.log(q,'n',cnt[q].length,'avg uniques',(cnt[q].reduce((a,b)=>a+b,0)/Math.max(1,cnt[q].length)).toFixed(2),'min',Math.min(...cnt[q]),'max',Math.max(...cnt[q]));
// lost / pending-overdue
let lost=0,pend=0;for(const v of A.VILLAGE_IDS)Object.values(S.dg.v[v].gens).forEach(c=>(c.u||[]).forEach(r=>{if(r.st==='lost')lost++;if(r.st==='pend'&&c.g<g)pend++;}));console.log('lost',lost,'overdue pend',pend);
// kage
for(const v of A.VILLAGE_IDS){const p=S.pol[v];console.log(v,POL.reignOf(v),'now',(POL.kageNpc(S,v)||{}).full,'hist',p.hist.map(h=>h.nm+'('+h.y+','+h.how+')').slice(0,5).join(' < '),'unrest',Math.round(p.unrest),p.vac?'VAC':'');}
const ev={};S.life.news.forEach(n=>ev[n.k]=(ev[n.k]||0)+1);console.log(ev);
console.log('KB',JSON.stringify(S).length/1024|0,'npcs',Object.keys(S.npcs).length);
// dead alive consistency
let dd=0;for(const n of Object.values(S.npcs)){ if(n.alive===false&&S.life.rosters[n.village]&&0)dd++; }
const allAges=Object.values(S.npcs).filter(n=>n.reg&&n.alive!==false).map(n=>n.age);console.log('max age',Math.max(...allAges));
