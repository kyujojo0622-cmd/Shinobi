const A=require('./load.js'),E=A.E,P=A.PRG;A.seed(9);
const errs=[];console.warn=(...a)=>errs.push(a.join(' ').slice(0,200));
const pc=E.makePC({name:'Ren',sex:'m',age:19,village:'konoha',clan:'uzumaki',origin:'civil',rank:'Chunin',aff:['futon'],traits:['calme'],orient:'hetero'});
const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);
const all=Object.values(S.npcs);const sk={};all.forEach(n=>P.skills(n).forEach(s=>sk[s]=(sk[s]||0)+1));console.log('skills census',sk);
const m=all.find(n=>n.alive!==false&&P.skills(n).indexOf('rasengan')>=0&&n.village==='konoha');
console.log('mentor',m&&m.full,m&&P.skills(m));
m.met=3;m.disp=40;S.loc.place=m.place||S.loc.place;
// bring npc into scene
S.mode='free';S.scene.npcs=[m.id];S.npcs[m.id]=m;E.act(S,{t:'talk',arg:m.id});
console.log('mode',S.mode,E.choices(S).map(c=>c.label).slice(0,14));
S.pc.stats.controle=8;S.pc.stats.force=8;const ch=E.choices(S).find(c=>c.a&&c.a.arg==='prg');
if(ch){E.act(S,ch.a);console.log('sub',S.scene.sub,E.choices(S).map(c=>c.label));
 const tc=E.choices(S).find(c=>c.a.t==='prg_teach');if(tc){const place=A.placesOf('konoha').find(p=>p.type==='terrain');S.scene.talk=m.id;
   for(let i=0;i<10;i++){S.flags={};E.act(S,tc.a);S.mode='dialogue';}
   console.log('rasengan',P.st(S.pc,'rasengan'),S.log.slice(-3).map(x=>x.t.slice(0,120)));}}
console.log('errs',errs.length,errs[0]);
