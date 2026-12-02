// Tous les panneaux de l'interface se construisent sans erreur, pour plusieurs types de héros
const A=require('./load.js'),E=A.E,M2=A.M2;A.seed(2);
const warns=[];console.warn=(...a)=>warns.push(a.join(' ').slice(0,200));
let ok=0,ko=0;const T=(n,c,x)=>{if(c){ok++;}else{ko++;console.log('✘',n,x===undefined?'':x);}};
for (const o of [{village:'konoha',clan:'uchiha',origin:'chef_clan',rank:'Chunin',age:20},{village:'kiri',clan:'hoshigaki',origin:'orphelin',specs:['epeiste'],rank:'Genin',age:15},{village:'suna',clan:'aucun',origin:'orphelin',rank:'Jonin',age:30,jin:'shukaku'},{village:'taki',clan:'aucun',origin:'noble',rank:'Academie',age:9}]) {
  const pc=E.makePC(Object.assign({name:'Ren',sex:'m',aff:['futon'],traits:['prudent']},o));const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);
  for (const t of ['annuaire','monde','finances','equip']) { try { const r=M2.panel(S,t); T(o.village+' '+t,!!r); } catch(e){ T(o.village+' '+t,false,e.message); } }
  try{ M2.warPanel(S); M2.worldPanel(S); M2.ecoPanel(S); M2.slots(S); M2.mapData(S); M2.directory(S); T(o.village+' panels',true);}catch(e){T(o.village+' panels',false,e.stack.split('\n')[1]);}
}
T('warns',warns.length===0,warns.slice(0,3));console.log('OK',ok,'KO',ko);
