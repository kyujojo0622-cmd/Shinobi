const A=require('./load.js'),E=A.E,L=A.L,D=A.G,POL=A.POL;
A.seed(+process.argv[2]||3);
const pc=E.makePC({name:'Ren',sex:'m',age:14,village:'konoha',clan:'senju',origin:'ninja',rank:'Genin',aff:['futon'],traits:['curieux','prudent'],orient:'bi',specs:['mokuton']});
let t0=Date.now();
const S=E.newCampaign({pc,settings:{}});
console.log('build ms',Date.now()-t0,'npcs',Object.keys(S.npcs).length);
A.STORY.open(S);E.choices(S);
for(const v of A.VILLAGE_IDS){const c=D.census(S,v);console.log(v,c.total,JSON.stringify(c.bands),'ninja',c.ninja,JSON.stringify(c.grades));}
console.log('KB',JSON.stringify(S).length/1024|0);
const v='konoha';
D.chron(S,v).forEach(r=>console.log(r.g,r.ys.join('-'),r.q,r.mok?'MOK':'',r.n+'/'+r.Ng,r.cur?'<<':'',r.u.map(u=>u.nom+':'+u.st+':'+u.who).join(' | ')));
for(const vv of A.VILLAGE_IDS){const k=POL.kageNpc(S,vv);console.log(vv,POL.reignOf(vv),k&&k.full,k&&k.age,k&&k.clan,'council',S.pol[vv].council.map(i=>S.npcs[i].full+'/'+S.npcs[i].clan).join(', '));}
console.log('hosts',JSON.stringify(Object.fromEntries(Object.entries(S.dg.host).map(([b,h])=>[b,h.id&&h.id!=='pc'?S.npcs[h.id].full+' '+S.npcs[h.id].age:h.id]))));
