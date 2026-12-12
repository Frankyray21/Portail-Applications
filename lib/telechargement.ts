// Les deux façons d'emporter le portail sur un appareil.
//
// 1. Depuis le navigateur (PWA) : marche partout, aucune permission à
//    donner, la mise à jour se fait toute seule.
// 2. Le fichier APK Android : la même chose, mais tout le contenu est déjà
//    dans le téléphone au moment de l'installation.
//
// L'APK est compilé et publié par .github/workflows/build-apk.yml sous un
// tag fixe : l'adresse de téléchargement ne change jamais, même quand la
// version monte.
//
// Les applications qui ont leur propre APK, publié dans leur dépôt, sont
// relevées de la même façon dans APK_APPLICATIONS, par l'id du catalogue.

const DEPOT = 'https://github.com/Frankyray21/Portail-Applications';
const TAG = 'apk-latest';

export interface Telechargement {
  /** Le fichier lui-même. */
  fichier: string;
  /** La page de la release, si quelqu'un préfère y passer. */
  page: string;
  /** Faux tant qu'aucune release n'existe : pas de bouton vers du vide. */
  publie: boolean;
  version: string;
  /** Déjà mise en forme, en mégaoctets. */
  taille: string;
  /** Date de publication, en toutes lettres. */
  date: string;
}

// Renseignés par `node scripts/relever-apk.mjs`, qui lit les releases
// publiées. Jamais à la main : les quatre champs doivent décrire le même
// fichier.
export const APK: Telechargement = {
  fichier: `${DEPOT}/releases/download/${TAG}/portail-sst-mri.apk`,
  page: `${DEPOT}/releases/tag/${TAG}`,
  publie: false,
  version: "",
  taille: "",
  date: "",
};

const DEPOT_CATALOGUE = 'https://github.com/Frankyray21/pieces-3d';

// Catalogue équipement 3D : APK publié par apk.yml du dépôt pieces-3d, sous
// le tag fixe « apk ».
export const APK_CATALOGUE: Telechargement = {
  fichier: `${DEPOT_CATALOGUE}/releases/download/apk/catalogue-equipement-3d.apk`,
  page: `${DEPOT_CATALOGUE}/releases/tag/apk`,
  publie: true,
  version: "873",
  taille: "44,4 Mo",
  date: "12 décembre 2026",
};

export const APK_APPLICATIONS: Readonly<Record<string, Telechargement>> = {
  pieces: APK_CATALOGUE,
};
