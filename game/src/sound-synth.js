// sound-synth.js — every sound is synthesized with WebAudio; no files.
// Plops, splashes, reel clicks, a soft dawn chord when a fish lands.

export class LakeSounds {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  // Browsers insist on a gesture first; call this from any input.
  wake() {
    if (this.ctx || typeof window === 'undefined') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) this.ctx = new AC();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freqFrom, freqTo, seconds, type = 'sine', gain = 0.12, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  noise(seconds, filterFreq, gain = 0.1, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const frames = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, frames, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const amp = this.ctx.createGain();
    amp.gain.value = gain;
    src.connect(filter).connect(amp).connect(this.ctx.destination);
    src.start(t0);
  }

  castWhoosh() { this.noise(0.35, 1400, 0.06); }
  bobberPlop() { this.tone(420, 140, 0.16, 'sine', 0.14); this.noise(0.12, 900, 0.05); }
  nibbleTick() { this.tone(880, 660, 0.07, 'triangle', 0.05); }
  strikeSnap() { this.noise(0.08, 3200, 0.12); this.tone(1200, 500, 0.1, 'square', 0.04); }
  reelClick() { this.tone(1500, 1100, 0.03, 'square', 0.025); }
  fishLeap() { this.noise(0.3, 1100, 0.1); this.tone(300, 700, 0.25, 'sine', 0.05); }
  lineSnap() { this.tone(1800, 200, 0.22, 'sawtooth', 0.08); }
  catchChime() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, f, 0.5, 'triangle', 0.09, i * 0.09));
    this.noise(0.4, 800, 0.07);
  }
  coinClink() { this.tone(1568, 1568, 0.12, 'triangle', 0.07); this.tone(2093, 2093, 0.18, 'triangle', 0.06, 0.07); }
  dayEndBell() { [392, 330, 262].forEach((f, i) => this.tone(f, f, 0.8, 'sine', 0.09, i * 0.28)); }
}
