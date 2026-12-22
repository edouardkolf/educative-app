// Sons synthétisés (Web Audio) : aucun fichier audio, fonctionne hors ligne.
// Un seul AudioContext, créé au premier besoin. Ne lève jamais d'exception : si l'audio
// n'est pas disponible (navigateur, permissions), les fonctions restent silencieuses.

let audioContext: AudioContext | null = null;
let soundEnabled = true;

interface WindowWithWebkitAudio {
  webkitAudioContext?: typeof AudioContext;
}

function getContext(): AudioContext | null {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext ?? (window as unknown as WindowWithWebkitAudio).webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
    return audioContext;
  } catch {
    return null;
  }
}

/** À appeler au premier geste de l'enfant : débloque l'audio sur mobile. */
export function unlockAudio(): void {
  try {
    const context = getContext();
    if (context && context.state === 'suspended') {
      void context.resume();
    }
  } catch {
    // silencieux par contrat
  }
}

export function setSoundEnabled(on: boolean): void {
  soundEnabled = on;
}

/** Son de l'app activé ou non (lu par src/ui/voice.ts pour le statut `muted`). */
export function isSoundEnabled(): boolean {
  return soundEnabled;
}

/** Une note avec enveloppe attack/release (sans clic). */
function tone(
  freq: number,
  startAt: number,
  duration: number,
  opts: { type?: OscillatorType; peak?: number; attack?: number; release?: number } = {},
): void {
  const context = getContext();
  if (!context || !soundEnabled) return;
  try {
    const { type = 'sine', peak = 0.18, attack = 0.01, release = 0.09 } = opts;
    const osc = context.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startAt);
    const gain = context.createGain();
    const sustainEnd = Math.max(startAt + attack, startAt + duration - release);
    gain.gain.setValueAtTime(0, startAt);
    gain.gain.linearRampToValueAtTime(peak, startAt + attack);
    gain.gain.setValueAtTime(peak, sustainEnd);
    gain.gain.linearRampToValueAtTime(0, sustainEnd + release);
    osc.connect(gain).connect(context.destination);
    osc.start(startAt);
    osc.stop(sustainEnd + release + 0.02);
  } catch {
    // silencieux par contrat
  }
}

/** Arpège majeur montant, doux, ~300 ms (onde triangle). */
export function playSuccess(): void {
  const context = getContext();
  if (!context || !soundEnabled) return;
  const now = context.currentTime;
  [523.25, 659.25, 783.99].forEach((freq, i) =>
    tone(freq, now + i * 0.09, 0.16, { type: 'triangle', peak: 0.18, attack: 0.008, release: 0.09 }),
  );
}

/** Deux notes graves descendantes, douces, jamais agressives. */
export function playError(): void {
  const context = getContext();
  if (!context || !soundEnabled) return;
  const now = context.currentTime;
  tone(220, now, 0.22, { type: 'sine', peak: 0.1, attack: 0.015, release: 0.14 });
  tone(174.61, now + 0.16, 0.26, { type: 'sine', peak: 0.09, attack: 0.015, release: 0.16 });
}

/** Tintement aigu scintillant, ~400 ms. */
export function playStar(): void {
  const context = getContext();
  if (!context || !soundEnabled) return;
  const now = context.currentTime;
  [1046.5, 1318.5, 1568.0].forEach((freq, i) =>
    tone(freq, now + i * 0.06, 0.24, { type: 'sine', peak: 0.14, attack: 0.005, release: 0.2 }),
  );
}

/** Clic très court, pour un tap générique. */
export function playTap(): void {
  const context = getContext();
  if (!context || !soundEnabled) return;
  tone(880, context.currentTime, 0.05, { type: 'square', peak: 0.05, attack: 0.002, release: 0.03 });
}

/** Une note dont la fréquence glisse (montée ou descente), pour les bruits de liquide. */
function glide(
  startFreq: number,
  endFreq: number,
  startAt: number,
  duration: number,
  opts: { type?: OscillatorType; peak?: number } = {},
): void {
  const context = getContext();
  if (!context || !soundEnabled) return;
  try {
    const { type = 'sine', peak = 0.16 } = opts;
    const osc = context.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startAt);
    osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 1), startAt + duration);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, startAt);
    gain.gain.linearRampToValueAtTime(peak, startAt + Math.min(0.02, duration / 4));
    gain.gain.linearRampToValueAtTime(0, startAt + duration);
    osc.connect(gain).connect(context.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.02);
  } catch {
    // silencieux par contrat
  }
}

/** Laboratoire des couleurs : une goutte qui tombe dans le chaudron (glissé descendant bref). */
export function playPour(): void {
  const context = getContext();
  if (!context || !soundEnabled) return;
  glide(700, 260, context.currentTime, 0.22, { type: 'sine', peak: 0.16 });
}

/** Laboratoire des couleurs : le chaudron qui mélange (petites bulles qui remontent, ~1 s). */
export function playBubble(): void {
  const context = getContext();
  if (!context || !soundEnabled) return;
  const now = context.currentTime;
  const bubbles = 7;
  for (let i = 0; i < bubbles; i += 1) {
    const startAt = now + i * 0.13;
    const base = 260 + ((i * 53) % 180);
    glide(base, base + 140, startAt, 0.11, { type: 'triangle', peak: 0.09 });
  }
}

/** Laboratoire des couleurs : le chaudron se vide (glissé grave descendant, « glouglou »). */
export function playDrain(): void {
  const context = getContext();
  if (!context || !soundEnabled) return;
  const now = context.currentTime;
  glide(320, 90, now, 0.35, { type: 'sine', peak: 0.14 });
  glide(220, 70, now + 0.16, 0.3, { type: 'sine', peak: 0.1 });
}

/** Le trieur magique : petit « ding » magique et aigu quand l'objet tombe dans le bon panier. */
export function playDing(): void {
  const context = getContext();
  if (!context || !soundEnabled) return;
  const now = context.currentTime;
  tone(1568.0, now, 0.18, { type: 'sine', peak: 0.16, attack: 0.004, release: 0.14 });
  tone(2093.0, now + 0.05, 0.22, { type: 'sine', peak: 0.12, attack: 0.004, release: 0.18 });
}

/** Le trieur magique : petit ressort qui « boing », doux et amusant, quand l'objet rebondit au mauvais panier. */
export function playBoing(): void {
  const context = getContext();
  if (!context || !soundEnabled) return;
  glide(220, 440, context.currentTime, 0.18, { type: 'triangle', peak: 0.13 });
}

/** Écran de fin de niveau : courte fanfare joyeuse pour la pluie d'étoiles. */
export function playFanfare(): void {
  const context = getContext();
  if (!context || !soundEnabled) return;
  const now = context.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) =>
    tone(freq, now + i * 0.1, 0.22, { type: 'triangle', peak: 0.16, attack: 0.006, release: 0.12 }),
  );
}

/** Souffle filtré (bruit blanc) dont la hauteur glisse : eau, vent, moteur, feuillage. */
function hiss(
  startFreq: number,
  endFreq: number,
  startAt: number,
  duration: number,
  opts: { type?: BiquadFilterType; peak?: number; q?: number } = {},
): void {
  const context = getContext();
  if (!context || !soundEnabled) return;
  try {
    const { type = 'bandpass', peak = 0.16, q = 1 } = opts;
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(startFreq, startAt);
    filter.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 1), startAt + duration);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, startAt);
    gain.gain.linearRampToValueAtTime(peak, startAt + duration * 0.2);
    gain.gain.linearRampToValueAtTime(0, startAt + duration);
    source.connect(filter).connect(gain).connect(context.destination);
    source.start(startAt);
  } catch {
    // silencieux par contrat
  }
}

/** Bruits des animaux et objets de la carte (src/screens/map/critters) : courts et doux, le mot dit reste audible. */
const CRITTER_SOUNDS = {
  hop: (t: number) => glide(260, 520, t, 0.14, { type: 'triangle', peak: 0.09 }),
  pop: (t: number) => glide(420, 900, t, 0.08, { peak: 0.12 }),
  whoosh: (t: number) => hiss(500, 1600, t, 0.35, { peak: 0.08 }),
  roll: (t: number) => { for (let i = 0; i < 6; i += 1) glide(170, 120, t + i * 0.09, 0.07, { type: 'triangle', peak: 0.09 }); },
  sneeze: (t: number) => { hiss(3200, 1200, t, 0.2, { peak: 0.16 }); glide(900, 380, t, 0.14, { peak: 0.08 }); },
  rustle: (t: number) => { for (let i = 0; i < 3; i += 1) hiss(2600, 3400, t + i * 0.12, 0.1, { peak: 0.07 }); },
  crunch: (t: number) => { for (let i = 0; i < 3; i += 1) hiss(1800, 900, t + i * 0.08, 0.05, { peak: 0.13, q: 2 }); },
  flap: (t: number) => { hiss(420, 260, t, 0.12, { peak: 0.16 }); hiss(420, 260, t + 0.18, 0.12, { peak: 0.13 }); },
  quack: (t: number) => { glide(420, 300, t, 0.13, { type: 'sawtooth', peak: 0.05 }); glide(420, 290, t + 0.18, 0.15, { type: 'sawtooth', peak: 0.05 }); },
  squeak: (t: number) => { glide(1500, 2300, t, 0.09, { peak: 0.06 }); glide(1700, 2500, t + 0.12, 0.09, { peak: 0.05 }); },
  croak: (t: number) => { for (let i = 0; i < 4; i += 1) glide(190, 150, t + i * 0.055, 0.045, { type: 'sawtooth', peak: 0.06 }); },
  creak: (t: number) => glide(240, 330, t, 0.3, { type: 'sawtooth', peak: 0.025 }),
  knock: (t: number) => { glide(260, 120, t, 0.08, { type: 'triangle', peak: 0.2 }); hiss(900, 500, t, 0.04, { peak: 0.12 }); },
  ding: (t: number) => tone(1568, t, 0.25, { peak: 0.08, attack: 0.004, release: 0.2 }),
  splash: (t: number) => { hiss(1400, 500, t, 0.35, { peak: 0.17 }); glide(620, 220, t, 0.16, { peak: 0.1 }); },
  spray: (t: number) => hiss(1800, 2600, t, 1.3, { peak: 0.1 }),
  squirt: (t: number) => { hiss(700, 300, t, 0.4, { peak: 0.14 }); glide(300, 120, t, 0.25, { peak: 0.1 }); },
  bubble: (t: number) => { for (let i = 0; i < 4; i += 1) glide(280 + ((i * 53) % 150), 460, t + i * 0.11, 0.09, { type: 'triangle', peak: 0.08 }); },
  tick: (t: number) => { for (let i = 0; i < 4; i += 1) tone(1300, t + i * 0.08, 0.02, { type: 'square', peak: 0.025, attack: 0.002, release: 0.015 }); },
  click: (t: number) => { tone(1900, t, 0.02, { type: 'square', peak: 0.035, attack: 0.002, release: 0.02 }); hiss(2600, 1800, t, 0.04, { peak: 0.1 }); },
  gull: (t: number) => { for (let i = 0; i < 2; i += 1) glide(1400, 950, t + i * 0.2, 0.17, { type: 'triangle', peak: 0.06 }); },
  wind: (t: number) => hiss(350, 800, t, 0.9, { peak: 0.1 }),
  boom: (t: number) => { glide(150, 45, t, 0.35, { peak: 0.24 }); hiss(500, 120, t, 0.3, { type: 'lowpass', peak: 0.2 }); },
  party: (t: number) => [784, 988, 1175, 1568].forEach((f, i) => tone(f, t + i * 0.06, 0.14, { type: 'triangle', peak: 0.1, attack: 0.005, release: 0.1 })),
  arr: (t: number) => glide(200, 130, t, 0.4, { type: 'sawtooth', peak: 0.05 }),
  hum: (t: number) => { tone(196, t, 2.2, { peak: 0.05, attack: 0.3, release: 0.4 }); tone(294, t, 2.2, { peak: 0.03, attack: 0.3, release: 0.4 }); },
  coins: (t: number) => { for (let i = 0; i < 6; i += 1) tone(1900 + ((i * 337) % 900), t + i * 0.065, 0.08, { peak: 0.06, attack: 0.002, release: 0.07 }); },
  bell: (t: number) => { tone(622, t, 0.3, { type: 'triangle', peak: 0.1, attack: 0.003, release: 0.24 }); tone(1660, t, 0.18, { peak: 0.04, attack: 0.003, release: 0.15 }); },
  moo: (t: number) => { glide(150, 185, t, 0.35, { type: 'sawtooth', peak: 0.045 }); glide(185, 120, t + 0.33, 0.45, { type: 'sawtooth', peak: 0.045 }); },
  baa: (t: number) => { for (let i = 0; i < 6; i += 1) glide(400, 360, t + i * 0.065, 0.055, { type: 'sawtooth', peak: 0.035 }); },
  inflate: (t: number) => { hiss(500, 1500, t, 0.8, { peak: 0.08 }); glide(220, 560, t, 0.85, { peak: 0.07 }); },
  deflate: (t: number) => { hiss(1500, 500, t, 0.4, { peak: 0.1 }); glide(560, 180, t, 0.4, { type: 'triangle', peak: 0.07 }); },
  whistle: (t: number) => { glide(1600, 2300, t, 0.2, { peak: 0.09 }); glide(2300, 1800, t + 0.22, 0.2, { peak: 0.09 }); },
  eagle: (t: number) => glide(2000, 1200, t, 0.5, { type: 'triangle', peak: 0.06 }),
  chuff: (t: number) => hiss(700, 300, t, 0.28, { peak: 0.13 }),
  slide: (t: number) => hiss(1600, 3000, t, 0.8, { peak: 0.09 }),
  tweet: (t: number) => { for (let i = 0; i < 3; i += 1) glide(2100, 2900, t + i * 0.1, 0.07, { peak: 0.07 }); },
  magic: (t: number) => [1046, 1318, 1568, 2093, 2637].forEach((f, i) => tone(f, t + i * 0.06, 0.16, { peak: 0.06, attack: 0.004, release: 0.14 })),
  gallop: (t: number) => [0, 0.09, 0.2].forEach((d) => glide(240, 130, t + d, 0.06, { type: 'triangle', peak: 0.12 })),
  burner: (t: number) => hiss(260, 420, t, 0.55, { peak: 0.2 }),
  engine: (t: number) => glide(120, 175, t, 0.8, { type: 'sawtooth', peak: 0.04 }),
  rocket: (t: number) => { hiss(200, 700, t, 1.5, { peak: 0.2 }); glide(70, 160, t, 1.5, { peak: 0.12 }); },
  yawn: (t: number) => glide(420, 190, t, 0.6, { peak: 0.08 }),
  lullaby: (t: number) => [784, 659, 587, 523].forEach((f, i) => tone(f, t + i * 0.32, 0.3, { peak: 0.07, attack: 0.02, release: 0.2 })),
} satisfies Record<string, (startAt: number) => void>;

export type CritterSound = keyof typeof CRITTER_SOUNDS;

export function playCritterSound(sound: CritterSound): void {
  const context = getContext();
  if (!context || !soundEnabled) return;
  CRITTER_SOUNDS[sound](context.currentTime);
}
