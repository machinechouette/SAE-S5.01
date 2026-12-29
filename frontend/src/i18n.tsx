import { createContext, useContext, useState, type ReactNode } from "react";

// All the texts of the game, in French (default) and English.
// The English dictionary must have exactly the same keys (checked by TypeScript).

export type Langue = "fr" | "en";

const fr = {
  connexion: "connexion au deck...",
  ecranAVenir: (phase: string) => `${phase} : écran à venir`,

  outils: {
    accueil: "⌂ ACCUEIL",
    accueilAide: "revenir à l'écran d'accueil (la partie est mise en pause)",
    langueAide: "changer de langue",
    son: "♪ SON",
    sonAide: "couper ou remettre la musique et les effets sonores",
    reglages: "RÉGLAGES",
  },

  reglages: {
    titre: "RÉGLAGES",
    son: "son",
    musique: "musique",
    effets: "effets sonores",
    langue: "langue",
    bit: "BIT, le robot",
    cathodique: "effet vieil écran",
    active: "ACTIVÉ",
    desactive: "DÉSACTIVÉ",
    baisser: (nom: string) => `baisser : ${nom}`,
    monter: (nom: string) => `monter : ${nom}`,
    retour: "RETOUR",
  },

  accueil: {
    accroche: "arasaka va effacer ce deck. répare-le avant la fin de la mise à jour.",
    lignes: (repares: number, total: number, temps: string) => [
      "deck abandonné détecté",
      `modules réparés : ${repares} / ${total}`,
      `mise à jour forcée : ${temps}`,
    ],
    pause: "partie en pause",
    lancer: "LANCER",
    continuer: "CONTINUER",
    nouvelle: "NOUVELLE PARTIE",
  },

  barre: {
    reponses: (restantes: number, max: number) => `réponses : ${restantes} / ${max}`,
    maj: "▲ MAJ ARASAKA",
  },

  hub: {
    modules: "MODULES",
    noms: { "1": "contrôles", "2": "capteurs", "3": "données", "4": "système", "5": "alimentation" },
    etats: { repaired: "réparé", active: "en cours", locked: "en panne" },
    message: "MESSAGE DE LUCY",
    fragments: (n: number, total: number) => `${n} fragment(s) sur ${total}`,
    fragmentMasque: "fragment masqué",
    ouvrir: "OUVRIR LE MODULE",
  },

  indice: {
    bouton: "INDICE",
    texte: (niveau: number, texte: string) => `indice ${niveau} : ${texte}`,
    plusDeReponse: "plus aucune réponse disponible",
  },

  moduleRepare: {
    titre: "MODULE RÉPARÉ",
    module: (numero: string, nom: string) => `${numero} ${nom}`,
    lignes: (repares: number, total: number) => [
      "diagnostic : OK",
      `modules réparés : ${repares} / ${total}`,
    ],
    continuer: "CONTINUER",
  },

  controles: {
    sequence: "SÉQUENCE",
    etat: "ÉTAT",
    messages: {
      demo: "observe la séquence",
      joueur: "reproduis-la sur la manette",
      erreur: "erreur : la séquence recommence",
      manche: "correct",
      reussi: "commandes déverrouillées",
    },
    longueur: "longueur",
    saisie: "saisie",
    manette: "manette",
    connectee: "connectée",
    absente: "non détectée",
    aide: "appuie sur un bouton pour la réveiller, ou utilise le clavier (A B X Y)",
    touche: (touche: string, allumee: boolean) => `touche ${touche}${allumee ? " allumée" : ""}`,
  },

  capteurs: {
    balance: "BALANCE",
    consigne: "pose les perles sur la balance",
    stable: "mesure stable",
    enCours: "mesure en cours...",
    journal: "JOURNAL DE LUCY",
    // TODO (#22): colours → numbers clue, to write with the team once the beads are chosen
    citation: "« j'ai réglé la balance sur le poids exact de mes perles. compte bien les couleurs. »",
  },

  donnees: {
    cle: "CLÉ USB",
    liste: (label: string) => `usb --liste ${label}`,
    aucunFichier: "aucun fichier",
    insere: "insère une clé usb",
    fichier: "FICHIER",
    selectionne: "sélectionne un fichier",
    attente: "en attente d'une clé",
    dechiffrer: "> déchiffrer :",
    valider: "VALIDER",
    incorrect: "message incorrect",
  },

  systeme: {
    titre: "SYSTÈME",
    requis: "mot de passe requis",
    consigne: "assemble les cartes des composants pour retrouver le mot de passe",
    refuse: "accès refusé : mot de passe incorrect",
    tentatives: (n: number) => `tentatives : ${n}`,
    valider: "VALIDER",
    verification: "VÉRIFICATION...",
    journal: "JOURNAL DE LUCY",
    citation: "« j'ai protégé le dernier module par le nom de la pionnière qui m'a inspirée. »",
  },

  choix: {
    alerte: "▲ mise à jour forcée stoppée · nouvelle offre reçue",
    titre: "> mise à jour premium disponible",
    offre:
      "« Installez notre mise à jour Premium : votre deck sera plus rapide, plus moderne, et vous n'aurez plus jamais à le réparer. »",
    installer: "INSTALLER",
    refuser: "REFUSER",
  },

  fins: {
    hopper: "QUI ÉTAIT LA VRAIE GRACE HOPPER ?",
    defaite: {
      lignes: ["chrono : 00:00", "mise à jour arasaka installée", "deck effacé"],
      titre: "CE QUE TU AURAIS DÉCOUVERT",
      valeurs: {
        "1": ["contrôles", "détourner des objets plutôt que racheter"],
        "2": ["capteurs", "comprendre et maîtriser son matériel"],
        "3": ["données", "protéger sa vie privée"],
        "4": ["système", "garder le contrôle de ses technologies"],
        "5": ["alimentation", "prolonger la vie du matériel"],
      },
    },
    fermee: {
      lignes: ["installation de la mise à jour premium...", "installation terminée", "deck_status : produit arasaka"],
      titre: "CONSÉQUENCES",
      consequences: [
        "tes données sont revendues",
        "la réparation est impossible",
        "l'appareil est programmé pour être remplacé",
      ],
      conclusion: "le deck est plus rapide, mais il ne t'appartient plus.",
    },
    libre: {
      lignes: ["mise à jour premium refusée", "deck_status : libre", "message de lucy : débloqué"],
      titre: "MESSAGE DE LUCY",
      manifeste: ["réparable.", "ouvert.", "respectueux de ta vie privée."],
      // Proposal to review with the team (#22)
      message:
        "merci. ce deck est fait de pièces que tout le monde jetait. tant que quelqu'un sait l'ouvrir et le réparer, il restera libre.",
    },
  },

  hopper: {
    titre: "QUI ÉTAIT LA VRAIE GRACE HOPPER ?",
    nom: "Grace Murray Hopper (1906 – 1992)",
    paragraphes: [
      "Mathématicienne et officière de la marine américaine, pionnière de la programmation.",
      "Elle a programmé l'un des premiers ordinateurs, le Harvard Mark I, et créé l'un des premiers compilateurs, qui traduit du texte proche de l'anglais en instructions pour la machine.",
      "Ses travaux ont mené au langage COBOL, encore utilisé aujourd'hui.",
      "On lui attribue aussi le mot « bug » : en 1947, son équipe a retrouvé un papillon de nuit coincé dans un ordinateur.",
    ],
    deckTitre: "UN VRAI CYBERDECK",
    deck: [
      "Un ordinateur portable fait main, souvent à partir de matériel récupéré.",
      "Celui-ci tourne sur un Raspberry Pi 3, des jouets et des manettes détournés : du matériel « obsolète » qui fonctionne encore.",
      "Son idée : un appareil qu'on comprend, qu'on répare et qu'on contrôle soi-même.",
    ],
    rejouer: "REJOUER",
    reinitialisation: "RÉINITIALISATION...",
  },

  bit: {
    bulles: {
      dort: "zzz...",
      neutre: "concentre-toi !",
      joie: "module réparé !",
      erreur: "aïe... ce n'est pas ça",
      indice: "hmm... un indice ?",
      panique: "vite ! la mise à jour arrive",
      inquiet: "à toi de choisir...",
      libre: "merci ! je suis libre",
      corrompu: "MISE À JOUR INSTALLÉE",
      efface: "...",
    },
    enPanne: "je suis en panne... aide-moi",
    restants: (n: number) => `encore ${n} module${n > 1 ? "s" : ""} à réparer`,
    aria: (n: number) => `BIT, ${n} module(s) réparé(s)`,
  },
};

export type Textes = typeof fr;

const en: Textes = {
  connexion: "connecting to the deck...",
  ecranAVenir: (phase: string) => `${phase}: screen coming soon`,

  outils: {
    accueil: "⌂ HOME",
    accueilAide: "back to the home screen (the game is paused)",
    langueAide: "change language",
    son: "♪ SOUND",
    sonAide: "turn the music and the sound effects off or on",
    reglages: "SETTINGS",
  },

  reglages: {
    titre: "SETTINGS",
    son: "sound",
    musique: "music",
    effets: "sound effects",
    langue: "language",
    bit: "BIT, the robot",
    cathodique: "old screen effect",
    active: "ON",
    desactive: "OFF",
    baisser: (nom: string) => `lower: ${nom}`,
    monter: (nom: string) => `raise: ${nom}`,
    retour: "BACK",
  },

  accueil: {
    accroche: "arasaka is about to wipe this deck. repair it before the update ends.",
    lignes: (repares: number, total: number, temps: string) => [
      "abandoned deck detected",
      `repaired modules: ${repares} / ${total}`,
      `forced update: ${temps}`,
    ],
    pause: "game paused",
    lancer: "START",
    continuer: "CONTINUE",
    nouvelle: "NEW GAME",
  },

  barre: {
    reponses: (restantes: number, max: number) => `answers: ${restantes} / ${max}`,
    maj: "▲ ARASAKA UPDATE",
  },

  hub: {
    modules: "MODULES",
    noms: { "1": "controls", "2": "sensors", "3": "data", "4": "system", "5": "power" },
    etats: { repaired: "repaired", active: "in progress", locked: "broken" },
    message: "LUCY'S MESSAGE",
    fragments: (n: number, total: number) => `${n} fragment(s) of ${total}`,
    fragmentMasque: "hidden fragment",
    ouvrir: "OPEN THE MODULE",
  },

  indice: {
    bouton: "HINT",
    texte: (niveau: number, texte: string) => `hint ${niveau}: ${texte}`,
    plusDeReponse: "no answers left",
  },

  moduleRepare: {
    titre: "MODULE REPAIRED",
    module: (numero: string, nom: string) => `${numero} ${nom}`,
    lignes: (repares: number, total: number) => [
      "diagnostic: OK",
      `repaired modules: ${repares} / ${total}`,
    ],
    continuer: "CONTINUE",
  },

  controles: {
    sequence: "SEQUENCE",
    etat: "STATUS",
    messages: {
      demo: "watch the sequence",
      joueur: "repeat it on the controller",
      erreur: "error: the sequence starts again",
      manche: "correct",
      reussi: "controls unlocked",
    },
    longueur: "length",
    saisie: "input",
    manette: "controller",
    connectee: "connected",
    absente: "not detected",
    aide: "press a button to wake it up, or use the keyboard (A B X Y)",
    touche: (touche: string, allumee: boolean) => `${touche} key${allumee ? " lit" : ""}`,
  },

  capteurs: {
    balance: "SCALE",
    consigne: "put the beads on the scale",
    stable: "stable reading",
    enCours: "measuring...",
    journal: "LUCY'S JOURNAL",
    citation: "\"i set the scale to the exact weight of my beads. count the colours carefully.\"",
  },

  donnees: {
    cle: "USB KEY",
    liste: (label: string) => `usb --list ${label}`,
    aucunFichier: "no files",
    insere: "plug in a usb key",
    fichier: "FILE",
    selectionne: "select a file",
    attente: "waiting for a key",
    dechiffrer: "> decode:",
    valider: "SUBMIT",
    incorrect: "wrong message",
  },

  systeme: {
    titre: "SYSTEM",
    requis: "password required",
    consigne: "put the component cards together to find the password",
    refuse: "access denied: wrong password",
    tentatives: (n: number) => `attempts: ${n}`,
    valider: "SUBMIT",
    verification: "CHECKING...",
    journal: "LUCY'S JOURNAL",
    citation: "\"i protected the last module with the name of the pioneer who inspired me.\"",
  },

  choix: {
    alerte: "▲ forced update stopped · new offer received",
    titre: "> premium update available",
    offre:
      "\"Install our Premium update: your deck will be faster, more modern, and you will never have to repair it again.\"",
    installer: "INSTALL",
    refuser: "REFUSE",
  },

  fins: {
    hopper: "WHO WAS THE REAL GRACE HOPPER?",
    defaite: {
      lignes: ["timer: 00:00", "arasaka update installed", "deck wiped"],
      titre: "WHAT YOU WOULD HAVE FOUND",
      valeurs: {
        "1": ["controls", "repurpose objects instead of buying new ones"],
        "2": ["sensors", "understand and master your hardware"],
        "3": ["data", "protect your privacy"],
        "4": ["system", "stay in control of your technology"],
        "5": ["power", "make hardware last longer"],
      },
    },
    fermee: {
      lignes: ["installing the premium update...", "installation complete", "deck_status: arasaka product"],
      titre: "CONSEQUENCES",
      consequences: [
        "your data is sold",
        "repairing is impossible",
        "the device is programmed to be replaced",
      ],
      conclusion: "the deck is faster, but it is not yours anymore.",
    },
    libre: {
      lignes: ["premium update refused", "deck_status: free", "lucy's message: unlocked"],
      titre: "LUCY'S MESSAGE",
      manifeste: ["repairable.", "open.", "respectful of your privacy."],
      message:
        "thank you. this deck is made of parts everyone threw away. as long as someone knows how to open and repair it, it will stay free.",
    },
  },

  hopper: {
    titre: "WHO WAS THE REAL GRACE HOPPER?",
    nom: "Grace Murray Hopper (1906 – 1992)",
    paragraphes: [
      "Mathematician and US Navy officer, a pioneer of computer programming.",
      "She programmed one of the first computers, the Harvard Mark I, and created one of the first compilers, which turns English-like text into instructions for the machine.",
      "Her work led to the COBOL language, still in use today.",
      "She is also linked to the word \"bug\": in 1947, her team found a moth stuck inside a computer.",
    ],
    deckTitre: "A REAL CYBERDECK",
    deck: [
      "A handmade portable computer, often built from salvaged hardware.",
      "This one runs on a Raspberry Pi 3, repurposed toys and controllers: \"obsolete\" hardware that still works.",
      "The idea: a device you understand, repair and control yourself.",
    ],
    rejouer: "PLAY AGAIN",
    reinitialisation: "RESETTING...",
  },

  bit: {
    bulles: {
      dort: "zzz...",
      neutre: "focus!",
      joie: "module repaired!",
      erreur: "ouch... that's not it",
      indice: "hmm... a hint?",
      panique: "hurry! the update is coming",
      inquiet: "your choice...",
      libre: "thank you! i'm free",
      corrompu: "UPDATE INSTALLED",
      efface: "...",
    },
    enPanne: "i'm broken... help me",
    restants: (n: number) => `${n} more module${n > 1 ? "s" : ""} to repair`,
    aria: (n: number) => `BIT, ${n} module(s) repaired`,
  },
};

// eslint-disable-next-line react-refresh/only-export-components
export const LANGUES: Langue[] = ["fr", "en"];
const TEXTES: Record<Langue, Textes> = { fr, en };
const CLE_STOCKAGE = "cyberdeck-langue";

function langueEnregistree(): Langue {
  try {
    return localStorage.getItem(CLE_STOCKAGE) === "en" ? "en" : "fr";
  } catch {
    return "fr"; // storage blocked: French by default
  }
}

type Contexte = { langue: Langue; t: Textes; changerLangue: (langue: Langue) => void };

const LangueContexte = createContext<Contexte>({ langue: "fr", t: fr, changerLangue: () => {} });

export function LangueProvider({ children }: { children: ReactNode }) {
  const [langue, setLangue] = useState<Langue>(langueEnregistree);

  function changerLangue(nouvelle: Langue) {
    setLangue(nouvelle);
    try {
      localStorage.setItem(CLE_STOCKAGE, nouvelle);
    } catch {
      // not saved, the game still works
    }
  }

  return (
    <LangueContexte.Provider value={{ langue, t: TEXTES[langue], changerLangue }}>
      {children}
    </LangueContexte.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLangue() {
  return useContext(LangueContexte);
}
