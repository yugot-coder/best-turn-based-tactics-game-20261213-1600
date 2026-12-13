'use strict';
/* Procedural WebAudio blips — no audio assets, mutable with M. */
ET.audio = {
  ctx: null, muted: false,
  ensure(fromGesture) {
    if (!fromGesture && !this.ctx) return; /* never create before a user gesture */
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(freq, dur, type, gain, slideTo) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain || 0.08, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  },
  play(name) {
    if (!this.ctx) return;
    if (this.muted || !this.ctx) return;
    switch (name) {
      case 'click': this.tone(660, 0.06, 'triangle', 0.05); break;
      case 'move': this.tone(330, 0.09, 'triangle', 0.04, 440); break;
      case 'slash': this.tone(900, 0.12, 'sawtooth', 0.05, 220); break;
      case 'shoot': this.tone(1200, 0.14, 'triangle', 0.05, 500); break;
      case 'ability': this.tone(520, 0.25, 'sawtooth', 0.05, 1040); break;
      case 'heal': this.tone(740, 0.3, 'sine', 0.07, 1180); break;
      case 'death': this.tone(220, 0.4, 'square', 0.05, 55); break;
      case 'turn': this.tone(440, 0.12, 'triangle', 0.06); setTimeout(() => this.tone(587, 0.14, 'triangle', 0.06), 110); break;
      case 'victory': [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.35, 'triangle', 0.08), i * 150)); break;
      case 'defeat': [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.4, 'triangle', 0.08), i * 180)); break;
    }
  },
};
