const TRACK = "/audio/derabia.mp3";
const STORE_KEY = "derabia:music";

const MUSIC = 0.42;
const SFX = 0.22;
const FADE_MS = 900;
const BLIP = [880.0, 1046.5, 1174.66];

let ctx: AudioContext | null = null;
let sfxBus: GainNode | null = null;
let music: HTMLAudioElement | null = null;
let fade = 0;
let on = false;
let lastBlip = 0;

const listeners = new Set<(on: boolean) => void>();

function boot(): AudioContext {
  if (ctx) return ctx;

  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  ctx = new Ctor();

  sfxBus = ctx.createGain();
  sfxBus.gain.value = SFX;
  sfxBus.connect(ctx.destination);

  return ctx;
}

function bootMusic(): HTMLAudioElement {
  if (music) return music;
  music = new Audio(TRACK);
  music.loop = true;
  music.preload = "auto";
  music.volume = 0;
  return music;
}

function fadeMusic(to: number, done?: () => void) {
  const el = music;
  if (!el) return;
  window.clearInterval(fade);
  const from = el.volume;
  const start = performance.now();
  fade = window.setInterval(() => {
    const t = Math.min((performance.now() - start) / FADE_MS, 1);
    el.volume = Math.max(0, Math.min(1, from + (to - from) * t));
    if (t >= 1) {
      window.clearInterval(fade);
      done?.();
    }
  }, 30);
}

export function prewarm(): void {
  bootMusic().load();
}

export function unlockSfx(): void {
  const c = boot();
  if (c.state === "suspended") void c.resume();
}

export function isMusicOn(): boolean {
  return on;
}

export function musicWanted(): boolean {
  return localStorage.getItem(STORE_KEY) !== "off";
}

export function subscribeMusic(fn: (on: boolean) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function playHover(): void {
  if (!ctx || !sfxBus || ctx.state !== "running") return;

  const now = performance.now();
  if (now - lastBlip < 90) return;
  lastBlip = now;

  const c = ctx;
  const t = c.currentTime;
  const root = BLIP[Math.floor(Math.random() * BLIP.length)];

  const shape = c.createBiquadFilter();
  shape.type = "highpass";
  shape.frequency.value = 600;
  shape.connect(sfxBus);

  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(0.5, t + 0.006);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  env.connect(shape);

  for (const [freq, level] of [
    [root, 1],
    [root * 1.5, 0.35],
  ]) {
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    const gain = c.createGain();
    gain.gain.value = level;
    osc.connect(gain);
    gain.connect(env);
    osc.start(t);
    osc.stop(t + 0.2);
  }
}

export async function setEnabled(next: boolean): Promise<void> {
  on = next;
  localStorage.setItem(STORE_KEY, next ? "on" : "off");
  listeners.forEach((fn) => fn(next));

  if (next) {
    unlockSfx();
    const el = bootMusic();
    try {
      await el.play();
      fadeMusic(MUSIC);
    } catch {
      music = null;
    }
    return;
  }

  fadeMusic(0, () => {
    if (on) return;
    music?.pause();
  });
}
