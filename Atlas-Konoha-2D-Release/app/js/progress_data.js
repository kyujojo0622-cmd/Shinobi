/* Atlas GM FR — Catalogue des voies de progression (techniques de paliers + conditions).
   Les chiffres de grade : 0 Académie · 1 Apprenti · 2 Genin · 3 Genin conf. · 4 Tokubetsu Chûnin · 5 Chûnin · 6 Chûnin conf. · 7 Tokubetsu Jônin · 8 Jônin · 9 Commandant. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, P = A.PRG, t = A.defTech;
  const has = (a, x) => (a || []).indexOf(x) >= 0;
  const abs = (S) => S.world.year * 360 + S.world.day;

  /* ---------- Techniques de paliers ---------- */
  const I = { innate: 1 };
  const T = (id, nom, art, rang, type, fx, o) => t(id, nom, art, rang, type, fx, Object.assign({}, o || {}));
  // Dôjutsu
  T('mangekyo', 'Mangekyō Sharingan', 'Dôjutsu', 'A', 'buff', 'laissa s’ouvrir le motif noir et rouge, et le monde se plia au regard', Object.assign({ prg: 'sharingan', vis: 4, cout: 10, desc: 'Le Sharingan accompli : force et lecture accrues. Chaque emploi use la vue.' }, I));
  T('tsukuyomi', 'Tsukuyomi', 'Genjutsu', 'A', 'gen', 'plongea son regard dans celui de l’adversaire : un monde où il décidait de tout, même du temps', Object.assign({ prg: 'sharingan', sp: 'tsuku', vis: 8, cout: 24, st: { k: 'peur', n: 2, p: 0.95 }, desc: 'Genjutsu absolu : étourdit, terrifie, blesse. Use la vue.' }, I));
  T('amaterasu', 'Amaterasu', 'Dôjutsu', 'S', 'atk', 'fit saigner son œil et jaillir des flammes noires qui ne s’éteignent pas', Object.assign({ prg: 'sharingan', sp: 'amat', vis: 10, cout: 30, pow: 30, desc: 'Flammes noires inextinguibles : brûlure longue. Use la vue.' }, I));
  T('susanoo', 'Susanoo', 'Dôjutsu', 'S', 'buff', 'fit lever, autour de lui, un colosse de chakra à son image', Object.assign({ prg: 'sharingan', sp: 'susa', vis: 6, cout: 30, desc: 'Armure de chakra géante : protège et frappe plus fort. Use la vue.' }, I));
  T('kamui', 'Kamui', 'Dôjutsu', 'A', 'def', 'plia l’espace autour de lui, son corps glissant hors de portée', Object.assign({ prg: 'sharingan', sp: 'kamui', vis: 6, cout: 22, desc: 'Esquive totale du prochain coup, vitesse accrue. Use la vue.' }, I));
  T('izanagi', 'Izanagi', 'Hijutsu', 'S', 'heal', 'paya un œil pour réécrire ce qui venait d’arriver', Object.assign({ prg: 'sharingan', sp: 'izanagi', heal: 0, cout: 30, desc: 'Annule la défaite : PV restaurés, un seul usage par vie, un œil perdu.' }, I));
  T('shinra_tensei', 'Shinra Tensei', 'Dôjutsu', 'S', 'atk', 'tendit la paume : la gravité elle-même reflua', Object.assign({ prg: 'rinnegan', sp: 'push', pow: 40, cout: 40, desc: 'Répulsion absolue : dégâts et étourdissement.' }, I));
  T('bansho_tenin', 'Bansho Ten’in', 'Dôjutsu', 'A', 'debuff', 'attira l’adversaire à lui, comme au bout d’un fil invisible', Object.assign({ prg: 'rinnegan', sp: 'pull', cout: 24, desc: 'Attire, entrave et marque l’adversaire.' }, I));
  T('preta_absorb', 'Voie des Pretas', 'Dôjutsu', 'A', 'def', 'ouvrit la main : les techniques ennemies s’y éteignirent', Object.assign({ prg: 'rinnegan', sp: 'absorb', cout: 20, desc: 'Absorbe les deux prochaines attaques et en tire du chakra.' }, I));
  T('chibaku_tensei', 'Chibaku Tensei', 'Dôjutsu', 'S', 'atk', 'fit s’élever la terre en un astre sombre qui emprisonna l’adversaire', Object.assign({ prg: 'rinnegan', sp: 'chibaku', pow: 36, cout: 50, desc: 'Emprisonne l’adversaire dans la roche : entrave longue.' }, I));
  // Byakugan
  T('hakke_kuhekisho', 'Hakke Kûhekishô', 'Taijutsu', 'A', 'def', 'fit tourner ses paumes en un mur d’air comprimé', { prg: 'byakugan', sp: 'wall', cout: 18, desc: 'Un mur de paumes : le prochain coup est renvoyé.' });
  T('hakke_128', 'Hakke Hyaku Nijûhachi Shô', 'Taijutsu', 'S', 'atk', 'frappa cent vingt-huit fois, chaque paume fermant un tenketsu', { prg: 'byakugan', sp: 'blockck', pow: 58, cout: 34, desc: 'Cent vingt-huit frappes : dégâts énormes, chakra adverse bloqué.' });
  // Ermite & bête
  T('ermite_sens', 'Perception de la nature', 'Senjutsu', 'A', 'buff', 'laissa la nature entière lui souffler où chacun se trouvait', { prg: 'ermite', sp: 'mark', cout: 14, desc: 'Perçoit tout alentour : l’adversaire est marqué, tes coups portent.' });
  T('ermite_biju', 'Mode Ermite Bijû', 'Senjutsu', 'S', 'buff', 'mêla l’énergie de la nature au chakra de la bête, calmement', { prg: 'ermite', sp: 'bijumode', cout: 36, desc: 'Ermite et bête réunis : force, régénération, aucune rage.' });
  T('biju_mode', 'Mode Bijû', 'Jinchûriki', 'S', 'buff', 'laissa le chakra de la bête monter sans plus la combattre', { prg: 'jin', sp: 'bijumode', cout: 30, desc: 'Le chakra de la bête obéit : force, soin, rage maîtrisée.' });
  T('biju_union', 'Union totale', 'Jinchûriki', 'S', 'buff', 'se tint côte à côte avec la bête : l’or et la lumière les enveloppèrent', { prg: 'jin', sp: 'bijuunion', cout: 30, desc: 'Le sommet du lien : force, vitesse, soin, chakra.' });
  // Signatures : la maîtrise
  const MASTER = {
    eclair_dieu: ['ed_champ', 'Éclair-Dieu : Champ de marques', 'S', 'atk', 'sema le champ de bataille de marques, apparaissant partout à la fois', 'double', 'Deux coups d’affilée, impossibles à suivre.'],
    lame_brume: ['lb_assassin', 'Assassinat dans la brume', 'S', 'atk', 'disparut dans la brume, et la lame sortit de nulle part', 'pierce', 'Ignore la garde.'],
    marionnettiste: ['mr_cent', 'Cent marionnettes', 'S', 'atk', 'fit se lever cent pantins aux fils de chakra', 'double', 'Deux coups d’affilée.'],
    coeurs_multiples: ['cm_cinq', 'Éveil des cinq cœurs', 'S', 'buff', 'laissa ses cinq cœurs battre ensemble', 'regen', 'Régénération et force accrues.'],
    art_explosif: ['ae_karura', 'C4 : Karura', 'S', 'atk', 'lâcha une œuvre d’art qui n’avait plus rien de discret', 'gamble', 'Dégâts très variables, parfois colossaux.'],
    armure_foudre: ['af_complete', 'Armure de foudre complète', 'S', 'buff', 'revêtit une armure de foudre qui hurlait', 'haste', 'Vitesse accrue, force accrue.'],
    pluie_sans_fin: ['ps_averse', 'Averse sans fin', 'S', 'debuff', 'fit tomber une pluie qui n’avait pas l’intention de s’arrêter', 'bind', 'Entrave l’adversaire.'],
    venin_mante: ['vm_mille', 'Mille poisons', 'S', 'debuff', 'infusa le moindre souffle de mille poisons', 'poisonx', 'Empoisonne gravement.'],
    fontaine_vive: ['fv_eau', 'Eau de vie', 'S', 'heal', 'laissa jaillir l’eau de vie, claire et chaude', 'cleanse', 'Soigne gravement et purifie.'],
    souffle_boreal: ['sb_monde', 'Monde de glace', 'S', 'debuff', 'figea le monde dans une nuit de givre', 'bind', 'Entrave l’adversaire.']
  };
  Object.keys(MASTER).forEach((sp) => { const m = MASTER[sp]; T(m[0], m[1], 'Hijutsu', m[2], m[3], m[4], { prg: 'signature', sp: m[5], heal: m[3] === 'heal' ? 60 : undefined, desc: m[6] }); });
  // Mokuton, sakin
  T('mk_dragon', 'Mokuton : Dragon de bois', 'Mokuton', 'A', 'atk', 'fit jaillir un dragon de bois qui se cabra', { prg: 'mokuton', sp: 'double', desc: 'Deux coups d’affilée.' });
  T('mk_ange', 'Mokuton : Shin Sûsenju', 'Mokuton', 'S', 'atk', 'fit surgir un colosse de bois aux mille bras', { prg: 'mokuton', sp: 'bind', pow: 66, cout: 46, desc: 'Mille bras : dégâts énormes et entrave. Nécessite la nature.' });
  T('sk_armure', 'Sakin : Armure d’or', 'Jishaku', 'A', 'def', 'se recouvrit de poussière d’or durcie', { prg: 'sakin', sp: 'gold', desc: 'Absorbe plusieurs coups et renforce l’attaque.' });
  T('sk_mer', 'Sakin : Mer d’or', 'Jishaku', 'S', 'atk', 'déferla en une mer d’or sur le champ de bataille', { prg: 'sakin', sp: 'bind', pow: 62, cout: 40, desc: 'Écrasante : dégâts et entrave.' });
  // Natures fusionnées
  const FUS = [
    { k: ['katon', 'doton'], nom: 'Yôton', lore: 'la Lave, née du feu et de la terre, la nature de ceux qui font fondre la pierre', t1: ['yo_pluie', 'Yôton : Pluie de lave', 'atk', 'brulure', 'cracha une pluie de lave'], t2: ['yo_coulee', 'Yôton : Coulée de magma', 'atk', 'burn', 'fit ruisseler un fleuve de magma'] },
    { k: ['katon', 'suiton'], nom: 'Futton', lore: 'l’Ébullition, feu et eau ensemble, une vapeur qui dissout tout', t1: ['fu_brume', 'Futton : Brume d’ébullition', 'atk', 'brulure', 'exhala une brume brûlante'], t2: ['fu_vague', 'Futton : Vague de fonte', 'atk', 'burn', 'souleva une vague à la fois claire et corrosive'] },
    { k: ['katon', 'futon'], nom: 'Shakuton', lore: 'la Calcination, feu et vent mêlés en une chaleur sèche qui consume', t1: ['sh_halo', 'Shakuton : Halo de chaleur', 'atk', 'brulure', 'fit naître un halo de chaleur blanche'], t2: ['sh_declin', 'Shakuton : Déclin des flammes', 'atk', 'burn', 'fit s’abattre un soleil minuscule'] },
    { k: ['suiton', 'futon'], nom: 'Hyôton', lore: 'la Glace, eau et vent, la nature de ceux qui gèlent jusqu’au souffle', t1: ['hy_givre', 'Hyôton : Givre mordant', 'debuff', 'slow', 'laissa un givre mordant courir sur le sol'], t2: ['hy_tempete', 'Hyôton : Tempête de glace', 'atk', 'bind', 'déchaîna une tempête de glace'] },
    { k: ['suiton', 'raiton'], nom: 'Ranton', lore: 'l’Orage, eau et foudre, une nature rare qui frappe d’en haut', t1: ['ra_nuage', 'Ranton : Nuage d’orage', 'atk', 'stun', 'fit se condenser un nuage sombre qui gronda'], t2: ['ra_laser', 'Ranton : Rayon d’orage', 'atk', 'pierce', 'tira un rayon tout droit hors des nuages'] },
    { k: ['futon', 'doton'], nom: 'Jiton', lore: 'le Magnétisme, vent et terre, la nature de ceux qui font obéir le fer', t1: ['ji_aimant', 'Jiton : Piège magnétique', 'debuff', 'bind', 'attira à lui tout ce qui portait du fer'], t2: ['ji_sable', 'Jiton : Cyclone de limaille', 'atk', 'double', 'souleva un cyclone de limaille'] },
    { k: ['raiton', 'doton'], nom: 'Bakuton', lore: 'l’Explosion, foudre et terre, l’art de faire éclater l’air même', t1: ['ba_charge', 'Bakuton : Charge d’explosion', 'atk', 'stun', 'plaça une charge qui éclata à retardement'], t2: ['ba_detonation', 'Bakuton : Détonation', 'atk', 'gamble', 'provoqua une détonation qui fit trembler la rue'] }
  ];
  FUS.forEach((f) => ['t1', 't2'].forEach((k, i) => {
    const d = f[k], o = { prg: 'fusion', desc: f.nom + ' — ' + (i ? 'technique avancée.' : 'première technique.') };
    if (d[3] === 'brulure') o.st = { k: 'brulure', n: 3, p: 0.45 }; else o.sp = d[3];
    T(d[0], d[1], f.nom, i ? 'A' : 'B', d[2], d[4], o);
  }));
  P.FUS = FUS;
  P.fusOf = (pc) => FUS.find((f) => has(pc.aff, f.k[0]) && has(pc.aff, f.k[1])) || null;
  // Sceaux, médecine, créations
  T('hakke_fuin', 'Hakke Fûin', 'Fûinjutsu', 'A', 'debuff', 'imprima sur le ventre de l’adversaire le sceau des huit trigrammes', { prg: 'fuin', sp: 'sealfix', cout: 24, desc: 'Entrave et affaiblit ; apaise la bête que tu portes.' });
  T('sceau_quatre', 'Sceau des quatre symboles', 'Fûinjutsu', 'S', 'debuff', 'referma les quatre symboles en un sceau maître', { prg: 'fuin', sp: 'seal4', cout: 38, desc: 'Entrave, affaiblit et bloque le chakra.' });
  T('shiki_fujin', 'Shiki Fûjin (Dieu de la mort)', 'Fûinjutsu', 'S', 'atk', 'invoqua le Dieu de la mort et lui offrit ce qu’il demandait', { prg: 'fuin', sp: 'reaper', pow: 40, cout: 34, desc: 'Interdit : arrache l’âme de l’adversaire. Le prix est ton âme (ou ta vie).' });
  T('force_monstre', 'Force monstrueuse', 'Iryô', 'A', 'atk', 'concentra son chakra dans son poing, avec une précision de scalpel', { prg: 'iryo', sp: 'pierce', pow: 50, cout: 26, desc: 'Un coup de chakra précis qui ignore la garde.' });
  T('byakugo', 'Sceau des Cent (Byakugô)', 'Iryô', 'S', 'heal', 'laissa le losange de son front se déployer, rendant d’un coup des années de chakra retenu', { prg: 'iryo', sp: 'byakugo', heal: 0, cout: 20, desc: 'Utilise la réserve stockée : soin quasi total et régénération.' });
  T('rasengan', 'Rasengan', 'Ninjutsu', 'A', 'atk', 'tourna dans sa paume une sphère de chakra qui hurlait', { prg: 'rasengan', st: { k: 'etourdi', n: 1, p: 0.4 }, desc: 'Sphère tournoyante : dégâts importants, peut étourdir.' });
  T('rasenshuriken', 'Fûton : Rasen-Shuriken', 'Fûton', 'S', 'atk', 'lança une sphère de vent à la lame infinie, sans espoir de la retenir longtemps', { prg: 'rasengan', sp: 'bleed', pow: 70, cout: 44, desc: 'La sphère devient lame : dégâts énormes, saignement.' });
  T('chidori', 'Chidori', 'Raiton', 'A', 'atk', 'fit crier sa main de mille oiseaux de foudre, et fonça', { prg: 'chidori', sp: 'pierce', blind: 1, desc: 'Fonce, transperce. Dangereux sans yeux pour suivre le geste.' });
  T('chidori_nagashi', 'Chidori Nagashi', 'Raiton', 'B', 'debuff', 'lâcha un courant de foudre qui le parcourut comme un fil', { prg: 'chidori', sp: 'stun', desc: 'Décharge qui étourdit.' });
  T('raikiri', 'Raikiri', 'Raiton', 'S', 'atk', 'trancha l’éclair lui-même, mille oiseaux se changeant en lame', { prg: 'chidori', sp: 'pierce', pow: 66, blind: 1, cout: 36, desc: 'La foudre tranche. Il faut des yeux capables de la suivre.' });
  T('juin_1', 'Sceau maudit : premier état', 'Juinjutsu', 'A', 'buff', 'laissa les flammes noires courir sous sa peau', Object.assign({ prg: 'juin', sp: 'curse1', cout: 8, desc: 'Force accrue ; le sceau pèse sur l’esprit (stress).' }, I));
  T('juin_2', 'Sceau maudit : second état', 'Juinjutsu', 'S', 'buff', 'laissa le sceau le changer, un peu plus que prévu', Object.assign({ prg: 'juin', sp: 'curse2', cout: 12, desc: 'Puissance considérable ; stress et fatigue importants.' }, I));
  // Huit Portes
  P.GATES = [
    { n: 'Kaimon', f: 'de l’Ouverture', atk: 0.25, cost: 0, txt: 'La Porte de l’Ouverture cède : les muscles cessent de se retenir.' },
    { n: 'Kyûmon', f: 'de la Guérison', atk: 0.4, cost: 0.03, txt: 'La Porte de la Guérison s’ouvre : le sang afflue, la peau rougit.' },
    { n: 'Seimon', f: 'de la Vie', atk: 0.55, cost: 0.05, haste: 1, txt: 'La Porte de la Vie : la peau tourne au vert, le souffle devient gronde.' },
    { n: 'Shômon', f: 'de la Douleur', atk: 0.7, cost: 0.07, haste: 1, txt: 'La Porte de la Douleur : chaque geste est un cri retenu.' },
    { n: 'Tômon', f: 'de la Limite', atk: 0.9, cost: 0.1, haste: 1, guard: 1, txt: 'La Porte de la Limite : le corps ne connaît plus de frein.' },
    { n: 'Keimon', f: 'de la Vue', atk: 1.15, cost: 0.14, haste: 1, guard: 2, txt: 'La Porte de la Vue : une vapeur bleue enveloppe le corps, les coups tonnent.' },
    { n: 'Kyômon', f: 'de la Merveille', atk: 1.5, cost: 0.2, haste: 1, guard: 2, txt: 'La Porte de la Merveille : tu n’es plus qu’un trait de lumière.' },
    { n: 'Shimon', f: 'de la Mort', atk: 2.2, cost: 0, txt: 'La Porte de la Mort s’ouvre : plus rien ne retient quoi que ce soit.' }
  ];
  P.GATES.forEach((g, i) => T('porte_' + (i + 1), 'Porte ' + g.f + ' (' + g.n + ')', 'Taijutsu', i >= 6 ? 'S' : i >= 3 ? 'A' : 'B', 'buff', 'brisa la ' + g.n + ', porte ' + g.f, Object.assign({ prg: 'hachimon', sp: 'gate', gate: i + 1, cout: 0, desc: 'Ouvre ' + (i + 1) + ' porte' + (i ? 's' : '') + ' : force considérable' + (i >= 4 ? ', séquelles durables' : '') + (i === 7 ? ', mort assurée' : '') + '.' }, I)));
  // ajustements de techniques déjà existantes
  ['sharingan', 'genjutsu_sharingan', 'sharingan_copie'].forEach((id) => { if (A.TECH[id]) A.TECH[id].prg = 'sharingan'; });
  if (A.TECH.sharingan_copie) A.TECH.sharingan_copie.sp = 'copy';
  Object.keys(A.TECH).forEach((id) => { if (/^s_.*_mode$/.test(id) || id === 'ermite_desert' || id === 'ermite_salamandre' || id === 'ermite_abeille') A.TECH[id].sage = 1; });

  /* ---------- Les voies ---------- */
  const D = P.def;
  const pcHas = (pc, sp) => has(pc.specs, sp);
  const sigSpec = (pc) => (pc.specs || []).find((s) => A.SPECS[s] && A.SPECS[s].kind === 'signature') || null;
  const R = (rank) => ({ rank });
  const sh = (pc) => P.st(pc, 'sharingan');

  D({
    id: 'sharingan', nom: 'Sharingan', icon: '👁', grp: 'Dôjutsu', bank: 'dojutsu', place: P.PLACES.dojo, strict: true, secret: true,
    own: { sharingan: 1, genjutsu_sharingan: 2, sharingan_copie: 3 },
    lore: 'Le Sharingan s’éveille chez les Uchiha sous le choc d’une émotion violente. Il se renforce par la pratique (un, deux, trois tomoe), puis, pour qui perd l’être qui compte le plus, devient Mangekyō. Cette puissance dévore la vue : seule la greffe des yeux d’un proche porteur du Mangekyō la rend éternelle.',
    avail: (S, pc) => pc.clan === 'uchiha' || !!P.rel(pc).oeil_sharingan,
    syncFn: (S, pc, g) => {
      const pats = g.st >= 4 ? ['mangekyo'].concat(g.pat || []) : [];
      pats.forEach((id) => { if (g.blind) { if (pc.tech[id]) { delete pc.tech[id]; const i = pc.slots.indexOf(id); if (i >= 0) pc.slots.splice(i, 1); } } else if (!pc.tech[id] && A.TECH[id]) E.addTech(pc, id, true); });
    },
    stages: [
      { nom: 'Éveil : un tomoe', how: 'shock', on: ['neardeath', 'loss', 'hardwin'], drift: 0.004, start: { rank: 2 }, need: [{ age: 7 }], grant: { tech: ['sharingan'] },
        hint: 'L’œil rouge ne s’éveille pas à la demande : il vient d’un choc (un combat où l’on frôle la mort, la perte d’un proche, une victoire arrachée).',
        lore: 'Sous un grand choc, le sang des Uchiha répond : les yeux rougissent, une virgule noire s’y inscrit.',
        narr: 'Tes yeux brûlent. Le monde se fige un instant, ralentit, puis cède : tu vois les gestes avant qu’ils naissent. Une virgule noire tourne dans chaque pupille rouge. Le Sharingan s’est éveillé.',
        rumor: '<nom>, de la famille Uchiha, aurait éveillé le Sharingan : on a vu ses yeux rougir.' },
      { nom: 'Deux tomoe', how: 'train', sessions: 9, use: ['sharingan', 'genjutsu_sharingan'], useGain: 3, start: { rank: 5 }, need: [R(2)], stat: 'perception', dc: 9,
        grant: { tech: ['genjutsu_sharingan'], mods: { crit: 0.02 } }, lore: 'Une deuxième virgule apparaît : le regard suit les mouvements les plus rapides et peut soumettre l’esprit.',
        narr: 'Une deuxième virgule se dessine : tes yeux suivent maintenant des mouvements que d’autres ne voient même pas. Le regard sait désormais prendre l’esprit des autres.' },
      { nom: 'Trois tomoe : le Sharingan complet', how: 'train', sessions: 14, use: ['sharingan', 'genjutsu_sharingan', 'sharingan_copie'], useGain: 4, start: { rank: 8 }, need: [R(5), { stat: { perception: 5 } }], stat: 'perception', dc: 11,
        grant: { tech: ['sharingan_copie'], mods: { dodge: 2 }, stat: { perception: 1 } }, lore: 'Trois tomoe : le Sharingan accompli. Il copie les gestes, lit les techniques, s’en souvient.',
        narr: 'La troisième virgule se referme : le Sharingan est complet. Tu lis les gestes et en retiens la forme ; ce que tu as vu, tu peux le refaire.',
        rumor: '<nom> aurait un Sharingan complet : trois virgules dans chaque œil, dit-on.' },
      { nom: 'Mangekyō Sharingan', how: 'shock', on: ['loss'], need: [{ track: ['sharingan', 3] }, { age: 12 }],
        hint: 'Le Mangekyō ne s’éveille que par un deuil terrible : la mort de l’être qui compte le plus (famille, couple, ami très proche).',
        lore: 'Le Mangekyō naît d’un chagrin que rien ne console. Le motif des yeux est unique ; les techniques qu’il offre aussi.',
        grant: { tech: ['mangekyo'], fn: (S, pc, g) => {
          const h = P.hash(pc.name + (pc.sur || '')); g.pat = h < 35 ? ['tsukuyomi'] : h < 70 ? ['amaterasu'] : h < 85 ? ['kamui'] : ['tsukuyomi', 'amaterasu']; g.vision = 100;
          g.pat.forEach((id) => E.addTech(pc, id, true));
        } },
        late: [{ tech: 'susanoo', rank: 7 }],
        narr: 'La douleur est là, sans fond, et dans ses profondeurs, les yeux changent : le tomoe se brise, laisse place à un motif que personne d’autre ne portera jamais. Le Mangekyō est né de ce que tu as perdu. Il te coûtera la vue.',
        rumor: 'On murmure que <nom> a perdu un être cher et que ses yeux ne sont plus tout à fait les mêmes.' },
      { nom: 'Mangekyō éternel', how: 'ritual', need: [{ track: ['sharingan', 4] }, { vision: 70 }, { fn: (S) => P.donors(S).length > 0, t: 'Les yeux d’un proche de sang porteur du Mangekyō' }, { ryo: 800 }],
        late: [{ tech: 'izanagi', need: [{ relic: 'cellules_hashirama' }] }],
        lore: 'Greffer les yeux d’un proche de sang porteur du Mangekyō : la vue est sauvée, le Mangekyō ne s’use plus. Il y a un prix : celui du donneur.',
        grant: { fn: (S, pc, g) => { g.vision = 100; g.blind = 0; delete g.izanagi; if (S) E.sys(S, '👁 Ta vue est restaurée : plus aucune usure.'); P.sync(S, pc); } },
        narr: 'Les bandages tombent. La lumière revient, nette, inépuisable. Les yeux d’un autre voient désormais à ta place : le Mangekyō éternel ne s’éteindra plus.',
        rumor: 'Une rumeur court : <nom> aurait un Mangekyō éternel.',
        rit: { place: ['maison', 'clan'], cost: { ryo: 800 }, hours: 24, noChoice: 'Aucun donneur possible : il faut un proche de sang porteur du Mangekyō (vivant, ou dont les yeux ont été conservés).',
          choose: (S, pc) => P.donors(S).map((d) => ({ arg: d.n.id + '|' + d.mode, label: d.mode === 'don' ? '🤝 ' + d.n.full + ' consent au don' : d.mode === 'vol' ? '🩸 Prendre les yeux de ' + d.n.full + ' (par la force)' : '⚰ Les yeux conservés de ' + d.n.full, hint: d.mode === 'don' ? 'Il perdra la vue ; la relation s’approfondit' : d.mode === 'vol' ? 'Un crime de famille : irréversible' : 'Héritage du clan' })),
          text: 'On te mena dans une pièce propre, sans fenêtre. Quelqu’un, très précis, ouvrit un étui.',
          run: (S, pc, arg) => {
            const [id, mode] = String(arg).split('|'), n = S.npcs[id]; if (!n) return false;
            if (mode === 'don') { n.disp = Math.min(100, (n.disp || 0) + 15); n.blind = 1; n.ms = 0; E.narr(S, [say(S, n.nom + ' te serra l’épaule : « ' + A.fr('Vois pour nous deux.') + ' »')]); }
            else if (mode === 'vol') { E.narr(S, [say(S, 'Ce que ' + n.nom + ' te regarda faire, tu ne l’oublieras pas.')]); n.eyes = 0; try { A.L.die(S, n, 'tué par ' + pc.name + ' pour ses yeux'); } catch (e) { /* rien */ } pc.stress = Math.min(100, (pc.stress || 0) + 30); pc.rep[pc.village] = (pc.rep[pc.village] || 0) - 8; }
            else { n.eyes = 0; E.narr(S, [say(S, 'Les yeux de ' + n.nom + ', gardés par le clan, ouvrent leurs paupières sur ton visage.')]); }
            return true;
          },
          fail: {} } }
    ]
  });
  function say(S, x) { return A.say(x, A.ctx(S)); }

  D({
    id: 'rinnegan', nom: 'Rinnegan', icon: '🌀', grp: 'Dôjutsu', bank: 'dojutsu', secret: true, place: P.PLACES.calme,
    lore: 'Le plus rare des yeux : l’éveil exige la puissance d’un Mangekyō éternel et la vitalité du Premier Hokage, ici celle de ses cellules. Il offre une maîtrise de la gravité, des âmes et de la mort.',
    avail: (S, pc) => sh(pc).st >= 5 || P.st(pc, 'rinnegan').st > 0,
    stages: [
      { nom: 'Éveil du Rinnegan', how: 'ritual', need: [{ track: ['sharingan', 5] }, { relic: 'cellules_hashirama' }, { age: 25 }, R(8), { stat: { volonte: 9, controle: 9 } }],
        lore: 'Greffer des cellules du Premier à des yeux qui ont tout vu : si le corps tient, le Rinnegan s’ouvre.',
        grant: { tech: ['shinra_tensei', 'bansho_tenin'] },
        narr: 'La fièvre dure cinq jours. Quand elle te lâche, les yeux sont gris, ondulés comme une eau. La gravité a perdu son pouvoir sur toi.',
        rumor: 'On dit que <nom> aurait un œil à cercles, comme dans les légendes.',
        rit: { place: P.PLACES.calme, cost: { relic: 'cellules_hashirama' }, hours: 120, stat: 'volonte', dc: 19, text: 'Les cellules furent greffées. Il n’y eut ensuite que la fièvre, la brûlure, et le silence.', fail: { hp: 0.6, stress: 35, death: 0.4, text: 'Le corps rejeta ce qu’on lui avait imposé. Ce fut très long, puis moins.' } } },
      { nom: 'Voies des Pretas', how: 'train', sessions: 20, need: [{ track: ['rinnegan', 1] }, { stat: { controle: 10 } }], stat: 'controle', dc: 12, grant: { tech: ['preta_absorb'] }, lore: 'Absorber le chakra des autres en un geste.', narr: 'Ta paume, ouverte, avale ce qu’on lui envoie : tu comprends la voie des Pretas.' },
      { nom: 'Chibaku Tensei', how: 'train', sessions: 25, need: [{ track: ['rinnegan', 2] }, R(9)], stat: 'controle', dc: 14, grant: { tech: ['chibaku_tensei'] }, lore: 'Créer un astre sombre qui emprisonne tout.', narr: 'La terre te répond. Elle se soulève, se rassemble, devient un astre. Tu sais la sceller.' }
    ]
  });

  D({
    id: 'byakugan', nom: 'Byakugan', icon: '⚪', grp: 'Dôjutsu', bank: 'dojutsu', place: P.PLACES.calme, own: { byakugan: 1 },
    lore: 'Le Byakugan des Hyûga voit à travers la matière, à trois cent soixante degrés, jusqu’aux points de chakra. Son art, le Jûken, s’affine avec l’œil.',
    avail: (S, pc) => pc.clan === 'hyuga',
    stages: [
      { nom: 'Byakugan éveillé', how: 'auto', start: { age: 4 }, need: [{ age: 4 }], grant: { tech: ['byakugan'] }, lore: 'L’œil blanc s’éveille dans l’enfance chez les Hyûga.', narr: 'Les veines se dessinent autour de tes yeux : le Byakugan est éveillé.' },
      { nom: 'Vision à 360°', how: 'train', sessions: 7, start: { rank: 3 }, need: [R(1)], stat: 'perception', dc: 9, grant: { mods: { dodge: 2, chk: { perception: 1 } } }, lore: 'Plus d’angle mort : tout ce qui bouge dans un grand rayon.', narr: 'Il n’y a plus de dos. Tu vois à tes pieds, derrière toi, au loin : tout.' },
      { nom: 'Vision des tenketsu', how: 'train', sessions: 11, start: { rank: 6 }, need: [R(3), { stat: { perception: 5 } }], stat: 'perception', dc: 10, grant: { tech: ['hakke_kuhekisho'] }, lore: 'Lire les points de chakra d’un adversaire pour frapper précisément là où cela fait mal.', narr: 'Le chakra de l’autre devient une carte lumineuse : chaque point, chaque nœud. Tu peux frapper exactement là.' },
      { nom: 'Cent vingt-huit paumes', how: 'train', sessions: 15, need: [R(7), { stat: { controle: 8 } }, { tech: 'hakke_64' }], stat: 'controle', dc: 12, grant: { tech: ['hakke_128'], mods: { crit: 0.03 } }, lore: 'Le sommet du Jûken : cent vingt-huit frappes d’affilée, chacune fermant un tenketsu.', narr: 'Tes paumes ne font plus qu’une danse : cent vingt-huit points, un seul souffle. Le poing souple n’a plus de secret pour toi.', rumor: '<nom> du clan Hyûga maîtriserait les cent vingt-huit paumes, dit-on.' }
    ]
  });

  D({
    id: 'ermite', nom: 'Voie d’ermite (Senjutsu)', icon: '🍃', grp: 'Senjutsu', bank: 'nature', place: P.PLACES.nature,
    lore: 'Le Senjutsu mêle son chakra à l’énergie de la nature. Qui s’y essaie reste immobile, longtemps ; qui rassemble trop d’énergie se change en statue. Seul un ermite accompli la porte sans risque, et la bête, si l’on est jinchûriki, peut l’y aider.',
    avail: (S, pc) => !!P.sage(pc),
    stages: [
      { nom: 'Contrat d’ermite', how: 'auto', need: [{ prog: { id: 'SAGE', min: 5 } }], lore: 'Un contrat avec les animaux sages : la porte vers le mont.', narr: 'Le contrat est signé : les ermites te reconnaissent comme élève.' },
      { nom: 'Immobilité', how: 'auto', need: [{ prog: { id: 'SAGE', min: 25 } }], grant: { mods: { chk: { volonte: 1 } } }, lore: 'Rester immobile pour que la nature accepte de te rejoindre.', narr: 'Tu sais te taire, entièrement : même les insectes finissent par t’oublier.' },
      { nom: 'Mode ermite (imparfait)', how: 'auto', need: [{ prog: { id: 'SAGE', min: 40 } }], lore: 'Rassembler l’énergie… sans bouger. Au combat, c’est un pari : trop, et la pierre te prend.', narr: 'Tu rassembles l’énergie naturelle : tu es plus fort, plus rapide, et tout près de la pétrification. Le mode ermite est à toi, avec ses risques.' },
      { nom: 'Art de l’ermite', how: 'auto', need: [{ prog: { id: 'SAGE', min: 70 } }], lore: 'Les techniques propres à ton contrat.', narr: 'Les arts de ton animal sage répondent à ta main.' },
      { nom: 'Mode ermite parfait', how: 'train', sessions: 14, need: [{ prog: { id: 'SAGE', min: 100 } }, R(7), { stat: { volonte: 8 } }], stat: 'volonte', dc: 12, grant: { tech: ['ermite_sens'], mods: { dodge: 2, chk: { perception: 2 } } }, lore: 'L’équilibre parfait : plus de pose, plus de risque, une perception qui embrasse tout.', narr: 'La nature ne te déborde plus : tu es elle, et elle est toi. Plus de risque de pierre, et une perception qui touche chaque feuille alentour.', rumor: '<nom> serait devenu un ermite accompli : rien ne le prend en défaut.' },
      { nom: 'Mode ermite et bête', how: 'ritual', need: [{ track: ['ermite', 5] }, { jin: { bond: 85, rage: 25 } }, R(8)], lore: 'Mêler l’énergie de la nature et le chakra de la bête : une alliance que peu de jinchûriki ont tentée.', grant: { tech: ['ermite_biju'] }, narr: 'La bête et la nature se rencontrent en toi et ne se battent pas. Ce n’est pas une explosion : c’est une paix.', rit: { place: P.PLACES.nature, stat: 'volonte', dc: 17, fail: { hp: 0.3, stress: 15, jin: { rage: 15, seal: -5 }, text: 'Les deux forces se heurtèrent. Il fallut longtemps pour que tu retrouves ton souffle.' } } }
    ]
  });

  D({
    id: 'jin', nom: 'Lien avec la bête', icon: '🦊', grp: 'Bête', bank: 'bete', place: P.PLACES.calme, secret: true,
    lore: 'Un jinchûriki ne maîtrise pas la bête : il apprend d’abord à lui parler, puis à lui faire confiance, et enfin à cesser de la combattre. Chaque palier réduit ce qu’elle te coûte en rage.',
    avail: (S, pc) => !!pc.jin,
    stages: [
      { nom: 'Dialogue', how: 'auto', need: [{ jin: { bond: 20, talks: 5 } }], lore: 'La bête cesse de simplement grogner.', narr: 'Pour la première fois, la bête te répond autre chose qu’un grondement.' },
      { nom: 'Manteau à plusieurs queues', how: 'auto', need: [{ jin: { bond: 50 } }], lore: 'Le chakra de la bête monte, te pénètre, mais tu tiens.', narr: 'Le chakra de la bête te recouvre sans te dévorer. Elle t’autorise davantage.' },
      { nom: 'Pacte', how: 'ritual', need: [{ jin: { bond: 65, seal: 50 } }, R(5)], lore: 'Descendre dans ton propre esprit, face à la bête, et lui demander son nom.', grant: { mods: { chk: { volonte: 1 } } }, narr: 'Dans le noir de ton esprit, la bête te regarde longtemps. Puis elle te dit son nom — celui qu’elle donne à très peu. Elle ne te fera plus perdre la tête aussi facilement.',
        rit: { place: ['temple', 'lisiere', 'maison', 'clan'], hours: 8, stat: 'volonte', dc: (S, pc) => 13 + Math.round((pc.jin ? pc.jin.rage : 0) / 10), text: '<nom> ferma les yeux et descendit : il y avait là un couloir, de l’eau jusqu’aux genoux, et une cage immense, sans porte.', fail: { stress: 12, jin: { rage: 25, seal: -8, bond: -5 }, hp: 0.15, text: 'La bête te rejeta avec violence : tu n’étais pas prêt.' } } },
      { nom: 'Mode Bijû', how: 'ritual', need: [{ track: ['jin', 3] }, { jin: { bond: 80, rage: 30, seal: 70 } }, R(7)], lore: 'Cesser de combattre la bête. Lui tendre la main, et qu’elle la saisisse.', grant: { tech: ['biju_mode', 'bijuu_dama'] }, narr: 'Tu cesses de lutter. La bête te tend sa force. Le manteau d’or ne te brûle plus.',
        rit: { place: ['temple', 'lisiere', 'maison', 'clan'], hours: 10, stat: 'volonte', dc: 16, fail: { stress: 18, jin: { rage: 30, seal: -12, bond: -6 }, hp: 0.25, death: 0.08, text: 'La bête n’était pas prête à te rendre ce que tu demandais.' } },
        rumor: 'On dit que <nom> a dompté la bête qu’il porte : son chakra n’a plus rien de sauvage.' },
      { nom: 'Union totale', how: 'ritual', need: [{ track: ['jin', 4] }, { jin: { bond: 95, rage: 20, seal: 80 } }, R(8), { fn: (S, pc) => abs(S) - P.st(pc, 'jin').since >= 60, t: 'Deux mois de vie commune depuis le Mode Bijû' }], lore: 'Plus de manteau : une seule volonté pour deux êtres.', grant: { tech: ['biju_union'], mods: { chk: { volonte: 1 } } }, narr: 'La cage a disparu. Vous ne vous parlez plus : vous êtes l’un avec l’autre. La bête te sourit, ou presque.',
        rit: { place: ['temple', 'lisiere', 'maison', 'clan'], hours: 12, stat: 'volonte', dc: 18, fail: { stress: 20, jin: { rage: 20, seal: -10, bond: -5 }, hp: 0.3, text: 'Presque. Il en restait encore trop de toi, ou de lui.' } } }
    ]
  });

  D({
    id: 'signature', nom: 'Technique de signature', icon: '⚡', grp: 'Signature', bank: 'chakra', place: P.PLACES.dojo,
    lore: 'Ta technique de signature est née d’un don rare. Chaque palier la rend plus précise, plus rapide, plus tienne — jusqu’à une forme maîtresse que personne d’autre ne peut imiter.',
    avail: (S, pc) => !!sigSpec(pc),
    stages: [
      { nom: 'Premier palier', how: 'auto', need: [R(1)], lore: 'Le don s’affirme : les premiers gestes.', narr: 'Ton don prend forme : les premiers gestes sont là.' },
      { nom: 'Second palier', how: 'auto', need: [R(4)], lore: 'Le don se précise.', narr: 'Ton don se précise : ce qui était accident devient geste.' },
      { nom: 'Troisième palier', how: 'auto', need: [R(7)], lore: 'Le don devient arme.', narr: 'Ton don est une arme complète.' },
      { nom: 'Forme maîtresse', how: 'train', sessions: 16, need: [R(8), { stat: { controle: 8 } }, { fn: (S, pc) => sigSpec(pc) !== 'eclair_dieu' || P.st(pc, 'fuin').st >= 2, t: 'Pour l’Éclair-Dieu : maîtriser les sceaux (Fûinjutsu, palier 2)' }], stat: 'controle', dc: 12,
        grant: { fn: (S, pc) => { const m = MASTER[sigSpec(pc)]; if (m) E.addTech(pc, m[0], true); } }, lore: 'Une technique qui n’appartient plus qu’à toi.', narr: 'Ta technique n’est plus un outil : c’est ta façon d’exister au combat.', rumor: '<nom> maîtriserait pleinement sa technique de signature : on en parle jusque dans les villages voisins.' }
    ]
  });

  D({
    id: 'mokuton', nom: 'Mokuton', icon: '🌳', grp: 'Bois', bank: 'chakra', place: P.PLACES.nature,
    lore: 'Le Mokuton, fusion de terre et d’eau, ne se transmet que dans le sang des Senju. Mêlé à l’énergie de la nature, il invoque des colosses de bois.',
    avail: (S, pc) => pcHas(pc, 'mokuton'),
    stages: [
      { nom: 'Éveil du bois', how: 'auto', need: [R(2)], lore: 'Les premières racines répondent.', narr: 'Le bois répond : une racine sort de la terre à ton signe.' },
      { nom: 'Double de bois', how: 'auto', need: [R(5)], lore: 'Un clone de bois qui agit à ta place.', narr: 'Tu sais créer un double de bois, qui agit un instant à ta place.' },
      { nom: 'Dragon de bois', how: 'train', sessions: 13, need: [R(7), { stat: { controle: 8 } }], stat: 'controle', dc: 11, grant: { tech: ['mk_dragon'] }, lore: 'Un dragon de bois, vivant, qui se jette sur l’adversaire.', narr: 'Le bois se dresse, grossit, se cabre : un dragon de bois, à ta mesure.' },
      { nom: 'Shin Sûsenju (mille bras)', how: 'train', sessions: 20, need: [{ track: ['mokuton', 3] }, R(8), { stat: { volonte: 8 } }, { fn: (S, pc) => !!pc.tech.ermite_naturel || P.st(pc, 'ermite').st >= 3, t: 'Maîtriser l’énergie de la nature (Ermite naturel ou voie d’ermite)' }], stat: 'volonte', dc: 14, grant: { tech: ['mk_ange'] }, lore: 'Mokuton et énergie naturelle ensemble : un colosse de bois aux mille bras.', narr: 'La forêt se dresse derrière toi, un colosse aux mille bras. C’est la technique d’un légendaire.', rumor: '<nom> aurait fait se lever un colosse de bois aux mille bras. Ces choses-là ne se voyaient plus depuis longtemps.' }
    ]
  });

  D({
    id: 'sakin', nom: 'Sakin (poussière d’or)', icon: '🟡', grp: 'Magnétisme', bank: 'chakra', place: P.PLACES.dojo,
    lore: 'Le sakin, l’or réduit en poussière, répond à la volonté de ceux dont le sang le porte. Il s’étend du simple tourbillon à la mer entière.',
    avail: (S, pc) => pcHas(pc, 'sakin'),
    stages: [
      { nom: 'Poussière d’or', how: 'auto', need: [R(2)], lore: 'L’or s’élève à ton geste.', narr: 'La poussière d’or s’élève à ton geste.' },
      { nom: 'Lance dorée', how: 'auto', need: [R(5)], lore: 'L’or prend forme de lance.', narr: 'La poussière se durcit en lance, à ta volonté.' },
      { nom: 'Armure d’or', how: 'train', sessions: 10, need: [R(6), { stat: { controle: 7 } }], stat: 'controle', dc: 10, grant: { tech: ['sk_armure'] }, lore: 'Une armure vivante d’or durci.', narr: 'L’or te couvre comme une seconde peau.' },
      { nom: 'Mer d’or', how: 'train', sessions: 15, need: [R(8), { stat: { controle: 9 } }], stat: 'controle', dc: 12, grant: { tech: ['sk_mer'] }, lore: 'Une mer d’or qui déferle.', narr: 'L’or déferle autour de toi, une mer entière à ton commandement.' }
    ]
  });

  D({
    id: 'fusion', nom: 'Fusion de natures', icon: '🔥', grp: 'Éléments', bank: 'chakra', place: P.PLACES.calme,
    lore: 'Quand un shinobi maîtrise deux natures compatibles, il peut tenter de les fusionner en une nature rare : lave, ébullition, glace, orage… Ce n’est pas un don de naissance, mais le fruit d’années de travail, et cela ne réussit pas toujours.',
    avail: (S, pc) => !!P.fusOf(pc) && (pc.rankIdx >= 3 || P.st(pc, 'fusion').st > 0),
    stages: [
      { nom: 'Résonance des deux natures', how: 'train', sessions: 12, need: [R(5), { stat: { controle: 7, esprit: 6 } }], stat: 'controle', dc: 11, lore: 'Apprendre à tenir deux natures en même temps sans qu’elles se détruisent.', narr: 'Deux natures, une seule main : elles ne se combattent plus, elles s’écoutent.' },
      { nom: 'Nature fusionnée', how: 'ritual', need: [{ track: ['fusion', 1] }], lore: 'Fusionner les deux natures : une épreuve dont on ne sort pas toujours indemne.', grant: { fn: (S, pc, g) => { const f = P.fusOf(pc); if (f) { g.nat = f.nom; E.addTech(pc, f.t1[0], true); if (S) E.sys(S, '🔥 Nature rare maîtrisée : ' + f.nom + ' — ' + f.lore + '.'); } } },
        narr: 'Les deux natures se rejoignent, brûlent, puis se calment. Ce qui en naît n’est ni l’une ni l’autre : une nature nouvelle.', rumor: '<nom> aurait fusionné deux natures de chakra : une nature rare, dit-on.',
        rit: { place: P.PLACES.dojo, hours: 6, stat: 'controle', dc: 15, fail: { hp: 0.2, stress: 8, text: 'Les deux natures se heurtèrent, et ta main en garda une brûlure.' } } },
      { nom: 'Maîtrise de la nature rare', how: 'train', sessions: 15, need: [{ track: ['fusion', 2] }, R(8), { stat: { controle: 9 } }], stat: 'controle', dc: 12, grant: { fn: (S, pc) => { const f = P.fusOf(pc); if (f) E.addTech(pc, f.t2[0], true); } }, lore: 'Faire de la nature fusionnée un art à part entière.', narr: 'La nature rare n’a plus de secret pour toi : tu la fais danser.' }
    ]
  });

  D({
    id: 'fuin', nom: 'Fûinjutsu (sceaux)', icon: '🈴', grp: 'Sceaux', bank: 'savoir', place: P.PLACES.etude, teachDisp: 30,
    lore: 'L’art des sceaux, des notes explosives aux barrières, puis aux sceaux de bête et au Dieu de la mort, qui coûte l’âme. Les Uzumaki en furent les maîtres.',
    avail: (S, pc) => pcHas(pc, 'sceaux') || pc.clan === 'uzumaki' || (pc.stats.esprit >= 5 && pc.rankIdx >= 2) || P.st(pc, 'fuin').st > 0,
    stages: [
      { nom: 'Sceaux de papier', how: 'auto', need: [R(2)], lore: 'Parchemins explosifs, sceaux simples.', narr: 'Tu sais tracer les premiers sceaux, ceux qui servent tout de suite.' },
      { nom: 'Entraves et barrières', how: 'train', sessions: 9, need: [{ stat: { esprit: 5, controle: 5 } }, R(3)], stat: 'esprit', dc: 10, grant: { tech: ['sceau_retention', 'sceau_barriere'] }, lore: 'Sceaux de rétention et barrières.', narr: 'Les sceaux ne se contentent plus d’éclater : ils retiennent, protègent, enferment.' },
      { nom: 'Scellement de grande ampleur (Hakke Fûin)', how: 'train', sessions: 15, need: [R(6), { stat: { esprit: 7, controle: 7 } }], stat: 'esprit', dc: 12, grant: { tech: ['hakke_fuin'] }, lore: 'Le sceau des huit trigrammes : on enferme des bêtes avec lui.', narr: 'Tu sais maintenant refermer ce qui devrait rester fermé : le sceau des huit trigrammes obéit à ta main.' },
      { nom: 'Sceau des quatre symboles', how: 'train', sessions: 19, need: [R(8), { stat: { esprit: 9 } }], stat: 'esprit', dc: 14, grant: { tech: ['sceau_quatre'] }, lore: 'Un sceau maître, long à tracer, d’une force considérable.', narr: 'Quatre symboles, un seul sceau : tu tiens le geste des maîtres.', rumor: '<nom> maîtriserait des sceaux que peu de shinobi comprennent encore.' },
      { nom: 'Shiki Fûjin : Dieu de la mort', how: 'ritual', need: [{ track: ['fuin', 4] }, R(8), { age: 28 }], lore: 'Invoquer le Dieu de la mort : il prend l’âme de l’adversaire — et la tienne en échange.', grant: { tech: ['shiki_fujin'] }, narr: 'Tu sais maintenant comment invoquer le Dieu de la mort. Tu sais aussi ce qu’il demande. Tu ne l’invoqueras qu’une fois.',
        rit: { place: P.PLACES.etude, hours: 24, stat: 'esprit', dc: 17, text: 'Les parchemins interdits, la nuit, l’encre qui ne sèche pas.', fail: { stress: 25, hp: 0.3, text: 'Quelque chose te regarda, tout près, depuis les pages. Tu fermas le livre.' } } }
    ]
  });

  D({
    id: 'iryo', nom: 'Ninjutsu médical', icon: '✚', grp: 'Médecine', bank: 'savoir', place: P.PLACES.etude,
    lore: 'Du simple soin de campagne à la chirurgie de chakra, puis à la force monstrueuse. Le sommet est le Sceau des Cent : des années de chakra retenues pour un seul instant de vie.',
    avail: (S, pc) => pcHas(pc, 'medecin') || !!pc.tech.paume_curative || P.st(pc, 'iryo').st > 0,
    stages: [
      { nom: 'Soins de campagne', how: 'auto', need: [{ tech: 'paume_curative' }], lore: 'Fermer une plaie, arrêter un saignement.', narr: 'Tes mains savent déjà refermer ce qui saigne.' },
      { nom: 'Chirurgie de chakra', how: 'train', sessions: 10, need: [R(4), { stat: { esprit: 6, controle: 6 } }], stat: 'controle', dc: 10, grant: { mods: { chk: { esprit: 1 } } }, lore: 'Le chakra comme scalpel : on ouvre, on répare, on referme.', narr: 'Ton chakra est un scalpel : on ouvre, on répare, on referme.' },
      { nom: 'Force monstrueuse', how: 'train', sessions: 15, need: [R(6), { stat: { controle: 8 } }], stat: 'controle', dc: 12, grant: { tech: ['force_monstre'] }, lore: 'Concentrer son chakra dans le poing avec une précision de chirurgien.', narr: 'Ton poing, chargé au point exact, fait ce qu’aucun muscle ne ferait.' },
      { nom: 'Sceau Yin', how: 'ritual', need: [{ track: ['iryo', 3] }, R(8), { stat: { controle: 9 } }, { age: 25 }], lore: 'Stocker du chakra jour après jour dans un sceau au front.', grant: { scar: 'un losange violet sur le front', fn: (S, pc, g) => { g.store = 0; } }, narr: 'Un losange apparaît sur ton front. Il ne s’éteindra plus : il se remplit, jour après jour.',
        rit: { place: P.PLACES.etude, hours: 24, stat: 'controle', dc: 14, text: 'Trois jours, sans interruption, à dessiner un sceau qui ne fait rien tant qu’on ne l’a pas rempli.', fail: { hp: 0.2, stress: 8, text: 'Le tracé ne tint pas. Tout est à refaire.' } } },
      { nom: 'Sceau des Cent (Byakugô)', how: 'auto', need: [{ track: ['iryo', 4] }, { store: 365 }], grant: { tech: ['byakugo'] }, lore: 'Libérer un an de chakra retenu : des plaies refermées, une vie rendue.', narr: 'Le losange s’ouvre : un an de chakra retenu, d’un seul coup. Tu as désormais ce que très peu de médecins ont jamais eu : la possibilité de rendre la vie.', rumor: '<nom> aurait un sceau au front, qui se serait ouvert : on parle d’un soin impossible.' }
    ]
  });

  D({
    id: 'rasengan', nom: 'Rasengan', icon: '🌀', grp: 'Création', bank: 'chakra', place: P.PLACES.dojo,
    lore: 'Le Rasengan est une sphère de chakra pur en rotation, apprise en trois étapes : la rotation, la puissance, la compression. Elle a besoin d’un maître — ou d’un génie. Ajoutée à la nature du vent, avec l’aide d’un ermite, elle devient Rasen-Shuriken.',
    avail: (S, pc) => pc.rankIdx >= 2 && (pc.genie || pc.clan === 'uzumaki' || pc.clan === 'namikaze' || P.st(pc, 'rasengan').st > 0 || P.teachers(S, 'rasengan').length > 0),
    stages: [
      { nom: 'Rotation (le ballon d’eau)', how: 'train', sessions: 8, need: [R(2), { stat: { controle: 5 } }, { mentor: 'rasengan', alt: (S, pc) => pc.genie || pc.clan === 'uzumaki' || pc.clan === 'namikaze' }], stat: 'controle', dc: 9, lore: 'Faire éclater un ballon d’eau en le faisant tourner de l’intérieur.', narr: 'Le ballon éclate : tu sais faire tourner le chakra.' },
      { nom: 'Puissance (le ballon de caoutchouc)', how: 'train', sessions: 10, need: [{ track: ['rasengan', 1] }, { stat: { controle: 6, force: 5 } }], stat: 'controle', dc: 10, lore: 'Faire éclater un ballon de caoutchouc, bien plus dur.', narr: 'Le caoutchouc cède, enfin : la rotation est puissante.' },
      { nom: 'Compression : Rasengan', how: 'train', sessions: 14, need: [{ track: ['rasengan', 2] }, R(4), { stat: { controle: 7 } }], stat: 'controle', dc: 11, grant: { tech: ['rasengan'] }, lore: 'Compresser la sphère jusqu’à la forme parfaite.', narr: 'La sphère est là, dans ta paume, compacte et parfaite : le Rasengan.', rumor: '<nom> maîtriserait le Rasengan, une sphère de chakra qui tourne dans la main.' },
      { nom: 'Rasen-Shuriken', how: 'train', sessions: 22, need: [{ track: ['rasengan', 3] }, R(8), { aff: 'futon' }, { stat: { esprit: 8 } }, { track: ['ermite', 3] }], stat: 'esprit', dc: 14, place: P.PLACES.nature, grant: { tech: ['rasenshuriken'] }, lore: 'Le vent donne une lame à la sphère. La technique est si fine qu’il faut l’énergie d’un ermite pour la tenir.', narr: 'Le Rasengan se couvre d’une lame de vent, infinie. Tu sais maintenant la lancer.' }
    ]
  });

  D({
    id: 'chidori', nom: 'Chidori', icon: '⚡', grp: 'Création', bank: 'chakra', place: P.PLACES.dojo,
    lore: 'Le Chidori est une décharge de foudre concentrée dans la main : il demande une vitesse folle, et des yeux capables de suivre sa propre course. Le Raikiri en est la forme tranchante.',
    avail: (S, pc) => has(pc.aff, 'raiton') && pc.rankIdx >= 2,
    stages: [
      { nom: 'Chidori', how: 'train', sessions: 11, need: [R(4), { aff: 'raiton' }, { stat: { vitesse: 7, perception: 5 } }], stat: 'vitesse', dc: 10, grant: { tech: ['chidori'] }, lore: 'La foudre comprimée dans la paume, lancée à pleine vitesse.', narr: 'Mille oiseaux crient dans ta main. Tu fonces, sans trop savoir où tu vas : le Chidori est à toi.' },
      { nom: 'Chidori Nagashi', how: 'train', sessions: 13, need: [{ track: ['chidori', 1] }, R(6), { stat: { controle: 7 } }], stat: 'controle', dc: 11, grant: { tech: ['chidori_nagashi'] }, lore: 'La foudre qui parcourt le corps comme un fil.', narr: 'La foudre ne sort plus de ta main : elle te traverse, sans te brûler.' },
      { nom: 'Raikiri', how: 'train', sessions: 17, need: [{ track: ['chidori', 2] }, R(8), { stat: { vitesse: 9 } }, { fn: (S, pc) => sh(pc).st >= 2 || P.st(pc, 'byakugan').st >= 2 || pc.stats.perception >= 8, t: 'Yeux capables de suivre la course (dôjutsu ou grande perception)' }], stat: 'vitesse', dc: 13, grant: { tech: ['raikiri'] }, lore: 'La foudre qui tranche.', narr: 'L’éclair a changé de nature : il tranche. Tu as la vitesse, et les yeux pour le suivre.', rumor: '<nom> aurait appris à trancher la foudre : on parle d’un éclair qui coupe.' }
    ]
  });

  const gateStage = (i, o) => Object.assign({ nom: 'Porte ' + P.GATES[i].f + ' (' + P.GATES[i].n + ')', how: 'train', place: P.PLACES.dojo, bank: 'corps', stat: 'endurance', dc: 9 + i, lore: 'Ouvrir la ' + P.GATES[i].n + ' : ' + P.GATES[i].txt, narr: P.GATES[i].txt, grant: { tech: ['porte_' + (i + 1)] } }, o);
  D({
    id: 'hachimon', nom: 'Huit Portes (Hachimon)', icon: '🥋', grp: 'Corps', bank: 'corps', place: P.PLACES.dojo,
    lore: 'Huit portes bloquent la force que le corps s’interdit. Les ouvrir, une à une, donne une puissance qu’aucun entraînement ne peut égaler — et dont le prix croît à chaque porte. La huitième, la dernière, est la mort.',
    avail: (S, pc) => pc.rankIdx >= 2 && pc.stats.endurance >= 4 || P.st(pc, 'hachimon').st > 0,
    stages: [
      gateStage(0, { sessions: 8, need: [R(2), { stat: { endurance: 4 } }] }),
      gateStage(1, { sessions: 10, need: [R(3), { stat: { endurance: 5, force: 5 } }] }),
      gateStage(2, { sessions: 12, need: [R(4), { stat: { endurance: 6 } }] }),
      gateStage(3, { sessions: 14, need: [R(5), { stat: { endurance: 7, force: 6 } }] }),
      gateStage(4, { sessions: 16, need: [R(6), { stat: { endurance: 8 } }], risk: { stat: 'endurance', dc: 11, fail: { hp: 0.35, text: 'La porte résista, et le contrecoup te jeta à terre.' } } }),
      gateStage(5, { sessions: 18, need: [R(7), { stat: { endurance: 9 } }], risk: { stat: 'endurance', dc: 13, fail: { hp: 0.5, scar: 'des tendons abîmés par une porte forcée', text: 'La porte céda trop vite : quelque chose se déchira.' } } }),
      gateStage(6, { sessions: 20, need: [R(8), { stat: { endurance: 10, force: 9 } }], risk: { stat: 'endurance', dc: 15, fail: { hp: 0.6, scar: 'un bras qui ne se lèvera plus tout à fait', stat: { endurance: -1 }, text: 'La porte céda, et ton corps avec.' } } }),
      { nom: 'Porte de la Mort (Shimon)', how: 'ritual', need: [{ track: ['hachimon', 7] }, R(8), { stat: { endurance: 11, volonte: 9 } }], lore: 'La dernière porte. Qui l’ouvre est aussi puissant que les dieux — pour la durée d’un combat, et une vie.', grant: { tech: ['porte_8'] }, narr: 'Tu sais maintenant ouvrir la huitième porte. Tu sais aussi que tu ne t’en relèveras pas.', rit: { place: P.PLACES.dojo, hours: 24, stat: 'volonte', dc: 17, text: 'Une nuit entière à regarder la dernière porte, sans la toucher. Au matin, tu connaissais son poids.', fail: { stress: 15, hp: 0.4, text: 'Tu reculas. C’était sans doute sage.' } } }
    ]
  });

  D({
    id: 'juin', nom: 'Sceau maudit', icon: '☠', grp: 'Maudit', bank: 'mal', place: P.PLACES.dojo, secret: true,
    lore: 'Le sceau maudit des laboratoires d’Oto accorde une puissance monstrueuse, et ronge l’esprit. Peu y survivent. Ceux qui y survivent n’en sortent jamais indemnes.',
    avail: (S, pc) => pc.village === 'oto' || P.st(pc, 'juin').st > 0,
    stages: [
      { nom: 'Premier état', how: 'ritual', need: [R(2), { age: 12 }, { stat: { volonte: 5 } }], lore: 'Recevoir le sceau : une morsure, puis la douleur. La plupart des cobayes n’y survivent pas.', grant: { tech: ['juin_1'], scar: 'trois virgules noires à la base du cou' }, narr: 'La douleur ne s’arrête pas pendant des heures. Quand elle s’arrête, il reste le sceau, et sous la peau un autre souffle.',
        rit: { place: null, hours: 24, run: (S, pc) => A.chance(Math.min(0.85, 0.35 + pc.stats.volonte * 0.04)), text: 'Tu fus étendu, sanglé. Quelque chose te mordit à la nuque.', fail: { hp: 0.7, stress: 30, death: 0.35, stat: { endurance: -1 }, text: 'Ton corps rejeta le sceau, et pas sans te le faire payer.' } } },
      { nom: 'Second état', how: 'train', sessions: 13, need: [{ track: ['juin', 1] }, R(5), { stat: { volonte: 7 } }, { stressMax: 70 }], stat: 'volonte', dc: 13, grant: { tech: ['juin_2'] }, lore: 'Laisser le sceau gagner du terrain, en gardant l’esprit.', narr: 'Le sceau se répand : plus loin, plus fort. Ta peau change, tes cheveux aussi. Tu es plus puissant, et un peu moins toi.' }
    ]
  });

  /* ---------- Entretiens divers ---------- */
  P.RELICS.oeil_sharingan = 'un œil de Sharingan greffable';
})();
