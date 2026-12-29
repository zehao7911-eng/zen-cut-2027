// Serene Kyoto New Year's Dawn Pentatonic Koto Ambience + Crisp ASMR Steel Blade, Ice Cleave, Mochi Cut & Hanko Stamp!
const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);

export class ZenAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.started = false;
    this.nextBeat = 0;
    this.step = 0;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const c = this.ctx;
      this.comp = c.createDynamicsCompressor();
      this.comp.threshold.value = -14;
      this.comp.ratio.value = 3.5;
      this.master = c.createGain();
      this.master.gain.value = this.muted ? 0 : 0.90;
      this.master.connect(this.comp);
      this.comp.connect(c.destination);

      this.musicBus = c.createGain();
      this.musicBus.gain.value = 0.16;
      this.musicBus.connect(this.master);

      this.sfx = c.createGain();
      this.sfx.gain.value = 1.0;
      this.sfx.connect(this.master);

      const len = c.sampleRate * 1.5;
      this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.90, this.ctx.currentTime, 0.03);
    return this.muted;
  }

  _tone(freq, t, dur, { type = 'sine', gain = 0.16, attack = 0.004, glide = null, dest = null } = {}) {
    if (!this.ctx) return;
    const c = this.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(25, glide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest || this.sfx);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  _noise(t, dur, { type = 'bandpass', freq = 1800, q = 2.0, gain = 0.22, sweep = null, dest = null } = {}) {
    if (!this.ctx) return;
    const c = this.ctx;
    const s = c.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(80, sweep), t + dur);
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(dest || this.sfx);
    s.start(t, Math.random());
    s.stop(t + dur + 0.05);
  }

  startMusic() {
    if (!this.ctx || this.started) return;
    this.started = true;
    this.nextBeat = this.ctx.currentTime + 0.10;
    this.step = 0;
    this.timer = setInterval(() => this._schedule(), 50);
  }

  _schedule() {
    const c = this.ctx;
    // Tranquil Japanese Yo-scale pentatonic koto plucks (D, E, G, A, B)
    const spb = 0.44;
    const scale = [62, 64, 67, 69, 71, 74, 76, 79];
    const pattern = [0, 2, 4, 5, 4, 2, 3, 1, 0, 5, 7, 5, 4, 3, 2, -1];
    while (this.nextBeat < c.currentTime + 0.20) {
      const t = this.nextBeat;
      const idx = pattern[this.step % pattern.length];
      if (idx >= 0) {
        const f = NOTE(scale[idx]);
        this._tone(f, t, 0.95, { type: 'triangle', gain: 0.22, attack: 0.003, dest: this.musicBus });
        this._tone(f * 2, t, 0.42, { type: 'sine', gain: 0.07, attack: 0.003, dest: this.musicBus });
      }
      if (this.step % 8 === 0) {
        this._tone(NOTE(50), t, 1.8, { type: 'sine', gain: 0.24, attack: 0.04, dest: this.musicBus });
      }
      this.nextBeat += spb;
      this.step++;
    }
  }

  bladeDraw() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Razor-crisp forged steel air-shing!
    this._tone(2400, t, 0.14, { type: 'sine', gain: 0.16, glide: 4800 });
    this._noise(t, 0.13, { type: 'highpass', freq: 3800, sweep: 7600, gain: 0.20 });
  }

  sliceMaterial(matKind = 'ice', perfect = false) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Crisp Hinoki cutting-board "TON!" + material-specific ASMR cleave!
    this._tone(240, t + 0.03, 0.085, { type: 'triangle', gain: 0.48, glide: 118 });
    this._noise(t + 0.03, 0.04, { type: 'bandpass', freq: 1600, q: 2.5, gain: 0.24 });

    if (matKind === 'ice') {
      // Sparkling crystalline glass/ice cleave!
      this._tone(1950, t, 0.18, { type: 'sine', gain: 0.28, glide: 1200 });
      this._tone(3280, t + 0.015, 0.22, { type: 'triangle', gain: 0.18, glide: 2400 });
      this._noise(t, 0.14, { type: 'highpass', freq: 4400, gain: 0.30 });
    } else if (matKind === 'yuzu') {
      this._tone(680, t, 0.12, { type: 'sine', gain: 0.34, glide: 1180 });
      this._noise(t, 0.10, { type: 'bandpass', freq: 2400, q: 1.8, gain: 0.24 });
    } else {
      // Silky dense matcha yokan / mochi slice!
      this._noise(t, 0.11, { type: 'bandpass', freq: 1100, sweep: 2200, q: 1.4, gain: 0.26 });
      this._tone(420, t, 0.09, { type: 'sine', gain: 0.22, glide: 260 });
    }

    if (perfect) {
      // Pure Kyoto temple bell + harmonic koto chord!
      [74, 79, 81, 86].forEach((n, i) => {
        this._tone(NOTE(n), t + 0.05 + i * 0.048, 0.72, { type: 'triangle', gain: 0.16 });
        this._tone(NOTE(n + 12), t + 0.05 + i * 0.048, 0.48, { type: 'sine', gain: 0.06 });
      });
    }
  }

  hankoStamp() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(165, t, 0.09, { type: 'triangle', gain: 0.44, glide: 88 });
    this._tone(NOTE(81), t + 0.02, 0.55, { type: 'sine', gain: 0.14 });
  }

  reveal2027() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Resonant Kyoto New Year Dawn Temple Chime + Rising Pentatonic Koto Cascade!
    this._tone(146.8, t, 2.2, { type: 'sine', gain: 0.38, attack: 0.01 });
    this._tone(293.6, t, 1.8, { type: 'triangle', gain: 0.18, attack: 0.01 });
    [62, 64, 67, 69, 71, 74, 79, 81, 86].forEach((n, i) => {
      this._tone(NOTE(n), t + 0.10 + i * 0.075, 1.1, { type: 'triangle', gain: 0.16 });
      this._tone(NOTE(n + 12), t + 0.10 + i * 0.075, 0.75, { type: 'sine', gain: 0.06 });
    });
  }

  sealTick(idx = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = [74, 79, 86];
    this._tone(NOTE(notes[Math.min(2, idx)]), t, 0.55, { type: 'triangle', gain: 0.22 });
    this._tone(NOTE(notes[Math.min(2, idx)] + 12), t, 0.38, { type: 'sine', gain: 0.10 });
  }
}
