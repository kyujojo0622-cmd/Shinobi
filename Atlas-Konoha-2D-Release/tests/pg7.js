const A=require('./load.js'),E=A.E,P=A.PRG;A.seed(4);
const errs=[];console.warn=(...a)=>errs.push(a.join(' ').slice(0,200));
const pc=E.makePC({name:'Ren',sex:'m',age:30,village:'konoha',clan:'senju',origin:'civil',rank:'Jonin',aff:['suiton'],traits:['calme'],orient:'hetero'});
const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);
const ar=A.placesOf('konoha').find(p=>p.type==='temple');S.loc.place=ar.id;E.populate(S);
let got=null;for(let i=0;i<80&&!got;i++){E.advance(S,24*16);S.mode='free';S.menu=null;E.act(S,{t:'prg_seek'});if(P.rel(pc).cellules_hashirama)got=i;}
console.log('found after',got,'relics',P.rel(pc),'errs',errs.length);
E.act(S,{t:'menu_prg'});console.log(S.menu.items.map(i=>i.label));
console.log('hub has prg',E.choices(S).some(c=>c.a&&c.a.t==='menu_prg'));
