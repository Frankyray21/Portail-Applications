'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';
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

// Le même geste dans le bandeau, sur toutes les pages, téléphone compris.
// Si le navigateur a donné l'invitation, le bouton la déclenche. Sinon
// (iPhone, Firefox, invitation pas encore arrivée), il mène à la carte
// « Emporter le portail » de l'accueil, qui décrit le geste pour cet
// appareil et propose l'APK. Rien sans JavaScript (le rendu serveur se dit
// « installée »), rien non plus une fois le portail installé.
export function InstallerBandeau() {
  const etat = useSyncExternalStore(sAbonner, lireEtat, () => 'installee');
  const { presente, installer } = useInvitation();
  if (presente) {
    return (
      <button
        type="button"
        className="installer-bandeau"
        onClick={installer}
        aria-label="Installer le portail"
        title="Installer le portail sur cet appareil"
      >
        <Download size={20} aria-hidden="true" />
        <span aria-hidden="true">Installer</span>
      </button>
    );
  }
  if (etat === 'installee') return null;
  return (
    <a
      href={ressource('/#emporter')}
      className="installer-bandeau"
      aria-label="Installer le portail"
      title="Installer le portail sur cet appareil"
    >
      <Download size={20} aria-hidden="true" />
      <span aria-hidden="true">Installer</span>
    </a>
  );
}
