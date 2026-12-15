import type { Command } from "./engine";

const tracks = {
  city: "./audio/rain-on-glass.mp3",
  battle: "./audio/midnight-rush.mp3",
};
type Track = keyof typeof tracks;
const buffers = new Map<Track, Promise<AudioBuffer>>();
let ctx: AudioContext, music: GainNode, fx: GainNode;
let scene: Track = "city";
let requested: Track | undefined;
let playing: { source: AudioBufferSourceNode; level: GainNode } | undefined;
let musicVolume = 0,
  effectsVolume = 0;

export const effectLevel = () => effectsVolume / 100;
export function pauseScore(paused: boolean) {
  if (music) music.gain.setTargetAtTime(paused ? 0 : musicVolume / 100, ctx.currentTime, 0.025);
}

async function score() {
  const track = musicVolume ? scene : undefined;
  if (requested === track) return;
  requested = track;
  if (playing) {
    const t = ctx.currentTime;
    playing.level.gain.setTargetAtTime(0, t, 0.09);
    playing.source.stop(t + 0.5);
    playing = undefined;
  }
  if (!track) return;
  try {
    if (!buffers.has(track)) {
      buffers.set(
        track,
        fetch(tracks[track])
          .then((r) => r.arrayBuffer())
          .then((data) => ctx.decodeAudioData(data)),
      );
    }
    const buffer = await buffers.get(track)!;
    if (requested !== track || playing) return;
    const source = ctx.createBufferSource(),
      level = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    // Both scores span 51.2 seconds. Skip MP3 encoder delay and trailing padding.
    source.loopStart = Math.min(1105 / 48000, Math.max(0, buffer.duration - 51.2));
    source.loopEnd = source.loopStart + 51.2;
    level.gain.value = 0;
    level.gain.setTargetAtTime(1, ctx.currentTime, 0.12);
    source.connect(level).connect(music);
    source.start(0, source.loopStart);
    playing = { source, level };
  } catch {
    buffers.delete(track);
    if (requested === track) requested = undefined;
  }
}

export function battleMusic(active: boolean) {
  scene = active ? "battle" : "city";
  void score();
}

export function audio(bgm: number, sfx: number) {
  if (!ctx) {
    if ((!bgm && !sfx) || typeof AudioContext === "undefined") return;
    try {
      ctx = new AudioContext();
    } catch {
      return;
    }
    music = ctx.createGain();
    fx = ctx.createGain();
    music.gain.value = fx.gain.value = 0;
    music.connect(ctx.destination);
    fx.connect(ctx.destination);
  }
  if (ctx.state !== "running") void ctx.resume().catch(() => {});
  if (musicVolume !== bgm) music.gain.setTargetAtTime(bgm / 100, ctx.currentTime, 0.025);
  if (effectsVolume !== sfx) fx.gain.setTargetAtTime(sfx / 100, ctx.currentTime, 0.01);
  musicVolume = bgm;
  effectsVolume = sfx;
  void score();
}

function note(
  hz: number,
  end: number,
  delay: number,
  duration: number,
  volume: number,
  type: OscillatorType = "sine",
  bus = fx,
) {
  const voice = ctx.createOscillator(),
    gain = ctx.createGain(),
    t = ctx.currentTime + delay;
  voice.type = type;
  voice.frequency.setValueAtTime(hz, t);
  voice.frequency.exponentialRampToValueAtTime(end, t + duration * 0.78);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + Math.min(0.07, duration * 0.06));
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  voice.connect(gain).connect(bus);
  voice.start(t);
  voice.stop(t + duration);
}

export function tone(notes = [680]) {
  if (!effectsVolume) return;
  notes.forEach((f, i) => note(f, f, i * 0.105, notes.length === 1 ? 0.105 : 0.55, 0.14, "triangle"));
}

function rush(delay: number, duration: number, high: number, low: number) {
  const t = ctx.currentTime + delay;
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    gain = ctx.createGain();
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(high, t);
  filter.frequency.exponentialRampToValueAtTime(low, t + duration);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.42, t + duration * 0.18);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  source.connect(filter).connect(gain).connect(fx);
  source.start(t);
}

export function cue(
  move: Command | "pulse" | "heal" | "counter" | "critical" | "miss" | "win" | "loss",
  reduced = false,
) {
  if (!effectsVolume) return;
  switch (move) {
    case "Run":
      for (let i = 0; i < (reduced ? 2 : 5); i++) {
        rush(i * 0.156, 0.12, 1900, 540);
        note(i % 2 ? 175 : 140, 63, i * 0.156, 0.15, 0.24);
      }
      break;
    case "miss":
      rush(0, 0.36, 620, 2600);
      note(184, 77, 0.13, 0.27, 0.1);
      break;
    case "Recover":
      tone([587, 698, 880, 1175]);
      break;
    case "critical":
      rush(0, 0.36, 800, 5300);
      note(230, 37, 0.12, 0.52, 0.56, "triangle");
      tone([880, 1175, 1760]);
      break;
    case "Crew assist":
    case "Strike":
      rush(0, 0.3, 380, 4800);
      if (move === "Crew assist") note(440, 880, 0, 0.21, 0.18, "triangle");
      rush(0.14, 0.19, 3200, 120);
      note(210, 48, 0.15, 0.29, 0.48, "triangle");
      break;
    case "pulse":
      note(860, 125, 0, 0.16, 0.22, "triangle");
      break;
    case "heal":
      tone([587, 698, 880]);
      break;
    case "counter":
      rush(0.02, 0.33, 2700, 180);
      note(151, 36, 0.065, 0.46, 0.48);
      note(77, 41, 0.14, 0.4, 0.23, "triangle");
      break;
    case "win":
      tone([440, 587, 698, 880]);
      for (const f of [294, 349, 440, 587]) note(f, f, 0.34, 1.2, 0.105, "triangle");
      break;
    case "loss":
      for (const f of [294, 349, 440]) note(f, f / 2, 0, 1.25, 0.14, "triangle");
      break;
  }
}

export function sunset() {
  if (!musicVolume) return;
  const melody = [
    261.63, 329.63, 392, 493.88, 440, 392, 329.63, 293.66, 261.63, 329.63, 392, 523.25, 493.88, 392,
    329.63, 261.63,
  ];
  const level = playing?.level.gain;
  level?.setTargetAtTime(0.08, ctx.currentTime, 0.12);
  level?.setTargetAtTime(1, ctx.currentTime + 11, 0.8);
  melody.forEach((f, i) => note(f, f, i * 0.65, 2.6, 0.18, "sine", music));
}
