// Vie par grade : élève, genin, chûnin, jônin — qui peut faire quoi, où
const A=require('./load.js'),E=A.E,M2=A.M2;A.seed(11);
const warns=[];console.warn=(...a)=>warns.push(a.map(String).join(' ').slice(0,200));
const mk=(o)=>{const pc=E.makePC(Object.assign({name:'Ren',sex:'m',age:14,village:'konoha',clan:'aucun',origin:'ninja',rank:'Genin',aff:['futon'],traits:['prudent','loyal']},o));const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);let g=0;while(S.mode!=='free'&&g++<20){E.pick(S,S.cur[0].id);}return S;};
let ok=0,ko=0;const T=(n,c,x)=>{if(c){ok++;}else{ko++;console.log('✘',n,x===undefined?'':x);}};
const go=(S,place,hr)=>{S.menu=null;S.mode='free';E.act(S,{t:'move',arg:place});E.choices(S);let g=0;while(S.mode!=='free'&&g++<15){E.pick(S,S.cur[0].id);}S.world.hour=hr||10;E.choices(S);};
const acts=(S)=>S.cur.map(c=>c.a.t);
const sub=(S,cat)=>{E.act(S,{t:'hub_cat',arg:cat});E.choices(S);const r=acts(S);S.hubCat=null;E.choices(S);return r;};
// élève
let S=mk({rank:'Academie',age:10});
T('élève : pas de convocation de service',!M2.dutyOn(S));
go(S,'tour',10);console.log('élève au bureau :',acts(S).join());
T('élève : pas de bureau des missions',!acts(S).includes('menu_missions')&&!acts(S).includes('m2_duty_go'));
// chez soi : pas de travail
S=mk({rank:'Chunin',age:19});go(S,'maison',10);
const home=acts(S).join();console.log('chunin chez lui :',home);
T('pas de missions à la maison',!/menu_missions|work|m2_duty_go/.test(home));
// genin en retard
S=mk({rank:'Genin',age:14});S.world.hour=8;let g=0;while(!(M2.dutyPending(S))&&g++<12)E.advance(S,24);
T('convocation genin',M2.dutyPending(S)&&['mission','patrouille','equipe','guerre'].includes(S.m2.duty.kind),S.m2.duty.kind);
const kinds=new Set();for(let i=0;i<60;i++){const s2=mk({rank:'Genin',age:14});M2.dutyGen(s2,false);kinds.add(s2.m2.duty.kind||'repos');}
console.log('genin kinds',[...kinds].join());
const ck=new Set();for(let i=0;i<60;i++){const s2=mk({rank:'Jonin',age:30});M2.dutyGen(s2,false);ck.add(s2.m2.duty.kind||'repos');}
console.log('jonin kinds',[...ck].join());T('jonin : formation ou conseil possibles',ck.has('formation')||ck.has('conseil'));
// formation jonin
S=mk({rank:'Jonin',age:30});S.m2.duty={day:S.world.year*360+S.world.day,kind:'formation',done:0,dl:10};go(S,'tour',9);
E.actDirect(S,{t:'m2_duty_go'});console.log('formation :',S.log[S.log.length-1].t.slice(0,200));T('formation faite',S.m2.duty.done===1);
// jonin : missions B/A/S
go(S,'tour',9);E.act(S,{t:'menu_missions'});console.log('jonin board',(S.offers.list||[]).map(o=>o.r+':'+o.nom).join(' | '));
T('jonin : rangs B+',(S.offers.list||[]).every(o=>['B','A','S'].includes(o.r)));
// chunin : C/B
S=mk({rank:'Chunin',age:20});go(S,'tour',9);E.act(S,{t:'menu_missions'});console.log('chunin board',(S.offers.list||[]).map(o=>o.r+':'+o.nom).join(' | '));
T('chunin : rangs C/B',(S.offers.list||[]).every(o=>['C','B'].includes(o.r)));
S=mk({rank:'Genin',age:14});go(S,'tour',9);E.act(S,{t:'menu_missions'});console.log('genin board',(S.offers.list||[]).map(o=>o.r+':'+o.nom).join(' | '));
T('genin : rangs D/C',(S.offers.list||[]).every(o=>['D','C'].includes(o.r)));
// voyage sans permission
S=mk({rank:'Genin',age:14});go(S,'portes',10);E.act(S,{t:'menu_travel'});console.log('voyage :',S.menu&&S.menu.title);T('titre voyage avertit',S.menu&&/permission/.test(S.menu.title));
// semaine libre refusée
S=mk({rank:'Chunin',age:20});go(S,'maison',10);E.act(S,{t:'time',arg:7});console.log('semaine :',S.log[S.log.length-1].t.slice(0,90));T('pas de semaine libre',/n’a pas une semaine libre/.test(S.log[S.log.length-1].t));
console.log('warns',warns.length,warns.slice(0,3));console.log('OK',ok,'KO',ko);
