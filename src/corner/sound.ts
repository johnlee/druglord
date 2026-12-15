import { random, lanternZ } from "./world";
import type { Signal } from "./round";
declare const rainRecording: string;
declare const nightScore: string;

// Continuous rain and the shop compressor share one source buffer, with
// separate filters, positions and gains for each surface and each room.
export function ambience(rainURL?: string) {
  const ctx = new AudioContext();
  const rand = random(25);
  const out = ctx.createGain();
  out.gain.value = 0.48;
  out.connect(ctx.destination);
  const noise = ctx.createBuffer(2, ctx.sampleRate * 8, ctx.sampleRate);
  for (let i = 0; i < 2; i++) {
    const samples = noise.getChannelData(i);
    for (let j = 0; j < samples.length; j++) samples[j] = rand() * 2 - 1;
  }
  function layer(freq: number, mode: BiquadFilterType, point?: number[]) {
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    source.buffer = noise;
    source.loop = true;
    filter.frequency.value = freq;
    filter.type = mode;
    gain.gain.value = 0;
    source.connect(filter).connect(gain);
    if (point) {
      const [x, y, z] = point;
      const spatial = new PannerNode(ctx, {
        positionX: x,
        positionY: y,
        positionZ: z,
        refDistance: 1.7,
        rolloffFactor: 0.86,
      });
      gain.connect(spatial).connect(out);
    } else gain.connect(out);
    source.start(0, rand() * 7);
    return gain.gain;
  }
  const rain = layer(2600, "lowpass"),
    hiss = layer(5800, "highpass");
  const city = layer(175, "lowpass"),
    hum = layer(107, "bandpass", [12.4, 1, -15.4]);
  const downspout = layer(1750, "bandpass", [7.69, 1.35, -6.14]);
  const roof = layer(490, "bandpass", [11.42, 3.49, -8.52]);
  const marketRoof = layer(706, "bandpass", [13.68, 4.12, lanternZ - 12.8]);
  const vent = layer(4700, "bandpass", [-1.89, 0, -5.86]);
  const rumble = layer(71, "lowpass", [-21, 14, 10]);
  const rainfall = ctx.createGain(),
    muffle = ctx.createBiquadFilter();
  rainfall.gain.value = 0;
  muffle.type = "lowpass";
  muffle.connect(rainfall).connect(out);
  let recorded = false;
  const recording = rainURL
    ? fetch(rainURL).then((r) => r.arrayBuffer())
    : Promise.resolve(Uint8Array.from(atob(rainRecording), (c) => c.charCodeAt(0)).buffer);
  recording
    .then((data) => ctx.decodeAudioData(data))
    .then((buffer) => {
      const loop = ctx.createBufferSource();
      loop.buffer = buffer;
      loop.loop = true;
      loop.loopStart = 0.023;
      loop.loopEnd = Math.min(buffer.duration, 56.023);
      loop.connect(muffle);
      loop.start();
      recorded = true;
    })
    .catch(() => {
      /* Retain the synthesized rain on browsers without MP3 decoding. */
    });
  let thunder = 9,
    stepDistance = 0,
    inside = false;
  function chime() {
    for (let i = 0; i < 2; i++) {
      const note = ctx.createOscillator(),
        gain = ctx.createGain();
      const start = ctx.currentTime + i * 0.17;
      note.frequency.value = i === 0 ? 1318 : 988;
      note.connect(gain).connect(out);
      gain.gain.setValueAtTime(0.032, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.62);
      note.start(start);
      note.stop(start + 0.65);
    }
  }
  function foot(dry: boolean) {
    const src = ctx.createBufferSource(),
      gain = ctx.createGain(),
      filter = ctx.createBiquadFilter();
    src.buffer = noise;
    const start = ctx.currentTime;
    filter.type = "lowpass";
    filter.frequency.value = dry ? 1080 : 3900;
    filter.frequency.exponentialRampToValueAtTime(120, start + 0.136);
    src.connect(filter).connect(gain).connect(out);
    gain.gain.setValueAtTime(0.01, start);
    gain.gain.linearRampToValueAtTime(0.48, start + 0.017);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.184);
    src.start(start, rand() * 6, 0.19);
  }
  const score = ctx.createGain();
  score.gain.value = 0;
  score.connect(out);
  if (!rainURL)
    ctx
      .decodeAudioData(Uint8Array.from(atob(nightScore), (c) => c.charCodeAt(0)).buffer)
      .then((buffer) => {
        const loop = ctx.createBufferSource();
        loop.buffer = buffer;
        loop.loop = true;
        loop.connect(score);
        loop.start();
      })
      .catch(() => {
        /* The synthesized cue mix works independently of music. */
      });
  const pitches = {
    hit: 159,
    out: 220,
    hurt: 126,
    ready: 186,
    restore: 330,
    Victory: 440,
    Escape: 392,
    Defeat: 220,
  };
  const cue: Signal = (id, point) => {
    const result = id === "Victory" || id === "Escape" || id === "Defeat";
    const local = id === "foe" || id === "crew";
    const bus = ctx.createGain();
    if (local && point) {
      const spatial = new PannerNode(ctx, {
        positionX: point.x,
        positionY: 1.32,
        positionZ: point.z,
        refDistance: 3.7,
        rolloffFactor: 0.82,
      });
      bus.connect(spatial).connect(out);
    } else bus.connect(out);
    if (local || id === "player") {
      // A short filtered noise transient and a low, damped percussion sound.
      const t = ctx.currentTime;
      for (const [delay, level] of [
        [0, 1],
        [0.063, 0.22],
        [0.164, 0.106],
      ]) {
        const start = t + delay;
        const noiseShot = ctx.createBufferSource(),
          filter = ctx.createBiquadFilter(),
          gain = ctx.createGain();
        noiseShot.buffer = noise;
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(local ? 2700 : 4600, start);
        filter.frequency.exponentialRampToValueAtTime(210, start + 0.153);
        gain.gain.setValueAtTime((local ? 0.56 : 1.22) * level, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.284);
        noiseShot.connect(filter).connect(gain).connect(bus);
        noiseShot.start(start, rand() * 5, 0.29);
      }
      const drum = ctx.createOscillator(),
        vol = ctx.createGain();
      drum.frequency.setValueAtTime(134, t);
      drum.frequency.exponentialRampToValueAtTime(49, t + 0.113);
      vol.gain.setValueAtTime(local ? 0.25 : 0.57, t);
      vol.gain.exponentialRampToValueAtTime(0.0001, t + 0.186);
      drum.connect(vol).connect(bus);
      drum.start(t);
      drum.stop(t + 0.21);
      return;
    }
    const notes = result
      ? id === "Defeat"
        ? [1, 0.84, 0.67, 0.5]
        : id === "Escape"
          ? [1, 1.5, 2]
          : [1, 1.26, 1.5, 2]
      : id === "out"
        ? [1, 1.5]
        : [1];

    const duration = result ? 0.74 : id === "hurt" ? 0.36 : 0.104;
    for (const [j, n] of notes.entries()) {
      const voice = ctx.createOscillator(),
        env = ctx.createGain();
      const start = ctx.currentTime + j * (result ? 0.165 : 0.08),
        hz = pitches[id] * n;
      voice.type = id === "hurt" ? "triangle" : "sine";
      voice.frequency.setValueAtTime(hz, start);
      voice.frequency.exponentialRampToValueAtTime(
        hz * (id === "hurt" ? 0.43 : 1.02),
        start + duration * 0.76,
      );
      env.gain.setValueAtTime(0.0001, start);
      env.gain.exponentialRampToValueAtTime(id === "hurt" ? 0.48 : 0.053, start + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      voice.connect(env).connect(bus);
      voice.start(start);
      voice.stop(start + duration + 0.01);
    }
  };
  return {
    cue,
    intensity(level: number) {
      score.gain.setTargetAtTime(level, ctx.currentTime, 0.38);
    },
    dispose() {
      void ctx.close();
    },
    volume(level: number) {
      out.gain.value = 0.48 * level;
    },
    enabled(on: boolean) {
      if (on) void ctx.resume();
      else void ctx.suspend();
    },
    update(x: number, z: number, yaw: number, distance: number, shop: boolean, shelter: boolean) {
      const t = ctx.currentTime;
      const l = ctx.listener;
      l.positionX.value = x;
      l.positionZ.value = z;
      l.positionY.value = 1.64;
      l.forwardX.value = Math.sin(yaw);
      l.forwardZ.value = -Math.cos(yaw);
      if (inside !== shop) chime();
      inside = shop;
      const exposure = shop ? 0.09 : shelter ? 0.52 : 1;
      const wind = 1 + 0.083 * Math.sin(t * 0.79) + 0.056 * Math.sin(t * 1.23);
      rainfall.gain.setTargetAtTime(recorded ? (shop ? 0.21 : shelter ? 0.61 : 0.94) : 0, t, 0.36);
      muffle.frequency.setTargetAtTime(shop ? 830 : shelter ? 3360 : 15400, t, 0.16);
      rain.setTargetAtTime((recorded ? 0.056 : 0.245) * exposure * wind, t, 0.26);
      hiss.setTargetAtTime((recorded ? 0.012 : 0.046) * exposure, t, 0.25);
      city.setTargetAtTime(shop ? 0.086 : 0.31, t, 0.3);
      hum.setTargetAtTime(shop ? 0.32 : 0.009, t, 0.2);
      roof.setTargetAtTime(shelter ? 0.37 : 0.07, t, 0.19);
      marketRoof.setTargetAtTime(shelter ? 0.41 : 0.066, t, 0.19);
      vent.setTargetAtTime(shop ? 0.016 : 0.23, t, 0.25);
      downspout.setTargetAtTime(shop ? 0.04 : 0.23, t, 0.25);
      stepDistance += distance;
      if (stepDistance > 0.93) {
        stepDistance = 0;
        foot(shelter);
      }
      if (t > thunder) {
        rumble.setValueAtTime(0.01, t);
        rumble.linearRampToValueAtTime(1.63, t + 0.42);
        rumble.exponentialRampToValueAtTime(0.62, t + 1.2);
        rumble.linearRampToValueAtTime(1.06, t + 1.58);
        rumble.exponentialRampToValueAtTime(0.001, t + 5.79);
        thunder = t + 18 + rand() * 26;
      }
    },
  };
}
