export const COLLECTIONS = [
  {
    id: 'prevention',
    title: 'Prévention & découverte',
    description: 'Comprendre les risques. Développer les bons réflexes.',
    label: 'Prévention',
  },
  {
    id: 'forage',
    title: 'Forage & procédures',
    description: 'Les formations opérateur et les procédures de travail MRI.',
    label: 'Forage & procédures',
  },
] as const;

export type CollectionId = (typeof COLLECTIONS)[number]['id'];
export type IconeId =
  | 'tms'
  | 'bruit'
  | 'rodbot'
  | 'procedures'
  | 'visite'
  | 'chantier'
  | 'pieces';

export interface Application {
  id: IconeId;
  title: string;
  subtitle: string;
  description: string;
  /** Présentation de la fiche. Tirée de l'application elle-même. */
  resume: string;
  /** Ce que l'application contient réellement, relevé dans l'application. */
  contenu: readonly string[];
  /** Nombre de captures dans public/captures : <id>-1.jpg .. <id>-N.jpg */
  captures: number;
  /**
   * Pour une application qui couvre plusieurs secteurs de forage : ses
   * principaux équipements, rangés par secteur. Relevés dans l'application.
   */
  secteurs?: readonly { titre: string; equipements: readonly string[] }[];
  /**
   * Vrai quand l'application a son propre logo, repris dans
   * public/logos/<id>.png. Sinon, la plaque colorée sert de repère.
   */
  logo: boolean;
  /**
   * Vrai quand l'application s'installe sur l'écran d'accueil : manifeste
   * lié, `display: standalone`, icônes 192/512/masquable et service worker.
   * Relevé dans l'application publiée, jamais supposé — une application sans
   * tout cela ne s'installe pas, et le portail ne doit pas le promettre.
   * Les quatre premières ont été vérifiées sur leur branche publiée le
   * 21 septembre 2026, la visite du plancher le 16 novembre 2026, le
   * chantier Cubex ITH et Pièces 3D le 9 décembre 2026 (ni manifeste lié,
   * ni icônes : ils ne s'installent pas depuis le navigateur).
   */
  installable: boolean;
  collection: CollectionId;
  url: string;
  depot: string;
  color: string;
  tags: readonly string[];
}

// Catalogue explicite des pages publiques. Ne pas y importer automatiquement
// tous les dépôts d'un compte : certains projets peuvent être privés.
// Les résumés et les listes « contenu » sont relevés dans les applications
// elles-mêmes : rien n'y est inventé, et aucune note, aucun avis, aucun
// compteur de téléchargement n'est affiché nulle part.
export const APPLICATIONS: readonly Application[] = [
  {
    id: 'tms',
    title: 'Prévention des TMS',
    subtitle: 'Ergonomie au travail',
    description:
      'Comprendre les risques musculosquelettiques et les bons réflexes au travail en mine souterraine.',
    resume:
      'Ton corps est ton premier outil de travail. Cette base de connaissances explique où les troubles musculosquelettiques frappent, pourquoi le risque se cumule sous terre, et ce qui protège. On peut suivre la formation guidée, ou fouiller librement.',
    contenu: [
      'Formation guidée, ou exploration libre',
      'Les types de TMS et les zones du corps touchées',
      'Les facteurs de risque propres au travail sous terre',
      'Un niveau de risque indicatif à remplir soi-même',
      'Sommeil, hygiène de vie et bons réflexes',
      'Capsules vidéo',
    ],
    captures: 3,
        logo: true,
        installable: true,
collection: 'prevention',
    url: 'https://frankyray21.github.io/TMS/',
    depot: 'https://github.com/Frankyray21/TMS',
    color: 'blue',
    tags: ['Ergonomie', 'Formation'],
  },
  {
    id: 'bruit',
    title: 'Bruit',
    subtitle: 'Protection auditive',
    description:
      'Explorer la protection auditive avec une formation interactive et des calculateurs d’exposition au bruit.',
    resume:
      'Le bon réflexe face au bruit : comprendre le risque, choisir sa protection, garder les bons gestes tout au long du quart. Une formation courte, faite pour être suivie sur le terrain.',
    contenu: [
      'Six modules, environ quinze minutes',
      'Quiz de validation',
      'Estimation de l’exposition d’un quart',
      'Outils de choix du protecteur',
      'Suivi de sa progression',
    ],
    captures: 3,
        logo: true,
        installable: true,
collection: 'prevention',
    url: 'https://frankyray21.github.io/Bruit/',
    depot: 'https://github.com/Frankyray21/Bruit',
    color: 'red',
    tags: ['Audition', 'Calculateurs'],
  },
  {
    id: 'rodbot',
    title: 'RodBot LP',
    subtitle: 'Formation opérateur',
    description:
      'Formation à la manutention robotisée des tiges de forage, avec modules, quiz et simulateurs.',
    resume:
      'La formation à l’exploitation du système robotisé Borterra RodBot LP, fondée sur le manuel de l’opérateur OM 10667. Bilingue, faite pour la tablette, et pensée pour des opérateurs plutôt que pour des ingénieurs.',
    contenu: [
      'Huit étapes de formation',
      'Connaître la machine et travailler en sécurité',
      'Trouver les commandes, utiliser la télécommande',
      'Lire l’écran et les alarmes',
      'Démarrer, déplacer, manipuler les tiges',
      'Entretenir et dépanner',
      'Quiz par module, seuil de réussite de 70 %',
    ],
    captures: 3,
        logo: true,
        installable: true,
collection: 'forage',
    url: 'https://frankyray21.github.io/RodBot/',
    depot: 'https://github.com/Frankyray21/RodBot',
    color: 'orange',
    tags: ['Équipement', 'Simulation'],
  },
  {
    id: 'procedures',
    title: 'Procédures de forage',
    subtitle: 'Les procédures MRI',
    description:
      'Consulter les procédures de travail MRI, leurs PDF et les quiz de validation.',
    resume:
      'Les procédures de travail de forage de Machines Roger International, avec leurs PDF officiels. Les fiches sont synchronisées avec la source officielle, et une fiche révisée porte un badge de mise à jour.',
    contenu: [
      'Sécurité du forage',
      'Procédures ITH et CUBEX',
      'Forage au diamant',
      'PDF officiels, consultables hors ligne',
      'Quiz de validation',
      'Badge « Mise à jour » sur les fiches révisées',
    ],
    captures: 2,
        logo: true,
        installable: true,
collection: 'forage',
    url: 'https://frankyray21.github.io/Procedures-Forage-MRI/',
    depot: 'https://github.com/Frankyray21/Procedures-Forage-MRI',
    color: 'teal',
    tags: ['Procédures', 'Documents'],
  },
  {
    id: 'visite',
    title: 'Visite du plancher',
    subtitle: 'Le plancher de foreuse en 3D',
    description:
      'Parcourir en 3D la galerie et le plancher de foreuse, étape par étape (PRO-DD-ST-003).',
    resume:
      'Une visite 3D de la galerie et du plancher de foreuse. On suit les dix-neuf étapes de la procédure PRO-DD-ST-003, de « Avant de commencer » au plancher secondaire, ou on marche librement dans la galerie. Les étapes résument la procédure pour la formation ; elles ne remplacent pas le document officiel.',
    contenu: [
      'Dix-neuf étapes, de « Avant de commencer » au plancher secondaire',
      'Marche libre dans la galerie, en première personne ou en vue avatar',
      'La foreuse en place sur le plancher',
      'Le coffre à outils, sa liste de matériel et ses pièces vues en détail',
      'La coupe du plancher secondaire à la scie va-et-vient, pour qu’il épouse la foreuse',
      'S’accroupir et se pencher, pour voir les pièces de près',
      'Le mode Déplacer, pour replacer les équipements',
    ],
    captures: 3,
    logo: true,
    installable: true,
    collection: 'forage',
    url: 'https://frankyray21.github.io/Visite-Plancher-MRI/',
    depot: 'https://github.com/Frankyray21/Visite-Plancher-MRI',
    color: 'navy',
    tags: ['3D', 'Procédures'],
  },
  {
    id: 'chantier',
    title: 'Chantier Cubex ITH',
    subtitle: 'Le chantier ITH en 3D',
    description:
      'Forage long-trou ITH avec la Cubex MRI 5200 (PRO-OP-ITH-004) : visite du chantier et jeux de causerie SST.',
    resume:
      'Un jeu de formation SST sur le forage long-trou ITH avec la Cubex MRI 5200, d’après la procédure PRO-OP-ITH-004. On repère les erreurs cachées dans le chantier, on remet la mise en place dans l’ordre, on visite le chantier conforme, et on prend en main la Cubex, le compresseur R-55 et le surcompresseur.',
    contenu: [
      'Repérer les erreurs : cinq erreurs cachées, avec la règle et la question de causerie',
      'Ordonner les étapes : les 20 étapes de mise en place, dans l’ordre de la procédure',
      'Visiter librement le chantier conforme, et laver la foreuse au boyau d’arrosage',
      'Aménager la place de travail à partir du catalogue des équipements',
      'Piloter la Cubex avec les commandes de la console IP67, train dans le trou ou mât couché',
      'Simuler le compresseur R-55 et le surcompresseur : panneaux, cadrans, cadenassage, scénarios notés et démonstration guidée',
      'Jeu hors ligne : tout télécharger et le valider avant de descendre',
    ],
    captures: 3,
    logo: false,
    installable: false,
    collection: 'forage',
    url: 'https://frankyray21.github.io/Chantier-Cubex-ITH/',
    depot: 'https://github.com/Frankyray21/Chantier-Cubex-ITH',
    color: 'orange',
    tags: ['3D', 'Procédures', 'Causerie'],
  },
  {
    id: 'pieces',
    title: 'Pièces 3D',
    subtitle: 'Les équipements en 3D éclatée',
    description:
      'Les foreuses et les équipements de forage en 3D éclatée, d’après leurs manuels de pièces, par secteur : DD et ITH.',
    resume:
      'Chaque équipement provient d’un manuel de pièces : listes extraites page par page, assemblages en 3D éclatée jusqu’au plus petit ensemble, vues en coupe et schémas. On touche une pièce pour l’identifier, avec son numéro, sa quantité et la page du manuel.',
    contenu: [
      'Vue éclatée, de l’assemblage complet au plus petit ensemble',
      'Identifier une pièce : numéro, quantité, page du manuel',
      'Recherche par pièce, description ou assemblage',
      'Coupe, repères, contours, isoler une pièce',
      'Schémas et consignes d’entretien',
    ],
    secteurs: [
      {
        titre: 'Forage au diamant (DD)',
        equipements: [
          'Foreuse BTI LP12, unité MRI 4845',
          'Foreuse DR Fabrication DR1500-U',
          'Foreuse Usinage Marcotte STM-1500',
          'Pompe à pistons Bean 420',
          'Plancher pour foreuse au diamant (PRO-DD-ST-003)',
        ],
      },
      {
        titre: 'Forage ITH',
        equipements: [
          'Foreuse Cubex MRI 5200, et son modèle CAO complet',
          'Foreuse Cubex MRI 6200',
          'Train de forage ITH : tiges, marteaux, bits et chariot',
          'Air, eau et électricité de la place de travail ITH',
        ],
      },
    ],
    captures: 3,
    logo: false,
    installable: false,
    collection: 'forage',
    url: 'https://frankyray21.github.io/pieces-3d/',
    depot: 'https://github.com/Frankyray21/pieces-3d',
    color: 'teal',
    tags: ['3D', 'Équipement', 'Pièces'],
  },
];

// Date de la dernière vérification manuelle des adresses publiques.
// Elle est affichée sur le site : la mettre à jour en même temps que les URL.
export const VERIFICATION_LIENS = '16 novembre 2026';

export function application(id: string): Application | undefined {
  return APPLICATIONS.find((app) => app.id === id);
}

export function applicationsCollection(
  id: CollectionId,
): readonly Application[] {
  return APPLICATIONS.filter((application) => application.collection === id);
}

export function logo(app: Application): string | null {
  return app.logo ? `/logos/${app.id}.png` : null;
}

export function captures(app: Application): readonly string[] {
  return Array.from(
    { length: app.captures },
    (_, index) => `/captures/${app.id}-${index + 1}.jpg`,
  );
}
