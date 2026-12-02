/* Atlas GM FR — Vie des PNJ, côté joueur : menus d'interactions (amitié, romance, hostilité, intimité par ellipse),
   observation des habitants, intervention dans leurs querelles, rumeurs, parenté, succession, texte libre. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, B = A.bank, N = A.N, P = A.P, W = A.W, L = A.L;
  const abs = (S) => S.world.year * 360 + S.world.day;
  const cl = A.clamp, has = (arr, x) => (arr || []).indexOf(x) >= 0;
  const nm = (S, n, cap) => N.who(S, n, { cap });
  const fn = (S, n) => n.full;

  /* ================= TEXTES : ce que le joueur voit chez les autres habitants ================= */
  B('life.causer.ok', ['<A> et <b> échangeaient des nouvelles, adossés à un mur, sans se presser.', '<A> raconta quelque chose à <bA> qui fit rire <b> franchement.', '<A> s’arrêta pour parler avec <b> ; on sentait qu’ils se connaissaient bien.']);
  B('life.causer.ko', ['<A> essaya d’engager la conversation avec <b>, qui répondit par monosyllabes.', '<A> et <b> échangèrent trois phrases polies, puis se turent.']);
  B('life.blague.ok', ['<A> lança une plaisanterie ; <b> éclata de rire avant d’en renvoyer une meilleure.', '<A> imita quelqu’un du village, très mal, et <b> en pleura de rire.']);
  B('life.blague.ko', ['<A> fit une plaisanterie que <b> ne trouva pas drôle du tout.', 'Le trait d’humour de <a> tomba à plat devant <b>.']);
  B('life.repas.ok', ['<A> et <b> partageaient un bol de nouilles, épaule contre épaule.', '<A> avait invité <b> à manger ; ils débattaient de tout avec la bouche pleine.']);
  B('life.repas.ko', ['<A> proposa un repas à <b>, qui avait « déjà mangé ».']);
  B('life.promenade.ok', ['<A> et <b> marchaient côte à côte, sans but, sans hâte.', '<A> accompagnait <b> sur quelques rues, la conversation allant et venant.']);
  B('life.promenade.ko', ['<A> proposa une promenade à <b>, qui avait « mieux à faire ».']);
  B('life.entraide.ok', ['<A> et <b> s’entraînaient ensemble, se reprenant sur chaque geste.', '<A> corrigeait la posture de <b>, qui râlait mais recommençait.']);
  B('life.entraide.ko', ['<A> et <b> s’entraînèrent… mais chacun voulait tirer la couverture à lui.']);
  B('life.querelle.ok', ['<A> et <b> s’étaient pris de bec, et le ton montait : on n’entendait plus que des morceaux de phrases.', 'Une dispute éclata entre <a> et <b> ; les passants changèrent de trottoir.', '<A> reprocha à <b> quelque chose de très ancien, et <b> n’était pas du genre à encaisser.']);
  B('life.querelle.ko', ['<A> grogna dans la direction de <b>, qui fit mine de ne rien entendre.']);
  B('life.moquerie.ok', ['<A> se moqua de <b> à voix suffisamment haute pour que tout le monde l’entende.', '<A> lança une remarque cruelle à <b>, qui devint rouge de colère.']);
  B('life.moquerie.ko', ['<A> voulut ridiculiser <b>, mais le sarcasme retomba sur lui.']);
  B('life.rumeur.ok', ['<A> glissait quelque chose à l’oreille d’un voisin en désignant <b> du menton.', '<A> avait de quoi dire sur <b>, et ne s’en privait pas.']);
  B('life.rumeur.ko', ['<A> commença une médisance sur <b>, puis s’interrompit en voyant que <b> arrivait.']);
  B('life.flirt.ok', ['<A> souriait à <b> un peu plus longtemps qu’il n’aurait fallu.', '<A> se pencha vers <b> pour dire quelque chose ; <b> rougit, sans reculer.', 'Entre <a> et <b>, quelque chose flottait dans l’air, léger, presque palpable.']);
  B('life.flirt.ko', ['<A> tenta une approche auprès de <b>, qui sourit poliment et regarda ailleurs.', '<A> fit un compliment maladroit à <b> ; le silence qui suivit fut long.']);
  B('life.rendezvous.ok', ['<A> et <b> se retrouvaient, visiblement pas pour la première fois, et visiblement pas pour parler affaires.', '<A> avait mis une chemise propre pour retrouver <b>.']);
  B('life.rendezvous.ko', ['<A> attendit <b> assez longtemps pour comprendre qu’il ne viendrait pas.']);
  B('life.declaration.ok', ['<A> prit les mains de <b> au milieu de la rue, dit quelque chose, très vite ; la réponse de <b> fut un baiser, et quelques applaudissements.']);
  B('life.declaration.ko', ['<A> se déclara à <b>, qui secoua doucement la tête. Il y eut un long silence, puis <a> partit sans se retourner.']);

  /* ================= TEXTES : interactions du héros ================= */
  B('ix.amitie.pc', ['« On est amis, non ? » dit <nom>. « Je veux dire : on peut le dire à voix haute. »', '« Je te considère comme un ami. J’aimerais que ce soit réciproque. »']);
  B('ix.amitie.ok', ['« Ami ? » répéta <who>, comme on goûte un fruit inconnu. Puis un sourire. « Oui. Pourquoi pas. Mais je te préviens : ça engage. »', '<Who> resta un instant interdit, puis rit. « C’est la plus jolie chose qu’on m’ait dite cette année. Ça marche. »']);
  B('ix.amitie.ko', ['<Who> hésita. « Pas encore. Donne-moi le temps. » Ce n’était pas un refus, juste pas un oui.']);
  B('ix.amitie.no', ['<Who> te regarda longuement. « On s’entend bien, parfois. Mais tu et moi, nous ne serons jamais ça. On est trop… différents. Sans rancune. »']);
  B('ix.promenade.pc', ['« Tu as un moment ? Je fais le tour du quartier, si tu veux m’accompagner. »']);
  B('ix.promenade.ok', ['Ils marchèrent longtemps, sans but précis. <Who> parla de choses qu’on ne dit pas d’habitude, et <nom> écouta, et c’était déjà une réponse.', 'La promenade les mena de ruelle en ruelle ; à chaque détour, un souvenir de <who>, une anecdote, un rire.']);
  B('ix.promenade.ko', ['La promenade fut polie, un peu raide. <Who> regarda trop souvent le ciel, comme si la pluie pouvait servir d’excuse.']);
  B('ix.sortie.pc', ['« Il y a de l’animation ce soir, au marché. Ça te dit ? »']);
  B('ix.sortie.ok', ['Jeux d’adresse, brochettes, lanternes : <who> gagna un petit lot, le perdit aussitôt, et tout cela valait n’importe quelle mission.']);
  B('ix.sortie.ko', ['La sortie ne prit pas. <Who> s’ennuya poliment, et <nom> eut l’impression de payer très cher un après-midi vide.']);
  B('ix.serment.pc', ['« Je ne dis pas ça souvent. Mais toi, je te suivrais n’importe où. Frère d’armes, si tu veux. »']);
  B('ix.serment.ok', ['<Who> prit l’avant-bras de <nom>, comme on le fait entre shinobi. « Quoi qu’il arrive. » Le serment resta suspendu entre eux, plus solide qu’un contrat.']);
  B('ix.serment.ko', ['<Who> sourit, touché, mais secoua la tête : « Pas encore. Mais j’aime que tu l’aies dit. »']);
  B('ix.etreinte.ok', ['<Who> ne s’y attendait pas ; puis les bras se refermèrent, un peu maladroits, très sincères.']);
  B('ix.etreinte.ko', ['<Who> se raidit, sans trop savoir quoi faire de ses bras. Le geste tomba à côté.']);
  B('ix.flirter.pc', ['« Tu sais que tu as un sourire qui dérange ? » dit <nom>, d’un ton très léger.', '« Je cherche une excuse pour rester près de toi. Tu n’en as pas une ? »', '<nom> sourit, soutint le regard une seconde de trop. « Quoi ? Je regarde, c’est tout. »']);
  B('ix.flirter.ok', ['<Who> rit, d’un rire un peu trop aigu pour être naturel. « Tu es impossible. » Mais <who> ne s’éloigna pas.', 'Les joues de <who> prirent une teinte inattendue. « Je… merci. Je crois. » Un sourire, plus tard, qui n’avait rien de poli.']);
  B('ix.flirter.ko', ['<Who> eut un petit sourire embarrassé. « Hm. Tu es drôle. » Et la conversation glissa ailleurs, par politesse.']);
  B('ix.refus', ['<Who> baissa les yeux, puis la voix. « Non… pas dans ce sens-là. Ça ne change rien entre nous, j’espère. Mais je préfère te le dire franchement. »', '« Je suis flatté(e), vraiment. » <Who> leva une main, doucement. « Mais ça ne sera pas ça. Pardon. »']);
  B('ix.libre', ['<Who> se détourna un instant. « Je ne suis pas libre, tu le sais. Ne me mets pas dans cette situation. »']);
  B('ix.galant.pc', ['« Tu as ce talent rare d’éclairer une pièce rien qu’en y entrant. »', '« Je pensais à toi. Ça arrive plus souvent que je ne l’admettrais. »']);
  B('ix.galant.ok', ['<Who> resta sans voix un instant, puis sourit pour de bon. « On ne m’avait jamais dit ça. Jamais comme ça. »']);
  B('ix.galant.ko', ['La phrase sonna trop apprêtée. <Who> haussa un sourcil. « Tu as répété ça longtemps ? »']);
  B('ix.diner.pc', ['« Dîner ? Rien de spécial. Une table, de la soupe, de la conversation. »']);
  B('ix.diner.ok', ['Le dîner fut simple : une table de coin, de la soupe, des silences qui n’avaient rien de gênant. En se quittant, <who> resta un instant sur le seuil, comme pour dire quelque chose, puis sourit seulement.', 'Ils parlèrent jusqu’à ce que l’aubergiste éteigne les lampes autour d’eux. Personne ne voulait vraiment partir.']);
  B('ix.diner.ko', ['Le dîner fut poli, sans accroc mais sans étincelle. <Who> regarda le ciel une fois de trop, puis prétexta une tâche à finir.']);
  B('ix.lune.pc', ['« Il y a une vue, là-haut, sur les toits. Tu viens ? »']);
  B('ix.lune.ok', ['Ils s’assirent côte à côte, très proches, sur un toit où personne ne venait. Les lanternes du village s’étalaient en dessous comme un second ciel. <Who> posa la tête sur l’épaule de <nom>.', 'La lune se leva lentement sur les remparts. Ni l’un ni l’autre ne parla : il n’y avait rien à ajouter.']);
  B('ix.lune.ko', ['Le toit était glissant, le vent frais, l’ambiance incertaine. <Who> frissonna. « On rentre ? »']);
  B('ix.confesser.pc', ['« Je ne sais pas le dire autrement : tu comptes pour moi, plus que je n’aurais cru. »', '« Ça fait un moment que j’y pense. Je crois que je suis amoureux de toi. »']);
  B('ix.confesser.ok', ['<Who> resta très immobile, puis un sourire lent éclaira tout son visage. « Idiot. Je me demandais si tu le dirais un jour. » Ils étaient maintenant ensemble, et le monde parut soudain moins lourd.']);
  B('ix.confesser.ko', ['<Who> inspira doucement. « Je tiens à toi. Vraiment. Mais pas comme ça, pas maintenant. » Rien ne se brisa, mais quelque chose resta en suspens.']);
  B('ix.embrasser.ok', ['Le baiser fut bref d’abord, hésitant ; puis ni l’un ni l’autre n’eut envie de s’arrêter.', '<Who> prit le visage de <nom> entre ses mains et l’embrassa, longuement, comme on referme un livre qu’on aime.']);
  B('ix.embrasser.ko', ['<Who> détourna la tête au dernier moment. « Pas ici. Pas comme ça. » Le geste resta en l’air, un peu ridicule.']);
  B('ix.nuit.couple', ['Ce soir-là, la porte se referma sur le reste du monde. Ce qui suivit ne regardait personne d’autre ; à l’aube, la tisane avait refroidi et <who> dormait encore, un bras en travers de <nom>.', 'La nuit fut douce et longue. On n’y parla presque pas ; quand le jour se leva, il y avait sur les deux visages une même fatigue heureuse.']);
  B('ix.nuit.casual', ['Un verre, puis un autre, puis un regard qui ne mentait plus. Ils ne se firent aucune promesse. Au matin, <who> sourit sans rien exiger ni rien promettre.', 'Ni l’un ni l’autre n’aurait su dire qui avait fait le premier pas. Ce qui se passa ensuite resta entre eux ; au petit jour, on se quitta sans drame, avec la certitude d’un souvenir précis.']);
  B('ix.nuit.prot', ['Ils avaient pris leurs précautions, sans en faire un sujet.', 'Chacun s’était assuré qu’il n’y aurait pas de surprise.']);
  B('ix.nuit.nopro', ['Personne ne parla de précautions. Les conséquences, c’était pour plus tard.', 'Ils n’y pensèrent pas, ou firent comme si.']);
  B('ix.nuit.ko', ['<Who> recula d’un pas. « Non. Pas comme ça. Pas maintenant. » Le malaise dura un peu, puis chacun fit semblant de ne pas l’avoir senti.']);
  B('ix.propose.pc', ['« Je ne suis pas très doué pour les discours. Mais est-ce que tu voudrais passer ta vie avec moi ? »']);
  B('ix.propose.ok', ['<Who> resta un long moment sans parler, puis éclata d’un rire mouillé. « Idiot. Évidemment que oui. » Le village eut de quoi parler pendant des semaines.', '<Who> prit la main de <nom> et la serra si fort que cela fit mal. « Oui. Oui, oui, oui. » On fixa la date avant même de s’en rendre compte.']);
  B('ix.propose.ko', ['<Who> baissa les yeux. « Je t’aime. Mais pas assez pour ça. Pas encore. Laisse-moi du temps. »']);
  B('ix.rompre.pc', ['« Je crois qu’on n’est plus sur le même chemin. Je suis désolé. »']);
  B('ix.rompre.out', ['<Who> écouta jusqu’au bout, puis hocha la tête. « D’accord. » Un seul mot, et tout ce qu’il pesait.', '<Who> ne pleura pas. Pas devant <nom>. « Je te souhaite d’être heureux. Vraiment. Va-t’en, maintenant. »']);
  B('ix.humilier.pc', ['« Regardez-le bien, » lança <nom>, assez fort pour que toute la rue entende. « Voilà ce qu’il vaut. »', '<nom> éleva la voix, assez pour que toute la rue l’entende, et dit ce qu’on ne dit jamais devant témoins.']);
  B('ix.humilier.ok', ['Les rires jaillirent, un peu nerveux. <Who> devint blême, puis rouge, puis serra les poings sans rien dire. Le mal était fait, et chacun le savait.']);
  B('ix.humilier.ko', ['Personne ne rit. <Who> regarda <nom> avec un calme glacial. « Tu viens de te faire une très mauvaise réputation, tu sais. »']);
  B('ix.rumeur.ok', ['Il suffit de peu : un mot lâché à la bonne personne, une insinuation que personne ne vérifierait. En trois jours, tout le quartier parlait de <who> à voix basse.']);
  B('ix.rumeur.ko', ['La rumeur circula, mais on remonta jusqu’à sa source. <Who> sut très vite d’où elle venait. Son regard, la fois suivante, ne laissa aucun doute.']);
  B('ix.rupture.pc', ['« Je crois qu’il vaut mieux que nous cessions de nous voir. »']);
  B('ix.rupture.out', ['<Who> ne chercha pas à retenir <nom>. Un lien s’était brisé, sans bruit, comme une corde trop tendue depuis trop longtemps.']);
  B('ix.mal', ['La conversation tourna court : trop de choses entre eux, trop peu de confiance.']);

  /* ================= RÈGLES : ce qui est possible, avec qui ================= */
  L.cx = function (S, n) {
    const pc = S.pc, R = L.rel(S, 'pc', n.id), sc = L.compat(pc.traits, n.traits), tier = L.tier(sc), caps = L.caps(tier);
    const kin = L.kin(S, pc, n), ageOk = Math.abs(pc.age - n.age) <= 15, adult = L.adult(pc) && L.adult(n);
    const pcDes = L.romAttr(pc, n);
    const mates = Object.values(S.npcs).filter((x) => x.alive !== false && (x.rs === 'couple' || x.rs === 'marie') && x.id !== n.id);
    return { R, sc, tier, caps, kin, adult, ageOk, pcDes, mates, romOK: adult && !kin && ageOk && pcDes && n.met >= 2 && !n.rej && N.isKnown(n), sexOK: !n.gone && L.oriOf(pc) !== 'ace' && L.oriOf(n) !== 'ace' };
  };
  const dch = (id, label, t, arg, hint, tags, extra) => Object.assign({ id, label, a: { t, arg }, hint, kind: 'dialogue', tags }, extra || {});
  const gotoBack = (Lc) => Lc.push(dch('tb', '↩ Autre chose', 'topic', 'back', '', []));

  /** Gestes limités à N fois par jour et par personne (pas de spam : la relation se construit dans la durée). */
  L.IXLIM = { diner: 1, sortie: 1, lune: 1, promenade: 1, flirter: 1, galant: 1, embrasser: 2, nuit: 1, etreinte: 1, amitie: 1, confesser: 1, humilier: 1, rumeur: 1, serment: 1, propose: 1 };
  /** Ce que sait le héros de ses chances (jamais l'orientation brute). */
  L.status = function (S, n) {
    const x = L.cx(S, n), bits = [];
    bits.push('Lien : ' + (L.relLabel(S, n) || N.tier(n)) + ' (' + (n.disp > 0 ? '+' : '') + n.disp + ')');
    if (x.adult && !x.kin) bits.push('Romance : ' + (n.rs ? ({ flirt: 'flirt', couple: 'en couple', marie: 'mariés', ex: 'terminée' })[n.rs] : (n.rom || 0) > 0 ? 'des signes (' + Math.round(n.rom) + '/100)' : 'aucune'));
    bits.push('Compatibilité : ' + (n.met >= 3 ? x.tier + ' — ' + L.TIER_TXT[x.tier] : 'à découvrir en le fréquentant'));
    return '💞 ' + bits.join(' · ');
  };

  /* ================= MENU : GESTES D'AMITIÉ (complète « Faire un geste ») ================= */
  L.friendItems = function (S, n) {
    const x = L.cx(S, n), out = [], R = x.R;
    if (!n.ally && R.fr >= 25 && n.role !== 'ancien' && !x.kin) out.push(dch('ix_amitie', '🤝 Proposer de devenir amis', 'ix', 'amitie', 'Un lien durable' + (x.tier === 'incompatible' ? ' — vos natures s’opposent' : ''), ['social', 'douceur']));
    if (n.ally) out.push(dch('w_fv', '🙏 Demander un service', 'w_favor', null, 'Un ami peut aider.', ['social']));
    if (R.fr >= -10) out.push(dch('ix_prom', '🚶 Se promener ensemble (2 h)', 'ix', 'promenade', 'Relation +, stress −', ['social', 'douceur', 'solitude']));
    if (R.fr >= 5) out.push(dch('ix_sort', '🏮 Sortir se divertir (20 ryō, 3 h)', 'ix', 'sortie', 'Relation +, stress −', ['social', 'humour']));
    if (R.fr >= 45) out.push(dch('ix_etr', '🫂 L’étreindre', 'ix', 'etreinte', 'Un geste fort', ['douceur']));
    if (n.ally && R.fr >= 70 && !n.bff && !x.kin) out.push(dch('ix_ser', '⚔ Jurer une fraternité d’armes', 'ix', 'serment', 'Le plus fort des liens d’amitié', ['honneur', 'devoir']));
    return out;
  };
  /* ================= MENU : ROMANCE ================= */
  L.romItems = function (S, n) {
    const x = L.cx(S, n), out = [], R = x.R, rs = n.rs || '';
    if (!x.romOK) return out;
    const sv = (id, label, arg, hint, tags, extra) => out.push(dch(id, label, 'ix', arg, hint, tags, extra));
    if (x.tier === 'incompatible') return out;
    if (rs !== 'marie') sv('ix_fl', '😉 Flirter', 'flirter', 'Un regard, un mot de trop', ['social', 'audace'], {});
    if (R.rom >= 5 || rs) sv('ix_ga', '🌹 Lui faire un compliment galant', 'galant', 'Romance +', ['douceur', 'social']);
    if (R.rom >= 15 && R.fr >= 15) sv('ix_di', '🕯 L’inviter à dîner (30 ryō, 3 h)', 'diner', 'Romance +', ['douceur', 'social']);
    if (R.rom >= 25) sv('ix_lu', '🌙 Une promenade au clair de lune (2 h)', 'lune', 'Romance ++', ['douceur', 'solitude']);
    if (R.rom >= 35 && R.fr >= 25 && rs !== 'couple' && rs !== 'marie') sv('ix_co', '💌 Se déclarer', 'confesser', 'Risqué : tout ou rien', ['audace', 'honneur']);
    if (rs && rs !== 'ex' && R.rom >= 40) sv('ix_em', '💋 L’embrasser', 'embrasser', 'Romance +, stress −', ['douceur']);
    if (x.sexOK && x.caps.sex && (rs === 'couple' || rs === 'marie' || (rs === 'flirt' && R.rom >= 35 && R.fr >= 25))) sv('ix_nu', '🌙 Passer la nuit ensemble…', 'd_sub', 'nuit', rs === 'flirt' ? 'Sans lendemain, ou pas' : 'Une nuit à deux', ['douceur', 'audace']);
    if (rs === 'couple' && R.rom >= 70 && R.fr >= 60 && x.caps.marry && !(S.w && S.w.spouse)) sv('ix_pr', '💍 Demander sa main', 'propose', 'Mariage', ['devoir', 'honneur']);
    if (rs === 'couple') sv('ix_ro', '💔 Rompre', 'rompre', 'Mettre fin à la relation', ['fuite']);
    if (rs === 'marie') sv('ix_dv', '💔 Demander la séparation', 'rompre', 'Le mariage prend fin', ['fuite']);
    return out;
  };
  L.hostileItems = function (S, n) {
    const out = [], x = L.cx(S, n);
    out.push(dch('ix_hu', '🗣 L’humilier en public', 'ix', 'humilier', 'Relation −−, réputation −', ['violence', 'vengeance']));
    if (n.met >= 2 && !(n.fixed === 'family')) out.push(dch('ix_ru', '🕸 Répandre une rumeur sur lui', 'ix', 'rumeur', 'Sournois, risqué', ['ruse', 'trahison', 'vengeance']));
    if (n.ally || x.R.fr >= 15) out.push(dch('ix_rl', '✂ Couper les ponts', 'ix', 'rompre_liens', 'Une amitié se brise', ['fuite', 'vengeance']));
    return out;
  };

  /* ================= DIALOGUE : branchement dans les menus ================= */
  const oldDC = E.dialogueChoices;
  E.dialogueChoices = function (S) {
    const n = S.npcs[S.scene.talk], sub = S.scene.sub; if (!n) return oldDC(S);
    const Lc = [];
    if (sub === 'rom') { L.romItems(S, n).forEach((i) => Lc.push(i)); gotoBack(Lc); return Lc; }
    if (sub === 'hos') { L.hostileItems(S, n).forEach((i) => Lc.push(i)); gotoBack(Lc); return Lc; }
    if (sub === 'nuit') {
      Lc.push(dch('nu_p', '🛡 Avec précautions', 'ix', 'nuit', 'Le risque est très faible', ['prudence', 'douceur'], { p: 1 }));
      Lc.push(dch('nu_n', '🎲 Sans précautions', 'ix', 'nuit', (S.pc.sex !== n.sex && L.oriOf(S.pc) !== 'ace' ? 'Un enfant pourrait naître.' : 'Aucune conséquence.'), ['audace'], { p: 0 }));
      Lc.push(dch('tb', '↩ Autre chose', 'd_sub', 'rom', '', []));
      return Lc;
    }
    const base = oldDC(S);
    if (sub === 'bond') { // on retire les anciens items d'amitié/romance : ils vivent maintenant dans les nouveaux menus
      const drop = ['w_f', 'w_fv', 'w_d', 'w_d2', 'w_p']; const kept = base.filter((c) => drop.indexOf(c.id) < 0);
      const backI = kept.pop(); L.friendItems(S, n).forEach((i) => kept.push(i)); if (backI) kept.push(backI); return kept;
    }
    if (!sub && n.met >= 1) {
      const cong = base.pop(); const x = L.cx(S, n);
      if (x.adult && !x.kin && x.pcDes && n.met >= 2) base.push(dch('d_rom', '💞 Romance…', 'd_sub', 'rom', n.rs ? (L.relLabel(S, n)) : 'Séduire, aimer', ['social', 'douceur']));
      base.push(dch('d_hos', '⚔ Chercher des ennuis…', 'd_sub', 'hos', 'Humilier, calomnier, rompre', ['violence']));
      base.push(cong);
    }
    return base;
  };

  /* ================= ACTIONS DU HÉROS ================= */
  const say = (S, id, n, extra) => A.say('#' + id + '#', N.ctx(S, n, extra));
  const pcSays = (S, id, n) => { if (A.banks[id]) E.push(S, 'pc', N.reg(S, n, A.say('#' + id + '#', A.ctx(S)))); };
  const react = (S, n, ok) => { E.applyFx(S, { stress: ok ? -6 : 2 }); };
  const reveal = (S, n, txt) => { n.facts = n.facts || []; if (n.facts.indexOf(txt) < 0) n.facts.push(txt); };

  L.pcAct = function (S, n, id, p) {
    L.ensure(S);
    const pc = S.pc, x = L.cx(S, n), R = x.R, tier = x.tier, sc = x.sc, c = N.ctx(S, n);
    const done = () => { n.lastI = abs(S); R.last = abs(S); };
    // gardes-fous : adultes uniquement pour tout ce qui est romantique ou intime
    const ROM = ['flirter', 'galant', 'diner', 'lune', 'confesser', 'embrasser', 'nuit', 'propose', 'rompre'];
    if (ROM.indexOf(id) >= 0 && id !== 'rompre' && !(x.adult && !x.kin)) { E.narr(S, ['Ce n’est pas une situation pour cela.']); return; }
    const hours = { promenade: 2, sortie: 3, etreinte: 0.2, amitie: 0.3, serment: 0.5, flirter: 0.3, galant: 0.3, diner: 3, lune: 2, confesser: 0.5, embrasser: 0.3, propose: 0.5, rompre: 0.5, humilier: 0.2, rumeur: 1, rompre_liens: 0.2 }[id] || 0.5;
    const cost = { sortie: 20, diner: 30 }[id] || 0;
    if (cost && pc.ryo < cost) { E.narr(S, ['Il te manque quelques ryō pour cela.']); return; }
    const key = 'ix_' + id + '_' + n.id + '_' + abs(S);
    const lim = L.IXLIM[id];
    if (lim) { const k = S.flags[key] || 0; if (k >= lim) { E.narr(S, [N.says(S, n, 'Pas encore, ' + pc.name + '. Laisse-moi un peu de temps pour moi, d’accord ?')], 'dial'); return; } S.flags[key] = k + 1; }
    if (cost) pc.ryo -= cost;
    E.advance(S, hours); done();
    const roll = (dc) => E.rollCheck(S, 'charisme', dc - Math.floor(R.fr / 15) - sc);
    const tz = (kind) => N.says(S, n, say(S, 'ix.' + id + '.' + kind, n));
    const pcLine = () => pcSays(S, 'ix.' + id + '.pc', n);
    const nDes = L.romAttr(n, pc), taken = n.mate && n.mate !== 'pc' && !(n.rs === 'couple' || n.rs === 'marie');

    /* ---- Amitié ---- */
    if (id === 'amitie') {
      pcLine();
      if (tier === 'incompatible' || tier === 'tendue' && R.fr > 40) { E.narr(S, [A.say('#ix.amitie.no#', c)], 'dial'); return; }
      const r = roll(10); if (r.ok) { n.ally = 1; n.rel = n.rel || 'ami'; L.gain(R, tier, 12, 0); E.narr(S, [A.say('#ix.amitie.ok#', c)], 'dial'); E.sys(S, '🤝 ' + (N.isKnown(n) ? n.nom : 'Ce nouvel ami') + ' est maintenant ton ami(e).'); E.note(S, 'Ami(e) : ' + n.full + '.'); react(S, n, true); }
      else { L.gain(R, tier, -2, 0); E.narr(S, [A.say('#ix.amitie.ko#', c)], 'dial'); }
      return;
    }
    if (id === 'promenade' || id === 'sortie' || id === 'etreinte' || id === 'serment') {
      pcLine(); const base = { promenade: 10, sortie: 10, etreinte: 8, serment: 12 }[id];
      const r = roll(base), good = r.ok && !(id === 'serment' && (R.fr < 70 || tier !== 'excellente' && tier !== 'bonne'));
      const taste = id === 'sortie' ? has(n.traits, 'blagueur') || has(n.traits, 'curieux') : id === 'promenade' ? has(n.traits, 'rêveur') || has(n.traits, 'taciturne') : true;
      const d = good ? A.int(3, 6) + (taste ? 2 : 0) : -2; L.gain(R, tier, d, 0);
      if (good && id === 'serment') { n.bff = 1; n.rel = n.sex === 'f' ? 'sœur d’armes' : 'frère d’armes'; E.sys(S, '⚔ Fraternité d’armes avec ' + (N.isKnown(n) ? n.nom : 'cet ami') + '.'); E.note(S, 'Fraternité d’armes : ' + n.full + '.'); }
      E.narr(S, [A.say('#ix.' + id + (good ? '.ok#' : '.ko#'), c)], 'dial'); react(S, n, good); E.sys(S, (good ? '😊 ' : '😐 ') + 'Relation ' + (d >= 0 ? '+' : '') + Math.round(d * L.caps(tier).gain) + '.'); return;
    }

    /* ---- Hostilité ---- */
    if (id === 'humilier') {
      pcLine(); const watchers = (S.scene.npcs || []).length - 1; const r = E.rollCheck(S, 'charisme', 10 + Math.floor((n.lvl || 1) / 2));
      L.gain(R, tier, -A.int(12, 18), 0); n.grudge = abs(S) + 8;
      E.narr(S, [A.say('#ix.humilier.' + (r.ok ? 'ok' : 'ko') + '#', c)], 'dial'); if (watchers > 0) E.applyFx(S, { rep: { any: -1 } }); E.applyFx(S, { stress: 3 });
      if (n.disp <= -20 && (['ninja', 'garde', 'instructeur'].indexOf(n.role) >= 0 || has(n.traits, 'fier')) && A.chance(0.4)) { E.narr(S, [N.says(S, n, 'Dehors. Maintenant.')], 'dial'); return A.C.start(S, { npcId: n.id, spar: true }); }
      return;
    }
    if (id === 'rumeur') {
      pcLine(); const r = E.rollCheck(S, 'esprit', 11 + Math.floor((n.lvl || 1) / 2));
      if (r.ok) { L.gain(R, tier, -2, 0); E.narr(S, [A.say('#ix.rumeur.ok#', c)]); Object.keys(S.life.rel).forEach((k) => { if (k.split('|').indexOf(n.id) >= 0 && A.chance(0.6)) S.life.rel[k].fr = cl(S.life.rel[k].fr - A.int(5, 10), -100, 100); }); L.news(S, n.village, 'On murmure des choses fort peu flatteuses sur ' + fn(S, n) + '.', 'rumeur'); E.applyFx(S, { stress: -3 }); }
      else { n.grudge = abs(S) + 12; L.gain(R, tier, -A.int(15, 25), 0); E.narr(S, [A.say('#ix.rumeur.ko#', c)]); E.applyFx(S, { rep: { any: -1 }, stress: 4 }); }
      return;
    }
    if (id === 'rompre_liens') {
      pcLine(); n.ally = 0; if (n.bff) { n.bff = 0; } R.fr = Math.min(R.fr, -12); n.grudge = abs(S) + 3; if (n.rs === 'flirt') { n.rs = ''; n.rom = 0; }
      E.narr(S, [A.say('Tu fis comprendre à ' + nm(S, n) + ' qu’entre vous, c’était fini : sans éclat, sans appel. Il y eut un silence, un regard, puis plus rien.', c)]); E.applyFx(S, { stress: 6 }); return;
    }

    /* ---- Romance ---- */
    if (id === 'rompre') {
      if (n.rs !== 'couple' && n.rs !== 'marie') return; const was = n.rs; pcLine();
      E.narr(S, [A.say('#ix.rompre.out#', c)]); L.endPc(S, n, was); return;
    }
    pcLine();
    // l'autre n'est pas attiré(e) : refus gentil, et on le sait
    if (!nDes && id !== 'nuit') { n.rej = 1; reveal(S, n, 'Ne ressent rien de romantique pour toi.'); L.gain(R, tier, -1, 0); E.narr(S, [A.say('#ix.refus#', c)], 'dial'); E.applyFx(S, { stress: 5 }); return; }
    if (taken && (id === 'flirter' || id === 'galant' || id === 'confesser' || id === 'embrasser')) {
      const weak = has(n.traits, 'impulsif') || has(n.traits, 'ambitieux') || has(n.traits, 'cruel'); if (!(weak && R.rom >= 30 && A.chance(0.2))) { reveal(S, n, 'N’est pas libre.'); E.narr(S, [A.say('#ix.libre#', c)], 'dial'); return; }
    }
    L.cheat(S, n);
    const dcs = { flirter: 9, galant: 9, diner: 9, lune: 9, confesser: 11, embrasser: 8, propose: 8 };
    if (id === 'flirter' || id === 'galant' || id === 'diner' || id === 'lune') {
      const r = roll(dcs[id]), good = r.ok;
      const dr = good ? { flirter: 7, galant: 5, diner: 9, lune: 8 }[id] + A.int(0, 3) : -2, df = good ? 3 : 0;
      L.gain(R, tier, df, dr); if (!n.rs && R.rom >= 20) { n.rs = 'flirt'; E.sys(S, '💞 Quelque chose naît entre ' + nm(S, n) + ' et toi.'); }
      E.narr(S, [A.say('#ix.' + id + (good ? '.ok#' : '.ko#'), c)], 'dial'); react(S, n, good); E.sys(S, (good ? '💗 Romance +' : '💧 Romance −') + Math.abs(Math.round(dr * (dr > 0 ? L.caps(tier).gain : 1))) + '.'); return;
    }
    if (id === 'confesser') {
      const r = roll(dcs.confesser) , ok = r.ok && R.rom >= 35 && R.fr >= 25 && tier !== 'incompatible' && !taken;
      if (ok) { n.rs = 'couple'; n.partner = 1; n.mate = 'pc'; n.rel = n.sex === 'f' ? 'compagne' : 'compagnon'; n.since = abs(S); n.love = 3; L.gain(R, tier, 8, 12); E.narr(S, [A.say('#ix.confesser.ok#', c)], 'dial'); E.sys(S, '💞 ' + (N.isKnown(n) ? n.full : 'Cette personne') + ' est maintenant ' + (n.sex === 'f' ? 'ta compagne' : 'ton compagnon') + '.'); E.note(S, 'En couple avec ' + n.full + '.'); E.applyFx(S, { stress: -14, xp: 10 }); }
      else { n.rej = n.rej || (A.chance(0.4) ? 1 : 0); L.gain(R, tier, 0, -8); E.narr(S, [A.say('#ix.confesser.ko#', c)], 'dial'); E.applyFx(S, { stress: 6 }); }
      return;
    }
    if (id === 'embrasser') {
      const r = roll(dcs.embrasser), good = r.ok || n.rs === 'couple' || n.rs === 'marie';
      L.gain(R, tier, 1, good ? 5 : -4); if (good && !n.rs && R.rom >= 25) n.rs = 'flirt';
      E.narr(S, [A.say('#ix.embrasser.' + (good ? 'ok' : 'ko') + '#', c)], 'dial'); react(S, n, good); return;
    }
    if (id === 'nuit') {
      const couple = n.rs === 'couple' || n.rs === 'marie';
      if (!(x.sexOK && x.caps.sex)) { E.narr(S, ['Ce n’est pas possible.']); return; }
      let good = couple;
      if (!couple) { const r = roll(9); good = r.ok && nDes && !taken; }
      if (!good) { L.gain(R, tier, 0, -4); E.narr(S, [A.say('#ix.nuit.ko#', c)], 'dial'); return; }
      const prot = !!p;
      const hrsLeft = (S.world.hour < 6 ? 6 - S.world.hour : 24 - S.world.hour + 6); E.advance(S, cl(hrsLeft, 4, 9));
      pc.fatigue = cl(pc.fatigue - 25, 0, 100); E.applyFx(S, { stress: -14, hp: 10 }); L.gain(R, tier, 3, 6); if (!n.rs) n.rs = 'flirt';
      E.narr(S, [A.say('#ix.nuit.' + (couple ? 'couple' : 'casual') + '#', c) + ' ' + A.say('#ix.nuit.' + (prot ? 'prot' : 'nopro') + '#', c)]);
      // conséquences (jamais montrées crûment) : une grossesse est possible si les corps le permettent
      let enc = false;
      if (pc.sex === 'f' && n.sex === 'm') enc = L.conceive(S, 'pc', n.id, prot);
      else if (pc.sex === 'm' && n.sex === 'f') enc = L.conceive(S, n.id, 'pc', prot);
      if (enc) S.life.preg[S.life.preg.length - 1].casual = couple ? 0 : 1;
      n.nights = (n.nights || 0) + 1; return;
    }
    if (id === 'propose') {
      const r = roll(dcs.propose), ok = r.ok && x.caps.marry && R.rom >= 70 && R.fr >= 60 && n.rs === 'couple';
      if (ok) { E.narr(S, [A.say('#ix.propose.ok#', c)], 'dial'); L.wedPc(S, n); }
      else { L.gain(R, tier, 0, -5); E.narr(S, [A.say('#ix.propose.ko#', c)], 'dial'); }
      return;
    }
  };
  /** Rompre ou divorcer avec le héros. */
  L.endPc = function (S, n, was) {
    const R = L.rel(S, 'pc', n.id); n.rs = 'ex'; n.partner = 0; n.mate = null; n.love = 0; n.rom = Math.max(0, (n.rom || 0) - 40); R.fr = cl(R.fr - (has(n.traits, 'rancunier') ? 40 : 22), -100, 100); n.since = abs(S); n.rel = null;
    if (was === 'marie') { if (S.w && S.w.spouse === n.id) S.w.spouse = null; n.fixed = null; S.cast.family = (S.cast.family || []).filter((i) => i !== n.id); n.spouse = null; }
    E.applyFx(S, { stress: 18 }); E.sys(S, '💔 Ta relation avec ' + (N.isKnown(n) ? n.full : 'cette personne') + ' est terminée.'); E.note(S, 'Fin de ta relation avec ' + n.full + '.');
    if (S.life.kids.some((k) => S.npcs[k] && has(S.npcs[k].parents, n.id))) E.narr(S, ['Les enfants, eux, ne sauraient jamais très bien qui avait raison. Ce serait le plus dur.']);
  };
  L.wedPc = function (S, n) {
    const pc = S.pc, w = W.ensure(S);
    n.rs = 'marie'; n.partner = 1; n.mate = 'pc'; n.rel = n.sex === 'f' ? 'épouse' : 'époux'; n.spouse = 'pc'; n.since = abs(S); w.spouse = n.id; n.love = 5;
    n.fixed = 'family'; n.home = pc.village + '.' + P.homeId(S); if (n.res && typeof n.res === 'object') n.res.home = P.homeId(S);
    if (n.village !== pc.village) { const old = S.life.rosters[n.village]; if (old) S.life.rosters[n.village] = old.filter((i) => i !== n.id); n.village = pc.village; (S.life.rosters[pc.village] = S.life.rosters[pc.village] || []).push(n.id); }
    S.cast.family = (S.cast.family || []).concat([n.id]);
    L.gain(L.rel(S, 'pc', n.id), 'excellente', 10, 10);
    E.sys(S, '💍 Tu es marié(e) à ' + n.full + '.'); E.note(S, 'Marié(e) à ' + n.full + '.'); if (W.news) W.news(S, pc.name + ' s’est marié(e) avec ' + n.full + '.');
    E.gainXp(S, 30); E.applyFx(S, { stress: -30 });
  };
  /** Infidélité : le/la partenaire du héros peut l'apprendre. */
  L.cheat = function (S, n) {
    const mates = Object.values(S.npcs).filter((x) => x.alive !== false && (x.rs === 'couple' || x.rs === 'marie') && x.id !== n.id);
    if (!mates.length) return; S.life.cheat = S.life.cheat || [];
    mates.forEach((m) => { if (!S.life.cheat.some((c) => c.m === m.id && c.w === n.id)) S.life.cheat.push({ m: m.id, w: n.id, d: abs(S) }); });
    E.sys(S, '⚠ Tu es déjà avec quelqu’un d’autre. Si cela se sait…');
  };
  const oldNewDay2 = E.newDay;
  E.newDay = function (S) {
    oldNewDay2(S);
    if (!S.life || !S.life.cheat || !S.life.cheat.length) return;
    S.life.cheat = S.life.cheat.filter((c) => {
      const m = S.npcs[c.m], o = S.npcs[c.w]; if (!m || m.alive === false || (m.rs !== 'couple' && m.rs !== 'marie')) return false;
      if (!A.chance(0.07)) return abs(S) - c.d < 60;
      const R = L.rel(S, 'pc', m.id); R.fr = cl(R.fr - 35, -100, 100); m.rom = Math.max(0, (m.rom || 0) - 30); m.grudge = abs(S) + 20;
      E.narr(S, [A.say('Ça finit par se savoir : une voisine trop bavarde, un regard de trop. ' + fn(S, m, true) + ' sut tout. Un silence, puis un regard que <nom> n’oublierait pas.', A.ctx(S))]); L.news(S, S.pc.village, 'On dit que ' + S.pc.name + ' aurait trompé ' + fn(S, m) + '.', 'scandale');
      if (m.rom < 15 || R.fr < -10) { L.endPc(S, m, m.rs); }
      return false;
    });
  };

  /* ================= ACTES (E.act) ================= */
  const oldAct = E.act;
  E.act = function (S, a) {
    const n = S.npcs[S.scene.talk];
    switch (a.t) {
      case 'd_sub':
        if (n && (a.arg === 'rom' || a.arg === 'nuit' || a.arg === 'hos')) { S.scene.sub = a.arg; if (a.arg === 'rom') E.sys(S, L.status(S, n)); return; }
        return oldAct(S, a);
      case 'ix': if (!n) return; S.scene.sub = null; return L.pcAct(S, n, a.arg, a.p);
      case 'watch': return L.watch(S);
      case 'drama': return L.meddle(S, a.arg);
      case 'heir': return L.succeed(S, a.arg);
    }
    return oldAct(S, a);
  };

  /* ================= OBSERVER LES GENS, S'EN MÊLER ================= */
  const relPhrase = (S, a, b, R) => {
    if (R.rs === 'marie') return 'sont mariés, et cela se voit';
    if (R.rs === 'couple') return 'forment un couple';
    if (R.rs === 'flirt') return 'se tournent autour avec un intérêt évident';
    if (R.rs === 'ex') return 'ont été ensemble ; ça ne se voit plus que par l’absence de regards';
    if (R.fr >= 60) return 'sont très proches, de ceux qui n’ont plus besoin de parler';
    if (R.fr >= 30) return 'sont amis, sans grande cérémonie';
    if (R.fr <= -50) return 'se détestent cordialement, c’est-à-dire pas du tout cordialement';
    if (R.fr <= -20) return 'ne se supportent pas, et se le montrent peu';
    if (R.fr >= 10) return 'se connaissent et se tolèrent bien';
    return 'se connaissent à peine';
  };
  L.watch = function (S) {
    E.advance(S, 0.5); const ids = (S.scene.npcs || []).filter((i) => S.npcs[i] && S.npcs[i].resident && S.npcs[i].alive !== false); const out = [];
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const a = S.npcs[ids[i]], b = S.npcs[ids[j]], R = L.rel(S, a.id, b.id); if (R.last > -999 || R.rs || Math.abs(R.fr) >= 10) out.push(A.cap1(nm(S, a)) + ' et ' + nm(S, b) + ' ' + relPhrase(S, a, b, R) + '.'); }
    if (!out.length) { E.narr(S, ['Tu observas un moment les allées et venues : des gens qui se croisent, se saluent à peine, vaquent. Rien de notable aujourd’hui.']); return; }
    E.narr(S, ['Tu laissas ton regard traîner. À qui sait regarder, une scène en dit long :'].concat(out.slice(0, 3))); E.gainXp(S, 1);
  };
  L.meddle = function (S, arg) {
    const d = S.scene.drama; if (!d) return; const a = S.npcs[d.a], b = S.npcs[d.b]; if (!a || !b) { S.scene.drama = null; return; }
    E.advance(S, 0.3); const R = L.rel(S, a.id, b.id), ra = L.rel(S, 'pc', a.id), rb = L.rel(S, 'pc', b.id);
    if (arg === 'calm') { const r = E.rollCheck(S, 'charisme', 10); if (r.ok) { R.fr = cl(R.fr + 8, -100, 100); ra.fr += 3; rb.fr += 3; E.narr(S, ['<nom> s’interposa, les mains ouvertes, la voix basse. Il fallut un moment, mais la tension retomba, comme on dégonfle une outre.'].map((x) => A.say(x, A.ctx(S)))); E.gainXp(S, 4); } else { ra.fr -= 2; rb.fr -= 2; E.narr(S, ['Tu essayas d’intervenir, mais ni l’un ni l’autre n’avait envie d’entendre un tiers. « Occupe-toi de tes affaires ! »']); } }
    else if (arg === 'a' || arg === 'b') { const w = arg === 'a' ? a : b, l = arg === 'a' ? b : a; const rw = L.rel(S, 'pc', w.id), rl = L.rel(S, 'pc', l.id); rw.fr += 8; rl.fr -= 8; L.gain(R, 'neutre', -4, 0); E.narr(S, [A.say('<nom> prit publiquement le parti de ' + nm(S, w) + '. ' + A.cap1(nm(S, l)) + ' le fusilla du regard.', A.ctx(S))]); }
    else { R.fr = cl(R.fr - 10, -100, 100); E.narr(S, ['Tu fis exactement ce qu’il ne fallait pas : quelques mots bien choisis, un sourire en coin, et la dispute prit une toute autre tournure.']); E.applyFx(S, { stress: -2 }); }
    S.scene.drama = null; S.menu = null;
  };

  /* ================= HUB : observer, s'en mêler ================= */
  const oldHub = E.hub;
  E.hub = function (S) {
    const Lh = oldHub(S); if (S.journey || S.mode !== 'free') return Lh;
    const mk = (id, label, t, arg, hint) => ({ id, label, a: { t, arg }, hint, kind: 'people' });
    const ids = (S.scene.npcs || []).filter((i) => S.npcs[i] && S.npcs[i].resident && S.npcs[i].alive !== false);
    const dr = S.scene.drama, ins = [];
    if (dr && dr.day === abs(S) && ids.indexOf(dr.a) >= 0 && ids.indexOf(dr.b) >= 0) { ins.push(mk('dr_c', '🕊 Calmer la dispute entre ' + nm(S, S.npcs[dr.a]) + ' et ' + nm(S, S.npcs[dr.b]), 'drama', 'calm', 'Charisme')); ins.push(mk('dr_a', '⚖ Prendre le parti de ' + nm(S, S.npcs[dr.a]), 'drama', 'a', '')); ins.push(mk('dr_b', '⚖ Prendre le parti de ' + nm(S, S.npcs[dr.b]), 'drama', 'b', '')); }
    else if (ids.length >= 2) ins.push(mk('watch', '👀 Observer les gens autour de toi', 'watch', null, 'Qui s’entend avec qui ?'));
    if (!ins.length) return Lh;
    const i = Lh.findIndex((c) => c.a && (c.a.t === 'menu_move' || c.a.t === 'menu_time'));
    Lh.splice(i < 0 ? Lh.length : i, 0, ...ins); return Lh;
  };

  /* ================= PARTOUT : actualités, parenté, libellés ================= */
  const oldNews = N.news;
  N.news = function (S, n) {
    const rec = ((S.life || {}).news || []).filter((x) => x.v === S.loc.village && abs(S) - x.d <= 150 && x.t.indexOf(n.nom || '###') < 0);
    if (rec.length && A.chance(0.55)) {
      E.advance(S, 0.3); const it = A.pick(rec.slice(0, 8));
      E.narr(S, [N.says(S, n, A.say('#news.intro#', N.ctx(S, n)) + ' ' + it.t)], 'dial'); E.gainXp(S, 1); N.bump(S, n, 'news', 1); return;
    }
    return oldNews(S, n);
  };
  const oldLabel = N.label;
  N.label = function (S, n) { let s = oldLabel(S, n); const p = L.pregOf(S, n.id); if (p && abs(S) - p.c >= 70) s += ' 🤰'; return s; };
  const oldTalk = E.talkTo;
  E.talkTo = function (S, id) {
    L.ensure(S); const n = S.npcs[id]; oldTalk(S, id); if (!n) return; n.lastI = abs(S);
    // la grossesse d'un PNJ dont le héros est le père : annoncée en face
    const p = L.pregOf(S, id);
    if (p && p.f === 'pc' && !p.said && abs(S) - p.c >= 30 && n.disp >= 0) { p.said = 1; p.told = 1; E.narr(S, [N.says(S, n, 'Je dois te dire quelque chose. J’attends un enfant. C’est le tien.')], 'dial'); E.sys(S, '🤰 ' + n.full + ' attend ton enfant.'); E.note(S, n.full + ' attend ton enfant.'); }
    else if (p && abs(S) - p.c >= 90 && N.isKnown(n)) E.narr(S, [A.say('Le ventre de ' + n.nom + ' s’était arrondi ; on sentait la fatigue et l’impatience, dans la même respiration.', A.ctx(S))]);
  };

  /* ================= ÉDUCATION : ce que tu transmets à tes enfants ================= */
  ['lesson', 'play', 'story', 'meal', 'gift'].forEach((k) => { const old = N[k]; if (!old) return; N[k] = function (S, n) { const r = old.apply(N, arguments); if (n && n.parents && has(n.parents, 'pc') && n.age < 6) { n.edu = (n.edu || 0) + 1; } return r; }; });
  /* ================= TEXTE LIBRE ================= */
  L.free = function (S, n, t) {
    const go = (id, p) => { S.scene.sub = null; L.pcAct(S, n, id, p); return true; };
    if (/\b(flirte|drague|seduis|fais du charme|charmer)\b/.test(t)) return go('flirter');
    if (/\b(embrasse|un baiser)\b/.test(t)) return go('embrasser');
    if (/\b(je t aime|je me declare|me declarer|mes sentiments)\b/.test(t)) return go('confesser');
    if (/\b(epouse moi|marie toi avec moi|demande en mariage|ta main|veux tu m epouser)\b/.test(t)) return go('propose');
    if (/\b(passer la nuit|coucher avec|dormir avec|faire l amour|rester cette nuit)\b/.test(t)) { S.scene.sub = 'nuit'; E.narr(S, ['Tu laisses entendre ce que tu aimerais. Reste à savoir comment vous le vivrez.']); return true; }
    if (/\b(promenade|promener|marchons)\b/.test(t)) return go('promenade');
    if (/\b(rompre|je te quitte|c est fini entre nous)\b/.test(t)) return go('rompre');
    if (/\b(on est amis|deviens mon ami|sois mon ami|veux tu etre mon ami)\b/.test(t)) return go('amitie');
    if (/\b(invite toi a diner|diner ensemble|veux tu diner)\b/.test(t)) return go('diner');
    return false;
  };
})();
