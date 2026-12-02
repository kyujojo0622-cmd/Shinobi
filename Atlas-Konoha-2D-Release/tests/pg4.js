const A=require('./load.js'),E=A.E,P=A.PRG,L=A.L;A.seed(21);
const errs=[];console.warn=(...a)=>errs.push(a.join(' ').slice(0,300));const say=console.log;
function mk(o){const pc=E.makePC(Object.assign({name:'Ren',sex:'m',age:34,village:'konoha',clan:'',origin:'civil',rank:'Jonin',aff:['katon','raiton'],traits:['calme'],orient:'hetero'},o||{}));const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);return S;}
// iryo byakugo + combat special
let S=mk({});let pc=S.pc;pc.specs.push('medecin');['controle','esprit'].forEach(k=>pc.stats[k]=12);pc.rankIdx=9;pc.age=40;
const g=P.get(pc,'iryo');g.st=4;pc.pgv=1;
for(let i=0;i<400;i++){E.advance(S,24);} say('iryo store after 400d',P.st(pc,'iryo').store,'st',P.st(pc,'iryo').st,'tech byakugo',!!pc.tech.byakugo);
// combat with byakugo + gate
S.mode='free';
C=A.C;
function fight(S,techs,fn){S.mode='free';S.cb=null;C.start(S,{kind:'bandit',delta:0});return S.cb}
let cb=fight(S);say('cb',!!cb,S.mode);
if(cb){pc.hp=Math.round(pc.hpMax*0.2);pc.chakra=pc.chakraMax;const txt=[];P.special(S,A.TECH.byakugo,txt,0);say('byakugo',pc.hp,'/',pc.hpMax,txt.slice(-1)[0].slice(0,100),'store',P.st(pc,'iryo').store);}
// Gates in combat
S=mk({clan:'',rank:'Jonin'});pc=S.pc;pc.stats.endurance=12;pc.stats.force=12;
cb=fight(S);
for(let n=1;n<=8;n++){const t=A.TECH['porte_'+n];pc.tech['porte_'+n]=1;const txt=[];const hp0=pc.hp;P.special(S,t,txt,0);}
say('gate in cb',S.cb.gate,'hp',pc.hp);
// finish combat with gate 8 -> death/scar
S.cb.foe.hp=0;S.settings.permadeath=false;C.finish(S,'win');say('after gate8 hp',pc.hp,'scars',pc.scars.slice(-2),'dead',S.dead);
// fuin reaper
S=mk({clan:'uzumaki'});pc=S.pc;cb=fight(S);P.special(S,A.TECH.shiki_fujin,[],0);S.settings.permadeath=false;S.cb.foe.hp=0;C.finish(S,'win');say('reaper stats',pc.stats.volonte,pc.scars.slice(-1));
// Ermite risk
S=mk({clan:'senju',rank:'Chunin'});pc=S.pc;pc.specs.push('s_crapaud');pc.prog=pc.prog||{};pc.prog.s_crapaud=60;
say('ermite visible',P.visible(S).map(t=>t.id+':'+P.st(pc,t.id).st));
let petr=0,N=300;for(let i=0;i<N;i++){const S2=mk({clan:'senju',rank:'Chunin'});S2.pc.specs.push('s_crapaud');const c2=fight(S2);const txt=[];P.onTech(S2,'s_crapaud_mode',{sage:1},txt);if(txt.join('').includes('pierre')||txt.join('').includes('statue'))petr++;}
say('petrify rate',petr/N);
// old save retro
S=mk({clan:'uchiha'});pc=S.pc;delete pc.pg;delete pc.pgv;pc.rankIdx=6;
P.retro(S);say('retro sharingan st',P.st(pc,'sharingan').st);
// Teach test: NPC with skill
const ns=Object.values(S.npcs).filter(n=>n.alive!==false);say('npcSummary sample',ns.slice(0,5).map(n=>P.npcSummary(n)).filter(Boolean));
// Kanji: any uchiha npc skills
console.log('errs',errs.length,errs.slice(0,5));
