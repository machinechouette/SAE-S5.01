export type Phase =
  | "ACCUEIL"
  | "HUB"
  | "MODULE_1"
  | "MODULE_2"
  | "MODULE_3"
  | "MODULE_4"
  | "MODULE_5"
  | "CHOIX"
  | "FIN_LIBRE"
  | "FIN_FERMEE"
  | "FIN_DEFAITE"
  | "HOPPER";

export type EtatModule = "locked" | "active" | "repaired";

export type NumeroModule = "1" | "2" | "3" | "4" | "5";

export type GameState = {
  phase: Phase;
  remaining_s: number;
  modules: Record<NumeroModule, EtatModule>;
  answers_left: number;
  // true on the home screen when a game was paused with the home button
  paused: boolean;
  // modules in play, in order (module 5 is not active yet)
  active_modules: NumeroModule[];
  // Lucy's message: one fragment per repaired module, in both languages (#17)
  fragments: Record<"fr" | "en", string[]>;
};

export type Poids = {
  poids: number;
  stable: boolean;
};

export type Indice = {
  level: 1 | 2 | 3;
  text: string;
  answers_left: number;
};

export type FichierUsb = {
  nom: string;
  contenu: string;
};

export type CleUsb = {
  label: string;
  fichiers: FichierUsb[];
};
