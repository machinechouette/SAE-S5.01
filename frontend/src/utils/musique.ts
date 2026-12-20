// Background music, composed for the game and played with the Web Audio API (chiptune style).
// No audio file: nothing to download and no copyright, every track below is original.
//
// A track = a chord progression (one chord per bar) and 16-step patterns per instrument:
// "x" plays, "." is silent. The scheduler looks 150 ms ahead so the rhythm stays steady.
import type { Phase } from "../types/game";
import { contexteAudio } from "./son";

export type NomPiste =
  | "accueil"
  | "hub"
  | "module"
  | "urgence"
  | "choix"
  | "libre"
  | "fermee"
  | "defaite"
  | "hopper";

type Piste = {
  bpm: number;
  accords: number[][]; // MIDI notes, one chord per bar (60 = C4)
  nappe?: OscillatorType; // held chord
  basse?: string;
  basseType?: OscillatorType;
  arpege?: string; // chord notes one after the other, one octave up
  arpegeType?: OscillatorType;
  melodie?: number[]; // one note per eighth over the whole progression, 0 = rest
  melodieType?: OscillatorType;
  caisse?: string; // kick
  charley?: string; // hi-hat
};

// Chords used below
const Am = [57, 60, 64];
const Am7 = [57, 60, 64, 67];
const AmG = [55, 57, 60, 64];
const Bb = [46, 50, 53];
const B = [47, 51, 54];
const C = [48, 52, 55];
const Chaut = [55, 60, 64];
const Cm = [60, 63, 67];
const D = [50, 54, 57];
const Dm = [50, 53, 57];
const Dm7 = [50, 53, 57, 60];
const E = [52, 56, 59, 64];
const Em = [52, 55, 59];
const F = [53, 57, 60];
const Fm = [53, 56, 60];
const Fmaj7 = [53, 57, 60, 64];
const G = [55, 59, 62];
const Ab = [56, 60, 63];

const PISTES: Record<NomPiste, Piste> = {
  // Home: the abandoned deck sleeps. Slow, airy, mysterious.
  accueil: {
    bpm: 72,
    accords: [Am7, Fmaj7, Dm7, E],
    nappe: "triangle",
    basse: "x...............",
    basseType: "sine",
    arpege: "x...x...x...x...",
    arpegeType: "sine",
    melodie: [
      76, 0, 0, 0, 72, 0, 0, 0,
      69, 0, 0, 0, 0, 0, 72, 0,
      74, 0, 0, 0, 72, 0, 69, 0,
      68, 0, 0, 0, 0, 0, 0, 0,
    ],
    melodieType: "triangle",
  },
  // Hub: diagnosis of the deck, steady pulse, the player chooses a module.
  hub: {
    bpm: 96,
    accords: [Dm, Bb, F, C],
    nappe: "sine",
    basse: "x.x.x.x.x.x.x.x.",
    basseType: "triangle",
    arpege: "x.x.x.x.x.x.x.x.",
    arpegeType: "square",
    caisse: "x.......x.......",
    charley: "..x...x...x...x.",
  },
  // Inside a module: focused and rhythmic, no melody so the player can think.
  module: {
    bpm: 112,
    accords: [Em, C, G, D],
    nappe: "sine",
    basse: "x..x..x.x..x..x.",
    basseType: "square",
    arpege: "xxxxxxxxxxxxxxxx",
    arpegeType: "triangle",
    caisse: "x...x...x...x...",
    charley: "..x...x...x...x.",
  },
  // Last 2 minutes: faster, driving bass and an alarm on top.
  urgence: {
    bpm: 140,
    accords: [Em, C, Am, B],
    basse: "xxxxxxxxxxxxxxxx",
    basseType: "square",
    arpege: "x.x.x.x.x.x.x.x.",
    arpegeType: "triangle",
    melodie: [
      83, 0, 79, 0, 83, 0, 79, 0,
      84, 0, 79, 0, 84, 0, 79, 0,
      84, 0, 81, 0, 84, 0, 81, 0,
      83, 0, 78, 0, 83, 0, 78, 0,
    ],
    melodieType: "triangle",
    caisse: "x...x...x...x...",
    charley: "x.x.x.x.x.x.x.x.",
  },
  // Ethical choice: suspended, a heartbeat under a slow line.
  choix: {
    bpm: 60,
    accords: [Am, AmG, Fmaj7, E],
    nappe: "triangle",
    basse: "x.......x.......",
    basseType: "sine",
    melodie: [
      0, 0, 72, 0, 71, 0, 69, 0,
      67, 0, 0, 0, 0, 0, 0, 0,
      69, 0, 0, 0, 72, 0, 0, 0,
      71, 0, 0, 0, 68, 0, 0, 0,
    ],
    melodieType: "sine",
    caisse: "x..x............",
  },
  // Free ending: Lucy's message is out, bright and hopeful (major key).
  libre: {
    bpm: 100,
    accords: [Chaut, G, Am, F],
    nappe: "sine",
    basse: "x...x.x.x...x.x.",
    basseType: "triangle",
    arpege: "x.xxx.xxx.xxx.xx",
    arpegeType: "square",
    melodie: [
      72, 0, 76, 0, 79, 0, 76, 0,
      74, 0, 0, 0, 71, 0, 74, 0,
      76, 0, 72, 0, 69, 0, 72, 0,
      77, 0, 76, 0, 74, 0, 72, 0,
    ],
    melodieType: "triangle",
    caisse: "x.......x.......",
    charley: "..x...x...x...x.",
  },
  // Closed ending: the message stays locked, dark and heavy (C minor).
  fermee: {
    bpm: 76,
    accords: [Cm, Ab, Fm, G],
    nappe: "sawtooth",
    basse: "x.......x.......",
    basseType: "triangle",
    arpege: "x...x...x...x...",
    arpegeType: "triangle",
    melodie: [
      67, 0, 0, 0, 63, 0, 0, 0,
      68, 0, 0, 0, 0, 0, 67, 0,
      65, 0, 0, 0, 68, 0, 0, 0,
      67, 0, 0, 0, 71, 0, 0, 0,
    ],
    melodieType: "sine",
    caisse: "x.......x.......",
  },
  // Defeat: the deck is erased, very slow, descending, no rhythm.
  defaite: {
    bpm: 56,
    accords: [Am, Dm, Fmaj7, E],
    nappe: "sine",
    basse: "x...............",
    basseType: "sine",
    melodie: [
      76, 0, 0, 0, 0, 0, 0, 0,
      74, 0, 0, 0, 0, 0, 0, 0,
      72, 0, 0, 0, 0, 0, 0, 0,
      71, 0, 0, 0, 68, 0, 0, 0,
    ],
    melodieType: "triangle",
  },
  // Tribute to Grace Hopper: warm and calm, closes the experience.
  hopper: {
    bpm: 88,
    accords: [F, Chaut, Dm, Bb],
    nappe: "sine",
    basse: "x...x...x...x...",
    basseType: "triangle",
    arpege: "x.x.x.x.x.x.x.x.",
    arpegeType: "triangle",
    melodie: [
      69, 0, 72, 0, 77, 0, 76, 0,
      76, 0, 0, 0, 72, 0, 0, 0,
      74, 0, 72, 0, 69, 0, 72, 0,
      70, 0, 0, 0, 74, 0, 0, 0,
    ],
    melodieType: "triangle",
    charley: "....x.......x...",
  },
};

const PANIQUE_SECONDES = 120;
// Each module plays the same track in its own key, so moving between modules is audible
const TRANSPOSITION_MODULE: Partial<Record<Phase, number>> = {
  MODULE_1: 0,
  MODULE_2: 2,
  MODULE_3: -3,
  MODULE_4: 3,
  MODULE_5: 5,
};

/** Track (and key) for the current stage of the game. */
export function pisteDeLaPhase(phase: Phase, restant: number): { nom: NomPiste; transposition: number } {
  switch (phase) {
    case "ACCUEIL":
      return { nom: "accueil", transposition: 0 };
    case "CHOIX":
      return { nom: "choix", transposition: 0 };
    case "FIN_LIBRE":
      return { nom: "libre", transposition: 0 };
    case "FIN_FERMEE":
      return { nom: "fermee", transposition: 0 };
    case "FIN_DEFAITE":
      return { nom: "defaite", transposition: 0 };
    case "HOPPER":
      return { nom: "hopper", transposition: 0 };
    default:
      if (restant < PANIQUE_SECONDES) return { nom: "urgence", transposition: 0 };
      if (phase === "HUB") return { nom: "hub", transposition: 0 };
      return { nom: "module", transposition: TRANSPOSITION_MODULE[phase] ?? 0 };
  }
}

const VOLUME = 0.5;
const FONDU_S = 1.2;
const AVANCE_S = 0.15;
const TIC_MS = 25;
const CLE_STOCKAGE = "cyberdeck-musique";

let sortie: GainNode | null = null; // on / off
let bus: GainNode | null = null; // current track, faded in and out
let piste: Piste | null = null;
let transposition = 0;
let pas = 0;
let prochainPas = 0;
let minuteur: ReturnType<typeof setInterval> | null = null;
let bruit: AudioBuffer | null = null;
let enCours: string | null = null;

function lireActive(): boolean {
  try {
    return localStorage.getItem(CLE_STOCKAGE) !== "off";
  } catch {
    return true;
  }
}

let active = lireActive();

export function musiqueActive(): boolean {
  return active;
}

export function activerMusique(oui: boolean): void {
  active = oui;
  try {
    localStorage.setItem(CLE_STOCKAGE, oui ? "on" : "off");
  } catch {
    // private browsing: the choice is only kept for this session
  }
  if (sortie) {
    const ctx = sortie.context;
    sortie.gain.cancelScheduledValues(ctx.currentTime);
    sortie.gain.setTargetAtTime(oui ? VOLUME : 0, ctx.currentTime, 0.1);
  }
}

function frequence(midi: number): number {
  return 440 * 2 ** ((midi + transposition - 69) / 12);
}

function note(ctx: AudioContext, midi: number, debut: number, duree: number, type: OscillatorType,
  volume: number, attaque = 0.01): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequence(midi);
  gain.gain.setValueAtTime(0, debut);
  gain.gain.linearRampToValueAtTime(volume, debut + attaque);
  gain.gain.setTargetAtTime(0, debut + Math.max(attaque, duree * 0.6), duree * 0.25);
  osc.connect(gain).connect(bus!);
  osc.start(debut);
  osc.stop(debut + duree * 1.6);
}

function grosseCaisse(ctx: AudioContext, debut: number): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(120, debut);
  osc.frequency.exponentialRampToValueAtTime(45, debut + 0.12);
  gain.gain.setValueAtTime(0.18, debut);
  gain.gain.exponentialRampToValueAtTime(0.001, debut + 0.18);
  osc.connect(gain).connect(bus!);
  osc.start(debut);
  osc.stop(debut + 0.2);
}

function charleston(ctx: AudioContext, debut: number): void {
  bruit ??= (() => {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  })();
  const source = ctx.createBufferSource();
  const filtre = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = bruit;
  filtre.type = "highpass";
  filtre.frequency.value = 7000;
  gain.gain.setValueAtTime(0.025, debut);
  gain.gain.exponentialRampToValueAtTime(0.001, debut + 0.04);
  source.connect(filtre).connect(gain).connect(bus!);
  source.start(debut);
}

function jouerPas(ctx: AudioContext, p: Piste, n: number, debut: number): void {
  const doubleCroche = 60 / p.bpm / 4;
  const mesure = Math.floor(n / 16) % p.accords.length;
  const position = n % 16;
  const accord = p.accords[mesure];

  if (p.nappe && position === 0) {
    for (const m of accord) note(ctx, m, debut, doubleCroche * 16, p.nappe, p.nappe === "sawtooth" ? 0.012 : 0.03, 0.4);
  }
  if (p.basse?.[position] === "x") note(ctx, accord[0] - 12, debut, doubleCroche * 2, p.basseType ?? "triangle", 0.09);
  if (p.arpege?.[position] === "x") {
    const tons = [...accord, ...accord.slice(1, -1).reverse()];
    note(ctx, tons[n % tons.length] + 12, debut, doubleCroche * 1.5, p.arpegeType ?? "square",
      p.arpegeType === "square" ? 0.018 : 0.035);
  }
  if (p.melodie && position % 2 === 0) {
    const m = p.melodie[(n / 2) % p.melodie.length];
    if (m) note(ctx, m, debut, doubleCroche * 4, p.melodieType ?? "triangle", 0.06, 0.02);
  }
  if (p.caisse?.[position] === "x") grosseCaisse(ctx, debut);
  if (p.charley?.[position] === "x") charleston(ctx, debut);
}

function planifier(): void {
  if (!bus || !piste) return;
  const ctx = bus.context as AudioContext;
  while (prochainPas < ctx.currentTime + AVANCE_S) {
    jouerPas(ctx, piste, pas, Math.max(prochainPas, ctx.currentTime));
    prochainPas += 60 / piste.bpm / 4;
    pas++;
  }
}

/** Switches to a track with a crossfade (null = silence). Safe to call on every render. */
export function jouerMusique(nom: NomPiste | null, demi_tons = 0): void {
  const cle = nom && `${nom}/${demi_tons}`;
  if (cle === enCours) return;
  enCours = cle;

  const ctx = contexteAudio();
  if (!sortie) {
    sortie = ctx.createGain();
    sortie.gain.value = active ? VOLUME : 0;
    // Soft low-pass: the square waves stay round under the sound effects
    const filtre = ctx.createBiquadFilter();
    filtre.type = "lowpass";
    filtre.frequency.value = 2600;
    sortie.connect(filtre).connect(ctx.destination);
  }

  if (bus) {
    const ancien = bus;
    ancien.gain.cancelScheduledValues(ctx.currentTime);
    ancien.gain.setValueAtTime(ancien.gain.value, ctx.currentTime);
    ancien.gain.linearRampToValueAtTime(0, ctx.currentTime + FONDU_S);
    setTimeout(() => ancien.disconnect(), (FONDU_S + 2) * 1000);
    bus = null;
  }
  piste = nom ? PISTES[nom] : null;
  if (!piste) return;

  transposition = demi_tons;
  bus = ctx.createGain();
  bus.gain.setValueAtTime(0, ctx.currentTime);
  bus.gain.linearRampToValueAtTime(1, ctx.currentTime + FONDU_S);
  bus.connect(sortie);
  pas = 0;
  prochainPas = ctx.currentTime + 0.05;
  minuteur ??= setInterval(planifier, TIC_MS);
}
