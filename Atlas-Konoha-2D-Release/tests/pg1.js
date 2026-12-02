const A=require('./load.js'),E=A.E,P=A.PRG;
A.seed(+process.argv[2]||3);
const errs=[];const ow=console.warn;console.warn=(...a)=>errs.push(a.join(' ').slice(0,200));
const say=console.log;
function mk(o){const pc=E.makePC(Object.assign({name:'Ren',sex:'m',age:22,village:'konoha',clan:'uchiha',origin:'branche_main',rank:'Jonin',aff:['katon','raiton'],traits:['calme'],orient:'hetero'},o||{}));const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);return S;}
let S=mk();
say('tracks',P.ORDER.length,'visible',P.visible(S).map(t=>t.id+':'+P.st(S.pc,t.id).st));
say('techs',Object.keys(S.pc.tech).filter(k=>A.TECH[k]&&A.TECH[k].prg));
// Every track status
P.ORDER.forEach(id=>{const T=P.TRACKS[id];T.stages.forEach((s,i)=>{if(!s.nom||!s.how)errs.push('stage '+id+i);(s.grant&&s.grant.tech||[]).forEach(t=>{if(!A.TECH[t])errs.push('missing tech '+t+' in '+id)});(s.late||[]).forEach(l=>{if(!A.TECH[l.tech])errs.push('late missing '+l.tech)});});});
// sharingan flow
const pc=S.pc;pc.rankIdx=8;pc.stats.perception=9;
say('sharingan st',P.st(pc,'sharingan').st,'status',P.status(S,P.TRACKS.sharingan).state);
P.trigger(S,'neardeath',{});say('after shock',P.st(pc,'sharingan').st);
for(let i=0;i<4;i++){S.menu=null;E.act(S,{t:'prg_do',arg:'sharingan'});}
say('xp',P.st(pc,'sharingan'));
console.log('errs',errs.length,errs.slice(0,10));
