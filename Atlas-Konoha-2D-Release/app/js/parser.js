/* Atlas GM FR — Texte libre : comprend des intentions, jamais de l'IA. Tout ce qui n'est pas reconnu devient une improvisation arbitrée aux dés. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, B = A.bank;
  const N = (s) => ' ' + A.deaccent(s).replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  const has = (t, re) => re.test(t);

  /* ----- Improvisation : verbe → caractéristique, banques de réussite / échec ----- */
  const IMPRO = [
    ['force', /\b(souleve|pousse|tire|casse|enfonce|brise|deplace|porte|arrache|force|frappe le mur|lutte)\w*/],
    ['vitesse', /\b(cours|court|saute|bondis|grimpe|escalade|esquive|poursui|file|fuis|rattrape|monte sur|traverse)\w*/],
    ['endurance', /\b(nage|tiens|endure|resiste au froid|marche longtemps|plonge|retiens mon souffle)\w*/],
    ['perception', /\b(cherche|fouille|ecoute|guette|epie|inspecte|examine|surveille|piste|suis les traces|repere|fixe)\w*/],
    ['esprit', /\b(reflechis|dechiffre|calcule|analyse|deduis|resous|comprends|etudie le|lis |memorise|planifie|cree un plan)\w*/],
    ['charisme', /\b(convaincs|persuade|negocie|mens|bluffe|charme|rassure|impressionne|marchande|supplie|plaide|inspire)\w*/],
    ['volonte', /\b(resiste|refuse|serre les dents|affronte ma peur|me force|tiens bon|ne cede|insiste)\w*/],
    ['controle', /\b(concentre|canalise|forme|modele|dirige mon chakra|marche sur l'eau|marche sur le mur|focalise)\w*/]
  ];
  const OK = {
    force: ['<nom> serra les dents, banda ses muscles, et la masse céda enfin : pas avec grâce, mais avec cette obstination qui, parfois, vaut mieux que la technique.', 'Il y eut un craquement, un grondement de bois ou de pierre, et <nom> sentit la résistance s’effondrer sous ses mains.', 'Tout le poids du monde sembla peser une seconde, puis <nom> poussa une dernière fois. Cela bougea.'],
    vitesse: ['<nom> se détendit comme un ressort : un pas, un bond, et le décor changea d’un coup. Le geste fut net, presque trop facile.', 'L’air siffla aux oreilles de <nom>. Un instant plus tard, il était déjà de l’autre côté, le souffle à peine plus court.', 'Les pieds de <nom> trouvèrent chaque appui comme s’ils les avaient toujours connus.'],
    endurance: ['<nom> tint. Le froid, la fatigue, la douleur : tout cela passa, et il resta debout, un peu plus solide qu’avant.', 'Le corps de <nom> protesta, puis se tut. Il en fallait plus pour le faire céder.', 'Un souffle long, un effort tranquille. <nom> alla jusqu’au bout, simplement.'],
    perception: ['Les yeux de <nom> se posèrent sur ce que les autres ne voyaient pas : un détail, un reflet, un mouvement trop régulier. Il retint tout.', '<nom> s’immobilisa, laissa le monde parler. Et le monde dit quelque chose : un bruit de pas, une odeur, une ombre déplacée.', 'Il y avait quelque chose, là, à peine visible. <nom> le trouva sans effort apparent.'],
    esprit: ['Les pièces s’emboîtèrent d’un coup dans l’esprit de <nom>, avec ce petit déclic intérieur qu’on reconnaît entre mille.', '<nom> fronça les sourcils, laissa mûrir la question, et la réponse vint, aussi simple qu’évidente, comme toujours après coup.', 'Un fil, puis un autre : <nom> tira doucement, et toute la logique de la chose se déroula devant lui.'],
    charisme: ['Les mots vinrent d’eux-mêmes, aussi justes que s’ils avaient été répétés. On écouta <nom>, et on se laissa convaincre sans trop savoir comment.', '<nom> sourit, choisit son ton, et l’autre, peu à peu, se détendit. Ce fut presque trop facile.', 'Il y a des voix qu’on suit sans y penser. Celle de <nom>, ce jour-là, en fut une.'],
    volonte: ['<nom> ferma les yeux une seconde. Quand il les rouvrit, la peur était toujours là, mais elle ne tenait plus la barre.', 'Quelque chose, au fond de lui, refusa de plier. <nom> tint bon, et la tempête passa.', 'Il se redressa. Le doute n’avait pas disparu, mais il n’avait plus de prise.'],
    controle: ['Le chakra de <nom> obéit, fluide et précis, comme un fil qu’on tend entre deux doigts. Pas une goutte de trop.', '<nom> sentit l’énergie se rassembler là où il le voulait. Un geste net, presque un art.', 'Cela demandait une finesse que peu possèdent. <nom> la trouva, un instant, et la garda.']
  };
  const KO = {
    force: ['<nom> poussa, tira, jura. Rien ne bougea. Les muscles brûlaient, et l’obstacle, lui, restait de marbre.', 'Il manqua un souffle de force : la masse retomba, et <nom> se retrouva le souffle court, humilié par un tas de pierre.', 'Le poids était plus grand que prévu. <nom> dut renoncer, les doigts engourdis.'],
    vitesse: ['<nom> bondit trop tard, ou trop court. Il se rattrapa de justesse, un genou râpé, la fierté un peu plus.', 'Le pied glissa sur une tuile. <nom> s’agrippa à ce qu’il put, et le moment fut perdu.', 'Un pas de trop, un pas de moins : <nom> n’était pas là où il fallait, quand il le fallait.'],
    endurance: ['Le souffle manqua, puis les jambes. <nom> dut s’arrêter, plié en deux, en attendant que le monde cesse de tourner.', 'Il y eut un moment où le corps de <nom> dit non, très clairement.', 'Trop long, trop froid, trop dur : <nom> s’avoua vaincu, cette fois.'],
    perception: ['<nom> regarda, écouta, et ne vit rien. Peut-être n’y avait-il rien. Peut-être était-ce simplement caché mieux qu’il ne l’aurait cru.', 'Un détail lui échappa, évidemment celui qui comptait. <nom> n’en saurait rien avant plus tard.', 'Trop de bruit, trop de visages. Le fil se perdit.'],
    esprit: ['Les idées de <nom> tournèrent en rond, sans jamais s’emboîter. Le mot juste lui échappa.', '<nom> eut beau réfléchir : la solution restait de l’autre côté d’un mur qu’il ne voyait pas.', 'Une erreur de raisonnement, sans doute, quelque part. <nom> ne sut pas où.'],
    charisme: ['Les mots sonnèrent faux dès le début. On le regarda avec cette politesse froide qui signifie « non ».', '<nom> insista, et ce fut pire : chaque phrase creusait un peu plus le fossé.', 'On l’écouta jusqu’au bout, sans rien dire, puis on tourna la tête. Cela suffit.'],
    volonte: ['<nom> sentit quelque chose céder, comme un fil trop tendu. La peur, ou la fatigue, prit le dessus un instant.', 'Il voulut tenir, et ne put pas. La volonté, ce jour-là, n’était pas assez.', 'Le doute s’installa, tranquille, comme chez lui.'],
    controle: ['Le chakra de <nom> lui échappa, brouillon, trop vif d’un côté, trop faible de l’autre. Rien de grave, mais rien de réussi.', 'Une étincelle, un hoquet d’énergie, et la forme se défit. Il faudrait recommencer.', '<nom> perdit le fil de sa concentration au pire moment, comme toujours.']
  };
  IMPRO.forEach(([st]) => { B('imp.ok.' + st, OK[st]); B('imp.ko.' + st, KO[st]); });
  B('imp.neutre', ['<nom> prit un instant, puis fit ce qu’il avait en tête. Rien d’extraordinaire n’en sortit, mais le temps passa, et le monde s’en trouva à peine différent.', 'Il y eut un moment tranquille, de ceux qui ne laissent aucune trace. <nom> n’en fut pas mécontent.', '<nom> s’exécuta, sans hâte. Le lieu n’en parut pas plus ému que cela.']);
  B('imp.sens', ['#sens.<tag>#']);

  /* ----- Mots-clés ----- */
  const KW = {
    observe: /\b(observe|regarde|examine les alentours|jette un oeil|inspecte l'endroit|scrute|que vois|ou suis)\b/,
    explore: /\b(explore|rode|flane|balade|ecoute|ecoute les bruits|tends l'oreille|fouine|me promene|vagabonde)\b/,
    rest: /\b(dors|dormir|repose|repos|sieste|coucher|me couche|me repose|fais une pause)\b/,
    eat: /\b(mange|manger|avale|bois|boire|casse la croute|grignote|dejeune|dine|soupe)\b/,
    shop: /\b(achete|acheter|boutique|magasin|marchande|echoppe|vends?|commerce)\b/,
    train: /\b(m'entraine|entraine|entrainement|muscle|travaille mon|exerce|pratique|repete)\b/,
    study: /\b(etudie|lis|lire|bibliotheque|archives|apprends|revise|cours)\b/,
    meditate: /\b(medite|meditation|respire|me recueille|prie|me calme)\b/,
    forage: /\b(cueille|cueillir|herbe|plantes|plante|forage|ramasse|chasse|peche)\b/,
    work: /\b(travaille|besogne|aide au|petit boulot|gagne de l'argent)\b/,
    gossip: /\b(rumeurs?|ragots?|potins?|nouvelles|tends l'oreille aux|cancans?|on dit quoi)\b/,
    mission: /\b(mission|tableau|contrat|quete|travail de ninja)\b/,
    bijuu: /\b(bete|biju|demon|isobu|shukaku|matatabi|son[- ]?gyo|kokuo|saiken|chomei|gyuki|kurama|renard|tortue|appelle la bete|parle a la bete)\b/,
    fight: /\b(combat|attaque|frappe|defie|provoque|bagarre|tue|assassine|affronte)\b/,
    spar: /\b(spar|entrainement de combat|duel d'entrainement|combat d'entrainement)\b/,
    steal: /\b(vole|voler|pickpocket|derobe|chipe|subtilise|fauche)\b/,
    spy: /\b(espionne|epie|suis discretement|filature|infiltre|ecoute aux portes)\b/,
    hello: /\b(salut|bonjour|bonsoir|coucou|hey|ohe|ave)\b/,
    bye: /\b(adieu|au revoir|a plus|a bientot|je m'en vais|je pars|tchao|salut a toi)\b/,
    insult: /\b(imbecile|idiot|abruti|stupide|con|connard|ordure|salaud|minable|cretin|ferme la|degage|pourriture|lache|nul|debile)\b/,
    threat: /\b(menace|je vais te tuer|tu vas le regretter|ou je|sinon je|j'te|ecrase|vais te)\b/,
    compliment: /\b(bravo|bien joue|impressionnant|magnifique|admirable|merci|tu es fort|belle|beau travail|genial|talentueux)\b/,
    joke: /\b(blague|plaisante|haha|hihi|rigole|drole|mdr|humour)\b/,
    offer: /\b(offre|donne|cadeau|paie|pourboire|tiens|je te donne|pour toi)\b/,
    ask: /\b(qui |que |quoi|comment|pourquoi|ou |quand|dis moi|raconte|parle moi|explique|sais tu|connais tu|c'est quoi|qu'est ce)\b/,
    train_with: /\b(m'entrainer avec|enseigne|apprends moi|apprendre de toi|maitre|disciple)\b/
  };

  /* ----- Aides ----- */
  function findNpc(S, t) {
    const ids = S.scene.npcs || [];
    let best = null;
    ids.forEach((id) => { const n = S.npcs[id]; if (!n) return; const nm = N(n.nom).trim(), sr = N(n.sur).trim(), rl = N(n.role).trim(); if (t.indexOf(' ' + nm + ' ') >= 0 || t.indexOf(' ' + sr + ' ') >= 0 || (rl.length > 3 && t.indexOf(' ' + rl) >= 0)) best = best || n; });
    if (!best && S.cast.family) S.cast.family.forEach((id) => { const n = S.npcs[id]; if (n && n.rel && t.indexOf(' ' + N(n.rel).trim()) >= 0 && S.scene.npcs.indexOf(id) >= 0) best = best || n; });
    return best;
  }
  function findPlace(S, t) {
    const L = A.PLACES[S.loc.village] || []; let best = null, sc = 0;
    L.forEach((p) => { const nm = N(p[1]).trim().split(' ').filter((w) => w.length > 3); let s = 0; nm.forEach((w) => { if (t.indexOf(' ' + w) >= 0) s += w.length; }); if (t.indexOf(' ' + p[0] + ' ') >= 0) s += 6; if (s > sc) { sc = s; best = p; } });
    return best;
  }
  function findVillage(t) {
    for (const id of A.VILLAGE_IDS) { const V = A.VILLAGES[id]; const keys = [V.nom, V.court, V.pays.replace('Pays d\'', '').replace('Pays de ', '').replace('Pays du ', ''), V.kage]; for (const k of keys) { const w = N(k).trim(); if (w.length > 3 && t.indexOf(' ' + w) >= 0) return id; } }
    return null;
  }
  function findCodex(S, t) {
    let best = null, sc = 0; const words = t.split(' ').filter((w) => w.length > 3);
    A.CODEX.forEach((e) => { const hay = N(e.titre + ' ' + e.cat + ' ' + (e.alias || '')); let s = 0; words.forEach((w) => { if (hay.indexOf(' ' + w) >= 0 || hay.indexOf(w) >= 0) s += w.length; }); if (s > sc) { sc = s; best = e; } });
    return sc >= 4 ? best : null;
  }
  function findTech(S, t) {
    let best = null, sc = 0; S.pc.tech && Object.keys(S.pc.tech).forEach((id) => { const T = A.TECH[id]; if (!T) return; const nm = N(T.nom).trim(); if (nm.length > 3 && t.indexOf(nm) >= 0 && nm.length > sc) { sc = nm.length; best = id; } });
    return best;
  }
  function findItem(S, t) { for (const id of Object.keys(S.pc.inv)) { const nm = N(A.ITEMS[id].nom).trim(); if (nm.length > 3 && t.indexOf(nm) >= 0) return id; } return null; }
  const quote = (raw) => raw.replace(/^[\s«"“]+|[\s»"”.!?]+$/g, '');
  function actPhrase(raw) {
    let s = quote(raw).trim(); s = s.replace(/^(je |j')/i, '').replace(/^(vais |veux |voudrais |essaie de |tente de |essaye de )/i, '');
    return s.charAt(0).toLowerCase() + s.slice(1);
  }

  /* ----- Combat ----- */
  function inCombat(S, t) {
    if (/\b(fuis|fuir|cours|retraite|abandonne|recule)\b/.test(t)) return A.C.act(S, 'flee');
    if (/\b(garde|protege|bloque|pare|defend|me couvre)\b/.test(t)) return A.C.act(S, 'guard');
    if (/\b(bete|biju|manteau|puise|libere)\b/.test(t) && S.pc.jin) return A.C.act(S, 'bij');
    const it = findItem(S, t); if (it && ['bandage', 'onguent', 'pilule'].indexOf(it) >= 0) return A.C.act(S, 'item:' + it);
    const te = findTech(S, t); if (te) return A.C.act(S, 'tech:' + te);
    if (/\b(rends toi|reddition|pitie|arrete|assez|discute|parle)\b/.test(t) && S.cb.foe.hp < S.cb.foe.hpMax * 0.4) return A.C.act(S, 'talk');
    return A.C.act(S, 'atk');
  }

  /* ----- Événement en cours : choisit l'option la plus proche ----- */
  function inEvent(S, t, raw) {
    const ch = S.ev.choices || []; let best = -1, sc = 0;
    const words = t.split(' ').filter((w) => w.length > 3);
    ch.forEach((c, i) => { const hay = N(c.l); let s = 0; words.forEach((w) => { if (hay.indexOf(w) >= 0) s += w.length; }); if (s > sc) { sc = s; best = i; } });
    const num = t.match(/\b([1-9])\b/); if (best < 0 && num && ch[+num[1] - 1]) best = +num[1] - 1;
    if (best >= 0) return A.EV.choose(S, best);
    E.sys(S, 'Une situation est en cours. Choisis l’une des options, ou précise ton idée avec les mots de l’une d’elles.');
  }

  /* ----- Dialogue ----- */
  function inDialogue(S, t, raw) {
    const n = S.npcs[S.scene.talk], c = A.N.ctx(S, n);
    const eff = (d) => { n.disp = A.clamp(n.disp + d, -100, 100); };
    if (has(t, KW.bye) && !has(t, /\b(qui|que|comment|ou)\b/)) return E.leave(S);
    if (A.L && A.L.free && A.L.free(S, n, t)) return;
    if (/\b(vais|aller|va|pars|retourne|rends|rejoins|file|quitte)\b/.test(t) && (findPlace(S, t) || findVillage(t)) && !/\b(qui|que|comment|pourquoi)\b/.test(t)) { E.leave(S); return freeMode(S, t, raw); }
    if (has(t, KW.insult)) { eff(-12); E.narr(S, A.npcSays(S, n, 'insulte'), 'dial'); if (n.disp < -35 && (n.role === 'ninja' || n.role === 'garde')) E.narr(S, [A.say('<npc.nom> serra les poings. « Dehors. Maintenant. »', c)]); return E.advance(S, 0.1); }
    if (has(t, KW.threat)) { const r = E.rollCheck(S, A.chance(0.5) ? 'charisme' : 'force', 11 + (n.lvl || 1)); eff(r.ok ? -6 : -16); E.narr(S, A.npcSays(S, n, 'menace'), 'dial'); if (r.ok && A.chance(0.5)) { E.narr(S, [A.say('Sous la pression, <npc.nom> lâcha un détail qu’il aurait préféré garder.', c)].concat(A.npcSays(S, n, 'rumeur.' + (A.banks['dial.rumeur.' + n.village] ? n.village : 'generic')))); } else if (!r.ok) E.narr(S, [A.say('<npc.nom> ne se laissa pas impressionner.', c)]); return E.advance(S, 0.2); }
    if (has(t, KW.compliment)) { eff(4); E.narr(S, A.npcSays(S, n, 'compliment'), 'dial'); return E.advance(S, 0.1); }
    if (has(t, KW.joke)) { const r = E.rollCheck(S, 'charisme', 10); eff(r.ok ? 6 : -3); E.narr(S, A.npcSays(S, n, 'blague'), 'dial'); return E.advance(S, 0.2); }
    if (has(t, KW.offer) && S.pc.ryo >= 20) return E.act(S, { t: 'gift' });
    if (has(t, KW.fight)) return A.C.start(S, { npcId: n.id, provoke: true });
    if (has(t, KW.train_with)) return E.act(S, { t: 'npc_train' });
    if (has(t, /\b(mission|travail|engage|contrat)\b/) && n.role !== 'enfant') return E.act(S, { t: 'npc_job' });
    if (has(t, /\b(vends?|marchandise|acheter|boutique|j'achete)\b/) && n.role === 'marchand') return E.act(S, { t: 'menu_shop' });
    if (has(t, /\b(rumeur|nouvelles|ragot|potins?|se dit|on dit)\b/)) return E.topic(S, 'rumeur');
    if (has(t, /\b(conseil|que ferais tu|avis)\b/)) return E.topic(S, 'conseil');
    if (has(t, /\b(qui es tu|que fais tu|ton metier|ton travail|tu fais quoi)\b/)) return E.topic(S, 'role');
    if (has(t, KW.ask) || t.split(' ').length > 3) { const e = findCodex(S, t); if (e) return E.ask(S, e.id); }
    if (has(t, KW.ask)) { E.narr(S, A.npcSays(S, n, 'question'), 'dial'); return E.advance(S, 0.2); }
    if (has(t, KW.hello)) { eff(1); E.narr(S, A.npcSays(S, n, 'salut'), 'dial'); return E.advance(S, 0.1); }
    eff(0); E.narr(S, A.npcSays(S, n, 'defaut'), 'dial'); E.advance(S, 0.1);
  }

  /* ----- Mode libre ----- */
  function improvise(S, t, raw) {
    let st = null; for (const [s, re] of IMPRO) if (re.test(t)) { st = s; break; }
    const act = actPhrase(raw), c = A.ctx(S, { act, tag: A.pick(E.here(S).tags || ['sobre']) });
    if (!st) { E.narr(S, [A.say('#imp.neutre#', c), A.say('#sens.' + c.tag + '#', c)]); E.advance(S, 0.3); return; }
    const dc = 9 + Math.min(6, (S.pc.rankIdx || 0) + (/\b(difficile|dangereux|interdit|enorme|immense|garde|tour|mur|seul contre)\b/.test(t) ? 3 : 0));
    const r = E.rollCheck(S, st, dc);
    E.push(S, 'roll', (r.ok ? '✔ ' : '✘ ') + A.STAT_NAME[st] + ' : ' + r.total + ' contre ' + dc);
    E.narr(S, [A.say('#imp.' + (r.ok ? 'ok.' : 'ko.') + st + '#', c)]);
    if (r.ok) E.gainXp(S, 2 + Math.floor(dc / 5)); else E.applyFx(S, { fat: 4, stress: 2 });
    E.advance(S, 0.4);
    if (r.ok && A.chance(0.15)) E.maybeEvent(S, 'explore');
  }

  E.free = function (S, raw) {
    raw = String(raw || '').trim(); if (!raw) return false;
    E.push(S, 'pc', raw);
    const t = N(raw);
    S.updated = Date.now();
    if (S.mode === 'combat') inCombat(S, t); else if (S.mode === 'event') inEvent(S, t, raw); else if (S.mode === 'dialogue') inDialogue(S, t, raw);
    else freeMode(S, t, raw);
    E.afterAction(S); E.choices(S); return true;
  };

  function freeMode(S, t, raw) {
    const pc = S.pc;
    if (S.menu) S.menu = null;
    const npc = findNpc(S, t);
    // lieu, village
    if (/\b(va|vais|aller|rends|rejoins|retourne|entre|monte|descends|me dirige|direction|marche vers|file|pars pour|vers)\b/.test(t) || /^ (a|au|aux|dans|chez) /.test(t)) {
      const vv = findVillage(t);
      if (vv && vv !== S.loc.village) return E.travel(S, vv);
      const p = findPlace(S, t); if (p && p[0] !== S.loc.place) return E.move(S, p[0]);
      if (p) return E.narr(S, [A.say('<nom> était déjà là.', A.ctx(S))]);
    }
    // ---- monde ouvert : terres sauvages, postes, statut, équipe ----
    const WD = A.W;
    if (WD) {
      const wild = A.isWild(S);
      if (/\b(terres sauvages|hors des murs|hors du village|quitte le village|sors du village|sors des murs|en pleine nature|dans la nature)\b/.test(t) || (!wild && /\b(vais|pars|part|file|m enfonce|marche) (dans|vers|jusqu a) (la |les |le |l )?(foret|campagne|montagne|desert|marais|plaine|falaise|cote)\b/.test(t))) {
        if (wild) return E.act(S, { t: 'w_deeper' }); const ws = WD.wildSpots(S); return ws.length ? E.act(S, { t: 'w_go', arg: A.pick(ws).id }) : undefined; }
      if (wild && /\b(camp|campe|bivouac|bivouaque|feu de camp)\b/.test(t)) return E.act(S, { t: 'w_camp' });
      if (wild && /\b(chasse|chasser|gibier|piege)\b/.test(t)) return E.act(S, { t: 'w_hunt' });
      if (wild && /\b(rentre|retourne|reviens|regagne)\b/.test(t)) return E.act(S, { t: 'w_home' });
      if (/\b(deserte|deserter|brise mon serment|abandonne le village|trahis le village)\b/.test(t) && pc.rankIdx >= 1) { S.menu = null; return E.act(S, { t: 'w_st', arg: 'desert' }); }
      if (/\b(quitte le service|rends mon bandeau|rendre mon bandeau)\b/.test(t) && pc.rankIdx >= 2) { S.menu = null; return E.act(S, { t: 'w_st', arg: 'ronin' }); }
      if (/\b(prends mon service|prendre mon service|je vais travailler|a mon poste|mon service)\b/.test(t) && S.w && S.w.post) { S.menu = null; return E.act(S, { t: 'w_serve' }); }
      if (/\b(postule|un poste|devenir (garde|medecin|instructeur|espion|artisan|anbu)|rejoindre l anbu)\b/.test(t)) return E.act(S, { t: 'w_post' });
      if (/\b(mon equipe|mon sensei|former une equipe)\b/.test(t) && pc.rankIdx >= 2) return E.act(S, { t: 'w_team' });
      if (/\b(mes eleves|prendre un eleve|enseigne)\b/.test(t) && pc.rankIdx >= 5) return E.act(S, { t: 'w_students' });
      if (/\b(examen des chunin|passer l examen|examen chunin)\b/.test(t)) return E.act(S, { t: 'w_exam' });
      if (/\b(contrat|courtier|travail libre)\b/.test(t)) return E.act(S, { t: 'w_broker' });
      if (/\b(nouvelles du monde|situation politique|tensions entre villages|ou en est la guerre)\b/.test(t)) { const n = S.w && S.w.news.slice(0, 3); return E.narr(S, [n && n.length ? 'Les nouvelles qui circulent : ' + n.map((x) => x.t).join(' ') : 'Rien de notable ne circule en ce moment.']); }
    }
    if (/\b(parle|discute|salue|aborde|interpelle|accoste|demande a|dis a|questionne)\b/.test(t) || (npc && !/\b(attaque|frappe|vole|tue)\b/.test(t) && t.split(' ').length < 6)) {
      const n = npc || (S.scene.npcs.length ? S.npcs[S.scene.npcs[0]] : null);
      if (n) { E.talkTo(S, n.id); if (/\b(qui|que|comment|pourquoi|ou|quand|rumeur|conseil)\b/.test(t) && t.split(' ').length > 3) inDialogue(S, t, raw); return; }
      return E.narr(S, [A.say('Personne n’était là pour répondre. <nom> n’entendit que l’écho de sa propre voix.', A.ctx(S))]);
    }
    if (has(t, KW.mission)) return E.act(S, { t: 'menu_missions' });
    if (has(t, KW.fight) && npc) { if (S.scene.talk !== npc.id) S.scene.talk = npc.id; return A.C.start(S, { npcId: npc.id, provoke: true }); }
    if (has(t, KW.spar) || (has(t, KW.fight) && /\b(entrainement|spar)\b/.test(t))) return A.C.start(S, { spar: true });
    if (has(t, KW.steal) && npc) return stealFrom(S, npc);
    if (has(t, KW.spy)) return spyOn(S, npc);
    if (has(t, KW.bijuu) && pc.jin) return E.act(S, { t: 'bijuu' });
    if (/\b(specialite|pratique|travaille ma voie)\b/.test(t) && pc.specs && pc.specs.length) return E.act(S, { t: 'spec_menu' });
    if (/\b(attends|attendre|patiente|laisse passer le temps|passe le temps)\b/.test(t)) return E.act(S, { t: 'menu_time' });
    if (/\b(dors|dormir|me couche|va me coucher|passe la nuit)\b/.test(t)) return E.act(S, { t: 'sleep' });
    if (has(t, KW.rest)) return E.rest(S, 3);
    if (has(t, KW.eat)) { const it = findItem(S, t) || ['onigiri', 'ration', 'the'].find((i) => pc.inv[i]); if (it) return E.useItem(S, it); return E.narr(S, [A.say('<nom> n’avait rien à manger sur lui. Un peu de marche aux étals, peut-être.', A.ctx(S))]); }
    const it = findItem(S, t); if (it && /\b(utilise|prends|prend|applique|avale|bois|sers)\b/.test(t)) return E.useItem(S, it);
    if (has(t, KW.shop)) return E.act(S, { t: 'menu_shop' });
    if (has(t, KW.train)) { const stat = A.STAT_IDS.find((s) => t.indexOf(' ' + A.deaccent(A.STAT_NAME[s]).replace(/ .*/, '').slice(0, 5)) >= 0) || pc.focus || A.pick(A.STAT_IDS); return E.train(S, stat); }
    if (has(t, KW.meditate)) return E.meditate(S);
    if (has(t, KW.study) && !/\bpoint\b/.test(t)) { const e = findCodex(S, t); if (e && S.codex[e.id]) return E.narr(S, ['**' + e.titre + '** — ' + e.texte]); return /archives|bibliotheque/.test(t) ? E.archives(S) : E.study(S); }
    if (has(t, KW.forage)) return E.forage(S);
    if (has(t, KW.work)) return E.work(S);
    if (has(t, KW.gossip)) return E.gossip(S);
    if (has(t, KW.explore)) return E.explore(S);
    if (has(t, KW.observe)) return E.observe(S);
    const te = findTech(S, t);
    if (te && !/\b(contre|sur lui|sur elle)\b/.test(t)) { const T = A.TECH[te]; pc.chakra = Math.max(0, pc.chakra - 3); E.narr(S, [A.say('<nom> enchaîna les mudrās et exécuta **' + T.nom + '**, à vide, pour sentir le geste. ' + (T.art ? '*' + T.art + '*' : ''), A.ctx(S))]); E.gainXp(S, 1); E.advance(S, 0.3); return; }
    if (has(t, KW.hello) && S.scene.npcs.length) return E.talkTo(S, S.scene.npcs[0]);
    // Questions sur le monde : codex connu
    if (has(t, KW.ask) || /\b(sais je|que sais|souviens)\b/.test(t)) {
      const e = findCodex(S, t);
      if (e) { if (S.codex[e.id]) { E.narr(S, [A.say('<nom> fouilla sa mémoire. *' + e.titre + '.*', A.ctx(S)), e.texte]); return E.advance(S, 0.1); } return E.narr(S, [A.say('<nom> eut beau chercher : il ne savait là-dessus que des bribes. Quelqu’un, quelque part, pourrait en dire davantage.', A.ctx(S))]); }
    }
    if (npc) return E.talkTo(S, npc.id);
    improvise(S, t, raw);
  }

  function stealFrom(S, n) {
    const r = E.rollCheck(S, 'vitesse', 11 + (n.lvl || 1));
    if (r.ok) { const g = A.int(15, 60) + (n.role === 'marchand' ? 40 : 0); E.narr(S, [A.say('Un geste preste, discret : la bourse de <npc.nom> changea de poche sans un bruit.', A.ctx(S, { npc: n }))]); E.applyFx(S, { ryo: g, xp: 3, stress: 3 }); E.sys(S, '[+' + g + ' ryō]'); E.advance(S, 0.2); }
    else { n.disp = A.clamp(n.disp - 35, -100, 100); E.narr(S, [A.say('Trop lent. <npc.nom> saisit le poignet de <nom>. « Tu croyais que je ne sentirais rien ? » Les regards se tournèrent, et plus personne ne souriait.', A.ctx(S, { npc: n }))]); E.applyFx(S, { stress: 6, rep: {} }); if (n.role === 'garde' || n.role === 'ninja') { S.scene.talk = n.id; A.C.start(S, { npcId: n.id, provoke: true }); } }
  }
  function spyOn(S, n) {
    const r = E.rollCheck(S, 'perception', 12);
    E.advance(S, 1);
    if (r.ok) { E.narr(S, [A.say('Caché dans l’ombre, <nom> surprit des bribes de conversation, assez pour en tirer quelque chose.', A.ctx(S))].concat(A.villageRumeur ? [A.villageRumeur(S)] : [])); E.gainXp(S, 4); }
    else E.narr(S, [A.say('<nom> fut presque démasqué<e>. On regarda dans sa direction, puis ailleurs : cette fois, ça passait.', A.ctx(S))]);
  }
})();
