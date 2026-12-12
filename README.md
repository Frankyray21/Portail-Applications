# Portail SST — MRI

Boutique publique des applications santé et sécurité de Machines Roger
International. Chaque application a sa fiche :
présentation, ce qu’elle contient, captures d’écran, et un bouton pour
l’ouvrir. Le portail ne copie ni les données ni les comptes des applications.

Deux onglets : **Découvrir** (les sept applications) et **Applications**
(le catalogue par collection). La recherche est un champ du bandeau, présent
sur toutes les pages : elle filtre sur le nom, les thèmes et le contenu des
fiches.

## Collections

- **Prévention & découverte** : Prévention des TMS.
- **Forage & procédures** : Procédures de forage MRI, Visite du plancher, Chantier Cubex ITH, Catalogue équipement 3D, Simulation.

Aucune note, aucune étoile, aucun avis, aucun compteur de téléchargement,
aucun classement : rien de tout cela n’existe, donc rien de tout cela n’est
affiché. Un test du catalogue et le validateur d’export le vérifient à chaque
construction.

Les URL publiques des applications ont été vérifiées le 16 novembre 2026 ;
celles de Chantier Cubex ITH et du Catalogue équipement 3D (ex-Pièces 3D) sont relevées sur leur dépôt
le 9 décembre 2026.
Aucun dépôt privé n’est affiché. Pas de mesure d’audience, de compte ou de
stockage partagé ajouté au portail. Chaque application garde son fonctionnement.

## Identité visuelle

Deux couleurs et deux caractères, rien d’autre.

- Les couleurs sont celles de **Machines Roger International**, relevées sur
  le logo : rouge `#d22325` sur noir. Le **noir** (`--noir`) porte la
  coquille (bandeau, onglets) ; le **rouge** (`--rouge`) porte l’action
  (bouton « Ouvrir », liens, onglet courant, barre sous les titres). Les
  neutres sont franchement gris : la couleur vient du rouge et du noir, de
  rien d’autre.
- Le rouge du logo est trop clair pour écrire sur fond pâle : il est
  assombri à `#b81b1d` pour le texte et éclairci à `#ef5a5c` sur le noir. Le
  rouge exact reste celui des aplats. Chaque valeur d’`app/globals.css`
  porte son ratio de contraste en commentaire.
- **Hepta Slab 800** grave les titres et le nom du portail ;
  **Atkinson Hyperlegible Next**, dessinée pour les lecteurs peu à l’aise,
  compose tout le reste. Les deux fichiers woff2 (sous-ensemble latin, 57 Ko
  en tout) sont dans `app/fonts/`, sous licence OFL (`app/fonts/OFL.txt`) ;
  la construction les copie dans `_next/static/media/` avec le chemin de
  base. Sans eux, le site retombe sur la police système et reste lisible.
- **Le sombre est le thème du portail**, pas une variante : il s'applique
  quel que soit le réglage de l'appareil. Sous terre et sur une tablette de
  terrain, c'est celui qu'on veut. Le clair reste atteignable par le bouton
  du bandeau, et le choix est gardé sur l'appareil (`localStorage`). Un
  petit script en tête de page le rétablit avant le premier affichage, donc
  sans clignotement ; sans JavaScript le bouton ne s'affiche pas, puisqu'il
  ne ferait rien.
- Le favicon reprend la marque : quatre plaques, dont une en rouge. Toutes
  les icônes (site, lanceur Android, écran de lancement) sortent du même
  motif, par `node scripts/build-icones.mjs`.

## Développement

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 8790
npm test
npm run lint
npm run build
```

La page locale se trouve sous `/Portail-Applications/`.

Le projet utilise React, Vinext et le socle de composants du générateur Sites,
adaptés à la destination demandée : **export statique pour GitHub Pages**.
Aucun serveur Cloudflare, projet Sites hébergé ou service d’authentification
n’est nécessaire. Les dépendances du socle sont conservées ; les correctifs de
sécurité ont été appliqués.

Le contrôle de qualité porte sur le code du portail ; les composants fournis
par le générateur et non modifiés ne sont pas réécrits. La génération vérifie
aussi l’export final et ses ressources. Sous Windows, un délai de sortie de
150 ms évite le [problème de fermeture Node/Undici](https://github.com/nodejs/node/issues/56645)
rencontré après le prérendu ; les codes d’erreur restent inchangés.

## Modifier le catalogue

Le contenu est centralisé dans `lib/catalogue.ts` : nom, description, résumé de
fiche, liste « ce que ça contient », nombre de captures, collection, adresse
publique, dépôt et icône. Ajouter une application explicitement après avoir
vérifié son accès public. Ne pas importer automatiquement tous les dépôts du
compte. Les textes sont descriptifs ; ils ne valident pas le contenu médical,
réglementaire ou technique des applications liées.

Le résumé et la liste « ce que ça contient » se relèvent **dans l’application
elle-même**, pas ailleurs. Rien ne doit y être inventé.

### Captures d’écran

Les captures vivent dans `public/captures/<id>-<n>.jpg`, au format téléphone
(390 × 844, densité 1,5, JPEG qualité 82). Elles sont prises en faisant tourner
l’application localement, pas récupérées ailleurs. Le champ `captures` du
catalogue dit combien il y en a ; un test échoue si un fichier manque.

## Publication

Adresse du portail : `https://frankyray21.github.io/Portail-Applications/`.

Le code source est fusionné dans `main`. Après les tests, la vérification du code
et la construction, seul le contenu de `dist/client/Portail-Applications/` est
publié à la racine de la branche `gh-pages`, avec un fichier `.nojekyll` pour
préserver les ressources `_next`. Dans les réglages Pages, sélectionner
**Deploy from a branch**, branche **gh-pages**, dossier **/ (root)**.

La publication est explicite : une fusion dans `main` ne reconstruit pas le site
automatiquement. Aucun workflow personnalisé ni droit OAuth `workflow` n’est
nécessaire. Si le nom du dépôt change, modifier `basePath` dans `next.config.ts`,
le lien GitHub du pied de page et l’adresse du favicon.

## Application Android

Le portail existe aussi en APK : le site entier, embarqué, qui s'ouvre sans
réseau dès l'installation. Le fichier est toujours à la même adresse :

<https://github.com/Frankyray21/Portail-Applications/releases/download/apk-latest/portail-sst-mri.apk>

Capacitor enveloppe l'export existant. Le préfixe `/Portail-Applications`
n'existe pas dans une WebView, donc `scripts/build-apk-www.mjs` rebâtit
l'export avec `PORTAIL_BASE` vide, dans `apk/www`.

```sh
npm run apk:sync                 # reconstruit apk/www, puis npx cap sync android
node scripts/build-icones.mjs   # seulement si le motif de l'icône change
```

La compilation elle-même demande le SDK Android : elle se fait dans
`.github/workflows/build-apk.yml`, à chaque poussée sur `main`.

### Les quatre secrets de signature

Android n'installe qu'un APK signé, et n'accepte une mise à jour que si elle
porte **la même clé** que la version déjà installée. Cette clé ne doit jamais
entrer dans le dépôt : elle vit dans les secrets, sous
**Settings → Secrets and variables → Actions**.

| Secret | Contenu |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | le fichier `.keystore`, encodé en base64 |
| `ANDROID_KEYSTORE_PASSWORD` | le mot de passe du magasin |
| `ANDROID_KEY_ALIAS` | le nom de la clé dans le magasin (`portailsst`) |
| `ANDROID_KEY_PASSWORD` | le mot de passe de la clé |

#### 1. Créer la clé, une seule fois

Il faut `keytool`, qui vient avec Java. S'il est introuvable, installer un JDK
(<https://adoptium.net>) ; Android Studio en embarque un aussi.

```sh
keytool -genkeypair -v -keystore portail-sst-release.keystore \
  -alias portailsst -keyalg RSA -keysize 2048 -validity 10950 \
  -dname "CN=Portail SST MRI, O=Machines Roger International, C=CA"
```

La commande demande un mot de passe, deux fois, puis celui de la clé : appuyer
sur **Entrée** pour reprendre le même. Les deux secrets de mot de passe auront
donc la même valeur. Choisir un mot de passe et le noter quelque part de sûr.

#### 2. Encoder le fichier en base64

Le secret ne contient pas le fichier mais son encodage. Selon le système,
une seule ligne, qui met le résultat dans le presse-papiers :

```powershell
# Windows, dans PowerShell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("portail-sst-release.keystore")) | Set-Clipboard
```

```sh
# macOS
base64 -i portail-sst-release.keystore | pbcopy

# Linux
base64 -w0 portail-sst-release.keystore | xclip -selection clipboard
```

#### 3. Coller les quatre secrets

Sur <https://github.com/Frankyray21/Portail-Applications/settings/secrets/actions>,
bouton **New repository secret**, une fois par ligne du tableau ci-dessus.
`ANDROID_KEY_PASSWORD` reprend la même valeur que `ANDROID_KEYSTORE_PASSWORD`
si on a appuyé sur Entrée à l'étape 1.

La compilation part toute seule à la poussée suivante sur `main`, ou
immédiatement depuis l'onglet **Actions → Build Android APK → Run workflow**.

#### Et ensuite

Garder le fichier `.keystore` en lieu sûr, hors du dépôt : **le perdre oblige
à désinstaller l'application sur chaque appareil** avant de pouvoir publier
une mise à jour. Sans les secrets, le workflow s'arrête avec un message
clair plutôt que de publier un APK que personne ne pourrait installer.

### Après une publication

Le bouton de téléchargement du site ne s'affiche que si le fichier existe.
Avant de déployer, relever la release :

```sh
node scripts/relever-apk.mjs      # écrit version, taille et date dans lib/telechargement.ts
```

## Version 1.28.0

- **Autoévaluation TMS ajoutée au portail**, dans la collection
  Prévention, juste après Prévention des TMS. Elle vit dans le dépôt TMS
  (`evaluation/`) mais s'installe à part, avec son propre manifeste : sa
  fiche ouvre <https://frankyray21.github.io/TMS/evaluation/>. Résumé et
  contenu relevés dans l'application, trois captures prises en la faisant
  tourner, logo tiré de son icône. Le portail compte sept applications, et
  l'accueil dit « Les sept applications ».

## Version 1.27.0

- **Le bouton « Installer » installe pour de vrai sur Android**, au lieu
  de mener aux explications. Touché avant que Chrome ait donné son
  invitation, il l'attend quelques secondes puis ouvre l'invite. Ouvert
  dans le navigateur intégré d'une autre app (qui n'installe rien), il
  rouvre la page dans Chrome. Déjà installé, il le dit
  (`getInstalledRelatedApps`, d'où `related_applications` dans le
  manifeste).
- Sur iPhone, rien ne change : Apple ne laisse aucune page installer, le
  bouton mène au geste Partager, puis Sur l'écran d'accueil.

## Version 1.26.0

- **Bouton « Installer » dans le bandeau, téléphone compris.** Sur Android
  avec Chrome, il ouvre l'invite d'installation du navigateur. Ailleurs
  (iPhone, Firefox, invite pas encore donnée), il mène à « Emporter le
  portail » sur l'accueil, qui décrit le geste pour l'appareil (sur iPhone :
  Partager, puis Sur l'écran d'accueil). Il disparaît une fois le portail
  installé.
- **L'APK du Catalogue équipement 3D** se télécharge depuis « Emporter le
  portail » et depuis sa fiche (bloc « Sur Android »). Version, taille et
  date sont relevées sur la release `apk` du dépôt `pieces-3d` par
  `scripts/relever-apk.mjs`, comme celles de l'APK du portail.
- `scripts/relever-apk.mjs` passe par le proxy de l'environnement s'il y en
  a un : `NODE_USE_ENV_PROXY=1 node scripts/relever-apk.mjs`.

## Version 1.25.0

- **Pièces 3D devient « Catalogue équipement 3D »**, à la demande : même nom
  que son APK Android et son app pour ordinateur. Le nom change sur la fiche,
  l'accueil et la recherche ; l'adresse (`pieces-3d/`) et le dépôt restent,
  pour ne casser aucun lien.
- La première capture de Simulation est reprise : son en-tête portait
  l'ancien nom.

## Version 1.24.0

- **Le portail s'installe sur ordinateur**, à la demande. Il l'était déjà
  techniquement (Chrome de bureau n'y relève aucun obstacle), mais le
  bouton n'était qu'au bas de l'accueil. Dès que Chrome ou Edge offre
  l'installation, un bouton **Installer** apparaît dans le bandeau, sur
  toutes les pages (à partir de 901 px ; sur téléphone, la carte
  « Emporter le portail » garde le sien). Les deux boutons partagent la
  même invitation du navigateur.
- Le geste est décrit pour chaque cas : icône de la barre d'adresse sur
  Chrome et Edge de bureau, **Fichier › Ajouter au Dock** dans Safari sur
  Mac, et l'iPad (qui se dit « Macintosh ») est reconnu comme un iPhone.

## Version 1.23.0

- **Simulation** entre au catalogue, séparée de Pièces 3D à la demande :
  elle reste dans le dépôt pieces-3d, mais a sa propre page
  (`pieces-3d/simulation/`) qui rassemble le simulateur d'opérateur DU et
  les panneaux du compresseur R-55 et du surcompresseur. L'accueil du
  catalogue n'y mène plus que par un lien. Fiche relevée dans
  l'application, trois captures prises en la faisant tourner. Six
  applications.

## Version 1.22.0

- **Pièces 3D** : l'application n'affiche plus que ses équipements de
  forage, rangés en DD et en ITH, sans les outils. La fiche suit la même
  liste, relevée dans l'application : la Sandvik DU311 et les compresseurs
  R-55 entrent côté ITH ; le plancher DD, le train de forage et le matériel
  de la place de travail en sortent.

## Version 1.21.0

- **Bruit et RodBot LP retirés**, à la demande : leurs fiches, captures,
  logos et codes QR. Le portail compte cinq applications, et l'accueil dit
  « Les cinq applications ».
- **Logo simplifié**, à la demande : la plaque noire au cadre rouge et la
  grille des applications à plat (une tuile rouge, trois blanches), sans
  illustrations ni mot-symbole. Source vectorielle `assets/logo-portail.svg`;
  favicon, marque, icônes du manifeste et icônes Android en sont régénérés
  par `node scripts/build-icones.mjs`.

## Version 1.20.0

- **Le portail suit les applications réellement utilisées** : celles sur
  lesquelles le travail a porté ces dernières semaines (dépôts poussés entre
  le 4 et le 10 décembre 2026). Sept applications.
- **WIKI SST — Mines retiré**, avec son bloc « Le fond documentaire » de
  l'accueil, sa fiche, ses sujets, sa capture, son logo et son code QR.
- **Chantier Cubex ITH** entre au catalogue, dans « Forage & procédures » :
  le jeu de formation SST sur le forage long-trou ITH avec la Cubex MRI 5200
  (PRO-OP-ITH-004). Fiche relevée dans l'accueil du jeu (v60), trois
  captures prises en le faisant tourner.
- **Pièces 3D** entre au catalogue : les équipements en 3D éclatée d'après
  leurs manuels de pièces. La fiche ne présente que les grands équipements,
  pas les outils à main, rangés en deux secteurs : **Forage au diamant (DD)**
  et **Forage ITH**. Trois captures prises dans l'application en marche
  (Cubex 5200, BTI LP12, STM-1500).
- Ni l'un ni l'autre n'a de manifeste lié ni d'icônes : `installable` est
  faux, la fiche ne promet pas d'installation. Pas de logo propre : la
  plaque colorée sert de repère.

## Version 1.19.0

- **Visite du plancher** : la fiche suit la version 111 de l'application,
  mise en ligne le 18 novembre 2026. Deux lignes s'ajoutent à « ce que ça
  contient », relevées dans l'application : la coupe du plancher secondaire à
  la scie va-et-vient, et la vue accroupie ou penchée pour voir les pièces de
  près.
- Les trois captures sont refaites dans l'application en marche : la foreuse
  y a sa peinture usée, ses patins et son clamp noirs, et sa tige derrière la
  tête.

## Version 1.18.0

- **Visite du plancher** entre au catalogue, dans « Forage & procédures » :
  une visite 3D de la galerie et du plancher de foreuse, étape par étape
  (PRO-DD-ST-003). Le portail compte six applications, et l'accueil dit
  « Les six applications ».
- La fiche est relevée dans l'application : résumé, contenu, trois captures
  réelles au format téléphone, logo tiré de l'icône de l'application, code QR.
- `installable` est relevé sur le site publié le 16 novembre 2026 : manifeste
  lié, `display: standalone`, icônes 192, 512 et masquable, service worker.
  Chrome n'y voit aucun obstacle à l'installation, et l'application se
  rouvre réseau coupé.
- Les six adresses publiques ont été revérifiées le 16 novembre 2026.

## Version 1.17.0

- **L'encadré entier ouvre l'application.** Le bouton « Ouvrir » disparaît :
  avec des gants, viser un encadré de la largeur d'une colonne vaut mieux
  que viser un bouton. Une flèche discrète indique que l'application s'ouvre
  dans un nouvel onglet.
- Le lien du nom est étiré sur la tuile par un pseudo-élément, plutôt que
  d'envelopper toute la carte : la synthèse vocale annonce « Bruit » et non
  les trois paragraphes, il n'y a qu'un arrêt clavier par tuile, et l'anneau
  de focus entoure l'encadré.
- L'accueil devient donc un **lanceur** : les fiches se rejoignent par
  « Voir par collection » et par la recherche, qui mènent toutes deux au
  catalogue.

## Version 1.16.0

- **L'accueil commence par les applications.** Le titre « Découvrir » et son
  chapeau sont retirés : sur une tablette de terrain, chaque ligne avant les
  applications est une ligne de trop. « Les cinq applications » devient le
  `h1` de la page, et les noms de tuiles passent en `h2` pour que la
  hiérarchie des titres reste continue.
- **La marque du bandeau grossit encore** : 96 px sur tablette (72 avant),
  80 px sur téléphone, 72 px à la souris. La source passe à 320 px pour
  rester nette à trois pixels par point.
- Trois paliers ont dû suivre, faute de quoi le bandeau se cassait : le champ
  de recherche descend sur sa ligne dès 1100 px au lieu de 1010, et sous
  380 px le nom et les écarts se resserrent — sans ça le bouton de thème
  était repoussé sur sa propre rangée, à un pixel près.
- La page raccourcit encore : 2,6 écrans sur la tablette en paysage.

## Version 1.15.0

- **Chaque application n'est présentée qu'une fois.** La bande « À la une »
  répétait RodBot, Bruit et le WIKI juste au-dessus de la liste complète ;
  elle est retirée. L'accueil montre « Les cinq applications », et c'est tout.
- La page raccourcit d'autant : sur la tablette en paysage elle passe de 3,2 à
  2,8 écrans, et de 2,5 à 2,0 en portrait.
- `A_LA_UNE` disparaît du catalogue avec la section qu'il servait, ainsi que
  les styles de la carte rouge et ses jetons de couleur.

## Version 1.14.0

- **La marque du bandeau grossit.** Elle était trop discrète sur une tablette
  de terrain tenue à bout de bras : 46 px avant, 58 px à la souris, et 72 px
  sur tout appareil tactile — tablette comme téléphone. Sous 380 px elle
  redescend à 56 px, sinon le nom sortirait de l'écran.
- La source `public/marque.png` passe à 224 px, pour rester nette à 72 px sur
  un téléphone à trois pixels par point.
- Vérifié : le bandeau tient sur une ligne à cinq classes d'appareils, et sur
  la tablette en paysage « Les essentiels » reste au-dessus de la ligne de
  flottaison (601 px sur 800).

## Version 1.13.0

- Le bouton dit **« Ouvrir »**, le seul libellé vrai dans les deux cas : si
  l'application est déjà posée sur l'écran d'accueil, elle s'ouvre telle
  quelle ; sinon elle s'ouvre dans le navigateur.
- Un site ne peut **ni installer ni détecter** la PWA d'un autre site.
  `beforeinstallprompt` ne concerne que sa propre origine, `navigator.install`
  n'existe pas encore, et `navigator.getInstalledRelatedApps()` ne voit que la
  PWA du site qui l'appelle. C'est une protection contre le pistage, sans
  contournement : le portail ne peut donc pas basculer entre « Installer » et
  « Ouvrir » comme le ferait une boutique.
- Le geste d'installation est expliqué là où il y a la place : le chapeau de
  l'accueil, et un bloc **« L'avoir sous terre »** sur chaque fiche, avec le
  geste iPhone. Le bloc n'apparaît que si le champ `installable` du catalogue
  est vrai.

## Version 1.12.0

- Le portail propose d'**installer** chaque application plutôt que de
  l'ouvrir : sous terre, une application posée sur l'écran d'accueil s'ouvre
  sans réseau.
- Un site ne peut pas installer la PWA d'un autre site — `beforeinstallprompt`
  ne concerne que sa propre origine et `navigator.install` n'existe pas encore.
  Le bouton ouvre donc l'application, et c'est le navigateur qui propose de
  l'ajouter. Le portail le dit dans son chapeau et sur chaque fiche, avec le
  geste iPhone (`Partager`, puis `Sur l'écran d'accueil`).
- Le champ `installable` du catalogue est relevé dans chaque application
  publiée : manifeste lié, `display: standalone`, icônes 192/512/masquable et
  service worker. Les cinq les ont, vérifié le 21 septembre 2026. Une
  application qui ne les aurait pas garderait « Ouvrir ».

## Version 1.11.0

- **Le logo du portail est en place.** `assets/logo-portail.png` est la seule
  source : `node scripts/build-icones.mjs` en tire le favicon, la marque du
  bandeau, les icônes du manifeste, celles du lanceur Android et l'écran de
  lancement de l'APK. Le fichier source n'est pas servi.
- Aux petites tailles, le script ne garde que la **grappe de quatre tuiles**
  du logo : le mot-symbole « Portail SST / MRI » y deviendrait une tache. Les
  bornes de la découpe sont relevées dans le fichier lui-même.
- Les icônes sont quantifiées en palette. Sans ça la seule icône de 512 px
  pesait 295 Ko, et tout est préchargé pour l'usage hors ligne : le lot passe
  de 1,65 à 1,20 Mo, sans différence visible.
- **L'onglet « Rechercher » disparaît de la navigation.** Le champ de
  recherche est dans le bandeau, sur toutes les pages : un onglet de plus
  répétait le même geste et prenait la place dont le champ avait besoin.
  L'invite complète de la maquette tient maintenant à vingt largeurs, de 320
  à 1920 px, avec les deux types de pointeur.

## Version 1.10.0

- **Le sombre est le thème du portail**, quel que soit le réglage de
  l'appareil. Sous terre et sur une tablette de terrain, c'est celui qu'on
  veut. Le clair reste atteignable par un bouton dans le bandeau, et le
  choix est gardé sur l'appareil. Un script en tête de page le rétablit
  avant le premier affichage, donc sans clignotement ; sans JavaScript le
  bouton ne s'affiche pas, puisqu'il ne ferait rien.
- **Optimisé pour la Galaxy Tab Active4 Pro** (1920 × 1200 à densité 1,5,
  soit 1280 × 800 px CSS en paysage). En paysage l'écran n'a que 800 px de
  haut : le titre et la une se resserrent pour que « Les essentiels » reste
  au-dessus de la ligne de flottaison.
- **Manipulable avec des gants** : sur un pointeur grossier, les commandes
  principales passent de 44 à 48 px. Les noms d'application, qui mènent à la
  fiche, voient leur cible portée à 44 px sans que le texte bouge.
- Le bandeau tient à onze largeurs de 320 à 1920 px, avec les deux types de
  pointeur : aucun débordement, et l'invite du champ de recherche entière.
  Entre 901 et 1010 px, le champ descend sur sa propre ligne.
- Les vingt textes de l'accueil sont mesurés dans le navigateur, dans les
  deux thèmes : tous au niveau AA.

## Version 1.9.0

- **Nouvelle mise en page de la page d'accueil**, d'après la maquette.
  Une bande « à la une » en cartes rouges : une grande carte avec sa capture,
  deux plus petites à côté. Puis **Les essentiels**, toutes les applications
  en tuiles avec leur logo, leur thème, ce qu'elles contiennent en une
  phrase, et un bouton **Ouvrir**.
- Deux gestes, jamais mélangés : le **nom** mène à la fiche, le **bouton**
  ouvre l'application. Aucun lien dans un lien.
- Un **champ de recherche dans la barre du haut**, sur toutes les pages.
  C'est un formulaire : sans JavaScript, il mène à la page de recherche et
  sa liste complète ; avec, le terme est repris et filtre tout de suite.
- L'onglet **Aujourd'hui** s'appelle maintenant **Découvrir** — le nom venait
  du calque App Store, où c'est un fil éditorial qui change chaque jour.
  L'icône suit (une maison plutôt que des étincelles).
- **Aucun nom propre sur le site.** Le portail parle d'outils de travail,
  plus de la collection d'une personne. La mention de l'accueil reste
  entière : ces applications ne remplacent ni les procédures officielles
  d'un employeur, ni un avis professionnel.
- Pas de carrousel : il demanderait du JavaScript, cacherait deux cartes sur
  trois et se manipule mal avec des gants. Les cartes se réorganisent en
  grille (quatre colonnes, puis deux, puis une).

## Version 1.8.0

- Les couleurs du portail sont celles de **Machines Roger International** :
  rouge sur noir, relevé sur le logo, comme Procédures de forage. Les
  neutres passent au gris franc. Tous les ratios de contraste sont
  recalculés et notés dans `app/globals.css`.
- Le portail s'appelle **Portail SST — MRI**. Le nom change partout : en-tête,
  titres de pages, manifeste, application Android (`com.machinesroger.portailsst`)
  et nom du fichier APK.
- **Anatomie 3D** sort du catalogue. Le portail compte cinq applications, en
  deux collections.
- Toutes les icônes sortent maintenant d'un seul script,
  `scripts/build-icones.mjs` : favicon d'application, icônes de lanceur
  Android et écran de lancement ne peuvent plus diverger.
- Le test des codes QR importe les options du générateur au lieu de les
  recopier : changer l'encre à un seul endroit suffit.

## Version 1.7.0

- Une section « Emporter Le Hub » sur l'accueil : on installe depuis le
  navigateur, sur Android, iPhone et ordinateur. Le bouton n'apparaît que si
  le navigateur donne vraiment l'invitation ; sinon la phrase nomme le geste
  du menu, plutôt qu'un bouton qui ne ferait rien.
- Le Hub existe aussi en application Android. Elle embarque tout le contenu :
  pages, captures, logos et codes QR. Elle s'ouvre sous terre, sans réseau,
  dès l'installation.
- L'APK est compilé et publié par GitHub Actions
  (`.github/workflows/build-apk.yml`), sous un tag fixe : l'adresse de
  téléchargement ne change jamais. Voir « Application Android » plus bas.
- Le bouton de téléchargement ne s'affiche que si le fichier existe
  vraiment : `scripts/relever-apk.mjs` relève la release avant chaque
  déploiement.
- Ouvert dans l'APK, Le Hub reconnaît la WebView et dit simplement qu'il est
  déjà installé, au lieu de conseiller de l'installer. Il n'y enregistre pas
  non plus de service worker : l'application embarque déjà tout.

## Version 1.6.0

- Un code QR par application, sur sa fiche : on montre l’écran, le téléphone
  d’en face ouvre l’application. Et un code pour le portail lui-même, à
  imprimer et poser au mur.
- Les codes sont générés au build à partir du catalogue
  (`scripts/build-qr.mjs`) : une adresse qui change se répercute toute seule,
  et un code ne peut pas mener ailleurs que le bouton « Ouvrir ».
- Correction d’erreur M, fond blanc en clair comme en sombre : un lecteur a
  besoin de contraste, pas d’un thème.
- Un test régénère chaque code et le compare octet par octet au fichier
  publié ; le validateur vérifie qu’ils sont servis et affichés.

## Version 1.5.0

- Chaque application porte son vrai logo, celui auquel on la reconnaît sur
  son propre écran d'accueil : TMS, Bruit, WIKI SST, RodBot LP et Procédures
  de forage. Les fichiers sont normalisés à 256 px dans `public/logos/`.
- Anatomie 3D garde sa plaque colorée : cette application n'a pas encore de
  logo à elle. Le champ `logo` du catalogue dit laquelle en a un.
- Un test vérifie que chaque logo annoncé existe, et le validateur refuse un
  logo publié qui ne serait affiché nulle part.

## Version 1.4.0

- Le Hub s’installe : manifeste, icônes 192/512 et maskable, service worker.
- Bouton « Installer Le Hub » quand le navigateur l’offre ; sur iPhone, le
  geste est expliqué (Partager, puis Sur l’écran d’accueil). Rien ne
  s’affiche si l’application est déjà installée, ni sans JavaScript.
- Hors ligne : 32 fichiers préchargés à l’installation (0,97 Mo, captures
  exclues). Les pages passent par le réseau d’abord, le cache ensuite ; les
  actifs versionnés par le cache d’abord.
- `scripts/build-sw.mjs` écrit le service worker après la construction, pour
  qu’il connaisse le nom réel des actifs. Le validateur vérifie le manifeste,
  les icônes, la présence d’un gestionnaire `fetch` et chaque fichier
  préchargé.

## Version 1.3.0

- Identité visuelle : pétrole pour la coquille, cuivre pour l’action,
  Hepta Slab pour les titres et Atkinson Hyperlegible Next pour le texte,
  auto-hébergées. Mode sombre réel, suivant le réglage de l’appareil.
- Bandeau et onglets à la place du rail latéral ; pied de page partout.
- Camping en tente et GlucideNet retirés : six applications, deux collections.
- Nouvelle section « Le fond documentaire » : les sept disciplines du
  WIKI SST — Mines, avec leurs nombres d’articles et un lien direct vers
  chacune. La même liste ouvre la fiche du wiki.
- Le validateur d’export exige les sept sujets, et vérifie qu’une fiche ne
  mène jamais hors de son application.

## Version 1.2.0

- Format boutique : onglets Aujourd’hui, Applications et Rechercher.
- Une fiche par application, avec présentation, contenu réel et captures.
- Quinze captures d’écran réelles, prises en faisant tourner les six
  applications localement.
- Recherche instantanée, insensible aux accents ; la liste complète reste
  rendue par l’export, donc consultable sans JavaScript.
- Feuille de style réécrite en une seule couche, sans surcharges empilées.
- Le validateur d’export exige le chemin de base sur toute URL absolue, une
  seule application ouverte par fiche, et aucune popularité fabriquée.
