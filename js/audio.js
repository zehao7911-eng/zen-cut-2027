// Serene Kyoto New Year's Dawn Pentatonic Koto Ambience + Crisp ASMR Steel Aim, Blade Cleave, Hinoki "TON!", Temple Bell & Hanko Stamp!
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
      this.musicBus.gain.value = 0.15;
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
    const spb = 0.45;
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
        this._tone(NOTE(50), t, 1.9, { type: 'sine', gain: 0.22, attack: 0.04, dest: this.musicBus });
      }
      this.nextBeat += spb;
      this.step++;
    }
  }

  // Subtle metallic steel-sheath whisper when player begins lining up the 3D knife!
  aimStart() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(3200, t, 0.08, { type: 'sine', gain: 0.055, glide: 4100 });
    this._noise(t, 0.075, { type: 'bandpass', freq: 5200, sweep: 6800, q: 4.5, gain: 0.07 });
  }

  bladeDraw() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Razor-crisp forged Damascus steel air-shing!
    this._tone(2450, t, 0.14, { type: 'sine', gain: 0.18, glide: 5100 });
    this._noise(t, 0.13, { type: 'highpass', freq: 3800, sweep: 8000, gain: 0.22 });
  }

  // tier: 'clean' | 'master' | 'perfect' | 'divine'
  sliceMaterial(matKind = 'ice', tier = 'clean') {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Crisp Hinoki cutting-board resonant wooden "TON!" timed cleanly on blade arrival
    this._tone(245, t + 0.032, 0.095, { type: 'triangle', gain: 0.52, glide: 112 });
    this._tone(485, t + 0.032, 0.045, { type: 'sine', gain: 0.18, glide: 290 });
    this._noise(t + 0.032, 0.04, { type: 'bandpass', freq: 1650, q: 2.6, gain: 0.25 });

    if (matKind === 'ice') {
      // Sparkling crystalline glass/ice cleave + delayed micro-crackle!
      this._tone(2050, t, 0.19, { type: 'sine', gain: 0.29, glide: 1240 });
      this._tone(3480, t + 0.016, 0.24, { type: 'triangle', gain: 0.19, glide: 2450 });
      this._noise(t, 0.14, { type: 'highpass', freq: 4500, gain: 0.30 });
      this._tone(4180, t + 0.095, 0.14, { type: 'sine', gain: 0.10, glide: 3600 });
    } else if (matKind === 'yuzu') {
      // Bright glossy kohakutou amber candy snap + honey wet shear
      this._tone(740, t, 0.13, { type: 'sine', gain: 0.34, glide: 1260 });
      this._tone(1820, t + 0.01, 0.15, { type: 'triangle', gain: 0.14, glide: 2240 });
      this._noise(t, 0.10, { type: 'bandpass', freq: 2500, q: 1.9, gain: 0.24 });
    } else {
      // Silky dense Uji-matcha yokan / kagami-mochi knife glide!
      this._noise(t, 0.12, { type: 'bandpass', freq: 1150, sweep: 2350, q: 1.5, gain: 0.27 });
      this._tone(410, t, 0.095, { type: 'sine', gain: 0.23, glide: 250 });
    }

    if (tier === 'divine') {
      // Pure resonant Kyoto temple chime + shimmering high pentatonic koto bloom!
      this._tone(NOTE(62), t + 0.06, 1.35, { type: 'sine', gain: 0.22, attack: 0.008 });
      [74, 79, 81, 86, 91].forEach((n, i) => {
        this._tone(NOTE(n), t + 0.06 + i * 0.044, 0.90, { type: 'triangle', gain: 0.17 });
        this._tone(NOTE(n + 12), t + 0.06 + i * 0.044, 0.60, { type: 'sine', gain: 0.07 });
      });
    } else if (tier === 'perfect') {
      [74, 79, 81, 86].forEach((n, i) => {
        this._tone(NOTE(n), t + 0.06 + i * 0.048, 0.72, { type: 'triangle', gain: 0.15 });
        this._tone(NOTE(n + 12), t + 0.06 + i * 0.048, 0.48, { type: 'sine', gain: 0.055 });
      });
    }
  }

  // Subtle crystalline seam-parting chime when the 110ms Zangeki pause releases!
  seamPart() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(2780, t, 0.18, { type: 'sine', gain: 0.11, glide: 3320 });
  }

  hankoStamp() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(162, t, 0.095, { type: 'triangle', gain: 0.45, glide: 86 });
    this._tone(NOTE(81), t + 0.02, 0.58, { type: 'sine', gain: 0.14 });
  }

  reveal2027() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Resonant Kyoto New Year Dawn Bonsho Temple Bell + Rising Pentatonic Koto Cascade!
    this._tone(146.8, t, 2.6, { type: 'sine', gain: 0.40, attack: 0.01 });
    this._tone(293.6, t, 2.1, { type: 'triangle', gain: 0.20, attack: 0.01 });
    this._tone(440.0, t + 0.02, 1.5, { type: 'sine', gain: 0.10, attack: 0.02 });
    [62, 64, 67, 69, 71, 74, 79, 81, 86, 91].forEach((n, i) => {
      this._tone(NOTE(n), t + 0.10 + i * 0.072, 1.2, { type: 'triangle', gain: 0.16 });
      this._tone(NOTE(n + 12), t + 0.10 + i * 0.072, 0.80, { type: 'sine', gain: 0.065 });
    });
  }

  sealTick(idx = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = [74, 79, 86];
    this._tone(NOTE(notes[Math.min(2, idx)]), t, 0.55, { type: 'triangle', gain: 0.22 });
    this._tone(NOTE(notes[Math.min(2, idx)] + 12), t, 0.38, { type: 'sine', gain: 0.10 });
  }

  // Playful hollow wooden pop when Daidai tangerine hops off Act IV Kagami Mochi!
  daidaiPop() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(520, t, 0.12, { type: 'sine', gain: 0.24, glide: 980 });
    this._tone(NOTE(86), t + 0.03, 0.28, { type: 'triangle', gain: 0.11 });
  }

  // Gentle resonant temple wind-chime when tapping the unveiled 2027 gold trophy!
  trophyChime() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const pick = [74, 79, 81, 86, 91][Math.floor(Math.random() * 5)];
    this._tone(NOTE(pick), t, 1.05, { type: 'sine', gain: 0.18, attack: 0.004 });
    this._tone(NOTE(pick + 12), t + 0.03, 0.72, { type: 'triangle', gain: 0.08, attack: 0.004 });
  }
}
