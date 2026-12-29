let contexte: AudioContext | null = null;

/** Audio context shared by the sound effects and the music.
 *
 * Browsers keep it suspended until the player clicks or presses a key, so it resumes on the
 * first one (the kiosk on the Raspberry Pi starts Chromium with no autoplay restriction).
 */
export function contexteAudio(): AudioContext {
  if (!contexte) {
    const ctx = new AudioContext();
    contexte = ctx;
    const reprendre = () => {
      if (ctx.state === "suspended") ctx.resume();
    };
    for (const evenement of ["pointerdown", "keydown"]) window.addEventListener(evenement, reprendre);
  }
  if (contexte.state === "suspended") contexte.resume();
  return contexte;
}

const VOLUME_MAX = 0.16;
let niveauEffets = 0.5;

/** Sound effects level from 0 (silent) to 1. */
export function reglerVolumeEffets(niveau: number): void {
  niveauEffets = niveau;
}

export function bip(frequence: number, duree = 0.15) {
  if (niveauEffets === 0) return;
  const ctx = contexteAudio();
  const oscillateur = ctx.createOscillator();
  const volume = ctx.createGain();
  oscillateur.type = "square";
  oscillateur.frequency.value = frequence;
  volume.gain.value = VOLUME_MAX * niveauEffets;

  oscillateur.connect(volume).connect(ctx.destination);
  oscillateur.start();
  oscillateur.stop(ctx.currentTime + duree);
}
