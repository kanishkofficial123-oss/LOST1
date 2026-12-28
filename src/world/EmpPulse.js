import { GameObject } from '../engine/GameObject.js';

/**
 * Periodic EMP pulse with a visible countdown timer and electrical discharge animation.
 */
export class EmpPulse extends GameObject {
  /**
   * @param {object} options
   * @param {number} [options.interval=7.5] - Seconds between EMP discharges.
   * @param {number} [options.warningWindow=1.6] - Seconds of warning before discharge.
   * @param {number} [options.lockDuration=3.0] - Seconds to lock the most recently used switch.
   * @param {(duration: number) => void} [options.onPulse]
   */
  constructor({ interval = 7.5, warningWindow = 1.6, lockDuration = 3.0, onPulse } = {}) {
    super({ x: 480, y: 102, width: 140, height: 26, zIndex: 27 });
    this.interval = interval;
    this.warningWindow = warningWindow;
    this.lockDuration = lockDuration;
    this.onPulse = onPulse;

    this.countdown = interval;
    this.dischargeFlash = 0;
  }

  update(dt) {
    this.countdown -= dt;
    this.dischargeFlash = Math.max(0, this.dischargeFlash - dt * 2.5);

    if (this.countdown <= 0) {
      this.countdown = this.interval;
      this.dischargeFlash = 1;
      if (this.onPulse) {
        this.onPulse(this.lockDuration);
      }
    }
  }

  render(ctx) {
    const { x, y, countdown, warningWindow, dischargeFlash } = this;
    const isWarning = countdown <= warningWindow;

    ctx.save();
    // Electrical discharge ring across vault
    if (dischargeFlash > 0.05) {
      ctx.strokeStyle = `rgba(180, 130, 255, ${dischargeFlash * 0.65})`;
      ctx.lineWidth = 4 * dischargeFlash;
      ctx.beginPath();
      ctx.arc(480, 270, (1 - dischargeFlash) * 480, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Countdown badge
    ctx.fillStyle = isWarning ? 'rgba(48, 22, 66, 0.88)' : 'rgba(12, 24, 38, 0.8)';
    ctx.beginPath();
    ctx.roundRect(x - 62, y - 12, 124, 24, 6);
    ctx.fill();
    ctx.strokeStyle = isWarning ? '#c792ff' : '#335d7a';
    ctx.lineWidth = isWarning ? 1.8 : 1;
    ctx.stroke();

    ctx.fillStyle = isWarning ? '#e4c7ff' : '#9ad8f5';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`EMP: ${countdown.toFixed(1)}s`, x, y + 4);
    ctx.restore();
  }
}
