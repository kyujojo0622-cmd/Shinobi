// Limites quotidiennes : gestes envers un PNJ (1 fois par jour), lien avec la bête (1 fois par jour)
const A=require('./load.js'),E=A.E,M2=A.M2,L=A.L;A.seed(6);
const warns=[];console.warn=(...a)=>warns.push(a.join(' ').slice(0,200));
let ok=0,ko=0;const T=(n,c,x)=>{if(c){ok++;}else{ko++;console.log('✘',n,x===undefined?'':x);}};
const mk=(o)=>{const pc=E.makePC(Object.assign({name:'Ren',sex:'m',age:21,village:'konoha',clan:'aucun',origin:'ninja',rank:'Chunin',aff:['futon'],traits:['prudent'],orient:'hetero'},o));const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);let g=0;while(S.mode!=='free'&&g++<20){E.pick(S,S.cur[0].id);}return S;};
let S=mk({});
const n=M2.reg(S,'konoha').filter(x=>x.sex==='f'&&x.age>=18&&x.age<=30&&x.fixed!=='family')[0];n.met=1;n.known=1;n.disp=40;
S.scene.npcs=[n.id];E.act(S,{t:'talk',arg:n.id});S.scene.sub='rom';E.choices(S);
const find=(arg)=>S.cur.find(c=>c.a.t==='ix'&&c.a.arg===arg);
const fl=find('flirter');
T('flirter proposé',!!fl,S.cur.map(c=>c.a.arg).join());
if(fl){ E.pick(S,fl.id); S.scene.sub='rom';E.choices(S); const again=find('flirter'); T('flirter grisé après un essai',again&&again.off,again&&again.off); console.log('  →',again&&again.off); 
  const before=S.log.length; if(again) E.pick(S,again.id); T('2e flirt refusé sans effet',S.log.length<=before+1,S.log.length-before); }
T('limites : flirter=1, galant=1, promenade=1',L.IXLIM.flirter===1&&L.IXLIM.galant===1&&L.IXLIM.promenade===1);
// jour suivant : de nouveau disponible
E.advance(S,24);S.scene.npcs=[n.id];S.mode='free';E.act(S,{t:'talk',arg:n.id});S.scene.sub='rom';E.choices(S);const fl2=find('flirter');T('flirter à nouveau possible le lendemain',fl2&&!fl2.off);
// la bête
S=mk({jin:'shukaku',origin:'ninja'});E.act(S,{t:'move',arg:'maison'});E.choices(S);{let g=0;while(S.mode!=='free'&&g++<20){E.pick(S,S.cur[0].id);E.choices(S);}}
const acts=[];S.hubCat='mind';E.choices(S);const sync=S.cur.find(c=>c.a.t==='u_sync');console.log('  choix bête :',S.cur.map(c=>c.a.t).join(','));
if(sync){E.pick(S,sync.id);E.choices(S);S.hubCat='mind';E.choices(S);const s2=S.cur.find(c=>c.a.t==='u_sync');T('lien avec la bête grisé après usage',s2&&s2.off,s2&&s2.off);
  const l0=S.log.length;E.act(S,{t:'u_sync'});T('2e accord refusé',/déjà cherché l’accord/.test(S.log[S.log.length-1].t),S.log[S.log.length-1].t);}
else console.log('  (pas de u_sync dans le menu mind :',S.cur.map(c=>c.a.t).join(),')');
T('warns',warns.length===0,warns.slice(0,2));console.log('OK',ok,'KO',ko);
