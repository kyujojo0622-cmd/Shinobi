const A=require('./load.js'),E=A.E;
A.seed(4);
const pc=E.makePC({name:'Old',sex:'m',age:20,village:'kiri',clan:'aucun',origin:'ninja',rank:'Genin',aff:['suiton']});
let S=E.newCampaign({pc,settings:{}}); A.STORY.open(S); E.choices(S);
delete S.life; Object.values(S.npcs).forEach(n=>{delete n.res;delete n.resident;});
S=JSON.parse(JSON.stringify(S));
for(let i=0;i<40;i++){ const L=E.choices(S); E.pick(S,A.pick(L).id); }
E.advance(S,200);
console.log('ok old save', !!S.life, Object.keys(S.life.rosters));
