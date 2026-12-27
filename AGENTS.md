# Construire le budget 2027

Jeu : on glisse des mesures débattues dans une boîte et on voit le déficit bouger. En ligne sur https://budget-2027.sylve.org,
public et `noindex` (25/12/2026). Aucun lien visible avec 2027.sylve.org.

- `src/donnees.ts` : comptes de 2025, recettes (`entrees`, Insee, tableau 3.217) et dépenses (`sorties`, tableau 3.301) par bloc, mesures (`v` en milliards par an, `src` = page où le montant est lu).
- `src/app.ts` : la boîte, le glisser-déposer, le bilan. `outils/build.ts` produit `dist/`.
- Lancer : `bun install`, `bun run servir`, puis http://127.0.0.1:8429. Avant un push : `bun run build` (types compris).
- Déployer : `git push` sur `main`, Cloudflare Pages construit (`bun install && bun run build`, sortie `dist`).

## Règles

- Uniquement des mesures débattues, avec un montant lu dans la source. Quatre groupes : `rp` et `rm` recettes en plus et en moins,
  `dp` et `dm` dépenses en plus et en moins (25/12/2026).
- Neutre : décrire, jamais conseiller. Un montant donné par ceux qui proposent la mesure est signalé sur la carte.
- Textes courts, mots simples, pas de jargon.
- Page de garde et bilan : ronds pour les recettes, carrés pour les dépenses, sans compter sur la couleur (25/12/2026).
- Recettes en vert, dépenses en rouge, partout ; orange pour ce qui manque (25/12/2026).
- Ce qui entre porte un +, ce qui sort un −, et le déficit est écrit en gros dans le jeu, pas sur la page de garde. Sur ordinateur, la boîte remplit la colonne de gauche :
  `cadrer` choisit le nombre de rangs selon la fenêtre (25/12/2026).
- Page de garde : survoler un bloc le fait ressortir, cliquer ouvre son détail sur place, jamais dans une fenêtre : ses pions glissent vers ses sous-parties, le reste
  s'écarte (toute la largeur sur téléphone, dans sa colonne sur ordinateur) (`details`, mêmes tableaux de l'Insee, 2025). Sur ordinateur
  les noms sont dans les marges, sur téléphone dans le dessin (25/12/2026).
- Page de garde : un bouton discret passe les chiffres en % des recettes ou des dépenses totales, détails compris ; les pions restent à 1 milliard.
  « Il manque » est en % des dépenses (25/12/2026).
- Toujours en clair, jamais de mode sombre, avec le thème du jeu de budget de 2027.sylve.org : fond blanc, cartes `#f4f4f2` sans bord,
  texte `#17181b`, rouge `#b93a2c`, vert `#2b7a4b`, cases vides `#e9e3d5` (26/12/2026).
- Menu des quatre catégories ouvert (téléphone) : le premier toucher dehors le ferme et ne fait rien d'autre (26/12/2026).
- Haut du jeu (26/12/2026) : une rangée de boutons, « Accueil » et « Recommencer » à gauche, « Voir mon budget » à droite, en haut sur ordinateur, en bas au téléphone. Un seul
  style de bouton : fond gris clair, sans contour ; le noir est réservé à « Voir mon budget » et à la liste choisie. La bulle d'une pièce reste dans la boîte.
- Bilan (26/12/2026) : la boîte du jeu, figée (`#cadre` y est déplacé, ni croix ni glisser), montant écrit sur les pièces, nom au survol ou au toucher. Une mesure trop petite pour un
  carré y est une tranche de carré (`miettes`). Sur ordinateur tout tient sur un écran : boîte à gauche, opération et liste d'une ligne par mesure à droite, dans l'ordre et les teintes de
  la boîte, reliées au survol. Titre, opération et boutons restent fixes, seule la liste défile . Une accolade relie la partie manquante de la barre au déficit. La barre la plus longue, d'où sort l'accolade, est toujours en bas : dépenses en déficit, recettes en excédent (demande de Sylve, 26/12/2026) ; à l'équilibre exact, recettes en haut et pas d'accolade. Des blocs reliés par des rubans ont été essayés puis retirés : trop long.
- Pièces et mesures du bilan (26/12/2026, demande de Sylve) : le lien marche dans les deux sens. Survoler ou choisir une pièce encadre sa ligne et l'amène à l'écran, et l'inverse ; les
  autres pièces pâlissent. Un clic garde le choix, un clic dehors l'enlève. La première mesure est choisie dès l'ouverture. La forme de la pièce choisie, celle du jeu, se voit : dans sa carte au téléphone, en tête de liste sur ordinateur. Au téléphone, pas de liste : les cubes et la seule mesure touchée, à une place réservée (les cartes sont
  empilées, une seule visible) ; `‹ 3 / 24 ›` atteint les pièces trop petites ou cachées. L'opération y tient en trois nombres, sans barres ni accolade.
- Haut du bilan (26/12/2026) : une soustraction posée, ce qui entre − ce qui sort = déficit, avec trois barres à la même échelle. Pas de déficit en titre. Les trois nombres affichés
  tombent toujours juste. Aucune note sous le bilan, ni effets sur l'économie ni 158 milliards (demande de Sylve, 26/12/2026).
- « Voir le budget voté » (26/12/2026) ouvre le bilan du jeu avec les mesures `adopte`, comme si un joueur l'avait construit, même écran et même lien `/b/`, jamais une vue à
  part. Le déficit du jeu n'est pas le déficit officiel (158, `PREVU`) : écrire les deux dans le texte partagé et l'aperçu du lien, pas dans le bilan. « Voté » partout, à la demande de Sylve.
  Le budget commencé par le joueur est retrouvé au retour (historique).
- Filtre « Débat 2027 » (26/12/2026) : mesures discutées au Parlement pour le budget 2027, État et Sécu, quel que soit leur sort. `debat` donne le sort et le
  lien ; seulement si l'amendement propose la même mesure au même niveau. Le meilleur total compatible est calculé (`mieux`), jamais écrit à la main.
- 1 carré = 1 milliard. Une pièce pleine réduit le déficit, une pièce en pointillés le creuse.
- `de` : qui propose la mesure, jamais qui la chiffre seulement. Les partis sont regroupés par famille. « Tout poser » saute une mesure
  déjà comprise dans une plus grosse de la même origine (25/12/2026).
- Origine `adopte` : principales mesures du budget 2027 voté le 18/12/2026 (ids en `27`, plus `def`), montants surtout du Haut Conseil des
  finances publiques. La poser entière ne donne pas les 158 milliards officiels : la base est 2025 et le reste des dépenses augmente.
- Le filtre par origine est un bouton « Filtrer » qui ouvre un choix (25/12/2026). Jamais de « 3 % » seul : « 3 % du PIB ».
- Boutons au-dessus des mesures : « Filtrer » à gauche des quatre, sur leurs deux lignes ; un seul style, icônes au trait alignées à gauche, couleur gardée quand un bouton est choisi (25/12/2026).
- Le nombre de mesures posées est écrit à côté du déficit, dans le jeu et dans le bilan (26/12/2026) : sinon « Tout poser » se lit comme le coût d'un programme.
- « Recommencer » dans le jeu enlève toutes les pièces et garde la liste et le filtre ; il devient « Annuler » tant que rien n'est reposé (26/12/2026).
- Dans la boîte : survoler ou toucher une pièce ouvre une bulle à côté d'elle, sa croix la retire sur place, toucher ailleurs referme. Pas de barre sous la boîte (25/12/2026).
- Couleurs de la page de garde : deux blocs voisins doivent contraster nettement (25/12/2026).
- Une mesure qui en chasserait une autre le dit avant d'être posée : sur sa carte, pendant le glisser, et sous « Tout poser » (25/12/2026).
  Elle donne aussi le gain ou la perte de l'échange pour le budget, avant et après la pose (26/12/2026).
- Pas de dosage (« 2 points de TVA ») : une pièce n'existe que si quelqu'un l'a proposée à ce niveau, avec un montant publié (25/12/2026).
- Équilibre possible en 8 mesures au moins, recettes et dépenses mêlées (tri du 25/12/2026). La Cour additionne elle-même la pause des
  avancements et l'effort des communes : pas de `contre`.
- Tri des montants, même règle pour tous les partis (25/12/2026) : une mesure reste si son montant vient d'un organisme qui ne la propose pas
  (Cour, Sénat, ministère, IPP, Institut Montaigne…), si une deuxième source le confirme, ou si un calcul simple le retrouve. Un total annoncé par
  son seul auteur sort. Une fourchette large est écrite sur la carte.
- Budget partagé (25/12/2026) : adresse `/b/` suivi d'une lettre par mesure (écart entre deux numéros, `-` vaut 62). Rien n'est enregistré.
  `numeros` donne le numéro de chaque mesure : ajouter une mesure neuve à la fin, ne jamais retirer ni déplacer un id, même d'une mesure
  sortie du jeu, sinon les liens déjà envoyés changent de sens. Le lien garde les mesures, pas les montants.
  Les premiers liens (`/#…`) restent lus.
- Recharger la page ou revenir en arrière ne perd rien (26/12/2026) : chaque écran est une étape de l'historique du navigateur, qui porte les mesures
  posées (`Etape`). Le retour va du bilan au jeu puis à l'accueil. Un budget reçu garde ses propres mesures quand on y revient.
- Un seul calcul du déficit, en centièmes (`deficit` dans `src/lien.ts`), pour l'écran, le lien, le titre et l'image.
- Au toucher, le navigateur choisit parfois la source quand on vise le titre : c'est l'endroit touché qui compte (`appui`).
- Aperçu d'un lien partagé (26/12/2026) : `functions/b/[code].ts` met le déficit dans le titre et sert `/b/CODE.png`, dessinée par `src/image.ts`
  sans dépendance (PNG à palette) : déficit et % du PIB en grand, pièces posées en vert et rouge, reste à trouver en orange. Le calcul doit rester
  sous 10 ms, limite du compte gratuit. Lettres : `src/glyphes.ts`, produit par `CHROME=/chemin/vers/chrome bun outils/glyphes.ts`,
  à relancer pour un nouveau mot, sur une machine qui a la police Segoe UI.
- Partager (26/12/2026) : un seul panneau, `partager()`, ouvert depuis le jeu et le bilan. Texte à emojis (`src/partage.ts`) écrit en entier à l'écran, lien compris, envoyé
  tel quel. C'est la boîte en miniature : 1 cube = 5 milliards, vert recettes en plus, rouge dépenses en moins, blanc déficit qui reste, huit par rangée. Le total des cubes est
  juste, un cube blanc au moins tant que l'équilibre n'est pas atteint. Baisses de recettes et dépenses en plus : elles agrandissent le blanc et ont leur ligne « Creuse le
  déficit ». « Mon budget » devient « Budget » pour un budget reçu. Ni parti ni jugement.
  `navigator.share` part directement du toucher, sans attente avant, sinon iOS refuse.
- Barre du jeu en portrait (26/12/2026) : « Accueil » et « Recommencer » en icônes pour laisser la place à « Partager ». Tester avec une police plus large de 10 %.
- `contre` : mesures incompatibles ou comptées deux fois. L'écrire d'un seul côté suffit, `donnees.ts` complète l'autre.

## Pièges

- `retr27` vaut 4 : le Haut Conseil parle d'un écart au texte initial (1,4), ce qui ferait 5,4, plus que la suppression totale (5,3, Cour des
  comptes). La carte dit « au moins 4 ».
- Hors du jeu, car sans effet sur le déficit public ou non chiffré : 2 pris à l'assurance chômage (transfert), hausse des cotisations de
  retraite des communes, surtaxe des grandes entreprises (déjà dans la base 2025), dons jusqu'à 70 000 €, prêt à taux zéro.
- La TVA par taux est calculée : taux × rendement d'un point (Trésor : 8,9, 1,9, 2,4, 0,4), ramené au total de l'Insee.
- Retraites par tranche : prestations en argent de l'Insee (D62 de vieillesse et survie, 415,9) réparties selon le tableau 5 de la Drees
  (EIR 2020, pension brute totale), montants multipliés par 1 752 / 1 532 (pension moyenne fin 2024 / fin 2020), 5 650 € de moyenne
  au-dessus de 4 500 €. Le reste (31,5) : maisons de retraite, aide, gestion.
- Rechargement : `app.js` est dans le `head` avec `blocking="render"`, sinon la page s'affiche un instant sans les blocs. `app.js` et `style.css` sont gardés un an (leur adresse change à chaque version).
- `app.js` et `style.css` portent leur empreinte dans leur nom, et `404.html` existe : avec `?v=`, Cloudflare a gardé un an l'ancien code sous la nouvelle
  adresse, demandée pendant la mise en ligne (26/12/2026).
- `retraites` dans `details` : cotisations de l'État pour les retraites de ses agents, déjà dans les salaires, dessinées en carrés vides (25/12/2026).
  Police et gendarmerie : crédits 2027 avec moins sans CAS Pensions (14 145 - 9 924, 11 314 - 7 176) ; armées : 59,95 - 50,5.
- Détails Famille et Arrêts maladie : prestations des comptes de la Sécu (tous régimes, 2025), départements et communes de 2024, reste par différence.
- « Administration » (fonction 01 hors dette, 122,9) est éclatée (25/12/2026) : communes et autres 52,7 (tableau 3.307, S1313, 01.1 et 01.3), recherche 20,6 (01.4),
  Europe 28,3 (versement 23,0, Sénat, plus 01.2), et l'État par différence (21,3 ; détail : missions du budget 2025 exécuté).
- « Hôpitaux » de l'Insee (07.3) ne contient aucun paiement au privé : les cliniques sont dans 07.2, avec les médecins.
- Découpages estimés (25/12/2026). Employeurs privés par taille d'établissement : salaire moyen × effectifs × 41 % (taux légal moyen, estimé) moins
  les cotisations exonérées (Urssaf, REPSS 1.6.3, 2025) ; le reste des 304,9 par différence. CSG du travail : moyenne de chaque dixième tirée des
  déciles de l'Insee (Première 2132, moyenne 2 797 €), soit 32, 43 et 25 % des salaires. Seuils affichés en brut (25/12/2026) :
  2 238 et 4 441 € nets × 3 693 / 2 797 (brut et net moyens, même source), arrondis à 50 €. Tout seuil de salaire dit « brut » sur sa ligne. Carburants : litres (bilan des transports 2024, G3-5) ×
  0,67 € l'essence, 0,6075 € le gazole, 0,4519 € pour camions et cars (taux remboursé) ; reste par différence.
- Cotisations par payeur : Insee, tableau 7.301, 2025 (D611 304,9, D613CE 106,6, D613NSI 34,8, D612 52,4). Fonctionnaires de l'État : 7.301 moins 7.306 (7,6).
  Salariés du privé par salaire : 738 de salaires bruts (FIPECO) × 32, 43 et 25 % × taux salariaux 2025 (11,31 % sous 3 925 €, 10,12 % au-dessus, plus 0,14 % de CET),
  moins 2,35 d'heures supplémentaires exonérées (Sécu, octobre 2026), arrondis au milliard ; le reste (19) par différence.
- Impôt sur les sociétés par taille : parts DGFiP Statistiques n° 51 (20,6, 26,9, 23,8, 28,7 %) × 69,5. Taxe foncière : DGFiP Statistiques n° 46
  (55,1 bâti, 2,7 non bâti, taxes annexes comprises) ramené aux 44,2 de l'Insee.
- « Autres impôts, taxes » : lignes du tableau 3.217 regroupées, 7,1 par différence (non détaillé), moins 6,7 jugés non recouvrables. Lire la colonne 2025 : la redevance audiovisuelle y est vide.
  Les droits de douane versés à l'Europe (2,9) sont hors du total.
- Ventes de services par vendeur : ligne P11 des tableaux 3.202 à 3.214 de l'Insee (2025).
- Seuils des dixièmes (revenu fiscal de référence par part) : fichier DGFiP 2024, lu sur fgeerolf.com/data/desf/nid_25518_ir_deciles_rfr_par_part.html.
  Affichés en brut mensuel (25/12/2026) : 35 900, 27 300, 22 800, 19 600, 16 900 € divisés par 0,9 (abattement) et 12, puis cotisations salariales
  déductibles 2024 d'un non-cadre du privé, 1 part (4 057, 3 082, 2 574, 2 213, 1 908), arrondis à 50 €.
  L'impôt par dixième est sur les revenus de 2025 : passer aux seuils 2025 quand ils sortent.
- TVA par achat (25/12/2026) : payeurs selon le Trésor (Trésor-Éco 371, 2022 : ménages 65,1 %, entreprises 19,4, administrations 14,1, associations 1,5) × 208,8.
  Achats : consommation des ménages par fonction (Insee, 2025, T_CONSO_EFF_FONCTION) × taux / (100 + taux). Hors TVA : loyers, soins, assurances, jeux
  d'argent, école. Électricité 18,3 % et gaz 18,7 % (abonnement à 5,5 % jusqu'en juillet 2025), 60 % des sucreries à 20 %, restaurants 11 %.
  Total 123,4 ; logements neufs et gros travaux par différence.
- Mesures partagées avec https://github.com/s0lness/presidentielle-2027 (25/12/2026) : `pieces` est la référence, l'autre dépôt en garde une copie. Garder `id`, `v`, `g`,
  `dit`, `src` stables, et lancer `bun outils/mesures.ts` dans `2027` après tout changement de montant. Aucun lien visible entre les deux sites.
- Marges : 2 points sur les 41 % déplacent chaque taille de 3 à 4 milliards ; sans aucun remboursement, les camions paieraient 5,3 et non 3,9.
- Au doigt, la croix est au coin de la bulle : sur la pièce, elle recouvrait les petits carrés et retoucher une pièce la supprimait (25/12/2026).
- Au toucher, la croix apparaît sous le doigt et recevait le même toucher : elle n'agit que si l'appui a commencé sur elle.

- La base est 2025, dernière année complète (Insee, mai 2026). Des mesures sont chiffrées pour une autre année : retraite à 65 ans
  en 2035, grand âge en 2030, surtaxe des grandes entreprises en 2027.
- Écartées faute de chiffre fiable : multinationales (26, LFI), rachats d'actions (8, RN), cotisations contre salaire net (40, Attal),
  réformes du chômage (6,5, addition sans proposant). Sans montant trouvé : taxe foncière, RSA, police.
- Écartées le 25/12/2026 : niches de LFI (22, sans liste), superprofits (5, proche de la surtaxe déjà en base), TVA à la source du RN (18 à 26, plus que toute
  la fraude estimée), doublons entre collectivités du Medef (7,5 : tout leur coût, pas une économie), achats des collectivités (5,2, non atteignable à court terme
  selon l'IGF), hausse de TVA du Medef (compensée par des baisses de cotisations, sans effet sur le déficit), barème kilométrique (seulement si l'essence baisse).
- Sorties au tri du 25/12/2026. Chiffre du seul auteur : plan Retailleau (immigration 10, aides 30, 400 000 agents 25), Union européenne 9 et éolien 5 (RN),
  aides aux entreprises 20 (CroissancePlus), aides sociales 7 (Droite républicaine), 66 ans 15 (Institut Montaigne, la Cour donne 10 pour 65 ans),
  Medef (associations, primes, hôpital, carrières longues, fraude à la TVA). Dépassées : abattement des retraités 5,3 (déjà plafonné), baisses de
  cotisations 3,9 et 15 (barème refondu en 2026), chômage 2 (accord de 2026), congé de naissance (voté), retraite RN de 2024 (34,7, projet changé le
  17/11/2026, nouveau chiffre du seul RN). Contradictoire : hausses de 10 % sans cotisations (0,8 à 4).
- Pas entrées : smic à 1 600 € (3,5 à 19), culture et sport 20,2 (10 à 27), prêt au 3e enfant 12,6 (2 à 31), garantie des loyers (0,25 à 3), voitures
  électriques sociales (hors budget), loi immigration de 2024 1,3 (chiffre une règle censurée), transmission d'entreprises 5,3 (déjà exonérée à 75 %).
- Débat 2027, montants (26/12/2026) : la liste chiffrée du Gouvernement (amendement I-4038) ne donne pour la TVA que la part de l'État ; total = × 304 / 147
  (télévision, amendement I-1985 du Sénat). `csg12` : la base à 10,6 % est plus étroite que celle de `csgcap`. `vieuxparent` : 0,68 par an, 0,34 la première année.
- Débat 2027, écartées (26/12/2026) : ce qui annule une hausse du projet (sans effet sur la base 2025), transferts entre l'État et les collectivités, moins de 0,1.
  Chiffre du seul auteur : APL divisées par deux en HLM (3,1), forfait social (LFI), salariés étrangers (RN), douze petites taxes (Droite républicaine), holdings (PS),
  complément familial et participation à 5 € (Renaissance). CVAE rétablie : base de 2019 trop ancienne.
- Recalculés : impôt sur les dividendes à 35 % 1,6 (1,4 à 1,8, le taux est passé de 30 à 31,4 %) ; HLM 0,7 (1 selon la Cour moins 0,3 de location meublée, votée).
- Grosses mesures : plusieurs gains arrivent en 2030 ou plus tard (gel de l'État, dotations), l'année est sur la carte.
  La synthèse NFP de l'Institut Montaigne colle le mauvais titre au 6,3 : son PDF, p. 15, chiffre l'épargne salariale et les heures supplémentaires, pas la hausse des cotisations retraite.
- `src/apercu.png` : image du lien partagé, 1200 × 630, dessinée à part ; à refaire si le nom ou les couleurs changent.
- `src/_headers` interdit tout script extérieur, toute connexion et tout attribut `style` dans le HTML : passer par une classe.
  `no-transform` empêche Cloudflare d'insérer sa mesure d'audience. Il coupe aussi la compression : jamais sur le JS ni le CSS (27/12/2026).
- Les couleurs des canvas viennent du CSS : premier dessin à `load`, jamais avant. Safari lance le script avant que la feuille de style
  soit là, et tout sortait en noir (vu sur iPhone, 25/12/2026).
- Au chargement, Safari peut annoncer une largeur nulle et `devicePixelRatio` à 1 : sur écran tactile, `toile` dessine toujours en 3x au moins, sinon tout
  est flou (vu sur iPhone, 25/12/2026).
- Retraites des fonctionnaires de l'État : l'Insee les compte deux fois en dépenses (cotisation dans les salaires de chaque fonction, pension
  dans Retraites) et une fois en recettes, sans effet sur le déficit (fiche méthodologique protection sociale, base 2020). Ne pas les
  soustraire de l'école sans changer les totaux.
- Un contrôle automatique de la page ne voit pas ce qui est dessiné dans les canvas : regarder la boîte sur des captures.
- Page de garde sous 960 px (25/12/2026) : deux colonnes, noms à l'extérieur comme sur ordinateur, raccourcis en portrait (`COURTS`).
  Une colonne à la fois a été essayée puis retirée ; les noms posés sur les carrés étaient illisibles.
- Téléphone en paysage (`paysage`) : noms entiers, les deux boutons de la page de garde en haut à droite, jeu côte à côte, explication d'une pièce à droite de la boîte.
- Jeu en portrait (25/12/2026) : les quatre listes dans un menu, filtre en icône, source courte qui s'ouvre au toucher (`court`), barre du bas basse, « Voir mon budget » caché
  tant que la boîte est vide. Boîte vide : une explication ; ensuite `#reste` (« Il manque 116,1 Mds ») sur les cases restantes. Quatre boutons gardés en paysage et sur ordinateur.
- Jeu sous 960 px : l'explication d'une pièce s'ouvre sous la boîte quand on touche une pièce posée, pas à la pose, sans place réservée.
  Déficit et totaux y sont cachés pour gagner de la place ; l'ordinateur les garde.
