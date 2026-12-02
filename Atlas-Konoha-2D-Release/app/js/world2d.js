/* Atlas — Konoha 2D Overworld
   Rendu top-down intégré au moteur de simulation existant. Les PNJ ne sont pas copiés :
   leur position visuelle est calculée depuis L.where(), donc leur vie continue dans le moteur. */
(function () {
  'use strict';
  const A = window.ATLAS, E = A.E;
  if (!A || !E) return;
  const W = (A.W2D = {}), TILE = 32, MAP_W = 4400, MAP_H = 3800, CX = 2200, CY = 1850, IW = 1100, IH = 760;
  const img = new Image(); img.src = 'assets/world2d/shinobi_sheet.png';
  const held = Object.create(null);
  let host = null, canvas = null, ctx = null, panel = null, frameId = 0, Sref = null, cb = {}, lastVillage = null, lastPlace = null, combatCategory = 'attack';
  let lastNPCs = [], npcCache = [], npcCacheKey = '', panelCacheKey = '', hoverId = null, lastTime = 0, movingTimer = 0, renderCount = 0, lastView = null;
  const mapCache = Object.create(null);
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < String(s).length; i++) h = Math.imul(h ^ String(s).charCodeAt(i), 16777619); return h >>> 0; };
  const rand = (x, y, seed) => { let n = Math.imul(x + seed, 374761393) + Math.imul(y - seed, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const pcPos = (S) => {
    S.pc.world2d = S.pc.world2d || {}; const p = S.pc.world2d;
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
      const b = building(S, S.loc.place);
      p.interior = false;
      p.x = b ? b.x : CX;
      p.y = b ? b.y + b.h / 2 + 92 : MAP_H - 430;
      p.dir = 0;
    }
    return p;
  };
  const places = (v) => A.placesOf(v).filter((p) => p.type !== 'sauvage' && p.id !== 'route');
  function layout(v) {
    if (mapCache[v]) return mapCache[v];
    const ps = places(v), named = {}, clans = ps.filter((p) => p.type === 'clan').sort((a,b)=>a.id.localeCompare(b.id));
    // Les autres villages suivent la même grammaire urbaine : bâtiment de pouvoir au centre,
    // quartiers publics en couronnes successives, domaines de clans à l'extérieur et porte au sud.
    if(v !== 'konoha'){
      const central = ps.find(p=>p.type==='pouvoir') || ps.find(p=>p.type==='marche') || ps[0];
      const gate = ps.find(p=>p.type==='portes');
      const kindOf = (p)=>({pouvoir:'tower',maison:'home',marche:'market',academie:'academy',archive:'archive',temple:'temple',terrain:'training',portes:'gate',clan:'clan',hopital:'hospital',clinique:'hospital',armurerie:'weaponshop',tailleur:'tailor',forge:'forge',auberge:'inn',port:'gate'}[p.type]||'home');
      const sizeOf = (p)=>p.type==='pouvoir'?[300,245]:p.type==='terrain'?[300,190]:p.type==='marche'?[240,165]:p.type==='portes'?[240,170]:[170,130];
      if(central){const [w,h]=sizeOf(central);named[central.id]={id:central.id,name:central.nom,type:central.type,x:CX,y:CY,w,h,kind:kindOf(central)};}
      if(gate&&gate!==central){const [w,h]=sizeOf(gate);named[gate.id]={id:gate.id,name:gate.nom,type:gate.type,x:CX,y:CY+1740,w,h,kind:kindOf(gate)};}
      clans.forEach((p,i)=>{const a=-Math.PI/2+(i/Math.max(1,clans.length))*Math.PI*2;named[p.id]={id:p.id,name:p.nom,type:p.type,x:CX+Math.cos(a)*1500,y:CY+Math.sin(a)*1500,w:175,h:130,kind:'clan'};});
      const remaining=ps.filter(p=>p!==central&&p!==gate&&!clans.includes(p));
      const rings=[760,1020,1280,1370],perRing=6;
      remaining.forEach((p,i)=>{const ring=Math.floor(i/perRing),slot=i%perRing,radius=rings[Math.min(ring,rings.length-1)],angle=-Math.PI/2+(slot/perRing)*Math.PI*2+ring*.13;const [w,h]=sizeOf(p);named[p.id]={id:p.id,name:p.nom,type:p.type,x:CX+Math.cos(angle)*radius,y:CY+Math.sin(angle)*radius,w,h,kind:kindOf(p)};});
      mapCache[v]=Object.values(named);return mapCache[v];
    }
    const fixed = {
      // Centre absolu du plan : toutes les grandes avenues et couronnes partent de la tour.
      tour: [CX, CY, 330, 270, 'tower'],
      // Couronne civique et résidentielle autour de l'esplanade centrale.
      maison: [CX - 500, CY + 250, 225, 160, 'home'],
      academie: [CX - 650, CY - 650, 220, 155, 'academy'],
      rue: [CX + 650, CY + 350, 250, 170, 'market'],
      archive: [CX - 100, CY - 950, 190, 140, 'archive'],
      monastere: [CX - 1070, CY - 600, 205, 150, 'temple'],
      hopital: [CX + 500, CY - 760, 225, 165, 'hospital'],
      clinique: [CX + 780, CY - 950, 195, 145, 'hospital'],
      auberge: [CX - 280, CY + 1030, 190, 140, 'inn'],
      armurerie: [CX + 1000, CY + 150, 185, 140, 'weaponshop'],
      tailleur: [CX + 1120, CY + 480, 185, 140, 'tailor'],
      forge: [CX + 1000, CY + 800, 190, 145, 'forge'],
      terrain: [CX + 300, CY + 1150, 330, 220, 'training'],
      portes: [CX, CY + 1740, 245, 175, 'gate']
    };
    const clanCount = clans.length;
    const clanPos = {};
    // Les domaines ne sont pas empilés sur une seule rue : ils forment une couronne
    // extérieure, avec des entrées tournées vers les avenues radiales du village.
    const clanRadius = 1500, clanStart = 0;
    clans.forEach((p, i) => {
      const angle = clanStart + (i / Math.max(1, clanCount)) * Math.PI * 2;
      clanPos[p.id] = [CX + Math.cos(angle) * clanRadius, CY + Math.sin(angle) * clanRadius, 175, 130, 'clan'];
    });
    const generic = ps.filter(p=>!fixed[p.id]&&!clanPos[p.id]);
    const typeAngle = { maison: 2.25, marche: .55, pouvoir: -Math.PI/2, academie: -2.35, terrain: .82, temple: -2.45, archive: -1.9, portes: Math.PI/2, port: .2, clan: -2.8 };
    const typeIndex = {};
    generic.forEach((p,i)=>{
      const base = typeAngle[p.type] == null ? -Math.PI/4 : typeAngle[p.type];
      const j = typeIndex[p.type] || 0; typeIndex[p.type] = j+1;
      const radius = 1020 + Math.floor(j/3)*280;
      const angle = base + (j%3-1)*.34 + (i%2 ? .12 : -.08);
      const size = p.type === 'terrain' ? [300,190] : [165,125];
      named[p.id] = {id:p.id,name:p.nom,type:p.type,x:CX+Math.cos(angle)*radius,y:CY+Math.sin(angle)*radius,w:size[0],h:size[1],kind:p.type||'home'};
    });
    ps.forEach((p)=>{
      const f = fixed[p.id] || clanPos[p.id];
      if(f) named[p.id] = {id:p.id,name:p.nom,type:p.type,x:f[0],y:f[1],w:f[2],h:f[3],kind:f[4]};
    });
    mapCache[v] = Object.values(named); return mapCache[v];
  }
  function building(S, id) { return layout(S.loc.village).find((b) => b.id === id); }
  const planCache=Object.create(null);
  function interiorPlan(kind,placeId){const k=kind+'|'+placeId;return planCache[k]||(planCache[k]=buildPlan(kind,placeId));}
  function buildPlan(kind,placeId) {
    const common = { w:IW,h:IH, door:{x:IW/2-66,y:IH-42,w:132,h:42}, furniture:[], partitions:[], labels:[] };
    const add=(x,y,w,h,type,label)=>common.furniture.push({x,y,w,h,type,label:label||''});
    if(kind==='tower'){
      common.partitions=[[40,110,1020,18],[40,110,18,565],[1042,110,18,565],[40,660,1020,18],[760,110,18,230],[760,450,18,210]];
      add(420,150,260,90,'hokage-desk','Bureau du Hokage'); add(130,230,170,78,'desk','Secrétariat');
      add(830,190,170,110,'council','Salle du conseil'); add(830,480,170,100,'board','Rapports & cartes');
      [330,480,630].forEach(x=>add(x,410,82,35,'bench','Banc')); common.labels=[['BUREAU DU HOKAGE',550,90],['CONSEIL',910,155],['ACCUEIL',210,195]];
    } else if(kind==='academy'){
      common.partitions=[[40,100,1020,18],[40,100,18,565],[1042,100,18,565],[40,665,1020,18]];
      add(420,150,260,75,'teacher','Bureau de l’instructeur');
      [270,410,550,690].forEach(x=>[300,410,520].forEach(y=>add(x,y,95,42,'desk','Bureau d’élève')));
      add(115,150,160,75,'board','Tableau'); common.labels=[['SALLE DE CLASSE',550,115]];
    } else if(kind==='weaponshop'){
      common.partitions=[[40,100,1020,18],[40,100,18,565],[1042,100,18,565],[40,665,1020,18]];
      [170,350,530,710,890].forEach(x=>add(x,160,115,48,'rack','Râtelier d’armes'));
      add(360,500,390,78,'counter','Comptoir de l’armurier'); common.labels=[['ARMES & OUTILS NINJA',550,115]];
    } else if(kind==='tailor'){
      common.partitions=[[40,100,1020,18],[40,100,18,565],[1042,100,18,565],[40,665,1020,18]];
      [170,360,740,930].forEach(x=>add(x,175,105,150,'clothes','Portants')); add(430,470,220,100,'counter','Comptoir'); add(850,450,90,150,'mirror','Miroir'); common.labels=[['ATELIER DU TAILLEUR',550,115]];
    } else if(kind==='forge'){
      common.partitions=[[40,100,1020,18],[40,100,18,565],[1042,100,18,565],[40,665,1020,18]];
      add(150,170,160,160,'furnace','Fourneau'); add(450,420,190,100,'anvil','Enclume'); add(800,175,170,90,'rack','Râtelier'); add(770,470,210,90,'bench','Établi'); common.labels=[['FORGE',550,115]];
    } else if(kind==='hospital'){
      common.partitions=[[40,100,1020,18],[40,100,18,565],[1042,100,18,565],[40,665,1020,18],[700,100,18,200],[700,400,18,265]];
      [190,390,590].forEach(x=>add(x,210,130,80,'bed','Lit de soin')); [190,390,590].forEach(x=>add(x,420,130,80,'bed','Lit de soin'));
      add(840,175,150,95,'counter','Accueil médical'); add(840,430,150,95,'shelf','Médicaments'); common.labels=[['SALLE DE SOINS',430,115],['ACCUEIL',910,145]];
    } else if(kind==='market'){
      common.partitions=[[40,100,1020,18],[40,100,18,565],[1042,100,18,565],[40,665,1020,18]];
      [[160,180],[430,180],[700,180],[160,430],[430,430],[700,430]].forEach((p,i)=>add(p[0],p[1],150,105,'stall',['Vivres','Épices','Tissus','Objets','Herbes','Échoppe'][i]));
      common.labels=[['GALERIE MARCHANDE',550,115]];
    } else if(kind==='temple'){
      common.partitions=[[40,100,1020,18],[40,100,18,565],[1042,100,18,565],[40,665,1020,18]];
      add(430,165,240,120,'altar','Autel'); [240,400,560,720,880].forEach(x=>add(x,460,90,38,'bench','Banc')); common.labels=[['SALLE DE PRIÈRE',550,115]];
    } else if(kind==='training'){
      common.partitions=[[25,80,1050,18],[25,80,18,600],[1057,80,18,600],[25,680,1050,18]];
      add(150,170,90,60,'dummy','Poupée d’entraînement'); add(820,170,90,60,'dummy','Poupée d’entraînement'); add(470,450,140,70,'rack','Râtelier'); common.labels=[['DOJO / SALLE D’ENTRAÎNEMENT',550,115]];
    } else if(kind==='archive'){
      common.partitions=[[40,100,1020,18],[40,100,18,565],[1042,100,18,565],[40,665,1020,18]];
      [160,340,520,700,880].forEach(x=>add(x,160,125,60,'scrolls','Rayonnage')); [300,550,800].forEach(x=>add(x,400,150,60,'desk','Table de lecture')); add(300,560,150,60,'scrolls','Fonds anciens'); common.labels=[['ARCHIVES',550,115]];
    } else if(kind==='gate'){
      common.partitions=[[40,100,1020,18],[40,100,18,565],[1042,100,18,565],[40,665,1020,18]];
      add(300,170,220,80,'desk','Registre des entrées'); add(800,170,170,70,'rack','Armes de garde'); add(550,430,200,50,'bench','Banc de garde'); add(170,480,90,120,'bed','Couchette'); common.labels=[['POSTE DE GARDE',550,115]];
    } else if(kind==='lisiere'||kind==='port'){
      common.partitions=[[40,100,1020,18],[40,100,18,565],[1042,100,18,565],[40,665,1020,18]];
      add(250,200,190,90,'table','Table de campement'); add(800,200,150,80,'shelf','Provisions'); add(800,500,170,90,'bed','Couchage'); add(300,500,160,60,'bench','Banc'); common.labels=[['ABRI',550,115]];
    } else if(kind==='clan'||kind==='home'||kind==='inn'){
      common.partitions=[[35,90,1030,18],[35,90,18,585],[1047,90,18,585],[35,675,1030,18],[700,90,18,230],[700,420,18,255]];
      add(170,180,190,105,'table','Table familiale'); add(420,470,165,80,'bed','Futon'); add(820,180,150,90,'shelf','Rangement'); add(820,480,150,90,'table','Pièce commune'); common.labels=[['DOMAINE / RÉSIDENCE',550,115]];
      const compound = {
        uchiha: ['DOMAINE UCHIHA','fan','weaponwall','Râteliers du clan', 'scrolls','Archives de feu'],
        senju: ['DOMAINE SENJU','','garden','Cour intérieure', 'scrolls','Registres du clan'],
        hyuga: ['DOMAINE HYÛGA','','tatami','Salle de pratique', 'scrolls','Parchemins du clan'],
        aburame: ['DOMAINE ABURAME','','terrarium','Nids d’insectes', 'shelf','Laboratoire'],
        nara: ['DOMAINE NARA','','board','Cartes stratégiques', 'shelf','Archives'],
        akimichi: ['DOMAINE AKIMICHI','shoku','pantry','Réserves familiales', 'table','Salle à manger'],
        yamanaka: ['DOMAINE YAMANAKA','','flower','Atelier floral', 'shelf','Parfums et herbes'],
        inuzuka: ['DOMAINE INUZUKA','','kennel','Espace des ninken', 'bench','Équipement de piste'],
        sarutobi: ['DOMAINE SARUTOBI','','weaponwall','Salle des armes', 'scrolls','Archives familiales'],
        uzumaki: ['DOMAINE UZUMAKI','spiral','seals','Atelier des sceaux', 'scrolls','Parchemins'],
        hatake: ['RÉSIDENCE HATAKE','','weaponwall','Râtelier', 'shelf','Souvenirs'],
        yuhi: ['RÉSIDENCE YÛHI','','tea','Salon', 'shelf','Archives'],
        kurama: ['DOMAINE KURAMA','','screens','Salle de méditation', 'scrolls','Archives'],
        shimura: ['DOMAINE SHIMURA','','board','Salle de stratégie', 'weaponwall','Râtelier']
      }[String(placeId||'').replace(/^dom_/,'')];
      if(compound){common.labels=[[compound[0],550,115]];add(820,285,175,95,compound[2],compound[3]);add(260,545,190,75,compound[4],compound[5]);common.compoundMark=compound[1]||null;}
      else if(kind==='home'){common.labels=[['MAISON · ESPACE FAMILIAL',550,115]];add(820,300,130,80,'tea','Coin repas');}
      else {common.labels=[['AUBERGE · SALLE COMMUNE',550,115]];add(820,300,130,80,'counter','Réception');add(500,190,170,70,'bed','Chambre');}
    } else {
      common.partitions=[[40,100,1020,18],[40,100,18,565],[1042,100,18,565],[40,665,1020,18]];
      add(230,240,180,90,'table','Table'); add(680,390,180,90,'counter','Comptoir'); common.labels=[['INTÉRIEUR',550,115]];
    }
    const variant=hash(placeId||kind)%4;common.variant=variant;common.accent=['#a65a4e','#627d7a','#8b704d','#786b96'][variant];
    if(kind==='clan'||kind==='home'||kind==='inn'){common.furniture.push({x:180+variant*28,y:570,w:90,h:45,type:'shelf',label:variant===0?'Archives du domaine':variant===1?'Armes familiales':variant===2?'Table basse':'Parchemins'});if(!common.compoundMark)common.labels.push([placeId==='tour'?'':(placeId||'DOMAINE').replace(/^dom_/,'').toUpperCase(),550,140]);}
    if(kind!=='tower'&&variant===1)common.furniture.push({x:930,y:570,w:90,h:65,type:'altar',label:'Autel du foyer'});
    if(kind!=='tower'&&variant===2)common.furniture.push({x:150,y:560,w:100,h:65,type:'bench',label:'Coin de repos'});
    if(kind!=='tower'&&variant===3)common.furniture.push({x:930,y:560,w:95,h:75,type:'shelf',label:'Rangement'});
    common.kind=kind;common.decor=A.W2DArt?A.W2DArt.decorFor(kind,placeId):[];
    return common;
  }
  function interiorStations(kind,count){
    const set={
      tower:[[240,310],[540,285],[910,350],[910,550],[260,560]],academy:[[550,220],[270,360],[430,360],[600,360],[770,360],[900,560]],
      weaponshop:[[270,300],[470,300],[650,300],[850,310],[550,570]],tailor:[[230,340],[420,350],[730,350],[900,340],[550,570]],
      forge:[[330,370],[550,560],[840,300],[890,560]],hospital:[[340,340],[530,340],[340,550],[530,550],[900,300]],market:[[230,340],[500,340],[770,340],[230,570],[500,570],[770,570]],
      temple:[[550,350],[300,540],[450,540],[650,540],[800,540]],training:[[300,350],[780,350],[550,560]],clan:[[270,350],[500,560],[870,330],[870,550]],home:[[270,350],[500,560],[870,330]],inn:[[270,350],[500,560],[870,330]]
    };
    const list=set[kind]||[[280,350],[540,350],[800,350],[540,560]];
    return Array.from({length:count},(_,i)=>list[i%list.length]);
  }
  function interiorBlocks(kind,placeId){
    const plan=interiorPlan(kind,placeId);return plan.furniture.filter(x=>x.type!=='mirror'||true).map(x=>({x:x.x-x.w/2,y:x.y-x.h/2,w:x.w,h:x.h}));
  }
  function makeCanvas() {
    if (!host) return;
    host.innerHTML = '';
    canvas = el('canvas', 'w2d-canvas'); canvas.setAttribute('aria-label', 'Monde de Konoha en vue du dessus');
    panel = el('div', 'w2d-ui');
    host.append(canvas, panel); ctx = canvas.getContext('2d');
    canvas.tabIndex = 0;
    canvas.addEventListener('pointermove', pointerMove);
    canvas.addEventListener('pointerdown', pointerDown);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    resize(); window.addEventListener('resize', resize);
  }
  function resize() {
    if (!canvas) return;
    const r = host.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(r.width * dpr)); canvas.height = Math.max(1, Math.round(r.height * dpr));
    canvas.style.width = r.width + 'px'; canvas.style.height = r.height + 'px';
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const AR=()=>A.W2DArt;
  let curT=0;
  const decorCache=Object.create(null),solidCache=Object.create(null);
  function onRoad(x,y){const dx=x-CX,dy=y-CY,d=Math.hypot(dx,dy);if(d<430)return true;for(const r of [490,1010,1510])if(Math.abs(d-r)<62)return true;const a=Math.atan2(dy,dx);for(let k=0;k<8;k++){let da=Math.abs(a-(-Math.PI/2+k*Math.PI/4));da=Math.min(da,Math.PI*2-da);if(da*d<64)return true;}return false;}
  function decorProps(v){
    if(decorCache[v])return decorCache[v];
    const b=AR().biomeOf(v),B=layout(v),list=[],seed=hash(v+'d'),outer=b.outer;
    const cnt=outer==='forest'?520:outer==='water'?170:outer==='desert'?150:outer==='cliff'?210:outer==='snow'?330:outer==='swamp'?260:230,rmax=outer==='water'?1860:2450;
    for(let i=0;i<cnt;i++){const a=rand(i,4,seed)*Math.PI*2,rr=1580+rand(i,8,seed)*(rmax-1580),x=CX+Math.cos(a)*rr,y=CY+Math.sin(a)*rr;if(x<30||y<30||x>MAP_W-30||y>MAP_H-30)continue;if(rr<1860&&Math.abs(a-Math.PI/2)<.12)continue;if(rr<1860&&(onRoad(x,y)||B.some(q=>Math.abs(q.x-x)<q.w/2+70&&Math.abs(q.y-y)<q.h/2+70)))continue;list.push({kind:b.prop,x,y,s:12+rand(i,3,seed)*(b.prop==='cactus'?10:14),r:rand(i,5,seed)});}
    const ik=['reed','pylon'].includes(b.prop)?'tree':b.prop;
    for(let i=0;i<140;i++){const a=rand(i,14,seed)*Math.PI*2,rr=560+rand(i,18,seed)*1100,x=CX+Math.cos(a)*rr,y=CY+Math.sin(a)*rr;if(onRoad(x,y))continue;if(B.some(q=>Math.abs(q.x-x)<q.w/2+95&&Math.abs(q.y-y)<q.h/2+120))continue;list.push({kind:ik,x,y,s:9+rand(i,13,seed)*8,r:rand(i,15,seed)});}
    list.sort((p,q)=>p.y-q.y);return decorCache[v]=list;
  }
  function blockedOut(x,y,pad,vv){pad=pad||0;return layout(vv||Sref.loc.village).some(b=>b.kind!=='training'&&x>b.x-b.w/2-26-pad&&x<b.x+b.w/2+26+pad&&y>b.y-b.h/2-34-pad&&y<b.y+b.h/2+14+pad);}
  const isWild=(S)=>!building(S,S.loc.place);
  function interiorSolids(kind,placeId){
    const key=kind+'|'+placeId;if(solidCache[key])return solidCache[key];
    const plan=interiorPlan(kind,placeId),out=interiorBlocks(kind,placeId);
    plan.partitions.forEach(q=>{if(q[2]>=1000||(q[3]>=550&&(q[0]<60||q[0]>1000)))return;out.push({x:q[0]-4,y:q[1]-4,w:q[2]+8,h:q[3]+8,wall:true});});
    return solidCache[key]=out;
  }
  const dirToward=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);
  function drawBuilding(c,b,camX,camY,active){AR().drawBuilding(c,b,camX,camY,active,Sref.loc.village,Sref,curT);}
  const HOMEY=['home','clan','inn'];
  function makeRoute(a,solid){
    const act=a.activity;a.route=null;
    if(!['patrol','wander','play'].includes(act))return;
    const sp=act==='patrol'?46:act==='play'?72:30,rad0=act==='patrol'?150:act==='play'?130:95,np=act==='patrol'?4:act==='play'?5:3;
    const pts=[[a.x,a.y]];let ang=(a.seed%360)*Math.PI/180;
    for(let k=1;k<=np;k++){let r=rad0*(.55+rand(k,a.seed%97,3)*.45),ok=false,x=0,y=0;const last=pts[pts.length-1];for(let tr=0;tr<4&&!ok;tr++){x=a.x+Math.cos(ang)*r;y=a.y+Math.sin(ang)*r*.75;ok=!solid(x,y)&&!solid((x+last[0])/2,(y+last[1])/2);r*=.62;}if(ok)pts.push([x,y]);ang+=Math.PI*2/np+.4;}
    if(pts.length<3)return;pts.push(pts[0]);
    const segs=[];let total=0;for(let i=0;i<pts.length-1;i++){const len=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]),time=len/sp,pause=act==='play'?.4+rand(i,a.seed%53,5)*.8:act==='patrol'?.8:1.8+rand(i,a.seed%53,5)*3;segs.push({len,time,pause});total+=time+pause;}
    a.route={pts,segs,total,off:(a.seed%977)/10};
  }
  function motion(a,t){
    const r=a.route;if(!r)return {x:a.x,y:a.y,dir:a.dir0||0,moving:false};
    let cur=((t/1000)+r.off)%r.total;
    for(let i=0;i<r.segs.length;i++){
      const s=r.segs[i],p0=r.pts[i],p1=r.pts[i+1],dx=p1[0]-p0[0],dy=p1[1]-p0[1],dir=dirToward(dx,dy);
      if(cur<s.time){const u=cur/s.time;return {x:p0[0]+dx*u,y:p0[1]+dy*u,dir,moving:true};}
      cur-=s.time;if(cur<s.pause)return {x:p1[0],y:p1[1],dir,moving:false};cur-=s.pause;
    }
    return {x:a.x,y:a.y,dir:a.dir0||0,moving:false};
  }
  function npcPositions(S) {
    const p=pcPos(S), inRoom=!!p.interior, hour=S.world.hour, night=A.isNight(hour)||hour<6.5, cacheKey=[S.loc.village,S.loc.place,inRoom,S.world.year,S.world.day,Math.floor(hour*2),Object.keys(S.npcs).length,(S.scene.npcs||[]).join(',')].join('|');
    if(cacheKey===npcCacheKey)return npcCache;
    const out=[],v=S.loc.village,all=Object.values(S.npcs),byPlace={};
    all.forEach((n)=>{
      if(!n||n.village!==v||n.alive===false||n.nuke||n.gone)return;
      if(A.M2&&A.M2.away&&A.M2.away(S,n))return;
      const place=A.L&&A.L.where?A.L.where(S,n):n.res&&n.res.home;
      if(!place)return;
      (byPlace[place]||(byPlace[place]=[])).push(n);
    });
    if(inRoom){
      const b=building(S,S.loc.place),roomKind=b&&b.kind||'home',people=byPlace[S.loc.place]||[],spots=interiorStations(roomKind,people.length),plan=interiorPlan(roomKind,S.loc.place),beds=plan.furniture.filter(f=>f.type==='bed'),solids=interiorSolids(roomKind,S.loc.place);
      let bedI=0;
      people.forEach((n,i)=>{
        const seed=hash(n.id),sp=spots[i%spots.length],spread=Math.floor(i/spots.length);
        if(night&&HOMEY.includes(roomKind)&&beds.length&&n.role!=='garde'){const bd=beds[bedI%beds.length],slot=Math.floor(bedI/beds.length);bedI++;out.push({id:n.id,n,x:bd.x+(slot%2?22:-22),y:bd.y+4+Math.floor(slot/2)*14,seed,activity:'sleep',dir0:3,route:null});return;}
        const a={id:n.id,n,x:sp[0]+((seed%3)-1)*24,y:sp[1]+spread*30,seed,activity:activityFor(n,roomKind),dir0:seed%4};
        makeRoute(a,(x,y)=>x<85||x>IW-85||y<135||y>IH-100||solids.some(q=>x>q.x-16&&x<q.x+q.w+16&&y>q.y-16&&y<q.y+q.h+16));
        out.push(a);
      });
    }else if(isWild(S)){
      (S.scene.npcs||[]).forEach((id,i)=>{const n=S.npcs[id];if(!n||n.village!==v||n.alive===false)return;const seed=hash(id),ang=i*2.399;out.push({id,n,x:p.x+Math.cos(ang)*110,y:p.y+Math.sin(ang)*70,seed,activity:activityFor(n,'street'),dir0:seed%4,route:null});});
    }else{
      Object.keys(byPlace).forEach((place)=>{
        const b=building(S,place);if(!b)return;
        const people=byPlace[place],count=people.length,list=[],homey=HOMEY.includes(b.kind);
        people.forEach((n,i)=>{
          const seed=hash(n.id);
          if(night&&homey&&n.role!=='garde'&&seed%4!==0)return;
          const ang=(i/Math.max(1,count))*Math.PI*2+(seed%90)*Math.PI/180,radius=Math.max(b.w,b.h)/2+58+(Math.floor(i/8)*30);
          let x=b.x+Math.cos(ang)*radius,y=b.y+Math.sin(ang)*radius*.8;
          if(b.kind==='market'||b.kind==='weaponshop'||b.kind==='tailor'||b.kind==='forge'){x=b.x+(i%4-1.5)*54;y=b.y+b.h/2+92+Math.floor(i/4)*28;}
          if(b.kind==='training'){x=b.x+(i%4-1.5)*60;y=b.y+(Math.floor(i/4)-.5)*55;}
          if(b.kind==='tower'&&n.role==='garde'){x=b.x+(i%2?1:-1)*(b.w/2+65);y=b.y+60+Math.floor(i/2)*55;}
          for(let k=0;k<7&&blockedOut(x,y,0,v)&&b.kind!=='training';k++){const dx=x-b.x,dy=y-b.y,d=Math.hypot(dx,dy)||1;x+=dx/d*22;y+=dy/d*22;}
          list.push({id:n.id,n,x,y,seed,activity:activityFor(n,b.kind),dir0:seed%4});
        });
        const w=list.filter(a=>a.activity==='wander');
        for(let k=0;k+1<w.length;k+=2){const a1=w[k],a2=w[k+1];a2.x=a1.x+32;a2.y=a1.y+3;a1.activity=a2.activity='chat';a1.dir0=2;a2.dir0=1;}
        list.forEach(a=>{makeRoute(a,(x,y)=>blockedOut(x,y,4,v));out.push(a);});
      });
      (S.scene.npcs||[]).forEach((id,i)=>{if(out.some(x=>x.id===id))return;const n=S.npcs[id];if(!n||n.village!==v||n.alive===false)return;const seed=hash(id),a=i*2.399;out.push({id,n,x:p.x+Math.cos(a)*100,y:p.y+Math.sin(a)*70,seed,activity:activityFor(n,'street'),dir0:seed%4,route:null});});
    }
    npcCacheKey=cacheKey;npcCache=out;return out;
  }
  function activityFor(n,kind){
    if(n.role==='eleve')return 'study';
    if(['marchand','artisan','forgeron','medecin','instructeur','moine','archiviste'].includes(n.role))return 'work';
    if(['garde','ninja'].includes(n.role))return kind==='training'?'train':'patrol';
    if(n.role==='enfant')return 'play';
    return 'wander';
  }
  function drawSprite(c, x, y, dir, frame, scale, tint) {
    if(!img.complete || !img.naturalWidth) return false;
    c.save(); if(tint)c.filter='hue-rotate('+tint+'deg) saturate(.85)';
    c.drawImage(img,frame*64,dir*96,64,96,x-24*scale,y-47*scale,48*scale,72*scale); c.restore(); return true;
  }
  function drawWeapon(c, x, y, dir, weapon, scale, moving) {
    if(!weapon || weapon==='aucune') return;
    c.save(); c.translate(x,y); c.scale(scale,scale); c.lineCap='round'; c.lineJoin='round';
    if(weapon==='gunbai') { c.fillStyle='#5b2b32';c.beginPath();c.moveTo(-22,-18);c.lineTo(5,-28);c.lineTo(24,-4);c.lineTo(5,12);c.lineTo(-20,4);c.closePath();c.fill();c.strokeStyle='#d9b76f';c.lineWidth=3;c.stroke();c.fillStyle='#b73c43';c.beginPath();c.arc(0,-8,6,0,Math.PI*2);c.fill(); }
    else { c.strokeStyle='#4b352a';c.lineWidth=5;c.beginPath();c.moveTo(19,-18);c.lineTo(26,18);c.stroke();c.strokeStyle='#d8dde0';c.lineWidth=4;c.beginPath();c.moveTo(18,-20);c.lineTo(27,11);c.stroke();c.strokeStyle='#af925f';c.lineWidth=5;c.beginPath();c.moveTo(16,-21);c.lineTo(22,-25);c.stroke(); }
    c.restore();
  }
  function drawPlayerGear(c, x, y, scale, pc, dir) {
    const g=pc.visualGear||{}, gear=pc.gear||{}; const upper=(gear.haut&&gear.haut.id)||(gear.armure&&gear.armure.id)||'gilet_ninja';
    const lower=(gear.bas&&gear.bas.id)||'pantalon_shinobi', boots=(gear.bottes&&gear.bottes.id)||'sandales_ninja', head=(gear.tete&&gear.tete.id)||(gear.sac&&gear.sac.id)||'bandeau_front';
    c.save();c.translate(x,y);c.scale(scale,scale);
    if(upper==='armure_jonin'){c.fillStyle='#556f5c';c.fillRect(-10,-17,20,12);c.strokeStyle='#c9c6ad';c.lineWidth=1;c.strokeRect(-10,-17,20,12);}
    if(upper==='armure_legere'||upper==='gilet_cuir'){c.fillStyle='#745e4c';c.fillRect(-10,-16,20,10);}
    if(upper==='armure_jonin'){c.fillStyle='#536f59';c.fillRect(-11,-18,22,14);c.strokeStyle='#d6d0b3';c.lineWidth=1;c.strokeRect(-11,-18,22,14);}
    if(lower==='pantalon_renforce'||lower==='pantalon_plaque'){c.fillStyle='rgba(100,110,120,.78)';c.fillRect(-7,-3,14,18);c.fillStyle='#b0b6b4';c.fillRect(-8,4,16,3);}
    if(boots==='bottes_renforcees'||boots==='bottes_jonin'){c.fillStyle='#493d35';c.fillRect(-9,22,7,5);c.fillRect(2,22,7,5);c.fillStyle='#bdad86';c.fillRect(-9,22,7,2);c.fillRect(2,22,7,2);}
    if(head==='casque_shinobi'||head==='casque_chakra'){c.fillStyle='#6b747c';c.fillRect(-11,-39,22,7);c.strokeStyle='#d9d8cd';c.strokeRect(-11,-39,22,7);}
    if(head==='bandeau_uchiha'){c.fillStyle='#77383e';c.fillRect(-12,-37,24,5);c.fillStyle='#d9c5a0';c.fillRect(-4,-36,8,3);}
    const blade=(pc.art||[]).find(id=>A.BLADES&&A.BLADES[id]); const weapon=(gear.arme&&gear.arme.id)||(blade?'katana':'aucune'); if(weapon!=='aucune') drawWeapon(c,0,-2,dir,weapon,1,true);
    const relic=(pc.art||[]).find(id=>A.ART_ALL&&A.ART_ALL[id]&&!A.BLADES[id]); if(relic){c.fillStyle='#b99a52';c.fillRect(15,-7,7,12);c.fillStyle='#eee0a5';c.fillRect(17,-5,3,7);}
    c.restore();
  }
  function drawNPC(c,a,camX,camY,t,hovered,worldHour,viewScale=1,offX=0,offY=0,nearId=null){
    const n=a.n,m=a.m||motion(a,t),p=pcPos(Sref),L=AR().lookOf(n,(A.VILLAGES[n.village]||{}).couleur);
    let dir=m.dir;const talking=Sref.mode==='dialogue'&&Sref.scene&&Sref.scene.talk===n.id;
    if(!m.moving&&a.activity!=='sleep'){const dx=p.x-m.x,dy=p.y-m.y;if(talking||Math.hypot(dx,dy)<110)dir=dirToward(dx,dy);}
    const x=m.x-camX,y=m.y-camY;
    a.sx=offX+x*viewScale;a.sy=offY+(y-18*L.scale)*viewScale;
    const act=a.activity,pose=act==='work'?'work':act==='train'?'train':act==='study'?'read':act==='sleep'?'sleep':'stand';
    if(nearId===a.id){c.save();c.strokeStyle='rgba(245,209,124,'+(.65+.25*Math.sin(t*.008)).toFixed(2)+')';c.lineWidth=2.5;c.beginPath();c.ellipse(x,y+2,18*L.scale+7,7*L.scale+3,0,0,Math.PI*2);c.stroke();c.restore();}
    AR().drawPerson(c,x,y,L,{dir,moving:m.moving,phase:t*(act==='play'?.02:.013)+a.seed,pose,t:t+a.seed*91});
    const top=y-(pose==='sleep'?36:50*L.scale+12);
    const e=act==='sleep'?null:talking?'…':AR().emoteFor(a,t);if(e)AR().drawBubble(c,x,top,e);
    if(hovered||nearId===a.id){const age=Number(n.age)||25,txt=(n.full||n.nom)+(hovered?' · '+(n.sex==='f'?'♀':'♂')+' '+age+' ans':'');c.font='12px system-ui';c.textAlign='center';const ww=c.measureText(txt).width+17,ty=top-(e?30:4);c.fillStyle='rgba(28,39,33,.94)';c.fillRect(x-ww/2,ty-20,ww,24);c.fillStyle='#fff4dd';c.fillText(txt,x,ty-3);if(hovered){c.fillStyle='#d6d4c7';c.font='10px system-ui';c.fillText(n.role||'habitant',x,ty+14);}}
  }
  function drawFurniture(c,f,t){AR().drawFurn(c,f,t);}
  const FURN_LORE={
    'hokage-desk':'Une pile de rapports, un sceau de cire et le chapeau de la fonction posé à portée de main.',desk:'Un bureau usé par les coudes de générations de scribes. Des notes à moitié écrites y traînent.',teacher:'Le bureau de l’instructeur : craie, registres de présence et une règle qui a connu des mains pressées.',
    council:'La longue table du conseil. Les marques des tasses disent qui s’assoit toujours à la même place.',board:'Des avis, des affectations, des croquis de cartes. Rien ici n’est secret, mais tout est important.',bench:'Un banc de bois patiné. Quelqu’un y a gravé des initiales, il y a longtemps.',
    rack:'Des lames rangées par longueur. Chacune porte la marque discrète de l’atelier qui l’a forgée.',counter:'Un comptoir poli par les mains et les pièces. On y marchande avec le sourire — ou sans.',clothes:'Des tissus suspendus, teints dans des tons sobres de shinobi et des couleurs de fête.',mirror:'Un miroir tout en hauteur. Tu t’y vois, avec ta poussière de voyage.',
    furnace:'Le fourneau gronde. La chaleur te frappe le visage dès que tu t’approches.',anvil:'Une enclume marquée de mille coups. L’acier chante encore un peu après chaque frappe.',bed:'Un lit simple, tiré au cordeau. Le drap sent le linge séché au soleil.',shelf:'Des étagères de bric et de broc : pots, rouleaux, souvenirs, et un peu de poussière.',
    stall:'Un étal chargé de produits frais. Le vendeur te jauge d’un coup d’œil.',altar:'Un petit autel, de l’encens à moitié consumé. Le silence ici pèse plus lourd.',dummy:'Une poupée d’entraînement couturée de coups. Certains sont très propres.',table:'Une table basse où l’on mange, discute et règle les affaires de famille.',tea:'Un service à thé encore tiède. Quelqu’un était là il y a peu.',
    weaponwall:'Un mur d’armes familiales, entretenues avec un soin presque religieux.',scrolls:'Des rouleaux soigneusement étiquetés. Les plus anciens sentent la cire et le temps.',seals:'Des parchemins couverts de sceaux. Il vaut mieux ne rien toucher.',garden:'Une cour intérieure miniature : mousse, pierre et un filet d’eau.',tatami:'Des tatamis de pratique, usés aux endroits où l’on s’agenouille.',terrarium:'Des insectes bruissent derrière le verre. L’un d’eux te suit des yeux.',pantry:'Des réserves bien rangées : riz, conserves, jarres de saumure.',flower:'Des fleurs fraîches et des herbes séchées, mélangées par quelqu’un qui sait ce qu’il fait.',kennel:'Une niche pour les chiens du clan. Une truffe humide apparaît derrière la grille.',screens:'Des paravents de papier. On devine des silhouettes derrière.'
  };
  const SERVICE={tower:['hokage-desk','council','board','desk'],academy:['teacher','board'],weaponshop:['counter','rack'],tailor:['counter','clothes','mirror'],forge:['anvil','furnace'],hospital:['counter','bed','shelf'],market:['stall'],temple:['altar'],training:['dummy','rack'],clan:['table','bed'],home:['table','bed','tea'],inn:['counter','bed','table']};
  const SHOP_BY={weaponshop:'weapons',tailor:'clothes',forge:'forged'};
  let actionsOpen=false,flashMsg=null,nearCache=null;
  function drawInterior(S,t){
    const r=canvas.getBoundingClientRect(),vw=r.width,vh=r.height,dpr=Math.min(2,window.devicePixelRatio||1),p=pcPos(S),b=building(S,S.loc.place),kind=b&&b.kind||'home',plan=interiorPlan(kind,S.loc.place),v=S.loc.village;
    const scale=Math.min(vw/IW,vh/IH),ox=(vw-IW*scale)/2,oy=(vh-IH*scale)/2,Ar=AR();
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#15201b';ctx.fillRect(0,0,vw,vh);
    ctx.translate(ox,oy);ctx.scale(scale,scale);
    const cv=Ar.roomCanvas(plan,kind,S.loc.place,v);if(cv){ctx.imageSmoothingEnabled=true;ctx.drawImage(cv,0,0,IW,IH);}else{Ar.paintRoom(ctx,plan,kind,S.loc.place,v);}
    Ar.drawRoomLive(ctx,plan,kind,S.loc.place,v,S,t);
    ctx.fillStyle=plan.accent||'#7b5746';ctx.fillRect(IW/2-150,14,300,40);ctx.strokeStyle='#d6b55c';ctx.lineWidth=2;ctx.strokeRect(IW/2-150,14,300,40);ctx.fillStyle='#f1e7d2';ctx.font='bold 21px Georgia';ctx.textAlign='center';ctx.fillText(b?b.name:'Bâtiment',IW/2,43);
    plan.labels.forEach(([txt,x,y])=>{if(!txt)return;ctx.fillStyle='rgba(60,48,36,.85)';ctx.font='bold 16px Georgia';ctx.textAlign='center';ctx.fillText(txt,x,y+8);});
    if(plan.compoundMark){ctx.fillStyle='#e3d4b6';ctx.beginPath();ctx.arc(82,150,25,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#765b45';ctx.lineWidth=2;ctx.stroke();ctx.save();ctx.translate(82,150);ctx.strokeStyle='#6d3539';ctx.fillStyle='#b64b4b';ctx.lineWidth=2.2;
      if(plan.compoundMark==='fan'){ctx.beginPath();ctx.moveTo(0,20);ctx.lineTo(0,-2);ctx.moveTo(0,-2);ctx.arc(0,-2,19,Math.PI,Math.PI*2);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(0,-2);ctx.lineTo(-15,-14);ctx.moveTo(0,-2);ctx.lineTo(15,-14);ctx.moveTo(0,-2);ctx.lineTo(0,-19);ctx.stroke();}
      else if(plan.compoundMark==='spiral'){ctx.beginPath();ctx.arc(0,0,17,.2,5.9);ctx.arc(0,0,10,5.9,.4);ctx.arc(0,0,3,.4,5.6);ctx.stroke();}
      else if(plan.compoundMark==='shoku'){ctx.fillStyle='#6d3539';ctx.font='bold 27px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('食',0,1);}
      ctx.restore();}
    plan.furniture.slice().sort((a,b2)=>a.y-b2.y).forEach(f=>drawFurniture(ctx,f,t));
    ctx.fillStyle='rgba(245,236,214,.85)';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText('▼ SORTIE',IW/2,IH-14);
    const people=npcPositions(S);lastNPCs=people;people.forEach(a=>{a.m=motion(a,t);a.px=a.m.x;a.py=a.m.y;});
    const near=nearCache,nearId=near&&near.kind==='npc'?near.id:null;
    if(near&&near.kind==='furn'){const f=near.f;ctx.strokeStyle='rgba(245,209,124,'+(.6+.3*Math.sin(t*.008)).toFixed(2)+')';ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.strokeRect(f.x-f.w/2-4,f.y-f.h/2-4,f.w+8,f.h+8);ctx.setLineDash([]);}
    const items=people.map(a=>({y:a.py,fn:()=>drawNPC(ctx,a,0,0,t,hoverId===a.id,S.world.hour,scale,ox,oy,nearId)}));
    items.push({y:p.y,fn:()=>{drawWeapon(ctx,p.x,p.y,p.dir||0,(p.weapon||(S.pc.visualGear&&S.pc.visualGear.weapon)||'katana'),.95,false);ctx.fillStyle='rgba(22,31,24,.3)';ctx.beginPath();ctx.ellipse(p.x,p.y+12,17,7,0,0,Math.PI*2);ctx.fill();drawSprite(ctx,p.x,p.y-6,p.dir||0,p.target?1+(Math.floor(t/130)%3):Math.floor(t/650)%4,.84,0);drawPlayerGear(ctx,p.x,p.y-6,.84,S.pc,p.dir||0);ctx.strokeStyle='#f6d47f';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,27,0,Math.PI*2);ctx.stroke();}});
    items.sort((a,b2)=>a.y-b2.y).forEach(i=>i.fn());
    Ar.drawRoomLight(ctx,plan,S,t);
    lastView={interior:true,scale,ox,oy,camX:0,camY:0,vw,vh};
  }
  function enterBuilding(S,b){
    if(!b)return;const p=pcPos(S);
    if(S.mode!=='free'||S.menu||S.journey)return;
    if(S.loc.place!==b.id){E.advance(S,.06);E.arrive(S,b.id,{from:true});if(E.maybeEvent)E.maybeEvent(S,'arrive');}
    p.interior=true;p.interiorId=b.id;p.x=IW/2;p.y=IH-115;p.dir=3;p.target=null;lastPlace=S.loc.place;npcCacheKey='';actionsOpen=false;flashMsg=null;
    if(cb.after)cb.after();
  }
  function leaveBuilding(S){
    const p=pcPos(S),b=building(S,S.loc.place);if(!p.interior)return;
    p.interior=false;p.interiorId=null;p.x=b?b.x:CX;p.y=b?b.y+b.h/2+92:CY+1400;p.dir=3;p.target=null;
    E.advance(S,.025);if(cb.after)cb.after();
  }
  function mapViewTransform(S){
    const r=canvas.getBoundingClientRect(),vw=r.width,vh=r.height,p=pcPos(S);
    if(p.interior){const scale=Math.min(vw/IW,vh/IH);return {interior:true,scale,ox:(vw-IW*scale)/2,oy:(vh-IH*scale)/2,camX:0,camY:0,vw,vh};}
    const scale=.72,camX=clamp(p.x-vw/(2*scale),0,MAP_W-vw/scale),camY=clamp(p.y-vh/(2*scale),0,MAP_H-vh/scale);
    return {interior:false,scale,ox:0,oy:0,camX,camY,vw,vh};
  }
  function combatGroups(S) {
    const all=(S.cur&&S.cur.length?S.cur:E.choices(S))||[];
    const groups={attack:[],defense:[],jutsu:[],items:[],escape:[]};
    all.forEach(c=>{
      if(c.id==='c_atk'){groups.attack.push(c);return;}
      if(c.id==='c_guard'){groups.defense.push(c);return;}
      if(c.id==='c_flee'||c.id==='c_talk'){groups.escape.push(c);return;}
      if(/^c_i/.test(c.id)){groups.items.push(c);return;}
      const id=c.id&&c.id.startsWith('c_')?c.id.slice(2):'', t=A.TECH[id];
      if(t&&t.type==='atk')groups.attack.push(c); else if(t&&t.type==='def')groups.defense.push(c); else groups.jutsu.push(c);
    });
    return groups;
  }
  function drawBar(c,x,y,w,h,value,max,fill){
    c.fillStyle='rgba(18,25,22,.78)';c.fillRect(x,y,w,h);c.fillStyle=fill;c.fillRect(x+2,y+2,Math.max(0,(w-4)*clamp(value/Math.max(1,max),0,1)),h-4);c.strokeStyle='rgba(235,232,213,.75)';c.lineWidth=1;c.strokeRect(x,y,w,h);
  }
  function renderCombat(S,t){
    const w=canvas.clientWidth,h=canvas.clientHeight, f=S.cb.foe,dprC=Math.min(2,window.devicePixelRatio||1);
    ctx.setTransform(dprC,0,0,dprC,0,0);
    const pp=pcPos(S),bb=building(S,S.loc.place),where=pp.interior?'interior':!bb?'wild':bb.kind==='training'?'training':'village';
    const bd=AR().drawBackdrop(ctx,w,h,S.loc.village,where,S,t,pp.interior?interiorPlan(bb&&bb.kind||'home',S.loc.place):null);
    ctx.fillStyle=bd.floor;ctx.beginPath();ctx.ellipse(w*.5,h*.68,w*.43,h*.24,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=bd.ring;ctx.lineWidth=5;ctx.setLineDash([15,12]);ctx.beginPath();ctx.ellipse(w*.5,h*.68,w*.43,h*.24,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
    if(where==='training')for(let i=0;i<9;i++){const x=w*.12+i*w*.095;ctx.fillStyle='#806148';ctx.fillRect(x,h*.16,5,h*.26);ctx.fillStyle='#c7b18c';ctx.fillRect(x-8,h*.16-9,21,10);}
    const px=w*.28, py=h*.59, ex=w*.72, ey=h*.58, attackFlash=(t%850)<180;
    ctx.fillStyle='rgba(15,23,18,.28)';ctx.beginPath();ctx.ellipse(px,py+18,34,10,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(ex,ey+18,34,10,0,0,Math.PI*2);ctx.fill();
    drawSprite(ctx,px,py-5,2,Math.floor(t/145)%4,.95,0);drawPlayerGear(ctx,px,py-5,.95,S.pc,2);
    drawSprite(ctx,ex+(attackFlash&&S.cb.phase==='foe'?-8:0),ey-5,1,Math.floor(t/180)%4,.95,165);
    ctx.textAlign='center';ctx.fillStyle='#f1eddc';ctx.font='bold 15px system-ui';ctx.fillText(S.pc.name,px,py+75);ctx.fillText(f.nom,ex,ey+75);
    drawBar(ctx,px-66,py+86,132,13,S.pc.hp,S.pc.hpMax,'#5fa16c');drawBar(ctx,px-66,py+103,132,8,S.pc.chakra,S.pc.chakraMax,'#5d9ac5');
    drawBar(ctx,ex-66,ey+86,132,13,f.hp,f.hpMax,'#b95852');drawBar(ctx,ex-66,ey+103,132,8,f.ck||0,f.ckMax||Math.max(1,f.ck||0),'#5d9ac5');
    ctx.fillStyle='rgba(13,22,18,.72)';ctx.fillRect(w*.34, h*.1,w*.32,50);ctx.fillStyle='#f0d99a';ctx.font='bold 17px Georgia';ctx.fillText('DUEL SHINOBI',w*.5,h*.1+20);ctx.fillStyle='#f5f1e3';ctx.font='12px system-ui';ctx.fillText((S.cb.phase==='foe'?'Tour adverse':'Ton tour')+' · Tour '+S.cb.turn,w*.5,h*.1+40);
  }
  function renderMap(S,t){
    curT=t;
    if(S.mode==='combat'&&S.cb){renderCombat(S,t);return;}
    const r=canvas.getBoundingClientRect(),vw=r.width,vh=r.height,dpr=Math.min(2,window.devicePixelRatio||1);if(!vw||!vh)return;
    if(canvas.width!==Math.round(vw*dpr)||canvas.height!==Math.round(vh*dpr))resize();
    const p=pcPos(S);nearCache=nearest(S);
    if(p.interior){drawInterior(S,t);return;}
    const tr=mapViewTransform(S),scale=tr.scale,camX=tr.camX,camY=tr.camY,v=S.loc.village,Ar=AR(),sw=vw/scale,sh=vh/scale,wild=isWild(S),lamps=[];
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.scale(scale,scale);ctx.imageSmoothingEnabled=false;
    if(wild){const P=E.here(S);Ar.drawWild(ctx,camX,camY,sw,sh,v,S,t,S.loc.place,P.tags,A.VILLAGES[v].court);}
    else{
      Ar.drawGround(ctx,camX,camY,sw,sh,v,S,t);
      const leaf=Ar.leafColors(v,Ar.seasonOf(S)),night=Ar.nightness(S.world.hour);
      decorProps(v).forEach(q=>{if(q.x<camX-60||q.x>camX+sw+60||q.y<camY-90||q.y>camY+sh+60)return;Ar.drawProp(ctx,q.kind,q.x-camX,q.y-camY,q.s,q.r,leaf);});
      Ar.lamps(v).forEach(l=>{if(l.x<camX-40||l.x>camX+sw+40||l.y<camY-40||l.y>camY+sh+60)return;Ar.drawLamp(ctx,l.x-camX,l.y-camY,night);lamps.push({x:(l.x-camX)*scale,y:(l.y-camY-24)*scale,r:120*scale});});
      const B=layout(v),current=B.find(b=>b.id===S.loc.place);
      B.forEach(b=>{if(b.x+b.w/2+120<camX||b.x-b.w/2-120>camX+sw||b.y+b.h/2+140<camY||b.y-b.h/2-170>camY+sh)return;drawBuilding(ctx,b,camX,camY,current&&current.id===b.id);lamps.push({x:(b.x-camX)*scale,y:(b.y+b.h/2-30-camY)*scale,r:150*scale});});
      const hokage=B.find(b=>b.id==='tour');if(hokage){ctx.strokeStyle='rgba(245,218,157,.6)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(hokage.x-camX,hokage.y-camY,220,0,Math.PI*2);ctx.stroke();}
    }
    const people=npcPositions(S);lastNPCs=people;people.forEach(a=>{a.m=motion(a,t);a.px=a.m.x;a.py=a.m.y;});
    const nearId=nearCache&&nearCache.kind==='npc'?nearCache.id:null,moving=!!p.target||held.w||held.a||held.s||held.d||held.arrowup||held.arrowdown||held.arrowleft||held.arrowright,dir=p.dir||0,fr=moving?1+(Math.floor(t/130)%3):0;
    const items=[];
    people.forEach(a=>{if(a.px<camX-90||a.px>camX+sw+90||a.py<camY-120||a.py>camY+sh+90)return;items.push({y:a.py,fn:()=>drawNPC(ctx,a,camX,camY,t,hoverId===a.id,S.world.hour,scale,0,0,nearId)});});
    items.push({y:p.y,fn:()=>{ctx.fillStyle='rgba(22,31,24,.35)';ctx.beginPath();ctx.ellipse(p.x-camX,p.y-camY+12,17,7,0,0,Math.PI*2);ctx.fill();drawWeapon(ctx,p.x-camX,p.y-camY,dir,(p.weapon||(S.pc.visualGear&&S.pc.visualGear.weapon)||'katana'),.9,moving);drawSprite(ctx,p.x-camX,p.y-camY-6,dir,fr,.78,0);drawPlayerGear(ctx,p.x-camX,p.y-camY-6,.78,S.pc,dir);ctx.strokeStyle='#f4d27d';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x-camX,p.y-camY,25,0,Math.PI*2);ctx.stroke();}});
    items.sort((a,b)=>a.y-b.y).forEach(i=>i.fn());
    if(wild&&nearCache&&nearCache.kind==='sign'){ctx.strokeStyle='rgba(245,209,124,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(nearCache.x-camX,nearCache.y-camY-30,46,0,Math.PI*2);ctx.stroke();}
    ctx.setTransform(dpr,0,0,dpr,0,0);
    Ar.drawWeather(ctx,vw,vh,S.world.weather,t,v,S);
    Ar.drawTint(ctx,vw,vh,S.world.hour,lamps,scale);
    lastView=tr;
  }
  function nearest(S){
    const p=pcPos(S),people=lastNPCs;let best=null,bs=Infinity;
    const take=(c,score)=>{if(score<bs){bs=score;best=c;}};
    people.forEach(a=>{const ax=a.px!=null?a.px:a.x,ay=a.py!=null?a.py:a.y,d=Math.hypot(ax-p.x,ay-p.y);if(d<115)take({kind:'npc',id:a.id,n:a.n,d,x:ax,y:ay},d);});
    if(p.interior){
      const d=Math.hypot(IW/2-p.x,(IH-48)-p.y);if(d<115)take({kind:'exit',id:'door',d,x:IW/2,y:IH-48},d);
      const b=building(S,S.loc.place),plan=interiorPlan(b&&b.kind||'home',S.loc.place);
      plan.furniture.forEach(f=>{if(!f.label)return;const dx=Math.max(Math.abs(p.x-f.x)-f.w/2,0),dy=Math.max(Math.abs(p.y-f.y)-f.h/2,0),d=Math.hypot(dx,dy);if(d<46)take({kind:'furn',id:f.type+f.x+f.y,f,d,x:f.x,y:f.y+f.h/2+34},d+22);});
      return best;
    }
    if(isWild(S)){const sg=AR().wildSign(S),d=Math.hypot(sg.x-p.x,sg.y-p.y);if(d<120)take({kind:'sign',id:'sign',d,x:sg.x,y:sg.y},d);return best;}
    const b=layout(S.loc.village).map(b=>{const y=b.y+b.h/2+72;return {kind:'building',id:b.id,b,d:Math.hypot(b.x-p.x,y-p.y),x:b.x,y};}).sort((a,b)=>a.d-b.d)[0];
    if(b&&b.d<120)take(b,b.d);
    return best;
  }
  function setDialogue(S,n) {
    if(!n||!S.npcs[n.id])return;
    if(!S.scene.npcs.includes(n.id))S.scene.npcs.push(n.id);
    E.talkTo(S,n.id); E.choices(S); if(cb.after)cb.after();
  }
  function interactFurn(S,f){
    const b=building(S,S.loc.place),kind=b&&b.kind||'home',svc=(SERVICE[kind]||[]).includes(f.type);
    flashMsg={id:(flashMsg?flashMsg.id:0)+1,title:f.label||'Objet',text:FURN_LORE[f.type]||'Rien de particulier.'};
    if(svc&&SHOP_BY[kind]&&A.M2&&A.M2.specialShop&&S.mode==='free'&&!S.menu){A.M2.specialShop(S,SHOP_BY[kind]);actionsOpen=false;if(cb.after)cb.after();return;}
    if(svc)actionsOpen=true;
    panelCacheKey='';if(svc&&cb.after)cb.after();
  }
  function doInteract(S,target){
    if(!target)return;
    if(target.kind==='npc'){setDialogue(S,target.n);return;}
    if(target.kind==='building'){enterBuilding(S,target.b);return;}
    if(target.kind==='exit'){leaveBuilding(S);return;}
    if(target.kind==='furn'){interactFurn(S,target.f);return;}
    if(target.kind==='sign'){actionsOpen=true;flashMsg=null;panelCacheKey='';return;}
  }
  const npcHit=(n,wx,wy,r)=>Math.hypot((n.px!=null?n.px:n.x)-wx,(n.py!=null?n.py:n.y)-18-wy)<r;
  function pointerMove(e){
    if(!canvas||!Sref)return;const r=canvas.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top;
    const a=lastNPCs.find(n=>Math.hypot(n.sx-sx,n.sy-sy)<26);hoverId=a&&a.id;
  }
  function pointerDown(e){
    if(!Sref||!canvas)return;const r=canvas.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top,p=pcPos(Sref),tr=mapViewTransform(Sref);
    const wx=tr.interior?(sx-tr.ox)/tr.scale:sx/tr.scale+tr.camX,wy=tr.interior?(sy-tr.oy)/tr.scale:sy/tr.scale+tr.camY;
    if(Sref.mode!=='free'||Sref.menu)return;
    const npc=lastNPCs.slice().reverse().find(n=>npcHit(n,wx,wy,30));
    if(tr.interior){
      if(wx>IW/2-95&&wx<IW/2+95&&wy>IH-72){p.target={kind:'exit',x:IW/2,y:IH-62};return;}
      if(npc){p.target={kind:'npc',id:npc.id,x:npc.px!=null?npc.px:npc.x,y:(npc.py!=null?npc.py:npc.y)+30,n:npc.n};return;}
      const b=building(Sref,Sref.loc.place),plan=interiorPlan(b&&b.kind||'home',Sref.loc.place),f=plan.furniture.find(f=>f.label&&Math.abs(wx-f.x)<f.w/2+6&&Math.abs(wy-f.y)<f.h/2+6);
      if(f){p.target={kind:'furn',x:f.x,y:f.y+f.h/2+34,f};return;}
      p.target={kind:'walk',x:clamp(wx,80,IW-80),y:clamp(wy,135,IH-75)};return;
    }
    if(npc){p.target={kind:'npc',id:npc.id,x:npc.px!=null?npc.px:npc.x,y:(npc.py!=null?npc.py:npc.y)+30,n:npc.n};return;}
    if(isWild(Sref)){const sg=AR().wildSign(Sref);if(Math.hypot(wx-sg.x,wy-(sg.y-30))<50){p.target={kind:'sign',x:sg.x,y:sg.y+40};return;}p.target={kind:'walk',x:wx,y:wy};return;}
    const b=layout(Sref.loc.village).slice().reverse().find(b=>wx>=b.x-b.w/2-12&&wx<=b.x+b.w/2+12&&wy>=b.y-b.h/2-12&&wy<=b.y+b.h/2+12);
    if(b){p.target={kind:'building',id:b.id,x:b.x,y:b.y+b.h/2+72,b};return;}
    p.target={kind:'walk',x:wx,y:wy};
  }
  function keyDown(e) {
    if(!Sref||!host||!host.isConnected)return;
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','w','a','s','d','W','A','S','D','Shift'].includes(e.key) && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')){held[e.key.toLowerCase()]=true;e.preventDefault();}
    if(e.key==='e'||e.key==='E'){doInteract(Sref,nearest(Sref));}
    if(e.key==='i'||e.key==='I'){if(cb.openDrawer)cb.openDrawer('sac');}
  }
  function keyUp(e){held[e.key.toLowerCase()]=false;}
  function arrive(S,p,target){
    if(target.kind==='npc'){
      const n=S.npcs[target.id];
      if(n&&n.alive!==false&&n.village===S.loc.village){
        const place=A.L&&A.L.where?A.L.where(S,n):S.loc.place;
        if(place&&place!==S.loc.place){E.advance(S,.08);E.arrive(S,place,{from:true});if(p.interior&&p.interiorId!==place){p.interior=false;p.interiorId=null;}}
        if(n.alive!==false&&(!A.L||!A.L.where||A.L.where(S,n)===S.loc.place)){if(!S.scene.npcs.includes(n.id))S.scene.npcs.push(n.id);doInteract(S,{kind:'npc',n,id:target.id});}
        else{E.sys(S,(n.full||n.nom)+' a changé de lieu avant ton arrivée.');if(cb.after)cb.after();}
      }
    }else if(target.kind==='building')doInteract(S,{kind:'building',b:target.b});
    else if(target.kind==='exit')leaveBuilding(S);
    else if(target.kind==='furn')doInteract(S,{kind:'furn',f:target.f});
    else if(target.kind==='sign')doInteract(S,{kind:'sign'});
  }
  function step(S,dt,t){
    const p=pcPos(S),speed=(held.shift?245:160)*dt;let dx=0,dy=0;
    if(held.w||held.arrowup)dy-=1;if(held.s||held.arrowdown)dy+=1;if(held.a||held.arrowleft)dx-=1;if(held.d||held.arrowright)dx+=1;
    if(dx||dy){const len=Math.hypot(dx,dy);dx/=len;dy/=len;p.target=null;p.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);if(flashMsg){flashMsg=null;panelCacheKey='';}}
    else if(p.target&&S.mode==='free'&&!S.menu){
      const vx=p.target.x-p.x,vy=p.target.y-p.y,d=Math.hypot(vx,vy);
      if(d>8){dx=vx/d;dy=vy/d;p.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);}
      else{const target=p.target;p.target=null;p._stuck=0;arrive(S,p,target);}
    }
    if((dx||dy)&&S.mode==='free'&&!S.menu){
      let nx=p.x+dx*speed,ny=p.y+dy*speed;const ox=p.x,oy=p.y;
      if(p.interior){
        nx=clamp(nx,74,IW-74);ny=clamp(ny,135,IH-72);
        const b=building(S,S.loc.place),solids=interiorSolids(b&&b.kind||'home',S.loc.place);
        solids.forEach(q=>{const m=q.wall?14:18;if(nx>q.x-m&&nx<q.x+q.w+m&&ny>q.y-m&&ny<q.y+q.h+m){if(ox<=q.x-m||ox>=q.x+q.w+m)nx=ox;if(oy<=q.y-m||oy>=q.y+q.h+m)ny=oy;}});
      }else if(isWild(S)){
        nx=clamp(nx,45,MAP_W-45);ny=clamp(ny,60,MAP_H-45);
        const wd=AR().wild(S.loc.place,S.loc.village,(E.here(S)||{}).tags);
        for(const q of wd.blockers){const ex=nx-q.x,ey=ny-q.y;if(Math.abs(ex)>60||Math.abs(ey)>60)continue;const d=Math.hypot(ex,ey),m=q.r+16;if(d<m&&d>.01){nx=q.x+ex/d*m;ny=q.y+ey/d*m;}}
      }else{
        nx=clamp(nx,45,MAP_W-45);ny=clamp(ny,150,MAP_H-45);
        const blocks=layout(S.loc.village).filter(b=>b.kind!=='training');for(const b of blocks){const lx=b.x-b.w/2-22,rx=b.x+b.w/2+22,ty=b.y-b.h/2-18,by=b.y+b.h/2+8;if(nx>lx&&nx<rx&&ny>ty&&ny<by){if(ox<=lx||ox>=rx)nx=ox;if(oy<=ty||oy>=by)ny=oy;}}
      }
      if(p.target&&Math.hypot(nx-ox,ny-oy)<speed*.15){p._stuck=(p._stuck||0)+1;if(p._stuck>25){p.target=null;p._stuck=0;}}else p._stuck=0;
      p.x=nx;p.y=ny;movingTimer+=dt;
      if(movingTimer>7){movingTimer=0;E.advance(S,.025);if(cb.after)cb.after();else if(cb.save)cb.save();}
    }
  }
  function eventTitle(S){
    const d=A.EV&&A.EV.defs&&S.ev&&A.EV.defs[S.ev.id];
    if(S.ev&&S.ev.title)return S.ev.title;
    if(d&&d.title)return d.title;
    return String(S.ev&&S.ev.id||'Événement').replace(/[_-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  }
  function eventPassages(S){
    const start=Math.max(0,(S.log||[]).length-18),rows=(S.log||[]).slice(start).filter(x=>x.k==='narr'||x.k==='dial'||x.k==='bij');
    return rows.slice(-5).map(x=>x.t).filter(Boolean);
  }
  function renderPanel(S){
    if(!panel)return;const p=pcPos(S),near=nearCache||nearest(S),b=building(S,S.loc.place),name=near?(near.kind==='npc'?near.n.full||near.n.nom:near.kind==='building'?near.b.name:near.kind==='exit'?'Porte de sortie':near.kind==='furn'?near.f.label:near.kind==='sign'?'Panneau du chemin':null):null;
    const key=[S.mode,S.menu&&S.menu.title,S.scene.talk,S.ev&&S.ev.id,S.log.length,near&&near.kind,near&&near.id,near&&near.n&&near.n.full,p.interior,p.interiorId,actionsOpen,flashMsg&&flashMsg.id,S.world.weather,Math.floor(S.world.hour)].join('|');
    if(key===panelCacheKey)return;panelCacheKey=key;panel.innerHTML='';panel.classList.toggle('event-active',S.mode==='event'&&!!S.ev);
    if(S.mode==='event'&&S.ev){
      const overlay=el('div','w2d-event-overlay');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label',eventTitle(S));
      const card=el('section','w2d-event-card');
      const art=el('aside','w2d-event-art');
      const eyebrow=el('div','w2d-event-eyebrow','CHRONIQUES DE SHINOBI · '+(A.VILLAGES[S.loc.village].court||'VILLAGE').toUpperCase());
      const evId=String(S.ev.id||'').toLowerCase(),sigil=/(combat|duel|attaque|guerre|raid)/.test(evId)?'⚔':/(famille|mari|naissance|enfant|romance)/.test(evId)?'家':/(bij|jin|demon|bete)/.test(evId)?'尾':'巻';
      const seal=el('div','w2d-event-seal',sigil);
      const title=el('h1','w2d-event-title',eventTitle(S));
      const meta=el('div','w2d-event-meta',(E.here(S).nom||'')+' · '+E.dateStr(S)+' · '+(E.clock?E.clock(S):''));
      art.append(eyebrow,seal,title,meta,el('div','w2d-event-art-caption','CHRONIQUE · '+(S.world.season||'')+' · '+(A.WEATHER_LABEL&&A.WEATHER_LABEL[S.world.weather]||S.world.weather||'')));
      const content=el('div','w2d-event-content');
      const story=el('div','w2d-event-story');
      const passages=eventPassages(S);if(passages.length)passages.forEach(txt=>{const ptxt=el('p','',txt.replace(/<[^>]+>/g,''));story.append(ptxt);});else {const fallback=S.ev.description||S.ev.text||S.ev.narrative||S.ev.story||'Un événement vient troubler le cours ordinaire de cette journée. À toi de décider comment y répondre.';story.append(el('p','',String(fallback).replace(/<[^>]+>/g,'')));}
      const choices=E.choices(S)||[],list=el('div','w2d-event-choices');
      choices.forEach((c,i)=>{const row=el('button','w2d-event-choice');const no=el('span','w2d-event-index',String(i+1).padStart(2,'0'));const body=el('span','w2d-event-choice-body');body.append(el('strong','',c.label||c.l||'Continuer'));if(c.hint)body.append(el('small','',c.hint));row.append(no,body);row.addEventListener('click',()=>cb.act&&cb.act(c.id));list.append(row);});
      content.append(el('div','w2d-event-rule'),story,list);card.append(art,content);
      overlay.append(card);panel.append(overlay);return;
    }
    const toolbar=el('div','w2d-toolbar');
    const button=(label,fn,cls)=>{const b=el('button','w2d-button '+(cls||''),label);b.addEventListener('click',fn);toolbar.append(b);};
    button('Personnage',()=>cb.openDrawer&&cb.openDrawer('character'));button('Tenue',()=>cb.openDrawer&&cb.openDrawer('equip'));button('Sac',()=>cb.openDrawer&&cb.openDrawer('sac'));button('Grimoire',()=>cb.openDrawer&&cb.openDrawer('grimoire'));button(actionsOpen?'Fermer les actions':'Actions',()=>{actionsOpen=!actionsOpen;flashMsg=null;panelCacheKey='';renderPanel(S);},actionsOpen?'':'primary');button('Récit',()=>cb.toggleClassic&&cb.toggleClassic());panel.append(toolbar);
    const card=el('div','w2d-context');
    if(S.mode==='combat'&&S.cb){
      const f=S.cb.foe,groups=combatGroups(S),labels=[['attack','⚔ Attaque'],['defense','🛡 Défense'],['jutsu','🌀 Jutsu'],['items','🎒 Objets'],['escape','🏃 Fuite']];
      card.append(el('div','w2d-context-title',f.nom+' · '+(S.cb.phase==='foe'?'Action adverse':'Choisis ton action')));
      card.append(el('div','w2d-context-text','Adversaire : '+Math.max(0,Math.round(f.hp))+'/'+f.hpMax+' PV · Toi : '+Math.max(0,Math.round(S.pc.hp))+'/'+S.pc.hpMax+' PV · Chakra '+Math.round(S.pc.chakra)+'/'+S.pc.chakraMax));
      const recent=S.log.slice(-3).filter(x=>['narr','sys','dial','roll'].includes(x.k)).map(x=>x.t).filter(Boolean).join(' ');if(recent)card.append(el('div','w2d-context-text',recent.replace(/<[^>]+>/g,'')));
      const cats=el('div','w2d-actions');labels.forEach(([id,label])=>{const bt=el('button','w2d-choice'+(combatCategory===id?' primary':''),label);bt.addEventListener('click',()=>{combatCategory=id;panelCacheKey='';renderPanel(S);});cats.append(bt);});card.append(cats);
      const acts=el('div','w2d-actions w2d-actions-scroll');(groups[combatCategory]||[]).forEach(c=>{const bt=el('button','w2d-choice',c.label);bt.title=c.hint||'';bt.addEventListener('click',()=>cb.act&&cb.act(c.id));acts.append(bt);});if(!(groups[combatCategory]||[]).length)acts.append(el('span','w2d-context-text','Aucune action disponible dans cette catégorie.'));card.append(acts);
    }else if(S.mode==='dialogue'&&S.scene.talk&&S.npcs[S.scene.talk]){
      const n=S.npcs[S.scene.talk];card.append(el('div','w2d-context-title',n.full+' · '+(n.role||'shinobi')+' · '+(n.sex==='f'?'♀':'♂')+' '+n.age+' ans'));
      const narr=S.log.slice(-3).filter(x=>x.k==='dial'||x.k==='narr').map(x=>x.t).join(' ');if(narr)card.append(el('div','w2d-context-text',narr.replace(/<[^>]+>/g,'')));
      const choices=(S.cur&&S.cur.length?S.cur:E.choices(S)).slice(0,10),row=el('div','w2d-actions w2d-actions-scroll');choices.forEach(c=>{const bt=el('button','w2d-choice',c.label);bt.title=c.hint||'';bt.addEventListener('click',()=>cb.act&&cb.act(c.id));row.append(bt);});card.append(row);
    }else if(S.menu){
      card.append(el('div','w2d-context-title',S.menu.title));const choices=(S.cur&&S.cur.length?S.cur:E.choices(S)).slice(0,12),row=el('div','w2d-actions w2d-actions-scroll');choices.forEach(c=>{const bt=el('button','w2d-choice',c.label);bt.title=c.hint||'';bt.addEventListener('click',()=>cb.act&&cb.act(c.id));row.append(bt);});card.append(row);
    }else{
      const wild=isWild(S),P=E.here(S),V=A.VILLAGES[S.loc.village];
      if(actionsOpen){
        card.append(el('div','w2d-context-title',(p.interior&&b?b.name:wild?P.nom:V.court)+' · que faire ici ?'));
        const recent=S.log.slice(-4).filter(x=>['narr','sys','dial'].includes(x.k)).map(x=>x.t).filter(Boolean).join(' ');
        if(recent)card.append(el('div','w2d-context-text',recent.replace(/<[^>]+>/g,'')));
        const choices=(E.choices(S)||[]).slice(0,14),row=el('div','w2d-actions w2d-actions-scroll');
        choices.forEach(c=>{const bt=el('button','w2d-choice',c.label);bt.title=c.hint||'';bt.addEventListener('click',()=>cb.act&&cb.act(c.id));row.append(bt);});
        const close=el('button','w2d-choice','✕ Fermer');close.addEventListener('click',()=>{actionsOpen=false;panelCacheKey='';renderPanel(S);});row.append(close);card.append(row);
      }else{
        const sub=p.interior?'Intérieur · '+(b&&b.name||S.loc.place):wild?(P.nom||'Lieu sauvage')+' · '+V.court:'Village · '+V.court;
        card.append(el('div','w2d-context-title',flashMsg?flashMsg.title:name||sub));
        const hint=p.interior?'Explore la pièce : approche-toi du mobilier ou des gens et appuie sur E. La porte en bas permet de sortir.':wild?'Hors du village. Les alentours changent selon le lieu ; le panneau au sud ramène vers les routes et les villages.':'WASD / flèches pour marcher · Maj pour courir · E pour interagir · clic pour se déplacer';
        const nearTxt=near?(near.kind==='npc'?near.n.role+' · '+near.n.age+' ans · '+(near.n.sex==='f'?'♀':'♂'):near.kind==='building'?'Lieu · '+near.b.type:near.kind==='furn'?'Appuie sur E pour examiner ou utiliser.':near.kind==='sign'?'Un panneau indique les chemins possibles.':hint):hint;
        card.append(el('div','w2d-context-text',flashMsg?flashMsg.text:nearTxt));
        if(near){const bt=el('button','w2d-choice primary',near.kind==='npc'?'Parler':near.kind==='exit'?'Sortir du bâtiment':near.kind==='furn'?'Examiner / utiliser':near.kind==='sign'?'Se rendre ailleurs':'Entrer dans le bâtiment');bt.addEventListener('click',()=>{if(near.d<95)doInteract(S,near);else p.target={kind:near.kind,id:near.id,x:near.x,y:near.y,b:near.b,n:near.n,f:near.f};});card.append(bt);}
      }
    }
    panel.append(card);
  }
  function loop(t) { if(!Sref||!ctx)return;const dt=Math.min(.04,(t-lastTime)/1000||0);lastTime=t;step(Sref,dt,t);renderMap(Sref,t);renderPanel(Sref);frameId=requestAnimationFrame(loop); }
  W.mount=function(elHost,S,callbacks){host=elHost;Sref=S;cb=callbacks||{};actionsOpen=false;flashMsg=null;nearCache=null;makeCanvas();cancelAnimationFrame(frameId);lastTime=0;lastVillage=null;lastPlace=null;W.update(S);window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);if(!img.complete)img.onload=()=>{};loop(performance.now());};
  W.update=function(S){if(!host)return;Sref=S;const p=pcPos(S);if(p.interior&&p.interiorId!==S.loc.place){p.interior=false;p.interiorId=null;}if(lastVillage!==S.loc.village||lastPlace!==S.loc.place){const b=building(S,S.loc.place);if(p.interior){p.x=IW/2;p.y=IH-115;}else if(b){p.x=b.x;p.y=b.y+b.h/2+92;}else{p.interior=false;p.interiorId=null;p.x=CX;p.y=MAP_H-430;}actionsOpen=false;flashMsg=null;p.target=null;lastVillage=S.loc.village;lastPlace=S.loc.place;npcCacheKey='';panelCacheKey='';}};
  W.unmount=function(){cancelAnimationFrame(frameId);window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);host=null;canvas=null;ctx=null;panel=null;panelCacheKey='';npcCacheKey='';npcCache=[];};
  W.drawOnce=function(S,elHost,callbacks){W.mount(elHost,S,callbacks);};
  W.layout=layout;
  W.interiorPlan=interiorPlan;
  W.activityFor=activityFor;
  W.mapCenter=()=>({x:CX,y:CY});
  W.mapBounds=()=>({w:MAP_W,h:MAP_H});
  W.buildingAt=(v,id)=>layout(v).find(b=>b.id===id)||null;
  W.checkBuildingOverlaps=function(v,gap=30){const a=layout(v),bad=[];for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const x=a[i],y=a[j];if(Math.abs(x.x-y.x)<(x.w+y.w)/2+gap&&Math.abs(x.y-y.y)<(x.h+y.h)/2+gap)bad.push([x.id,y.id]);}return bad;};
  W.scheduledNpcs=function(S,opts){const saved=S.pc.world2d&&S.pc.world2d.interior; if(opts&&opts.interior){S.pc.world2d=S.pc.world2d||{};S.pc.world2d.interior=true;S.pc.world2d.interiorId=S.loc.place;npcCacheKey='';}const rows=npcPositions(S).map(a=>({id:a.id,place:A.L&&A.L.where?A.L.where(S,a.n):null,age:a.n.age,sex:a.n.sex,role:a.n.role,x:a.x,y:a.y,activity:a.activity}));if(opts&&opts.interior){S.pc.world2d.interior=saved||false;S.pc.world2d.interiorId=saved?S.loc.place:null;npcCacheKey='';}return rows;};
  // Cohérence de campagne héritée : ces maisons de Konoha ne sont plus des clans majeurs jouables.
  const retiredMinorClans = new Set(['hatake','namikaze','yuhi','shimura','kurama']);
  if(A.VILLAGES.konoha) A.VILLAGES.konoha.clans=(A.VILLAGES.konoha.clans||[]).filter(id=>!retiredMinorClans.has(id));
  retiredMinorClans.forEach(id=>{
    if(A.CLANS[id]) delete A.CLANS[id];
    if(A.CLAN_PASSIVE) delete A.CLAN_PASSIVE[id];
  });
  Object.keys(A.TECH||{}).forEach(id=>{if(A.TECH[id]&&retiredMinorClans.has(A.TECH[id].clan))delete A.TECH[id];});
  if(Array.isArray(A.TECH_ORDER)) A.TECH_ORDER=A.TECH_ORDER.filter(id=>!!A.TECH[id]);
  A.migrateMinorClans=function(S){
    if(!S||!S.pc)return false;let changed=false;
    const clean=x=>{
      if(!x||!retiredMinorClans.has(x.clan))return;
      x.clan='aucun';changed=true;
      if(Array.isArray(x.tech))x.tech=x.tech.filter(id=>A.TECH[id]);
      else if(x.tech&&typeof x.tech==='object')Object.keys(x.tech).forEach(id=>{if(!A.TECH[id])delete x.tech[id];});
      if(Array.isArray(x.slots))x.slots=x.slots.filter(id=>A.TECH[id]);
      if(x.inne&&!A.TECH[x.inne])x.inne=null;
      if(x.techPrefs&&typeof x.techPrefs==='object')Object.keys(x.techPrefs).forEach(id=>{if(!A.TECH[id])delete x.techPrefs[id];});
    };
    clean(S.pc);Object.values(S.npcs||{}).forEach(clean);
    if(changed){if(E.derive)E.derive(S.pc);E.sys(S,'📜 Les anciennes maisons mineures ont été normalisées : elles ne donnent plus de clan majeur ni de techniques héréditaires propres.');}
    return changed;
  };

  // Trois commerces spécialisés ajoutés à chaque village : les flux d’achat sont locaux.
  A.VILLAGE_IDS.forEach((v) => {
    const list = A.PLACES[v] || [];
    const add = (id, name, type, desc) => { if (!list.some((x) => x[0] === id)) list.push([id, name, type, ['foule','bois','pierre'], desc, desc]); };
    const short = A.VILLAGES[v].court;
    add('armurerie', 'Armurerie de ' + short, 'armurerie', 'Armes et outils de ninja, vendus par un marchand spécialisé.');
    add('tailleur', 'Atelier du tailleur', 'tailleur', 'Tenues, protections de tissu, armures hautes et basses, bottes et protections de tête.');
    add('forge', 'Forge de ' + short, 'forge', 'Réparations et équipement de qualité supérieure forgé sur commande.');
  });
  A.PLACE_ACTIONS.armurerie = ['weapons'];
  A.PLACE_ACTIONS.tailleur = ['clothes'];
  A.PLACE_ACTIONS.forge = ['forged', 'repair'];
  const M2 = A.M2;
  M2.buyTool = function(S,id){
    const it=A.ITEMS[id]; if(!it || !['arme','outil'].includes(it.type)) return E.sys(S,'Cet article n’est pas vendu à l’armurerie.');
    if(S.pc.ryo < it.prix) return E.sys(S,'Pas assez de ryō : il faut '+it.prix+'.');
    S.pc.ryo -= it.prix; S.pc.inv[id]=(S.pc.inv[id]||0)+1; E.advance(S,.1); E.sys(S,'Acheté : '+it.nom+' ×1 (−'+it.prix+' ryō).');
  };
  M2.specialShop = function (S, kind) {
    const pc=S.pc, g=M2.gearOf(S), rows=[];
    Object.keys(A.GEAR).filter(id=>{
      const d=A.GEAR[id];
      if(kind==='weapons') return d.slot==='arme' && !d.quality;
      if(kind==='clothes') return ['haut','bas','bottes','tete'].includes(d.slot) && !d.quality;
      return !!d.quality;
    }).forEach(id=>{
      const d=A.GEAR[id], current=g[d.slot], low=d.rank && pc.rankIdx<d.rank;
      rows.push({label:d.nom+' — '+d.prix+' ryō',t:kind==='weapons'?'w2_buy_weapon':kind==='clothes'?'w2_buy_clothes':'w2_buy_forge',arg:id,hint:(low?'Grade requis : '+A.GRADES[d.rank].nom+' · ':'')+d.desc+(current?' · remplace : '+(A.GEAR[current.id]||{}).nom:'')});
    });
    if(kind==='weapons') Object.keys(A.ITEMS).filter(id=>['arme','outil'].includes(A.ITEMS[id].type)).forEach(id=>{const it=A.ITEMS[id];rows.push({label:it.nom+' — '+it.prix+' ryō',t:'w2_buy_tool',arg:id,hint:it.desc+' · outils de terrain et munitions'});});
    if(kind==='forged') rows.unshift({label:'🔧 Réparer un équipement',t:'m2_repair_menu',hint:'Réparation et entretien des pièces portées.'});
    S.menu={title:(kind==='weapons'?'Armurerie':kind==='clothes'?'Atelier du tailleur':'Forge · pièces de qualité')+' — '+pc.ryo+' ryō',items:rows.length?rows:[{label:'Aucune pièce disponible',t:'back'}]};
  };
  const oldPlaceAction=E.placeAction;
  E.placeAction=function(S,a){
    if(a==='weapons')return {id:'w2weapons',label:'⚔ Consulter les armes et outils ninja',a:{t:'w2_shop',arg:'weapons'}};
    if(a==='clothes')return {id:'w2clothes',label:'👘 Essayer des vêtements et protections',a:{t:'w2_shop',arg:'clothes'}};
    if(a==='forged')return {id:'w2forge',label:'⚒ Voir les pièces forgées de qualité',a:{t:'w2_shop',arg:'forged'}};
    if(a==='repair')return {id:'w2repair',label:'🔧 Faire réparer mon équipement',a:{t:'m2_repair_menu'}};
    return oldPlaceAction.apply(this,arguments);
  };
  const oldActForShops=E.act;
  E.act=function(S,a){
    if(a&&a.t==='w2_shop'){M2.specialShop(S,a.arg);return;}
    if(a&&['w2_buy_weapon','w2_buy_clothes','w2_buy_forge'].includes(a.t)){
      M2.buyGear(S,a.arg); M2.specialShop(S,a.t==='w2_buy_weapon'?'weapons':a.t==='w2_buy_clothes'?'clothes':'forged'); return;
    }
    if(a&&a.t==='w2_buy_tool'){M2.buyTool(S,a.arg);M2.specialShop(S,'weapons');return;}
    return oldActForShops.apply(this,arguments);
  };

  W.equipmentOptions={
    upper:[['gilet_ninja','Gilet de chûnin'],['gilet_cuir','Gilet de cuir renforcé'],['armure_jonin','Armure jônin'],['armure_legere','Tunique légère']],
    lower:[['pantalon_shinobi','Pantalon shinobi'],['pantalon_renforce','Pantalon renforcé']],
    boots:[['sandales_ninja','Sandales ninja'],['bottes_renforcees','Bottes renforcées']],
    head:[['bandeau_front','Bandeau frontal'],['bandeau_uchiha','Protection Uchiha'],['casque_shinobi','Casque shinobi']],
    weapon:[['aucune','Aucune arme'],['katana','Katana'],['wakizashi','Wakizashi'],['kusarigama','Kusarigama'],['gunbai','Gunbai']]
  };
})();
