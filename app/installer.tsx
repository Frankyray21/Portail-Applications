'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { Check, Download, Share } from 'lucide-react';
import { ressource } from '@/lib/base';

interface InvitationInstallation extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type Etat = 'installee' | 'ios' | 'mac' | 'autre';

const REQUETE_AUTONOME = '(display-mode: standalone)';

// Dans l'APK, le pont Capacitor pose cet objet avant le reste. La WebView
// n'est ni en display-mode autonome ni candidate à l'installation : sans ce
// test, l'application installée conseillerait de s'installer.
function dansAPK(): boolean {
  const pont = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } })
    .Capacitor;
  return pont?.isNativePlatform?.() === true;
}

function lireEtat(): Etat {
  const autonome =
    dansAPK() ||
    window.matchMedia(REQUETE_AUTONOME).matches ||
    // Safari iOS n'expose pas display-mode : il a son propre indicateur.
    (navigator as unknown as { standalone?: boolean }).standalone === true;
  if (autonome) return 'installee';
  const agent = navigator.userAgent;
  const safari =
    /safari/i.test(agent) && !/chrome|chromium|crios|fxios|edg|firefox/i.test(agent);
  if (!safari) return 'autre';
  // L'iPad se dit « Macintosh » depuis iPadOS 13 : seul l'écran tactile
  // le distingue d'un vrai Mac.
  const tactile = navigator.maxTouchPoints > 1;
  if (/iphone|ipad|ipod/i.test(agent) || (/macintosh/i.test(agent) && tactile))
    return 'ios';
  return /macintosh/i.test(agent) ? 'mac' : 'autre';
}

function sAbonner(prevenir: () => void) {
  const requete = window.matchMedia(REQUETE_AUTONOME);
  requete.addEventListener('change', prevenir);
  window.addEventListener('appinstalled', prevenir);
  return () => {
    requete.removeEventListener('change', prevenir);
    window.removeEventListener('appinstalled', prevenir);
  };
}

// L'invitation du navigateur n'arrive qu'une fois, et deux boutons la
// partagent (bandeau et accueil) : elle est gardée ici, hors de React,
// écoutée dès le chargement du module pour ne pas la manquer si elle
// précède l'hydratation.
let invitation: InvitationInstallation | null = null;
const ecouteurs = new Set<() => void>();
const prevenirTous = () => ecouteurs.forEach((prevenir) => prevenir());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (evenement) => {
    evenement.preventDefault();
    invitation = evenement as InvitationInstallation;
    prevenirTous();
  });
  window.addEventListener('appinstalled', () => {
    invitation = null;
    prevenirTous();
  });
}

function sAbonnerInvitation(prevenir: () => void) {
  ecouteurs.add(prevenir);
  return () => {
    ecouteurs.delete(prevenir);
  };
}

function useInvitation() {
  const presente = useSyncExternalStore(
    sAbonnerInvitation,
    () => invitation,
    () => null,
  );
  const installer = useCallback(async () => {
    const courante = invitation;
    if (!courante) return;
    await courante.prompt();
    await courante.userChoice;
    // Acceptée ou refusée, une invitation ne sert qu'une fois.
    invitation = null;
    prevenirTous();
  }, []);
  return { presente, installer };
}

// Le service worker sert deux choses : rendre le portail installable, et
// les pages consultables sous terre, sans signal. Il ne met en cache que le
// portail : les applications gardent le leur, chacune sur son chemin.
// Ce composant ne dessine rien ; il est posé dans le pied de chaque page,
// pour que le cache se remplisse quelle que soit la page d'arrivée.
export function ServiceWorker() {
  useEffect(() => {
    // L'APK embarque déjà tout : pas de worker à y enregistrer.
    if (dansAPK() || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker
      .register(ressource('/sw.js'), { scope: ressource('/') })
      .catch(() => {
        // Une installation ratée ne doit jamais casser la navigation.
      });
  }, []);
  return null;
}

// Le geste d'installation depuis le navigateur. Trois situations, jamais un
// bouton qui ne ferait rien : le navigateur a donné l'invitation, ou c'est
// un iPhone et on décrit le geste, ou le portail est déjà installé.
export function BoutonInstaller() {
  // Rendu serveur : « installée », donc rien. Le client recalcule ensuite,
  // sans écart d'hydratation.
  const etat = useSyncExternalStore(sAbonner, lireEtat, () => 'installee');
  const { presente, installer } = useInvitation();

  if (etat === 'installee') {
    return (
      <p className="installer installer--faite">
        <Check size={18} aria-hidden="true" />
        <span>Le portail est installé sur cet appareil.</span>
      </p>
    );
  }

  if (presente) {
    return (
      <p className="installer">
        <button type="button" onClick={installer}>
          <Download size={18} aria-hidden="true" />
          Installer le portail
        </button>
      </p>
    );
  }

  if (etat === 'ios') {
    return (
      <p className="installer installer--geste">
        <Share size={18} aria-hidden="true" />
        <span>
          Touchez <strong>Partager</strong>, puis{' '}
          <strong>Sur l’écran d’accueil</strong>.
        </span>
      </p>
    );
  }

  // Safari sur Mac (macOS Sonoma et après) installe par le menu Fichier.
  if (etat === 'mac') {
    return (
      <p className="installer installer--geste">
        <Download size={18} aria-hidden="true" />
        <span>
          Dans Safari, ouvrez le menu <strong>Fichier</strong>, puis{' '}
          <strong>Ajouter au Dock</strong>.
        </span>
      </p>
    );
  }

  // Firefox et les navigateurs qui ne donnent pas l'invitation : le menu
  // reste le seul chemin, autant le nommer.
  return (
    <p className="installer installer--geste">
      <Download size={18} aria-hidden="true" />
      <span>
        Sur ordinateur, avec Chrome ou Edge, cliquez sur l’icône{' '}
        <strong>Installer</strong> au bout de la barre d’adresse. Sur
        téléphone, ouvrez le menu du navigateur, puis{' '}
        <strong>Installer l’application</strong> ou{' '}
        <strong>Ajouter à l’écran d’accueil</strong>.
      </span>
    </p>
  );
}

// Chrome ne donne l'invitation qu'après avoir vu le service worker prendre
// la page : quelques secondes au premier passage. Un toucher arrivé avant
// attend qu'elle vienne, sans dépasser la fenêtre où le geste de
// l'utilisateur autorise encore prompt() (environ 5 s).
function attendreInvitation(delai: number): Promise<InvitationInstallation | null> {
  if (invitation) return Promise.resolve(invitation);
  return new Promise((resoudre) => {
    const fin = window.setTimeout(() => {
      ecouteurs.delete(verifier);
      resoudre(invitation);
    }, delai);
    function verifier() {
      if (!invitation) return;
      window.clearTimeout(fin);
      ecouteurs.delete(verifier);
      resoudre(invitation);
    }
    ecouteurs.add(verifier);
  });
}

// Le portail déjà installé comme application : Chrome Android le dit à la
// page elle-même (related_applications du manifeste pointe sur ce site).
async function dejaInstalle(): Promise<boolean> {
  const nav = navigator as unknown as {
    getInstalledRelatedApps?: () => Promise<unknown[]>;
  };
  try {
    return ((await nav.getInstalledRelatedApps?.()) ?? []).length > 0;
  } catch {
    return false;
  }
}

// Le bouton Installer du bandeau, sur toutes les pages, téléphone compris.
// Il installe pour de vrai dès que le navigateur le permet :
// - invitation reçue : l'invite d'installation s'ouvre ;
// - pas encore reçue : il l'attend un instant, puis l'ouvre ;
// - Android sans invitation (navigateur intégré d'une autre app, qui
//   n'installe rien) : il rouvre la page dans Chrome, où l'invite existe ;
// - iPhone : Apple ne laisse aucune page installer, il mène au geste.
// Rien sans JavaScript (le rendu serveur se dit « installée »), rien non
// plus une fois le portail ouvert comme application.
export function InstallerBandeau() {
  const etat = useSyncExternalStore(sAbonner, lireEtat, () => 'installee');
  const { presente, installer } = useInvitation();
  const [attente, setAttente] = useState(false);
  const [message, setMessage] = useState('');

  const toucher = useCallback(async () => {
    setMessage('');
    if (presente) return installer();
    if (etat === 'ios') {
      window.location.href = ressource('/#emporter');
      return;
    }
    setAttente(true);
    const venue = await attendreInvitation(4000);
    setAttente(false);
    if (venue) return installer();
    if (await dejaInstalle()) {
      setMessage('Le portail est déjà installé : ouvrez-le depuis l’écran d’accueil.');
      return;
    }
    if (/android/i.test(navigator.userAgent)) {
      // Ouvre la même page dans Chrome, qui propose l'installation.
      const adresse = window.location.href.replace(/^https?:\/\//, '');
      window.location.href = `intent://${adresse}#Intent;scheme=https;package=com.android.chrome;end`;
      return;
    }
    window.location.href = ressource('/#emporter');
  }, [presente, installer, etat]);

  if (etat === 'installee' && !presente) return null;
  return (
    <>
      <button
        type="button"
        className="installer-bandeau"
        onClick={toucher}
        aria-label="Installer le portail"
        title="Installer le portail sur cet appareil"
        aria-busy={attente}
      >
        <Download size={20} aria-hidden="true" />
        <span aria-hidden="true">{attente ? 'Un instant…' : 'Installer'}</span>
      </button>
      {message && (
        <output className="installer-bandeau__message">{message}</output>
      )}
    </>
  );
}
