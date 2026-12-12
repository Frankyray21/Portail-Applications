// Relève les releases des APK sur GitHub et écrit ce qu'elles contiennent
// dans lib/telechargement.ts : celui du portail, et ceux des applications
// qui publient le leur. À lancer avant un déploiement.
//
//   node scripts/relever-apk.mjs
//
// Sans réseau, le fichier n'est pas touché : un build hors ligne garde la
// dernière situation connue au lieu d'effacer les boutons de téléchargement.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const CIBLE = resolve('lib/telechargement.ts');

const APK = [
  {
    // Le portail : la version du site est dans le nom de la release,
    // entre parenthèses.
    constante: 'APK',
    api: 'https://api.github.com/repos/Frankyray21/Portail-Applications/releases/tags/apk-latest',
    fichier: 'portail-sst-mri.apk',
    version: (release) => /\(([\d.]+)\)/.exec(release.name ?? '')?.[1] ?? '',
  },
  {
    // Catalogue équipement 3D : « version N » dans le texte de la release.
    constante: 'APK_CATALOGUE',
    api: 'https://api.github.com/repos/Frankyray21/pieces-3d/releases/tags/apk',
    fichier: 'catalogue-equipement-3d.apk',
    version: (release) => /version (\S+?)[\s,(]/.exec(release.body ?? '')?.[1] ?? '',
  },
];

// Ne réécrit que le bloc `export const <constante> … };`, pour que deux
// constantes aux mêmes champs ne se marchent pas dessus.
function ecrire(constante, champs) {
  const source = readFileSync(CIBLE, 'utf8');
  const debut = source.indexOf(`export const ${constante}: Telechargement = {`);
  if (debut < 0) throw new Error(`constante « ${constante} » introuvable dans ${CIBLE}`);
  const fin = source.indexOf('\n};', debut);
  let bloc = source.slice(debut, fin);
  for (const [cle, valeur] of Object.entries(champs)) {
    const motif = new RegExp(`^(  ${cle}: ).*,$`, 'm');
    if (!motif.test(bloc))
      throw new Error(`champ « ${cle} » introuvable dans ${constante}`);
    bloc = bloc.replace(motif, `$1${JSON.stringify(valeur)},`);
  }
  writeFileSync(CIBLE, source.slice(0, debut) + bloc + source.slice(fin));
}

const CACHE = { publie: false, version: '', taille: '', date: '' };

for (const cible of APK) {
  let reponse;
  try {
    reponse = await fetch(cible.api, {
      headers: {
        accept: 'application/vnd.github+json',
        // Facultatif : sans jeton, l'API publique limite les appels.
        ...(process.env.GITHUB_TOKEN
          ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
          : {}),
      },
    });
  } catch (erreur) {
    console.log(`${cible.constante} : pas de réseau (${erreur.message}), reste tel quel.`);
    continue;
  }
  if (reponse.status === 404) {
    ecrire(cible.constante, CACHE);
    console.log(`${cible.constante} : aucune release, le bouton reste caché.`);
    continue;
  }
  if (!reponse.ok) {
    console.log(`${cible.constante} : GitHub répond ${reponse.status}, reste tel quel.`);
    continue;
  }
  const release = await reponse.json();
  const apk = (release.assets ?? []).find((a) => a.name === cible.fichier);
  if (!apk) {
    ecrire(cible.constante, CACHE);
    console.log(`${cible.constante} : la release n'a pas de ${cible.fichier}, bouton caché.`);
    continue;
  }
  const version = cible.version(release);
  const taille = `${(apk.size / 1_000_000).toFixed(1).replace('.', ',')} Mo`;
  const date = new Date(apk.updated_at).toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  ecrire(cible.constante, { publie: true, version, taille, date });
  console.log(`${cible.constante} : version ${version || '?'}, ${taille}, ${date}.`);
}
