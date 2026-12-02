const A=require('./load.js'),E=A.E,L=A.L,N=A.N;
const bad=/undefined|NaN|\[object|<[a-zA-Z.]+>|#[a-z]+\.[a-zé.]+|\{[^}]*\||\bnull\b|\$\{/;
let viol=0,probs=0,acts=0; const cnt={};
const origPc=L.pcAct;
L.pcAct=function(S,n,id,p){ const ROM=['flirter','galant','diner','lune','confesser','embrasser','nuit','propose']; const before=n.rs||'', nb=n.nights||0;
  const x=L.cx(S,n); const r=origPc.call(L,S,n,id,p); cnt[id]=(cnt[id]||0)+1;
  if(ROM.indexOf(id)>=0){ const chg=(n.rs||'')!==before||(n.nights||0)!==nb||n.rom>0;
    if(chg && (S.pc.age<18||n.age<18||L.kin(S,S.pc,n)||x.tier==='incompatible'||(id==='nuit'&&(!x.sexOK||!x.caps.sex)))){ viol++; console.log('VIOL',id,S.pc.age,n.age,x.tier,L.kin(S,S.pc,n)); } }
  return r; };
const N0=+process.argv[2]||8;
for(let g=0;g<N0;g++){
  A.seed(500+g);
  const v=A.VILLAGE_IDS[g%10]; const cfg={name:'Fuzz',sex:g%2?'f':'m',age:g%4==3?12:20+g,village:v,clan:'aucun',origin:'ninja',rank:'Chunin',aff:[A.pick(A.AFF_BY_VILLAGE[v])],traits:A.shuffle(A.TRAITS).slice(0,2),orient:['hetero','homo','bi','ace'][g%4]};
  const S=E.newCampaign({pc:E.makePC(cfg),settings:{permadeath:false,difficulty:2}});
  try{ A.STORY.open(S); S.pc.ryo=5000;
    for(let i=0;i<500;i++){
      let L0=E.choices(S); if(!L0.length){probs++;console.log('NO CHOICES');break;}
      // biais : en dialogue, préférer les menus sociaux
      let c; const soc=L0.filter(x=>/^(d_sub|ix|d_tone|d_gift|d_meal|talk|watch|drama)$/.test(x.a.t)); c=(soc.length&&A.chance(0.8))?A.pick(soc):A.pick(L0);
      E.pick(S,c.id); acts++;
      if(A.chance(0.05)) E.advance(S,A.pick([6,24,72]));
      if(A.chance(0.02)) E.free(S,A.pick(['je flirte','je t\'aime','j\'embrasse','je veux passer la nuit avec toi','promenade','on est amis','épouse moi','je rompre','qui es-tu ?']));
      if(S.pc.hp<=0){S.pc.hp=S.pc.hpMax; if(S.mode==='combat')S.mode='free';}
      const txt=S.log.slice(-8).map(l=>l.t).join(' '); const m=txt.match(bad); if(m){probs++; if(probs<15)console.log('LEAK',v,m[0],'::',txt.slice(Math.max(0,m.index-100),m.index+100));}
      JSON.stringify(S); if(S.log.length>400)S.log.splice(0,200);
    }
    // invariants monde
    Object.entries(S.life.rel).forEach(([k,r])=>{ if(!(r.rs==='couple'||r.rs==='marie'||r.rs==='flirt')) return; const [a,b]=k.split('|').map(i=>S.npcs[i]); if(!a||!b)return; const bads=[]; if(a.age<18||b.age<18) bads.push('age'); if(L.kin(S,a,b)) bads.push('kin'); if(L.tier(L.compat(a.traits,b.traits))==='incompatible') bads.push('incompat'); if(bads.length){viol++;console.log('WORLD VIOL',bads,a.age,b.age,r.rs);} });
    S.life.preg.forEach(p=>{ const m=L.nodeOf(S,p.m); if(m&&m.sex!=='f'){viol++;console.log('PREG male');} });
    Object.values(S.npcs).forEach(n=>{ if((n.rs==='flirt'||n.rs==='couple'||n.rs==='marie')&&(n.age<18)){viol++;console.log('NPC minor rs');} });
    console.log('seed',g,v,'day',S.world.year,S.world.day,'npcs',Object.keys(S.npcs).length,'kids',S.life.kids.length,'rs',Object.values(S.npcs).filter(n=>n.rs).map(n=>n.rs).join(','));
  }catch(e){probs++;console.log('ERR',g,e.stack.split('\n').slice(0,6).join(' | '));}
}
console.log('actions',acts,'problems',probs,'violations',viol, JSON.stringify(cnt));
