const A=require('./load.js'),E=A.E,L=A.L;
let viol=0,ok={couple:0,marie:0,preg:0,refus:0,incompat:0,minor:0,ace:0,nights:0},N=300;
for(let i=0;i<N;i++){
  A.seed(1000+i);
  const age=A.pick([10,15,17,18,19,25,40]); const orient=A.pick(['hetero','homo','bi','ace']);
  const pc=E.makePC({name:'T',sex:A.pick(['m','f']),age,village:'konoha',clan:'aucun',origin:'ninja',rank:'Chunin',aff:['futon'],traits:A.shuffle(A.TRAITS).slice(0,2),orient});
  const S=E.newCampaign({pc,settings:{}}); A.STORY.open(S); E.choices(S);
  const nAge=A.pick([9,16,18,22,30,45]);
  const n=E.genNpc(S,{village:'konoha',sex:A.pick(['m','f']),age:nAge,role:'artisan',make:1}); n.resident=true;n.res={home:'maison',work:'marche',leisure:['marche']};n.birthAbs=-9999;n.parents=[];n.kids=[];n.ori=A.pick(['hetero','homo','bi','ace']);n.met=4;n.known=1;n.knowsMe=1;n.disp=60;n.rom=A.pick([0,40,80]);n.rs=A.pick(['','flirt','couple']);if(n.rs==='couple'){n.partner=1;n.mate='pc'}
  S.life.rosters.konoha.push(n.id);
  const x=L.cx(S,n); S.scene.npcs=[n.id]; S.mode='dialogue'; S.scene.talk=n.id;
  const menu=[...L.romItems(S,n),...L.friendItems(S,n)].map(c=>c.a.arg+(c.a.p!=null?c.a.p:''));
  if((age<18||nAge<18)&&L.romItems(S,n).length){viol++;console.log('MINOR MENU',age,nAge);}
  if(x.tier==='incompatible'&&L.romItems(S,n).length){viol++;console.log('INCOMPAT MENU');}
  if(age<18||nAge<18) ok.minor++; if(x.tier==='incompatible') ok.incompat++;
  // on force les actes, même interdits, pour tester les garde-fous
  for(const id of ['flirter','diner','confesser','embrasser','nuit','nuit','nuit','propose']){ S.flags={}; const rsB=n.rs||'', nb=n.nights||0; try{ L.pcAct(S,n,id,0);}catch(e){viol++;console.log('ERR',id,e.stack.split('\n').slice(0,3).join('|'));break;}
    const eligible=x.adult&&!x.kin&&x.tier!=='incompatible';
    if(!eligible && ((n.rs||'')!==rsB && (n.rs==='couple'||n.rs==='marie')|| (n.nights||0)>nb)){ if(rsB!=='couple'||id!=='propose'){viol++;console.log('GARDE-FOU',id,age,nAge,x.tier,rsB,'->',n.rs,n.nights);} } }
  if(n.rs==='couple')ok.couple++; if(n.rs==='marie')ok.marie++; if(L.pregOf(S,n.id)||L.pcPreg(S))ok.preg++; if(n.nights)ok.nights++; if(n.rej)ok.refus++; if(orient==='ace'&&n.nights)ok.ace++;
  S.log.forEach(l=>{ if(/undefined|NaN|<[a-z]+>|#[a-z]+\./.test(l.t)){viol++;console.log('LEAK',l.t.slice(0,160));}});
}
console.log(ok,'violations',viol);
