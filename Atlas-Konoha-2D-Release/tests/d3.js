const A=require('./load.js'),E=A.E,L=A.L,D=A.G;
A.seed(+process.argv[2]||7);const years=+process.argv[3]||15;
const pc=E.makePC({name:'Ren',sex:'f',age:20,village:'oto',clan:'aucun',origin:'ninja',rank:'Chunin',aff:['futon'],traits:['curieux','prudent'],orient:'hetero'});
const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);
const od=L.die, causes={}; L.die=function(S2,n,c){ if(n.alive!==false){const k=n.village+':'+(c||'?').replace(/ de .*/,'');causes[k]=(causes[k]||0)+1;} return od(S2,n,c); };
const born={};const oc=L.conceive; 
const pop0=A.VILLAGE_IDS.map(v=>D.census(S,v).total);
for(let d=0;d<360*years;d++){E.advance(S,24);S.mode='free';S.cb=null;S.ev=null;S.pc.hp=S.pc.hpMax;}
console.log('pop',A.VILLAGE_IDS.map((v,i)=>v+':'+pop0[i]+'→'+D.census(S,v).total).join(' '));
console.log(JSON.stringify(causes));
const g=D.now(S);for(const v of A.VILLAGE_IDS){const R=S.dg.v[v];console.log(v,Object.values(R.gens).filter(c=>!c.old&&c.g>=g-1&&c.g<=g+0).map(c=>'g'+c.g+':'+c.n+'/'+c.Ng).join(' '),'kids',D.census(S,v).bands.enfants,'fertile couples',L.resOf(S,v).filter(a=>a.sex==='f'&&a.mate&&L.fert(a.age)>0).length);}
console.log(S.life.news.filter(n=>n.k==='coup'||n.k==='pouvoir').map(n=>n.t).join('\n'));
