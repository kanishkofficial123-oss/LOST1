import { GameObject } from '../engine/GameObject.js';

/**
 * Cryo Metronome with continuously changing beats and visible timing indicators.
 */
export class Metronome extends GameObject {
  /**
   * @param {object} [options]
   * @param {number} [options.x=480]
   * @param {number} [options.y=36]
   * @param {string} [options.label='']
   * @param {number} [options.baseBpm=90]
   */
  constructor({ x = 480, y = 36, label = '', baseBpm = 90 } = {}) {
    super({ x, y, width: 120, height: 48, zIndex: 25 });
    this.label = label;
    this.baseBpm = baseBpm;
    this.bpm = baseBpm - 12;
    this.beatPhase = 0; // 0..1 per beat
    this.beatCount = 0;
    this.beatFlash = 0;
    this.isSynchronized = false;
  }

  update(dt, context) {
    if (!this.isSynchronized) {
      // Mechanism remains dormant until every required weight is aligned
      this.beatPhase = 0;
      this.beatFlash = 0;
      this.bpm = this.baseBpm - 12 + Math.sin(context.elapsedTime * 0.45) * 22;
      return;
    }

    this.bpm += (this.baseBpm - this.bpm) * Math.min(1, 4 * dt);
    const beatsPerSecond = this.bpm / 60;
    this.beatPhase += beatsPerSecond * dt;

    if (this.beatPhase >= 1) {
      this.beatPhase -= Math.floor(this.beatPhase);
      this.beatCount += 1;
      this.beatFlash = 1;
    }

    this.beatFlash = Math.max(0, this.beatFlash - dt * 4);
  }

  render(ctx) {
    const { x, y, bpm, beatPhase, beatFlash, isSynchronized } = this;
    const accent = isSynchronized ? '#6effc8' : '#4ef2ff';

    ctx.save();
    // Housing
    ctx.fillStyle = 'rgba(10, 25, 39, 0.85)';
    ctx.beginPath();
    ctx.roundRect(x - 64, y - 20, 128, 42, 8);
    ctx.fill();
    ctx.strokeStyle = isSynchronized ? '#6effc8' : '#2d5878';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Swinging metronome needle
    const swingAngle = Math.sin(beatPhase * Math.PI * 2) * 0.65;
    ctx.save();
    ctx.translate(x - 36, y + 12);
    ctx.rotate(swingAngle);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -24);
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, -18, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Beat pulse ring
    ctx.beginPath();
    ctx.arc(x + 42, y + 1, 7 + beatFlash * 4, 0, Math.PI * 2);
    ctx.fillStyle = isSynchronized
      ? `rgba(110, 255, 200, ${0.25 + beatFlash * 0.65})`
      : `rgba(78, 242, 255, ${0.2 + beatFlash * 0.6})`;
    ctx.fill();

    // BPM & status text
    ctx.fillStyle = '#d8f3ff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(bpm)} BPM`, x + 6, y - 2);

    ctx.fillStyle = accent;
    ctx.font = '600 9px system-ui, sans-serif';
    const statusText = this.label ? `${this.label} • ${isSynchronized ? 'ACTIVE' : 'LOCKED'}` : isSynchronized ? 'ACTIVE' : 'LOCKED';
    ctx.fillText(statusText, x + 6, y + 12);
    ctx.restore();
  }
}
