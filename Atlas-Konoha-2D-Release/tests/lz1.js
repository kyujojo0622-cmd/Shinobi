global.window=global;require(require('path').join(__dirname,'..','app','js','lzstore.js'));const LZ=ATLAS.LZ;
const A=require('./load.js'),E=A.E;A.seed(5);
const pc=E.makePC({name:'Ren',sex:'m',age:20,village:'konoha',clan:'aucun',origin:'ninja',rank:'Genin',aff:['futon'],traits:['calme'],orient:'hetero'});
const S=E.newCampaign({pc,settings:{}});A.STORY.open(S);
for(let d=0;d<400;d++){E.advance(S,24);S.mode='free';S.cb=null;S.ev=null;S.pc.hp=S.pc.hpMax;}
const j=JSON.stringify(S);let t=Date.now();const z=LZ.pack(j);const t1=Date.now()-t;t=Date.now();const back=LZ.unpack(z);const t2=Date.now()-t;
console.log('json',j.length,'packed chars',z.length,'ratio',(j.length/z.length).toFixed(2),'pack ms',t1,'unpack ms',t2,'roundtrip',back===j);
for(const s of ['','a','é€😀 test','x'.repeat(100000),JSON.stringify({a:[1,2,3],b:'été'}).repeat(5000)])console.log('rt',s.length,LZ.unpack(LZ.pack(s))===s);
// no lone surrogates / all <32768 except sep
let bad=0;for(const ch of z.slice(4)){const c=ch.charCodeAt(0);if(c>=32768&&c!==0xffff)bad++}console.log('bad chars',bad);
