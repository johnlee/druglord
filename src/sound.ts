let ctx: AudioContext, music: GainNode, fx: GainNode;
export function audio(bgm: number, sfx: number) {
  if (!bgm && !sfx && !ctx) return;
  if (!ctx) {
    ctx = new AudioContext();
    music = ctx.createGain();
    fx = ctx.createGain();
    music.connect(ctx.destination);
    fx.connect(ctx.destination);
    for (const f of [55, 82.4, 110.15, 130.8, 164.8]) {
      const o = ctx.createOscillator(),
        gain = ctx.createGain(),
        lfo = ctx.createOscillator(),
        depth = ctx.createGain();
      o.frequency.value = f;
      lfo.frequency.value = 0.03 + f / 1600;
      depth.gain.value = 0.035;
      gain.gain.value = 0.04;
      lfo.connect(depth).connect(gain.gain);
      o.connect(gain).connect(music);
      o.start();
      lfo.start();
    }
    const buf = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() - 0.5) * 0.22;
    const street = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter();
    filter.frequency.value = 700;
    street.buffer = buf;
    street.loop = true;
    street.connect(filter).connect(music);
    street.start();
  }
  ctx.resume();
  music.gain.setTargetAtTime(bgm / 100, ctx.currentTime, 0.1);
  fx.gain.value = sfx / 100;
}
export function tone(notes = [410]) {
  if (!ctx) return;
  notes.forEach((f, i) => {
    const o = ctx.createOscillator(),
      v = ctx.createGain(),
      t = ctx.currentTime + 0.11 * i;
    o.frequency.value = f;
    v.gain.setValueAtTime(0.13, t);
    v.gain.exponentialRampToValueAtTime(0.001, t + (notes.length === 1 ? 0.06 : 0.4));
    o.connect(v).connect(fx);
    o.start(t);
    o.stop(t + 0.42);
  });
}
