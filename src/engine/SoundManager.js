/**
 * Lightweight Web Audio API synthesizer for procedural cryo sound effects.
 */
export class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(freq, duration, type = 'sine', gainVal = 0.08) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  playJump() {
    this._tone(320, 0.12, 'triangle', 0.07);
  }

  playSwitch() {
    this._tone(660, 0.14, 'sine', 0.09);
  }

  playError() {
    this._tone(160, 0.2, 'sawtooth', 0.07);
  }

  playLevelComplete() {
    this._tone(523.25, 0.15, 'sine', 0.08);
    setTimeout(() => this._tone(659.25, 0.18, 'sine', 0.08), 110);
    setTimeout(() => this._tone(783.99, 0.25, 'sine', 0.09), 220);
  }
}
