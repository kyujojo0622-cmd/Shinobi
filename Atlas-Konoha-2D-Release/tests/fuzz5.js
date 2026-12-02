const A=require('./load.js'),E=A.E;
const bad=/undefined|NaN|\[object|<[a-zA-Z.]+>|#[a-z]+\.[a-zé.]+|\{[^}]*\||\bnull\b|\$\{|\bvous\b.*\btu\b/;
const FREE=['je regarde','j\'explore','je dors','je mange','j\'achète','je m\'entraîne','je médite','j\'étudie','je travaille','les rumeurs','une mission','je parle au garde','qui es-tu ?','je vais à la tour','bravo','salut','au revoir','imbécile','2','1','je vais à l\'académie','j\'attends','je voyage vers suna','je pratique ma spécialité'];
let probs=0,acts=0,mins=0,seenT={};
const N=+process.argv[2]||3;
for(const v of A.VILLAGE_IDS){
  const clans=['aucun'].concat(A.VILLAGES[v].clans);
  for(let g=0;g<N;g++){
    A.seed(900+g*17+A.VILLAGE_IDS.indexOf(v));
    const clan=clans[g%clans.length];
    const os=A.originsFor(clan,v); const o=os[g%os.length];
    const genie=g%3==1;
    const cfg={name:'Fuzz',sex:g%2?'f':'m',age:8+g*3,village:v,clan,origin:o.id,genie,rank:['Academie','Genin','Chunin','Jonin'][g%4],jin:g%5==4?A.BIJUU_ORDER[A.VILLAGE_IDS.indexOf(v)%9]:null};
    const pick=[];
    for(const id of Object.keys(A.SPECS)){ if(!A.specAvailable(id,cfg).ok) continue; const ck=A.specCheck(pick.concat(id),cfg); if(ck.ok&&A.chance(0.5)) pick.push(id); }
    cfg.specs=pick;
    let pc; try{pc=E.makePC(cfg);}catch(e){probs++;console.log('MAKEPC',v,clan,o.id,e.message);continue;}
    const S=E.newCampaign({pc,settings:{permadeath:false,difficulty:2}});
    try{ A.STORY.open(S); S.pc.ryo=3000;
      for(let i=0;i<600;i++){
        const L=E.choices(S); 
        if(!L.length){probs++;console.log('NO CHOICES',v,S.mode,JSON.stringify(S.loc));break;}
        if(A.chance(0.12)) E.free(S,A.pick(FREE));
        else { const c=A.pick(L); seenT[c.a.t]=(seenT[c.a.t]||0)+1; E.pick(S,c.id); }
        acts++;
        if(S.pc.hp<=0){S.pc.hp=S.pc.hpMax;S.mode==='combat'&&(S.mode='free');}
        if(S.dead)break;
        const txt=S.log.slice(-6).map(l=>l.t).join(' ');
        const m=txt.match(bad); if(m){probs++;if(probs<25)console.log('LEAK',v,clan,m[0],'::',txt.slice(Math.max(0,m.index-90),m.index+90));}
        JSON.stringify(S);
        if(S.log.length>400)S.log.splice(0,200);
      }
    }catch(e){probs++;console.log('ERR',v,clan,o.id,e.stack.split('\n').slice(0,5).join(' | '));}
  }
}
console.log('actions',acts,'problems',probs);
console.log(Object.entries(seenT).sort((a,b)=>b[1]-a[1]).map(x=>x.join(':')).join(' '));
console.log('MISSING',[...A.missing||[]].join(' | '));
