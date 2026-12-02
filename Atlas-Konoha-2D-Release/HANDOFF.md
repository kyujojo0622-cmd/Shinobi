# Atlas FR — notes de passation (pour continuer dans une nouvelle conversation)

Jeu de rôle Naruto solo, hors-ligne, en français, sans IA ni API : un « Auteur » à règles écrit le texte.
Monde ouvert (10 villages : kiri, konoha, suna, oto, iwa, kumo, ame, kusa, taki, yuki), clans, jinchūriki,
emplacements de techniques, vie des PNJ (Sims/CK3), générations, pouvoir, progression. Pas de système « prime/propriété » GTA (l’économie « monde vivant » est un vrai budget : loyer, vivres, équipement, entretien).

## Contenu du paquet
- `app/` : le jeu (HTML/CSS/JS purs, aucune dépendance). `app/index.html` marche en double-clic (file://) et comme `resources/app` d'Electron.
- `dist/Atlas-FR/` : livrable (JOUER.html = tout-en-un, LISEZMOI.txt = notice joueur, resources/app = copie de `app/`). `dist/Atlas-FR.zip` = livrable zippé.
- `tools/build-single.js` : fabrique JOUER.html (lit la liste des scripts dans `app/index.html`).
- `tests/` : scripts de test Node (et Playwright pour *.test.js). `tests/load.js` charge le moteur sans navigateur.

## Build
```
cd atlas-fr
rm -rf dist/Atlas-FR/resources/app && cp -r app dist/Atlas-FR/resources/app
node tools/build-single.js
cd dist && rm -f Atlas-FR.zip && zip -qr Atlas-FR.zip Atlas-FR
```
Notice joueur : éditer `dist/Atlas-FR/LISEZMOI.txt` directement.

## Architecture (scripts classiques, globals sous `window.ATLAS` = `A`)
Ordre de chargement (index.html) :
util, lore, data, lore2, clans_konoha, clans_extra, perks, author, engine, combat, missions, events, story, world,
world_wild, world_jobs, world_social, rules, social, places, life, life_pc, demog, power, progress, progress_data, ux,
**m2_data, m2_art, m2_war, m2_battle, m2_duty, m2_eco, m2_hub, m2_ux, m2_sim** (sessions « Monde vivant »), lzstore, parser, ui.
- `A.E` moteur (état, PNJ, temps, actions `E.act(S,{t,arg})`, dialogues, hub `E.hub`, `E.choices`), `A.C` combat, `A.EV` événements,
  `A.W` monde, `A.M` missions, `A.N` social, `A.P` lieux, `A.T` traits, `A.L` vie/amour/famille, `A.G` démographie (demog.js),
  `A.POL` pouvoir (power.js), `A.PRG` progression (progress.js + progress_data.js), `A.LZ` compression des sauvegardes.
- Motif de branchement : `const old = E.x; E.x = function(...) { …; return old.apply(this, arguments) }`.
- Menus : `S.menu={title,items:[{label,t,arg,hint}]}` ; chaque action doit remettre `S.menu=null`. Choix de dialogue : `{id,label,a:{t,arg},hint,kind,tags}`.
- Temps : `abs(S)=S.world.year*360+S.world.day`.
- Techniques : `A.defTech(id, nom, art, rang, type, fx, opts)` (opts : clan, desc, sp, pow, st, jin, cout, req, innate, prg, sage, vis, blind, gate…).
  Coûts COST {D3,C6,B11,A20,S34}, puissances POW {D8,C14,B24,A38,S56}, emplacements {1,1,2,3,4}. Effets spéciaux de combat : `combat.js special()` et `A.PRG.special`.

### Démographie (demog.js) — `S.dg`
Cohortes de 15 ans, ~690 PNJ au départ, registre `S.npcs` (aucun PNJ inventé à la volée), tranches d'âge enfants 0-5 / jeunes 6-19 /
milieu 20-34 / en place 35-54 / anciens 55-84. Naissances par génération et par village, mortalité, mariages/enfants PNJ (`D.linkFamily`, `D.wed`),
niveau de génération (grande / moyenne / pauvre), catalogue d'uniques `D.UQ` (signatures écart 2-3, sages écart 1, Mokuton période 5, Sakin écart 2-3).
`D.tidy` élague `S.life.rel` chaque mois (taille des sauvegardes).

### Pouvoir (power.js) — `S.pol[village]`
Types de règne : hérédité (kiri, suna, taki, yuki), mérite (konoha, kusa, iwa), force (oto, kumo, ame). Succession, régence, candidature du joueur,
audiences (conseil/clans), défi en duel, coups d'État (du joueur ou contre lui → déserteur poursuivi), mérite calculé depuis relations/grade/faits d'armes.

### Progression (progress.js / progress_data.js) — `pc.pg[voie]`
15 voies : sharingan, rinnegan, byakugan, ermite, jin (bête), signature, mokuton, sakin, fusion (natures rares), fuin, iryo, rasengan, chidori, hachimon, juin.
Chaque palier : `how` = train | shock | ritual | auto ; conditions `need` (atomes dans `P.chk` : rank, age, stat, aff, track, tech, spec, prog, jin, relic, mentor, vision, store, ryo, stressMax, fn) ;
`grant` (tech, stat, mods, scar, fn) ; `late`, `start`, `rumor`, `risk`, `rit` (épreuve : place, cost, choose, run, fail).
Reliques (`pc.pgi`) : cellules du Premier, œil de Sharingan — gagnées par `P.seek` (menu Progression, archives/temples, rare). Voir `P.GATES` (Huit Portes).
PNJ : maîtrises déduites (jamais stockées) par `P.skills`; enseignement via dialogue (`prg_teach`).
Anciennes sauvegardes : `P.retro` déduit les paliers.

### Sauvegardes
`ui.js` Store : JSON compressé par `A.LZ` (LZW 15 bits par blocs, préfixe `§Z1§`), anciennes sauvegardes non compressées toujours lisibles.
≈160 Ko par campagne neuve ; quota navigateur ≈ 5 Mo (~30 campagnes neuves).

## Tests (Node 22 : `cd tests && node <script>.js`)
- `p1..p4` pouvoir (élection, duel, héritier/régent, coup contre le joueur) ; `d1..d3` démographie ; `l1..l4` vie, amour, famille (l4 = vieille sauvegarde) ;
  `fuzz5` (18 000 actions UI aléatoires ; les lignes « LEAK » sont de faux positifs connus) ; `fuzz6` (relations) ; `sz` taille de sauvegarde ; `lz1` compression.
- Progression : `pg1..pg4` (flux), `pg3` (les 15 voies terminées), `pg5` (fuzz 40 héros), `pg6` (maître PNJ), `pg7` (reliques).
- Navigateur (Playwright/Chromium, chemins `file://` à adapter) : `ui9.test.js` (Registre), `ui10.test.js` (Progression), `single.test.js <url>` (10 villages, sauvegarde/reprise, CSP).

## Limites connues / pistes
- Population réduite (~690) ; pas de combat à plusieurs ; l'Auteur n'est pas une IA (répétitions possibles).
- Les seuils de progression sont des choix de jeu ; le lore est librement complété (« le lore se construit en jouant »).
- Pistes : pierres tombales/histoire des familles dans le Registre, guerres entre villages influençant le mérite, plus de maîtres PNJ spécifiques,
  quêtes de reliques écrites (au lieu d'une recherche aléatoire), export/import groupé de campagnes.

## Session « UX » (ux.js) — état actuel
### Interface
- 3 colonnes : menu des choix à GAUCHE (`.acts`), histoire au MILIEU (`.main` : top, HUD, log), panneau à DROITE (`.side`). Sur mobile : histoire puis menu en dessous.
- Plus de barre d'action libre (le parser reste dans le code, non branché). Tout par menus / touches 1-9.
- Bandeau d'état au-dessus des choix (`A.UX.banner`) : fatigue, faim, éveil, cours, fête, objectif en cours.
- Choix désactivés (`c.off` = raison) : grisés, `E.pick` les refuse avec un message.
- Onglets ajoutés : **Social** (niveau + barre de progression, cercles famille/clan/village, amis/ennemis, plus proches, rancunes) et **Objectifs**.

### Menu classé (ux.js : `E.hub` enveloppé en dernier)
- Racine : urgences/histoire, actions du lieu, dossiers (`S.hubCat`, action `hub_cat`) : 💬 Personnes présentes, 🥋 Entraînement & progression, 🧠 Esprit, 🌍 Carrière (seulement à la maison ou au bureau du pouvoir), puis « Sortir / Se rendre ailleurs ».
- À la maison : repas, famille, s'habiller/préparer son sac, exercices légers dans la cour, puis dossiers et « Sortir de la maison ».
- **Gating par lieu** (`TYPE_OK` / `U.gate`) : entraînement lourd = terrain/académie/dojo de clan ; cours = académie ; boutique = marché/port ; missions/audiences/pouvoir = bureau ; archives = archives ; prière = temple. Rien de tout cela depuis la maison.
- **Focus de situation** (`U.focus`) : une dispute (drame) présente → seules les options de cette dispute + « Ne pas s'en mêler ». Les événements aléatoires (`S.mode==='event'`) sont déjà exclusifs.

### Besoins et conséquences (section 7)
- `S.flags.fed` (dernier repas, en heures absolues) et `S.flags.wake` (dernier vrai sommeil). `U.hunger`, `U.awake`, `U.states`.
- Fatigue ≥ 55 : jets pénalisés ; ≥ 75 : toute action d'effort refusée (entraînement, combat d'entraînement, cours, petits travaux, missions, exploration) ; ≥ 98 : **évanouissement** (`U.collapse`, 9 h perdues ; hors de chez soi : −25 % ryō, −20 % PV).
- Faim ≥ 8 h : avertissement ; ≥ 14 h : plus d'effort, fatigue et stress en hausse ; ≥ 24 h : perte de PV. Éveil > 16 h, nuit blanche : fatigue/stress supplémentaires.
- Dormir 5 h+ remet l'éveil à zéro et la fatigue à ≤ 10 (chez soi) / ≤ 28 (ailleurs). Manger remet la faim à zéro (repas à la maison ou objet de type « repas »).

### Social (section 9)
- `S.soc = {pts, lvl, loan}`. Niveaux (`U.LV`) : Inconnu → Visage familier → Connu → Respecté → Estimé → Notable → Figure du village → Légende. Gains : 1ʳᵉ conversation du jour avec chaque personne (+1/+2), temps en famille (+2), fête (+4), objectifs, réparer après un incident.
- Avantages : remise marchands 5 % (niv. 4) / 10 % (niv. 5) ; niv. « Estimé » : **faveur** d'un ami (une fois par mois).
- Dialogues : anti-spam. Chaque action de dialogue coûte 0,15 h ; au-delà de 4 actions/jour avec la même personne les gains de relation sont annulés, au-delà de 8 : −2 par action.
- Famille : une fois par jour ; +3 d'opinion aux présents, +2 social, petit bonus aléatoire (père : force, mère : fatigue −6, argent de poche, histoire).

### Quotidien (section 10) et objectifs (section 11)
- Élèves (rang 0, < 14 ans) : cours lun-ven à l'académie ; absence = stress, instructeur et famille mécontents (`S.flags.truant`).
- Shinobi : « service » (mission tous les 20 jours sinon rappel/réputation), **solde mensuelle** et dépenses (`U.SOLDE`), fêtes (jours 30, 120, 210, 330) avec action `festival`.
- 3 objectifs actifs (`S.goals`) tirés de `U.GOALS` (grade, amis, famille, clan, techniques, statistique, missions, accord avec la bête, peur du village, niveau social, économies) : récompense XP/ryō/social, renouvelés automatiquement.

### Cohérence du personnage
- Orgueil de clan (uchiha, hyuga, hozuki, kaguya, amatsu) : traits `doux`/`compatissant` interdits (chips grisés + filtre `makePC`).
- Parenté : famille, membres du même clan (même village), camarades d'âge à l'académie et instructeurs sont **connus d'emblée** (`n.known=1`) ; plus d'inconnus générés chez soi (section 13).
- Disciplines (perks.js, groupe « metier ») : Médecin, **Ninja sensoriel (détection + traque + infiltration)**, **Taijutsu-ka**, Épéiste de la Brume (Kiri seulement), Maître des sceaux (avec parchemins explosifs), Empoisonneur, Illusionniste (avec interrogation), Maître d'armes, Tacticien.
- Les **Huit Portes** : voie `hachimon` visible uniquement pour un Taijutsu-ka (rang ≥ 2, endurance ≥ 4) ; techniques `porte_*` apprenables seulement par eux. Autres voies resserrées : fuin (sceaux/uzumaki), iryo (médecin), chidori (raiton + vitesse), rasengan (contrôle 6, rang 3, maître ou uzumaki), fusion.
- Menu « Apprendre » filtré (`U.techFits`) : Iryô, Fûinjutsu, Kugutsu, Dokujutsu, Kanchi, Kenjutsu, Stratégie exigent la discipline ; Genjutsu exige Illusionniste ou Esprit ≥ 5.
- Monde : ermites (voir « Monde vivant » : **exactement 2 par village**), 20 contrats d'invocation propres aux villages (`A.CONTRATS`). « Éclair-Dieu » renommé **Hiraishin**.

### Jinchūriki (section 2)
- `pc.jin.sync` (accord 0-100) : s'entraîne via 🧠 Esprit. Puiser dans la bête sans accord suffisant : rage + brûlure + lien en baisse.
- `E.rampage` (rage 100 ou perte de contrôle en combat → `S.flags.pendRamp`) : morts possibles, opinion du village en chute (`S.flags.fear`), PNJ qui refusent de parler, prix ×1,5, surveillance, exil au 3ᵉ épisode. Réparation : `u_repair`.

### Tests
- `tests/ux1.js` (menu, rampage), `tests/ux3.js` (fatigue, faim, spam, famille, objectifs, disciplines), `tests/ui11.test.js` (Playwright : colonnes, dossiers, onglets).
- `pg3` : la voie Juin peut rester bloquée par « Stress ≤ 70 » : le test avance le temps sans dormir ; en jeu normal, dormir suffit.

## Pistes (à demander dans la prochaine session)
- Combat à plusieurs / équipes ; missions avec choix d'approche et conséquences durables ; rivalités de PNJ qui agissent sans le joueur ; maladies/blessures longues (convalescence à l'hôpital) ; réputation par village et ennemis jurés ; économie plus riche (loyer, équipement qui s'use) ; pierres tombales/histoire des familles.


---
# Session « Monde vivant » (fichiers `app/js/m2_*.js`, chargés après `ux.js`)

Demande du joueur (voir aussi CAHIER_DES_CHARGES.md n° 14 à 26) : économie utile, artefacts uniques, 2 ermites par village, guerres, lames des Sept Épéistes,
pages de texte courtes, vraies obligations de service par grade, missions selon le statut, PNJ à emploi du temps, annuaire, carte du village.
Tout est branché par enveloppes (`const old = E.x; E.x = …`) : aucun fichier ancien n'a été réécrit, sauf `ui.js` (scène/carte/grimoire/onglets),
`story.js` (ouverture brève), `util.js` (longueur par défaut `courte`), `index.html`, `style.css`.

## État : `S.m2` (créé à la demande par `M2.st(S)`, compatible anciennes sauvegardes)
`{ art:{items,ops,year,pending}, sage:{spec:{pupil}}, war:{pts,list,hist,boost,pcFame,deployed,lastStart}, duty:{day,kind,done,dl,late,rest,perm,lastPerm,misses,lastDemo}, eco:{house,pantry,dock,ledger}, seen }`
Champs ajoutés au héros : `pc.art` (ids portés), `pc.artBroken`, `pc.gear {arme,armure,sac}`. Aux PNJ : `n.art`, `n.pupil`, `n.pupilOf`, `n.master`, `n.tseen` (titre révélé), `n.nuke` (déserteur).
`S.sceneStart` : index du journal où commence la « page » affichée. `A.profile.page` : `'tour'` (défaut, une page par action) ou `'scene'`.

## m2_data.js — données
`A.BLADES` (Sept Épéistes : Samehada, Kubikiribōchō, Hiramekarei, Kabutowari, Nuibari, Kiba, Shibuki : lore, exigences `req`, drain `ckHr`, entretien `upkeep`, faim `feedDays`, pour/contre),
`A.VRELICS` (18 reliques de village, 2 par village hors Kiri), `A.CRELICS` (51 reliques de clan, `pref` = caractéristique qui désigne l’héritier), `A.ART_ALL` (index),
`A.POINTS` (16 points stratégiques, 10 tenus au départ), `A.WAR_CAUSES`, `A.GEAR` (7 équipements), `A.HOUSES`, `A.SAGE2` (les 2 ermites de chaque village).

## m2_art.js — artefacts, lames, ermites
- Chargement : retire du catalogue les ermites en trop (`A.SAGE2`) en modifiant `A.SPECS[id].where.v`.
- `M2.artInit` (à la création) : chef de clan porte la relique de son clan ; le chef du village donne ses reliques à des ninja méritants (65 %) ; **4 lames portées / 3 vacantes**.
  Un héros Épéiste de Kiri a une **cérémonie** (`S.m2.art.pending='blade'`, menu `m2_blade_menu`) pour choisir une lame vacante.
- Les exigences de lame sont **allégées pour un jeune grade** (`bladeReqPC`) ; tant qu’elles ne sont pas remplies la technique de la lame est retirée (`E.derive`).
  Effets : `pc.mods` via `E.derive` (hp, ck, dr, crit, dodge) ; drain de chakra/fatigue par heure (`E.advance`) ; Samehada a faim (12 j) ; entretien mensuel (rouille si impayé) ; Shibuki consomme des sceaux.
- Succession (`M2.artTick`, tous les 30 j) : mort/retraite du porteur → clan : `M2.heirs` classe par grade, caractéristique `pref`, âge, famille (le héros `chef_clan` a +8) ;
  lame : disciple du porteur, sinon meilleur épéiste ; relique de village : le chef choisit. Une fois l’an : attribution des reliques vacantes (50 %), **vols** (`M2.steal`) → opération « Récupérer/Dérober » sur le tableau + guerre « artefact ».
- Ermites : `M2.sageInfo` (maître = le plus âgé vivant, disciple = suivant ou `rec.pupil`) ; `M2.sageTick` : choix d’un élève de la génération suivante, appel d’un ermite si vacant.
- Titres : `M2.titles` / `M2.reveal` (une phrase « on te souffle que c’est… » à la première conversation avec un notable).

## m2_war.js — guerres
`M2.warCause(S,cause,a,b,extra)` ; mensuel `M2.warMonth` (nouvelle guerre ~14 %/mois si < 2 actives, espacées de 75 j ; résolution par force des rosters ; points qui changent de main ; fin en 4-10 mois).
`M2.mult(S,v)` = 1 + 0,12×(points−1) → **solde et paie des missions** (`m2_eco` applique l’écart chaque mois). `S.w.war` (ancien système) est le **miroir** (`M2.syncLegacy`, `W.startWar` redirigé).
Devoir de guerre (`M2.warDuty`) : genin = ravitaillement (événement), chûnin = combat sur le front, jônin = commandement (événement) ; jinchūriki/enfant du Kage : arrière, sous escorte.
Les effets passent par des drapeaux `fx.flag.m2war` / `m2duty` lus dans `E.afterAction`.

## m2_duty.js — obligations et statut
- Convocation quotidienne à la minuit (`E.newDay`) : genin/chûnin = mission, garde, entraînement d’équipe ; jônin = mission, **formation de genin**, rapports ; guerre prioritaire en temps de guerre ; 1 jour de repos sur 7.
  À présenter au bureau (menu `m2_duty_go`) avant 10 h (15 h le premier jour) ; en retard = pas de mérite. Manquement : −1 rép. ; 2 = retenue 30 % ; 3-4 = amende 200 ryō ; 5 en 14 j = **rétrogradation** (une fois/30 j).
  Excuses : blessé < 40 % PV, en mission, évanoui, permission, mobilisé. Les semaines libres (`time` ≥ 2) sont refusées aux shinobi en service ; voyager sans permission (menu « Affaires du village ») = manquements.
- Missions : `M2.ranksFor` (genin D/C, chûnin C/B, jônin B/A) ; `M2.status` : jinchūriki et enfant du Kage ne partent **jamais seuls** (`escortFor` : 2 ninja rk ≥ 6, jamais de mission secrète) ; paie × coefficient de village.
- `M2.away` : ~20 % des ninja sont « en mission » (38 % en guerre) → absents des scènes ; `L.where` enveloppé (bureau, marché, archives, temple pour une part des ninja).
- Académie (rang 0) : aucun bureau des missions (filtré dans `E.hub`).

## m2_eco.js — économie
Logement `S.m2.eco.house` : `famille` (gratuit), `chambre` 40/mois, `appartement` 110/mois, `maison` 6500 (+taxe 18), `domaine` 22000 (+60). Un orphelin sans clan commence en chambre (prise en charge par l’Académie tant que rang 0).
Loyer impayé 2 mois → à la rue (`house.type='rue'`, impossible de dormir chez soi, auberge 25 ryō). Vivres : garde-manger si on vit seul (28 ryō = 6 repas), gargote 14 ryō. Équipement `pc.gear` (durabilité, bonus via `E.derive`, usure en combat, réparation).
Munitions : `lancer` consomme un kunai, `salve_shuriken` un shuriken (50 % récupérés après combat). Mois : loyer, taxe, entretien des lames, solde indexée, retenues. Menus : `M2.menu` (marché), `gearMenu`, `repairMenu`, `houseMenu`.

## m2_hub.js — peuplement, annuaire, carte, menus
- `E.populate` : la scène = famille + fixes + habitants dont `L.where` = ce lieu (ordre stable par jour et tranche de 3 h, 6 max). Plus de passants tirés au hasard.
- `M2.directory` / `M2.whereInfo` : où trouver chaque personne rencontrée (maintenant, d’habitude, en mission) ; action `m2_goto`. `M2.knownAt`, `M2.mapData` : carte (grille 5×6, lieux de clan en petits nœuds).
- `M2.seedPeers` : au départ, ~26 camarades d’âge (±1 an), les instructeurs et le chef du village sont connus.
- Menus du hub : convocation (urgente, au bureau), « Affaires du village » (permission, reliques, salle des cartes), « Vie matérielle » (marché/port), « Faire les comptes » (logement non familial).
- Panneaux de l’interface : `M2.panel` / `M2.worldPanel` / `M2.ecoPanel`.

## Interface (ui.js)
Fiche de scène au milieu (lieu, heure/date/météo, **présents** en puces cliquables, **carte du village** cliquable avec badge « personnes que tu connais »), journal limité à la **page courante**
(bouton « Pages précédentes »), bande **Grimoire en sorts** + **Sac/équipement/reliques** sous le texte (en combat un sort lance la technique), onglets **Annuaire**, **Reliques & guerre**, **Finances**.
Réglage « Affichage du texte » dans le menu ☰. Mobile : carte repliée, grimoire replié, présents en défilement.

## Tests ajoutés
`tests/m2_1.js` (artefacts, ermites, peuplement, annuaire, carte, convocations, statut, guerre, économie, cérémonie de lame), `m2_2.js` (économie détaillée, héritage, Samehada, vols, révélation), `m2_3.js` (vie par grade).
Variable `NOM2=1` pour charger le moteur sans les modules m2 (comparaison). Navigateur : `ui11.test.js` passe ; `single.test.js` est périmé (cherche la barre d’action libre supprimée) ; `ui9/ui10` : remplacer le chemin `file://`.

## Limites connues / pistes « Monde vivant »
- Les guerres se jouent à l’échelle du village (force des rosters + contributions du héros) ; pas de bataille à plusieurs.
- Reliques de clan : l’effet est un bonus de caractéristiques (pas de techniques propres) ; seules les 7 lames ont des techniques et des contraintes.
- Les PNJ n’utilisent pas leurs reliques en combat ; pas de quête de recherche d’une relique perdue au-delà des opérations « Récupérer/Dérober ».
- Pistes : bataille de masse, mariage entre clans qui décide l’héritier, relique perdue dans les terres sauvages, marché noir d’artefacts, prisons pour déserteurs, impôts de clan, immobilier par village.


---
# Session « Monde vivant 2 » : écran allégé, combat plein écran, batailles par unités, simulation du monde

Retours du joueur : l’écran de vie est chargé, le combat n’est pas lisible (il veut un écran type Pokémon : ennemi + PV + barre de sorts), la lame doit être dans l’emplacement d’arme,
certaines interactions ne doivent se faire qu’une fois par jour (lien avec la bête), le monde doit vivre (naissances, morts, carrières, clans, complots, PNJ qui viennent à toi),
la guerre doit être un combat à grande échelle (unités de 5, ordres, obéissance). Voir CAHIER_DES_CHARGES.md n° 27 à 33.

## Interface (ui.js, style.css) — ce qui a changé
- **Combat plein écran** (`renderArena`, classe `.game.combat` : cache menu, onglets, scène, équipement) : carte ennemie (PV), texte du **dernier tour seulement** (`S.cb.tmark`, posé par `C.start` dans m2_ux),
  carte du héros (PV/chakra, rage), **grille de sorts** (couleur par type), rangée Attaque / Garde / La bête / Fuir / Objets. Raccourcis 1 à 9 conservés.
- **Bataille par unités** (`renderBattle`, `S.mode==='battle'`) : ennemis (unité 1) et ton unité en rangées de 5 jetons avec PV ; autres fronts en barres ; ordres du chef (si tu commandes) ou ordre reçu + **attitude** (suivre, protéger, frapper le chef, se replier) ; sorts ; cliquer un ennemi pour le viser.
- **Vie courante allégée** : HUD en une ligne d’icônes ; fiche de scène (lieu, heure, présents) + bascule **Récit | Carte** (la carte occupe le centre à la place du texte) ; barre d’**emplacements** (Arme, Protection, Accessoire, Relique) + boutons Grimoire / Sac qui ouvrent un tiroir ; banderole limitée à 2 lignes (`<details>` pour le reste).
- **Onglets groupés** : Moi (Fiche, Équipement, Grimoire, Sac, Progression) · Gens (Social, Relations, Famille, Annuaire, Registre) · Monde (Reliques & guerre, **Clans**, Chronique, Carte, Codex) · Suivi (Objectifs, Journal, Finances). `GROUPS`, `renderSide`.
- Le texte est paginé : une page par action en mode libre (`A.profile.page`, défaut `tour`), les menus de navigation ne tournent pas la page.

## m2_ux.js
Emplacements : `A.SLOTS`, `M2.slots(S)` — **la lame occupe l’emplacement d’arme** (un équipement d’arme ne peut pas être acheté tant qu’on porte une lame), la relique l’emplacement relique ; `M2.bladeOf/relicOf`.
Limites quotidiennes : `u_sync` et `bijuu` (1 fois par jour : `M2.dailyKey`), choix grisés (`c.off`) ; gestes envers un PNJ via `L.IXLIM` (life_pc.js) : flirter, galant, promenade, dîner, sortie, étreinte, amitié, confesser, humilier, rumeur = 1/jour/personne, embrasser 2.

## m2_battle.js — batailles par unités (`M2.bt`)
- `BT.build/start` : jusqu’à 3 unités de 5 par camp (selon les effectifs ; 5 contre 5 au minimum), tirées des rosters (exclus : chefs, ermites, jinchūriki, famille du héros, absents, blessés). Chef de l’unité du héros : lui s’il est jônin (ou chûnin confirmé, 40 %), sinon un PNJ de grade supérieur. Les ennemis sont de force comparable à l’unité qui leur fait face.
- Tour : `BT.plan` (ordre de chaque unité : le héros pour la sienne s’il commande, sinon IA pondérée par les forces et le moral), puis `BT.round` : ordre des actions par vitesse, obéissance par PNJ (`BT.obey` : grade, **respect (disp)**, **charisme**, peur, moral, traits impulsif/discipliné/fier/prudent…), désobéissance qui se traduit par une action propre à leur caractère. Ordres : Assaut, Tenir la ligne, Flanc (jet de perception du chef), Soutien, Repli.
- Actions du héros : attaque, sorts (atk/heal/def/buff/debuff/gen/util), garde, objets, **la bête** (zone, rage +22, risque de frapper un camarade), quitter la bataille.
- Moral par unité (déroute), autres fronts résolus et résumés. Fin : `BT.finish` — score (PV restants, unités brisées), victoire nette si écart ≥ 25 ; morts (alliés 18 %, ennemis 30 % des mis hors de combat ; jônin 10 %) et blessés (`n.wounded`, absents ~10-35 j) ; XP, ryō, réputation ; **chef** : respect des hommes selon les pertes ; **subordonné** : citation si la désobéissance a donné raison, rapport/blâme sinon, désertion si on quitte la bataille ; `n.glory` des combattants (promotions au mérite dans m2_sim).
- Intégration guerre : `M2.warDuty` → `M2.warDutyBattle` ; le résultat ajoute 1 (1,5 si nette) au score de la guerre ; la résolution mensuelle automatique saute le mois où le héros a livré bataille (`c.pcB`).

## m2_sim.js — population vivante (`M2.sim`, état `S.m2.sim`)
- **Clans** : loyauté (`clans[c].loy`) qui tend vers 62 (+9 siège au conseil, −8 sans chef, −pertes de guerre, −4 en guerre), solidarité entre clans alliés ; relations entre clans (`rel`, alliances ≥ 55, rivalités ≤ −45) alimentées par les **mariages** (+6) ; affronts du héros (humilier, rumeur) = −2,5 ; mécontentement en 3 stades : rumeurs → **complot** (amorce `S.pol[v].plot`, relayé par power.js) → exode vers un village voisin ou **trahison** (des membres passent à l’ennemi en guerre). Actions du héros (menu « Les clans ») : écouter, geste (400 ryō), plaider, dénoncer un complot.
- **Carrières** (mensuel) : postes à pourvoir (instructeurs, gardes, marchands, artisans, médecins, moines, informateurs : effectifs de départ conservés), promotions au mérite (`n.glory`), chefs de clan remplacés (`ensureHeads`), relique de clan → nouveau chef.
- **PNJ qui viennent à toi** (`SIM.approach`, une vérification par scène, 2 par jour max, 6 jours de répit par PNJ) : présentation d’un inconnu (de ton âge ou voisin ; flirt possible), **flirt** (attirance réciproque, `L.romAttr`, romance via `L.gain`), invitation, défi (combat d’entraînement), service. Effets appliqués par drapeaux `m2ap_*` dans `E.afterAction`.
- **Recensement** (`SIM.census`) : naissances (`D.onBirth`), décès (`L.die`), mariages (`L.marry`, `D.wed`) sur 2 ans, affiché dans l’onglet Clans avec les dernières nouvelles.
- Tuning : guerres ~2 par an dans le monde, pertes limitées pour que les populations restent stables (testé 8 ans).

## Tests ajoutés / à relancer
`tests/m2_4.js` (batailles : rangs, obéissance, victoires), `m2_5.js SEED ANS` (simulation du monde), `m2_6.js` (tous les panneaux), `m2_7.js` (limites quotidiennes). Navigateur (scripts jetables) : balayage des 18 onglets, tiroirs, vue Carte, duel et bataille joués jusqu’au bout sans erreur.

## Limites / pistes
- Les autres fronts d’une bataille ne sont pas jouables (résumés) ; pas de terrain/positions. Piste : plusieurs unités commandées, renforts, objectifs (prendre un point, défendre un convoi).
- Les complots de clan s’appuient sur le moteur de coup de power.js ; pas de guerre civile à grande échelle.
- Les PNJ n’initient pas encore de demandes en mariage ni de ruptures visibles par le héros ; pas de rumeurs entre PNJ rapportées au héros hors des actualités.
- Les reliques de clan donnent seulement des bonus ; pas de techniques propres (hors lames).

---
# Build test — exploration Naruto 2D (1 décembre 2026)

## Orientation livrée
Le jeu s'ouvre par défaut en vue 2D top-down. Le projet conserve le moteur de campagne et ses systèmes de PNJ, de relations, de missions, d'économie, de progression et de combat ; `world2d.js` fournit le rendu et les interactions de déplacement au-dessus de l'état existant. Le bouton `Récit` dans l'en-tête permet de revenir à la vue narrative classique.

## Fichiers spécifiques
- `app/js/world2d.js` : rendu Canvas, carte de village, caméra, déplacement, clic pour se déplacer, interaction de proximité, dialogue et scène de combat.
- `app/assets/world2d/shinobi_sheet.png` : sprite sheet de base top-down en quatre directions (64×96 par cellule, 4×4 cellules).
- `app/index.html` : charge `world2d.js` après `parser.js` et avant `ui.js`.
- `app/css/style.css` : layout de la vue monde, barre d'actions et panneau contextuel.
- `tools/build-single.js` : incorpore aussi le sprite sheet en data URI pour produire un `JOUER.html` autonome.
- `tests/world2d.test.js` : contrôles de présence des lieux, cinq slots d'équipement, commerces spécialisés, achats, planning PNJ, restriction mission et persistance de position.

## Commandes joueur
ZQSD/WASD ou flèches pour marcher ; Maj pour courir ; clic pour se déplacer ; clic PNJ/bâtiment puis approche pour interagir ; E pour interagir avec la cible proche ; I pour ouvrir le sac. La barre flottante ouvre Fiche, Équipement, Sac, Grimoire ou Récit.

## Emplacements d'équipement
Cinq emplacements : `haut`, `bas`, `bottes`, `tete`, `arme`. Le menu d'équipement du moteur reste la source de vérité. Le rendu lit `pc.gear` et les lames/reliques équipées ; il n'introduit pas une seconde fiche d'inventaire.

## PNJ et cohérence
La carte lit `A.L.where(S,n)` pour placer les habitants selon leurs horaires, regroupe les PNJ par lieu, puis ne dessine que ceux qui sont dans le voisinage de la caméra. Les PNJ jinchūriki ne sont pas filtrés de la carte. Le déplacement vers un PNJ réévalue son lieu au moment de l'arrivée avant de lancer le dialogue, afin de ne pas parler à un personnage qui aurait changé de lieu.

## Commerces
Chaque village reçoit trois lieux spécialisés : armurerie (armes/outils), tailleur (vêtements/protections) et forge (pièces de qualité et réparations). Ces lieux sont branchés aux actions de lieu du moteur ; les achats utilisent les ryō et les objets/slots existants.

## Vérifications effectuées pour cette build
- `node --check` sur tous les scripts de `app/js/` : OK.
- `tests/world2d.test.js` : 15/15 OK.
- `tests/m2_6.js` : 21/21 OK.
- `tests/m2_7.js` : résultat non stable pendant la préparation ; une exécution précédente faisait 8/8, deux suivantes n'ont pas grisé l'action `u_sync` dans le test de limite quotidienne. Le moteur refuse toutefois la seconde action via le message « Tu as déjà cherché l’accord… ». À reprendre dans la prochaine passe ; ce test ne concerne pas le rendu 2D.
- Vérification navigateur Chromium non concluante dans l'environnement de build (le processus headless ne termine pas même sur une page `data:` minimale). Le HTML standalone est généré et la syntaxe des scripts est contrôlée, mais ne pas présenter cette étape comme un test navigateur réussi.

## Limites assumées de la build
C'est un prototype de navigation jouable, pas encore un atlas final dessiné à la main : la géométrie de ville et les bâtiments sont rendus par Canvas, les silhouettes PNJ partagent provisoirement un sprite de base teinté, et les autres villages utilisent les lieux connus avec un placement généré. Certains contenus historiques (voyage, batailles et scènes spéciales) restent sur leurs écrans précédents.
