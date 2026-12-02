/* Atlas GM FR — Postes et carrières : garde, médecin, instructeur, forces spéciales, renseignement, chasseur, artisan. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, EV = A.EV, Wd = EV.W, W = A.W, V = (id) => A.VILLAGES[id];
  const say = (S, t, x) => A.say(t, A.ctx(S, x));
  const mk = (role, o) => (S) => ({ npc: E.genNpc(S, Object.assign({ role }, o || {})) });

  /* id: nom, rang minimal, prérequis, grades de carrière, description */
  A.POSTS = {
    garde: { nom: 'Garde du village', min: 2, tiers: ['Garde de quartier', 'Chef de poste', 'Capitaine de la garde'], stat: 'force', desc: 'Patrouilles, arrestations, ordre public. Le quotidien du village.', req: () => null },
    medecin: { nom: 'Ninja médical', min: 2, tiers: ['Infirmier de garde', 'Ninja médical', 'Chef du service de soins'], stat: 'esprit', desc: 'Hôpital, urgences, poisons. Les mains qui recousent ce que les autres déchirent.', req: (pc) => (pc.stats.esprit >= 3 || pc.stats.controle >= 4 || pc.clan === 'senju' ? null : 'Esprit 3 ou Contrôle 4 requis.') },
    instructeur: { nom: 'Instructeur à l’Académie', min: 5, tiers: ['Assistant d’instruction', 'Instructeur', 'Directeur de promotion'], stat: 'charisme', desc: 'Former la relève. Les élèves oublient beaucoup, mais jamais un bon professeur.', req: () => null },
    anbu: { nom: 'Forces spéciales (ANBU)', min: 5, tiers: ['Recrue de l’ombre', 'Agent masqué', 'Capitaine d’escouade'], stat: 'vitesse', desc: 'Missions que le village ne reconnaît pas. Un masque, aucun nom.', req: (pc, S) => ((pc.rep[pc.village] || 0) >= 8 ? null : 'Réputation 8 auprès du village requise.') },
    espion: { nom: 'Agent de renseignement', min: 4, tiers: ['Informateur', 'Agent infiltré', 'Maître-espion'], stat: 'perception', desc: 'Écouter, retenir, rapporter. Savoir avant les autres.', req: () => null },
    chasseur: { nom: 'Chasseur de renégats', min: 6, tiers: ['Traqueur', 'Chasseur de renégats', 'Chef des traqueurs'], stat: 'perception', desc: 'Traquer les ninjas déserteurs, les ramener ou les faire taire.', req: () => null },
    artisan: { nom: 'Artisan / marchand', min: 0, tiers: ['Apprenti', 'Artisan', 'Maître d’atelier'], stat: 'charisme', desc: 'Forge, cuisine, étal, apothicairerie : un métier civil pour qui n’aime pas la guerre.', req: () => null }
  };
  const TIER_AT = [0, 6, 16];
  W.tier = (w) => (w.postXp >= TIER_AT[2] ? 2 : w.postXp >= TIER_AT[1] ? 1 : 0);
  W.postTitle = (S) => { const w = W.ensure(S); const p = A.POSTS[w.post]; return p ? p.tiers[W.tier(w)] : null; };

  W.menuPost = function (S, items) {
    const w = W.ensure(S), pc = S.pc;
    if (w.status === 'kage') { items.push({ label: '👑 Gouverner ' + V(pc.village).court, t: 'w_gov' }); return; }
    if (w.post) { items.push({ label: '💼 Prendre son service — ' + W.postTitle(S), t: 'w_serve', hint: 'Quelques heures, paye et expérience' }); items.push({ label: '📋 Quitter mon poste', t: 'w_quit' }); }
    else items.push({ label: '💼 Chercher un poste', t: 'w_post', hint: 'Garde, médecin, instructeur, ANBU, espion…' });
  };
  W.postMenu = function (S) {
    const pc = S.pc;
    S.menu = { title: 'Postes disponibles', items: Object.keys(A.POSTS).map((id) => { const p = A.POSTS[id], bad = (pc.rankIdx < p.min ? 'Grade : ' + A.GRADES[p.min].nom : p.req(pc, S)) || (['chasseur', 'anbu', 'garde', 'medecin', 'espion', 'instructeur'].indexOf(id) >= 0 && !W.isShinobi(S) ? 'Réservé aux shinobi du village' : null); return { label: p.nom, t: 'w_apply', arg: id, hint: bad ? '🔒 ' + bad : p.desc }; }) };
  };
  W.apply = function (S, id) {
    const p = A.POSTS[id], pc = S.pc, w = W.ensure(S);
    const bad = (pc.rankIdx < p.min ? 'Grade insuffisant.' : p.req(pc, S)) || (id !== 'artisan' && !W.isShinobi(S) ? 'Réservé aux shinobi du village.' : null);
    if (bad) { E.sys(S, bad); return; }
    E.advance(S, 1);
    const r = E.rollCheck(S, p.stat, 8 + p.min); if (!r.ok && A.chance(0.5)) { E.narr(S, [say(S, 'On écouta <nom>, on prit des notes, on promit de répondre. La réponse fut brève : pas cette fois. On pourrait retenter plus tard, avec un peu plus de métier.')]); return; }
    w.post = id; w.postXp = 0;
    E.narr(S, [say(S, 'On remit à <nom> un papier tamponné, une adresse, un horaire. Le poste de **' + p.tiers[0] + '** était à lui. « Tu commences demain. Ne sois pas en retard. »')]);
    E.note(S, 'Nouveau poste : ' + p.nom + '.'); E.gainXp(S, 6);
  };
  W.quit = function (S) { const w = W.ensure(S), p = A.POSTS[w.post]; if (!p) return; E.narr(S, [say(S, '<nom> rendit son insigne de ' + p.nom.toLowerCase() + ', serra quelques mains, et prit la porte sans fanfare. Un chapitre se refermait.')]); E.note(S, 'A quitté le poste : ' + p.nom + '.'); w.post = null; w.postXp = 0; };
  W.serve = function (S) {
    const w = W.ensure(S), pc = S.pc, p = A.POSTS[w.post]; if (!p) return;
    const key = 'srv_' + S.world.year + '_' + S.world.day;
    if (S.flags[key] >= 2) { E.narr(S, ['Tu as fait ton quota de service pour aujourd’hui. Le reste de la journée est à toi.']); return; }
    S.flags[key] = (S.flags[key] || 0) + 1;
    const tier = W.tier(w), pay = Math.round((50 + tier * 45 + pc.rankIdx * 12) * (0.9 + A.rng() * 0.3));
    E.advance(S, 5); pc.ryo += pay; pc.fatigue = A.clamp(pc.fatigue + 12, 0, 100); w.postXp++; E.gainXp(S, 5 + tier * 3);
    E.sys(S, '💼 Service : +' + pay + ' ryō · ' + p.tiers[tier] + ' (' + w.postXp + ' service' + (w.postXp > 1 ? 's' : '') + ').');
    if (W.tier(w) > tier) { E.narr(S, [say(S, 'À la fin de la journée, un supérieur convoqua <nom> : il était promu **' + p.tiers[W.tier(w)] + '**. Rien d’éclatant : un nouvel insigne, plus de responsabilités, et un regard différent chez ceux qui vous saluaient hier.')]); E.note(S, 'Promu : ' + p.tiers[W.tier(w)] + '.'); }
    if (!EV.draw(S, 'post_' + w.post)) E.narr(S, [say(S, 'La journée de service passa dans le calme : des tâches répétées, quelques mots échangés, la satisfaction de faire exactement ce que l’on attendait de <nom>.')]);
  };
  const oldMore = W.more;
  W.more = function (S, a) {
    switch (a.t) {
      case 'w_post': return W.postMenu(S);
      case 'w_apply': S.menu = null; return W.apply(S, a.arg);
      case 'w_serve': S.menu = null; return W.serve(S);
      case 'w_quit': S.menu = null; return W.quit(S);
      default: return oldMore ? oldMore(S, a) : undefined;
    }
  };

  const post = (id) => (S) => S.w && S.w.post === id;
  /* ---------- GARDE ---------- */
  EV.add({ id: 'p_garde_1', trig: ['post_garde'], cond: post('garde'), setup: mk('voyageur'), text: ['À la tombée du jour, au poste de garde de la porte est, un homme essaya de passer avec trois sacs de farine. <npc.nom>, <npc.look>, sourit trop fort. L’un des sacs bougeait.'],
    ch: [{ l: 'Fouiller les sacs', st: 'perception', dc: 11, win: Wd('Sous la farine : deux gamins, terrorisés. L’homme les avait volés dans un village voisin pour les revendre. <nom> ne le lâcha pas.', { xp: 14, rep: { any: 2 }, ryo: 60 }), fail: Wd('<nom> ne vit rien d’anormal. Le sac bougea de nouveau, loin déjà.', { stress: 4 }) },
      { l: 'Le laisser passer', win: Wd('<nom> fit signe d’avancer. Une consigne : ne pas chercher d’ennuis. Mais la nuit, le sac continua de bouger dans sa tête.', { stress: 6 }) }] });
  EV.add({ id: 'p_garde_2', trig: ['post_garde'], cond: post('garde'), setup: mk('noble'), text: ['Un notable, <npc.nom>, <npc.look>, exigea qu’on lui ouvre une porte close. « Je suis attendu par <kage> lui-même. » Il n’avait aucun papier.'],
    ch: [{ l: 'Refuser fermement', st: 'volonte', dc: 11, win: Wd('<nom> croisa les bras. Le notable fulmina, menaça, puis céda. Le lendemain, un mot de <kage> remercia le zèle du garde.', { xp: 10, rep: { any: 3 } }), fail: Wd('Le notable éleva la voix, puis fit venir un supérieur. <nom> fut sermonné<e> en public.', { stress: 6, rep: { any: -1 } }) },
      { l: 'Le laisser entrer', win: Wd('Un papier froissé, un nom prononcé trop vite : <nom> s’effaça. Plus tard, il fallut expliquer pourquoi.', { rep: { any: -2 }, stress: 4 }) }] });
  EV.add({ id: 'p_garde_3', trig: ['post_garde'], cond: post('garde'), text: ['Une bagarre éclata devant une taverne : cinq hommes, des chaises, des cris. Un gamin pleurait sous une table.'],
    ch: [{ l: 'Intervenir seul', win: Wd('<nom> plongea dans la mêlée, un coup de coude, un autre, et la bagarre se dissipa.', { xp: 10, hp: -6 }, { combat: { kind: 'bandit', delta: -1 } }) },
      { l: 'Calmer le jeu par la voix', st: 'charisme', dc: 12, win: Wd('<nom> haussa la voix, comme on ordonne à un chien trop agité. Le silence retomba, tendu, puis un à un les bras s’abaissèrent.', { xp: 12, rep: { any: 2 } }), fail: Wd('Personne n’écouta. Un tabouret vola. <nom> prit le plus gros du choc.', { hp: -10, stress: 4 }) }] });
  /* ---------- MÉDECIN ---------- */
  EV.add({ id: 'p_med_1', trig: ['post_medecin'], cond: post('medecin'), setup: mk('enfant'), text: ['Aux urgences, un enfant, <npc.nom>, <npc.look>, fut déposé sur la table : une jambe cassée net, une fièvre qui montait. Les parents attendaient dans le couloir, livides.'],
    ch: [{ l: 'Réduire la fracture et poser une attelle', st: 'controle', dc: 12, win: Wd('Un geste sec, un fil de chakra pour apaiser la douleur, une attelle propre. L’enfant respira à fond, étonné de n’avoir plus mal.', { xp: 14, rep: { any: 3 }, ryo: 40 }), fail: Wd('La fracture reprit de travers. Il faudrait un deuxième passage, plus douloureux.', { stress: 6 }) },
      { l: 'Se concentrer sur la fièvre d’abord', st: 'esprit', dc: 12, win: Wd('<nom> chercha la cause plutôt que le symptôme : une plaie ignorée, un début d’infection. On la nettoya avant qu’elle ne devienne grave.', { xp: 16, rep: { any: 3 } }), fail: Wd('Le diagnostic hésita. La fièvre baissa seule, par chance, et personne n’osa dire merci.', { xp: 4 }) }] });
  EV.add({ id: 'p_med_2', trig: ['post_medecin'], cond: post('medecin'), setup: mk('ninja'), text: ['Un ninja, <npc.nom>, <npc.look>, revenu d’une mission, se fit amener d’urgence : une lame empoisonnée lui avait frôlé le flanc. Il refusait qu’on l’examine. « Je dois rapporter un message avant, vous comprenez ? »'],
    ch: [{ l: 'Imposer le soin', st: 'charisme', dc: 12, win: Wd('« Le message attendra le temps d’un antidote. Mort, vous ne livrerez rien. » <npc.nom> céda, et sa couleur revint.', { xp: 14, rel: 14 }), fail: Wd('Il se débattit, arracha ses bandages, partit en titubant. <nom> eut peine à sauver ce qui pouvait l’être.', { stress: 8 }) },
      { l: 'Prendre le message à sa place', st: 'volonte', dc: 11, win: Wd('<npc.nom> acquiesça, soulagé. <nom> remit la lettre, courut jusqu’au destinataire. Le blessé fut sauvé, et le message aussi.', { xp: 16, rel: 18, rep: { any: 2 } }), fail: Wd('Le message arriva trop tard pour son destinataire, et le blessé en voulut un peu à <nom>.', { rel: -6, stress: 6 }) }] });
  EV.add({ id: 'p_med_3', trig: ['post_medecin'], cond: post('medecin'), text: ['Une épidémie, légère mais tenace, courait dans un quartier pauvre. Les familles n’osaient plus appeler les médecins, par peur de la quarantaine. Quelqu’un devait aller sur place.'],
    ch: [{ l: 'Visiter les maisons une à une', st: 'endurance', dc: 11, win: Wd('Trois jours à courir de porte en porte, à laver, à rassurer. L’épidémie plia, et le quartier retint le nom de <nom>.', { xp: 20, fat: 25, rep: { any: 4 }, time: 8 }), fail: Wd('<nom> fut épuisé<e> avant d’avoir fini. D’autres prirent le relais ; le quartier ne reprocha rien, mais ne remercia pas non plus.', { xp: 8, fat: 35, hp: -8, time: 8 }) },
      { l: 'Préparer un remède collectif', st: 'esprit', dc: 13, win: Wd('Une infusion, un dosage, des affiches : <nom> inventa une méthode plus économe. L’hôpital la garda en archive.', { xp: 22, rep: { any: 3 }, codex: 'chrono' }), fail: Wd('La recette fut trop faible. Il faudrait recommencer.', { xp: 6, stress: 5 }) }] });
  /* ---------- INSTRUCTEUR ---------- */
  EV.add({ id: 'p_inst_1', trig: ['post_instructeur'], cond: post('instructeur'), setup: mk('eleve'), text: ['En fin de cours, un élève, <npc.nom>, <npc.look>, resta après la cloche. « Je n’y arrive pas, maître. Les autres comprennent, moi non. Je ne suis pas fait pour ça. »'],
    ch: [{ l: 'Lui montrer le geste autrement', st: 'esprit', dc: 11, win: Wd('<nom> changea de méthode : un exemple concret, une image, un défi simple. Le visage de l’élève s’éclaira. Quelque chose venait de naître.', { xp: 14, rel: 20, rep: { any: 2 } }), fail: Wd('<nom> expliqua trois fois, de la même manière. L’élève hocha la tête sans comprendre, par politesse.', { stress: 4 }) },
      { l: 'Lui raconter ses propres échecs', st: 'charisme', dc: 10, win: Wd('« Moi aussi, j’ai raté six fois. » L’élève leva des yeux incrédules, puis se mit à rire. Le plus dur était passé.', { xp: 12, rel: 24 }), fail: Wd('L’élève prit la confidence pour un aveu de faiblesse. La suite fut plus froide.', { rel: -4 }) }] });
  EV.add({ id: 'p_inst_2', trig: ['post_instructeur'], cond: post('instructeur'), text: ['Pendant l’exercice de lancer, un élève décocha un kunai de travers, qui fila droit vers une fenêtre où se tenait un petit. <nom> n’eut qu’une fraction de seconde.'],
    ch: [{ l: 'Intercepter le kunai', st: 'vitesse', dc: 13, win: Wd('Un éclair, un cliquetis. Le kunai tomba dans la poussière. La cour retint son souffle, puis applaudit. L’élève fautif, livide, balbutia des excuses.', { xp: 18, rep: { any: 3 } }), fail: Wd('Le kunai frôla l’enfant, par chance sans le toucher. L’inspection fut sévère.', { hp: -4, stress: 8, rep: { any: -1 } }) }] });
  EV.add({ id: 'p_inst_3', trig: ['post_instructeur'], cond: post('instructeur'), setup: mk('noble'), text: ['Un parent influent, <npc.nom>, <npc.look>, vint se plaindre que son fils n’avait pas les meilleures notes. « Trouvez-lui un meilleur classement, ou je me plaindrai plus haut. »'],
    ch: [{ l: 'Tenir bon : les notes sont les notes', st: 'volonte', dc: 12, win: Wd('« Je note ce que je vois. » Le parent fulmina, mais l’élève, en l’apprenant, redoubla d’efforts. Au trimestre suivant, il avait gagné ses points.', { xp: 16, rep: { any: 2 } }), fail: Wd('Le parent fit jouer ses relations : <nom> fut réprimandé, sans que les notes changent.', { stress: 7 }) },
      { l: 'Arrondir un peu', win: Wd('Un point ici, une indulgence là. Rien de grave. Mais <nom> garda un goût amer, et l’élève n’apprit rien de plus.', { ryo: 100, rep: { any: -2 }, stress: 4 }) }] });
  /* ---------- ANBU ---------- */
  EV.add({ id: 'p_anbu_1', trig: ['post_anbu'], cond: post('anbu'), setup: mk('ninja'), text: ['Le message arriva sans signature : un nom, une adresse, une heure. Sous le masque, <nom> n’avait plus de visage. La cible, <npc.nom>, <npc.look>, un officier du village, soupçonné de vendre des informations à un pays voisin.'],
    ch: [{ l: 'Le filer et réunir des preuves', st: 'perception', dc: 13, win: Wd('Trois nuits de filature : une rencontre dans une cave, un parchemin échangé contre un sac. Les preuves tenaient. Le tribunal serait discret et rapide.', { xp: 26, rep: { any: 3 }, ryo: 200 }), fail: Wd('La cible sentit la filature et changea de route. L’affaire fut classée, à regret.', { xp: 6, stress: 6 }) },
      { l: 'Le confronter directement', st: 'charisme', dc: 14, win: Wd('« Je sais. » Trois mots, et l’officier s’effondra. Il parla, longtemps, soulagé de ne plus mentir.', { xp: 24, rep: { any: 2 }, ryo: 150 }), fail: Wd('Il tira un kunai, de nulle part.', {}, { combat: { kind: 'nuke', delta: 1 } }) }] });
  EV.add({ id: 'p_anbu_2', trig: ['post_anbu'], cond: post('anbu'), text: ['L’ordre venait d’en haut, court et sec : retrouver un convoi qui n’était jamais arrivé, sans éveiller l’attention. La piste menait à un entrepôt vide, à une trace de roues, à un sceau d’un clan que <nom> aurait préféré ne pas reconnaître.'],
    ch: [{ l: 'Rapporter exactement ce que l’on a vu', win: Wd('Le rapport fut court, exact, glaçant. Son supérieur le lut deux fois, puis le brûla. « Merci. Vous n’avez rien vu. »', { xp: 22, rep: { any: 2 }, stress: 4 }) },
      { l: 'Poursuivre l’enquête par ses propres moyens', st: 'esprit', dc: 14, win: Wd('<nom> remonta jusqu’au clan, jusqu’à un nom, jusqu’à une famille entière qui mentait pour se protéger. La vérité ne rendait pas la décision plus simple.', { xp: 30, stress: 8, codex: 'chrono' }), fail: Wd('<nom> toucha à ce qui ne devait pas l’être. On lui fit comprendre, poliment, de se tenir tranquille.', { xp: 8, rep: { any: -2 }, stress: 8 }) }] });
  EV.add({ id: 'p_anbu_3', trig: ['post_anbu'], cond: post('anbu'), text: ['Après une longue mission, le masque colla à la peau. En rentrant, <nom> croisa dans la rue un enfant qui jouait. L’enfant leva les yeux, et ne dit rien : il avait compris à qui il avait affaire.'],
    ch: [{ l: 'Retirer le masque, sourire', win: Wd('Le masque tomba. L’enfant sourit à son tour, pas tout à fait rassuré. Un moment simple, qui pesait plus que la mission.', { stress: -10, xp: 6 }) },
      { l: 'Garder le masque, passer son chemin', win: Wd('<nom> continua sans un mot. Le masque était un devoir. C’était aussi, de plus en plus, une habitude.', { stress: 6, xp: 8 }) }] });
  /* ---------- ESPION ---------- */
  EV.add({ id: 'p_esp_1', trig: ['post_espion'], cond: post('espion'), setup: mk('informateur'), text: ['Dans une taverne enfumée, un contact, <npc.nom>, <npc.look>, glissa un papier sous un verre. « Les gars du nord se préparent à quelque chose. Je ne sais pas quoi, mais ils achètent des cordes, du sel, et beaucoup de sceaux. »'],
    ch: [{ l: 'Creuser l’information', st: 'perception', dc: 12, win: Wd('<nom> relia les achats, les dates, les rumeurs : une opération de franchissement de frontière, prévue d’ici trois semaines. Un rapport précis, qui arriva à temps.', { xp: 20, ryo: 120, pol: { v: 'any', d: -1 } }), fail: Wd('Rien d’assez solide pour être rapporté. <nom> repartit avec un doute en poche.', { xp: 5 }) },
      { l: 'Payer pour en savoir plus', cost: 80, cond: (S) => S.pc.ryo >= 80, win: Wd('Une bourse, un nom, une adresse. L’information valait son prix : c’était même la meilleure de la saison.', { xp: 18, ryo: 60 }) }] });
  EV.add({ id: 'p_esp_2', trig: ['post_espion'], cond: post('espion'), text: ['Une mission de repérage : entrer dans les locaux d’une société commerciale étrangère, copier un registre, ressortir. Rien de plus. Rien de moins.'],
    ch: [{ l: 'Entrer par les toits', st: 'vitesse', dc: 13, win: Wd('Une tuile, un volet, un couloir : <nom> copia le registre à la lueur d’un petit sceau, puis ressortit sans un bruit.', { xp: 22, ryo: 140 }), fail: Wd('Un gardien, une alarme, une fuite acharnée. Le registre ne fut pas copié.', { hp: -8, stress: 6 }) },
      { l: 'Se faire engager comme commis', st: 'charisme', dc: 12, win: Wd('Trois jours de courses, de sourires, de listes à recopier. À la fin, <nom> connaissait le registre mieux que son propriétaire.', { xp: 20, ryo: 110, time: 24 }), fail: Wd('On soupçonna <nom> d’avoir un peu trop d’intérêt pour les papiers. L’engagement prit fin.', { stress: 4, time: 8 }) }] });
  EV.add({ id: 'p_esp_3', trig: ['post_espion'], cond: post('espion'), text: ['Un contrôle de routine révéla qu’un agent allié avait changé de camp : il ne répondait plus aux signaux, déplaçait ses rendez-vous. Le soupçon pesait sur lui, et sur ceux qui l’avaient recruté.'],
    ch: [{ l: 'Le rencontrer en secret', st: 'charisme', dc: 13, win: Wd('<nom> le trouva effrayé, endetté, menacé. On le fit rentrer, discrètement, avec un nouveau nom.', { xp: 24, rel: 16 }), fail: Wd('Le rendez-vous tourna au piège. <nom> s’en sortit de justesse.', { hp: -10 }, { combat: { kind: 'nuke', delta: 0 } }) },
      { l: 'Signaler le doute à son supérieur', win: Wd('Le rapport fut transmis. On ne dit pas à <nom> ce qui arriva à l’agent. C’était mieux ainsi.', { xp: 10, stress: 6 }) }] });
  /* ---------- CHASSEUR ---------- */
  EV.add({ id: 'p_chas_1', trig: ['post_chasseur'], cond: post('chasseur'), setup: (S) => ({ npc: E.genNpc(S, { role: 'ninja', village: S.pc.village, traits: ['calculateur', 'prudent'], lvl: 3, disp: -20 }) }), text: ['Un déserteur, <npc.nom>, <npc.look>, se cachait dans une ferme abandonnée, à deux jours de marche. Ancien officier, à ce qu’on disait, parti pour une histoire d’ordres qu’il n’avait pas voulu exécuter.'],
    ch: [{ l: 'L’affronter de face', win: Wd('<nom> poussa la porte. L’homme l’attendait, une lame à la main, calme. « J’espérais un autre chasseur. Mais soit. »', {}, { combat: { kind: 'nuke', useNpc: true, delta: 1, onWin: { t: 'Le déserteur s’effondra, vaincu. On le ramènerait, ou non. Ce n’était plus à <nom> d’en décider.', fx: { xp: 20, ryo: 260, rep: { any: 2 } } } } }) },
      { l: 'Le convaincre de rentrer', st: 'charisme', dc: 14, win: Wd('Un long échange, une promesse, un vieux souvenir évoqué. L’homme posa sa lame. « Je rentrerai. Mais pas enchaîné. »', { xp: 28, ryo: 220, rep: { any: 3 } }), fail: Wd('La discussion tourna court : l’homme s’enfuit par la fenêtre arrière.', { xp: 6, fat: 8 }) }] });
  EV.add({ id: 'p_chas_2', trig: ['post_chasseur'], cond: post('chasseur'), text: ['Une trace claire : des cendres, une empreinte, un message laissé sur un arbre. Le renégat voulait être suivi. Un piège, probablement.'],
    ch: [{ l: 'Suivre la piste en prenant son temps', st: 'perception', dc: 13, win: Wd('<nom> contourna deux pièges, désamorça un sceau, et arriva sur le campement avant que quiconque n’ait été prévenu. Un travail propre.', { xp: 24, ryo: 200 }), fail: Wd('Un fil, un cliquetis, une détonation : <nom> s’en tira avec une brûlure et beaucoup d’humiliation.', { hp: -14, stress: 5 }) },
      { l: 'Foncer droit sur la source', win: Wd('<nom> ignora les pièges et chargea. Quelqu’un l’attendait, sourire en coin.', { xp: 12 }, { combat: { kind: 'nuke', delta: 1 } }) }] });
  /* ---------- ARTISAN ---------- */
  EV.add({ id: 'p_art_1', trig: ['post_artisan'], cond: post('artisan'), setup: mk('ninja'), text: ['Un ninja, <npc.nom>, <npc.look>, entra dans l’atelier, une lame ébréchée dans les mains. « On m’a dit que vous faisiez de bonnes réparations. J’ai besoin d’une réparation parfaite. »'],
    ch: [{ l: 'Prendre le temps de refaire le fil', st: 'controle', dc: 12, win: Wd('Trois heures de meulage, un peu de chakra dans le grain de l’acier. Quand <nom> rendit la lame, le ninja la fit tourner, puis sourit : « Voilà qui est mieux qu’avant. »', { xp: 12, ryo: 180, rel: 14 }), fail: Wd('Le fil ne tint pas. Il fallut rembourser la moitié du travail et s’excuser.', { ryo: -40, stress: 4 }) },
      { l: 'Lui proposer une lame neuve à bon prix', st: 'charisme', dc: 12, win: Wd('« Je n’avais pas prévu ça… mais pourquoi pas. » La vente fut honorable et la lame, magnifique.', { xp: 10, ryo: 260 }), fail: Wd('Le ninja haussa les épaules, vexé d’avoir été poussé à acheter.', { xp: 3 }) }] });
  EV.add({ id: 'p_art_2', trig: ['post_artisan'], cond: post('artisan'), text: ['Une rumeur courait : un concurrent du quartier, jaloux, aurait fait courir le bruit que les marchandises d’ici étaient de mauvaise qualité. Les clients se faisaient rares.'],
    ch: [{ l: 'Répondre par un travail irréprochable', st: 'endurance', dc: 11, win: Wd('<nom> redoubla de soin. Un mois plus tard, la rumeur avait fondu, et la clientèle revenait, un peu honteuse.', { xp: 12, ryo: 160, time: 4 }), fail: Wd('Le travail fut bon, la rumeur plus forte. Les clients ne reviendraient pas tous.', { xp: 4, ryo: -30 }) },
      { l: 'Confronter le concurrent', st: 'charisme', dc: 12, win: Wd('Une conversation franche, quelques mots bien placés : le concurrent se rétracta en public. L’honneur du métier était sauf.', { xp: 14, ryo: 90 }), fail: Wd('La discussion tourna à la dispute. Le quartier prit parti, et pas toujours pour le bon côté.', { stress: 6 }) }] });
})();
