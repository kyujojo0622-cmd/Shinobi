const A=require('./load.js'),E=A.E,P=A.PRG;
const errs=[];console.warn=(...a)=>errs.push(a.join(' ').slice(0,200));
const clans=Object.keys(A.CLANS).filter(c=>c!=='aucun'),vils=Object.keys(A.VILLAGES);
let acts=0,bad=0,adv=0;
for(let seed=1;seed<=40;seed++){
  A.seed(seed);
  const clan=seed%3?A.pick(clans):'aucun';const v=A.pick(vils);
  let S;try{
  const pc=E.makePC({name:'T'+seed,sex:seed%2?'m':'f',age:12+Math.floor(A.rng()*30),village:v,clan,origin:'civil',rank:A.pick(['Genin','Chunin','Jonin']),aff:[A.pick(['katon','suiton','raiton','futon','doton'])],traits:['calme'],orient:'hetero',jin:seed%7===0?'kurama':undefined});
  S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);}catch(e){console.log('MAKE FAIL',seed,e.message);bad++;continue}
  for(let i=0;i<250;i++){
    try{
      if(S.dead)break;S.cb&&0;
      const r=A.rng();
      if(S.mode==='combat'){const ch=C(S);if(!ch.length){S.mode='free';S.cb=null;continue}E.act(S,A.pick(ch).a);acts++;continue}
      if(r<0.25&&S.mode==='free'){const ids=P.visible(S);if(ids.length){const T=A.pick(ids);const s=P.status(S,T);const ps=(T.place&&T.place.length?T.place:['terrain']);const pt=A.placesOf(S.pc.village).find(p=>ps.indexOf(p.type)>=0||A.rng()<0.05);if(pt&&A.rng()<0.7){S.loc.place=pt.id;E.populate(S);}
        E.act(S,{t:A.pick(['prg_do','prg_rit','prg_brk','prg_info','prg_pick']),arg:T.id+(A.rng()<0.5?'|':'')});acts++;}}
      else if(r<0.3&&S.mode==='free'){P.trigger(S,A.pick(['loss','neardeath','hardwin']));}
      else{S.menu=null;const ch=E.choices(S);if(ch.length){const c=A.pick(ch);E.act(S,c.a);acts++;}}
      if(S.mode==='combat')continue;
      if(i%10===0)E.advance(S,24);
    }catch(e){bad++;if(bad<8)console.log('EXC seed',seed,i,e.stack.split('\n').slice(0,3).join(' | '));break}
    const pc=S.pc;for(const k in pc.stats)if(!(pc.stats[k]>=0)){bad++;console.log('NaN stat',k,pc.stats[k]);}
    if(!(pc.hp>=0&&pc.hp<=pc.hpMax+1)){bad++;console.log('hp bad',pc.hp,pc.hpMax);}
  }
  adv+=Object.values(S.pc.pg||{}).reduce((a,g)=>a+g.st,0);
  try{JSON.parse(JSON.stringify(S));}catch(e){bad++;console.log('JSON fail')}
}
function C(S){return A.C.choices(S)}
console.log('acts',acts,'bad',bad,'adv',adv,'warns',errs.length,errs.slice(0,5));
