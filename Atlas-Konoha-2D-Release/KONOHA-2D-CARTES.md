# Atlas Naruto 2D — révision des cartes, intérieurs et événements

## Konoha : organisation autour de la tour

- La tour du Hokage est le centre géométrique de la carte de Konoha.
- Les équipements publics et services se répartissent sur une couronne intérieure autour de la tour.
- Les domaines de clan sont disposés sur une couronne extérieure régulière.
- Les portes du village occupent le sud de la carte ; les remparts la ferment avec une ouverture à la porte principale et des postes de garde.
- Les autres villages utilisent le même principe d'organisation radiale autour de leur bâtiment de pouvoir ou de leur point central.
- Les outils de vérification `W2D.checkBuildingOverlaps`, `W2D.mapCenter`, `W2D.mapBounds` et `W2D.buildingAt` sont conservés pour les tests.

## Entrer dans un bâtiment

L'extérieur et chaque intérieur sont des cartes distinctes. L'entrée change la carte active et l'échelle de caméra, et le retour se fait par la porte.

Les plans intérieurs ont une base commune de 1100 × 760 unités, des murs périphériques, des cloisons, une entrée et un mobilier adapté au type de lieu : tour du Hokage, académie, armurerie, tailleur, forge, hôpital, marché, temple, terrain d'entraînement, auberge, habitation et domaine de clan.

Certains domaines disposent d'éléments distinctifs : salle d'armes Uchiha, jardin Senju, tatamis Hyûga, terrariums Aburame, espace de stockage Akimichi, chenil Inuzuka, salle de sceaux Uzumaki, etc. Les motifs de clan ne sont dessinés que lorsqu'un signe de l'œuvre est établi ; les autres domaines ne reçoivent pas de faux blason.

## PNJ visibles et simulation

Les personnages visibles proviennent toujours de la campagne existante. Leur lieu de présence est calculé depuis le système d'emploi du temps (`L.where`) et leur simulation continue même lorsqu'ils sont hors écran.

Le rendu utilise le sprite sheet disponible dans le projet, puis varie procéduralement les teintes, cheveux, silhouettes, tailles liées à l'âge, vêtements et accessoires selon les données du PNJ. Les comportements visuels incluent travail, patrouille, entraînement, étude, loisir et déplacement. Il s'agit de variantes construites à partir du sprite de base existant, pas d'une nouvelle illustration unique par PNJ.

## Événements narratifs

Les événements importants s'affichent en modal plein écran fixe. La composition reprend le principe d'un événement de grand strategy : panneau d'identité et de contexte à gauche, texte narratif et choix verticaux à droite. Sur écran étroit, les deux zones s'empilent. Le joueur doit choisir une option pour fermer l'événement ; le journal reste consultable dans la partie narrative.

## Tests

`tests/world2d.test.js` couvre la position centrale de la tour, les chevauchements, les couronnes de bâtiments et de domaines, les cartes des dix villages, les intérieurs, la diversité des PNJ, les commerces et les événements plein écran.

## Révision « Décors, intérieurs et PNJ » (world2d_art.js)

- **Fond selon le lieu** : chaque village a son biome (forêt de Konoha, désert de Suna, archipel et brume de Kiri, marais d'Oto, falaises d'Iwa, pics enneigés de Kumo, lac pluvieux d'Ame, prairie de Kusa, cascades de Taki, neige de Yuki). Sol, routes, remparts, toits, arbres/cactus/rochers changent en conséquence, ainsi que les saisons.
- **Lumière et météo** : cycle jour/aube/crépuscule/nuit, réverbères et fenêtres allumés la nuit, pluie, orage, neige, brume, sable, vent. Le fond des combats suit le village, l'heure et le type de lieu (village, dojo, intérieur, nature).
- **Lieux sauvages** : hors du village, la carte devient un décor naturel (sentier, forêt, rochers, ruisseau et pont, campement, lucioles) selon les étiquettes du lieu. Un panneau au sud ouvre le menu de déplacement.
- **Intérieurs visitables** : sols et murs propres à chaque type de bâtiment (parquet, tatami, dalles, carreaux, dojo), fenêtres qui montrent le temps réel dehors, tapis, lanternes, plantes, bannières, éclairage d'ambiance. Cloisons et mobilier bloquent le passage. Approcher un meuble et appuyer sur E l'examine ; dans les commerces, l'établi/comptoir/enclume ouvre directement la boutique. Le bouton « Actions » liste ce que le moteur permet dans le lieu (repos, soins, entraînement, déplacement…).
- **PNJ** : apparence procédurale (coiffure, teint, tenue selon le métier et la couleur du village, accessoires, traits de clan établis), vrais déplacements (patrouille, flânerie, jeux d'enfants), discussions à deux, bulles d'humeur, travail animé, et sommeil dans les lits la nuit (ils disparaissent de l'extérieur). Ils se tournent vers le joueur à l'approche.
- Tests ajoutés dans `tests/world2d.test.js`.
