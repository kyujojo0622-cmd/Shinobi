const A=require('./load.js'),E=A.E;A.seed(9);
console.warn=()=>{};
const pc=E.makePC({name:'Ren',sex:'m',age:12,village:'konoha',clan:'senju',origin:'branche_main',rank:'Genin',aff:['mokuton'],traits:['prudent','loyal']});
const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);E.choices(S);
const show=(t)=>console.log(t+'\n  '+S.cur.map(c=>c.label+(c.hint?'  ['+c.hint+']':'')).join('\n  '));
show('HUB '+E.here(S).nom+' hr'+S.world.hour);
console.log('scene npcs',S.scene.npcs.map(i=>{const n=S.npcs[i];return n.full+'|'+n.clan+'|'+n.rel+'|known='+A.N.isKnown(n)+'|fixed='+n.fixed}));
const t=S.cur.find(c=>c.a.t==='talk'); 
// find hub folder soc
const soc=S.cur.find(c=>c.id==='hub_soc'); if(soc){E.pick(S,soc.id);show('SOC');const tt=S.cur.find(c=>c.a.t==='talk');E.pick(S,tt.id);show('DIALOGUE');}
console.log('wk', S.world.day%7, 'cast', Object.keys(S.cast), 'flags', Object.keys(S.flags));
console.log('stats', S.stats, 'arc', JSON.stringify(S.arc||null).slice(0,200));
