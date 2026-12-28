import { GameObject } from '../engine/GameObject.js';

/**
 * Vault passage door that unlocks when all pendulum weights are synchronized.
 */
export class VaultPassage extends GameObject {
  /**
   * @param {object} options
   * @param {number} [options.x=900]
   * @param {number} [options.y=292]
   * @param {import('./PendulumTrack.js').PendulumTrack[]} options.tracks
   * @param {import('./TimedSwitch.js').TimedSwitch[]} [options.switches=[]]
   */
  constructor({ x = 900, y = 292, tracks = [], switches = [] } = {}) {
    super({ x, y, width: 48, height: 120, zIndex: 11 });
    this.tracks = tracks;
    this.switches = switches;
    this.isUnlocked = false;
    this.openProgress = 0; // 0 = closed, 1 = open
  }

  update(dt) {
    const tracksOk = this.tracks.length > 0 && this.tracks.every((t) => t.isAligned);
    const switchesOk = this.switches.length === 0 || this.switches.every((s) => s.isActivated);
    this.isUnlocked = tracksOk && switchesOk;
    const target = this.isUnlocked ? 1 : 0;
    this.openProgress += (target - this.openProgress) * Math.min(1, 5 * dt);
  }

  render(ctx) {
    const { x, y, width, height, isUnlocked, openProgress } = this;

    // Door frame
    ctx.fillStyle = '#0d1d2b';
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = isUnlocked ? '#6effc8' : '#355c7a';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);

    // Inner portal glow when unlocked
    if (openProgress > 0.05) {
      ctx.save();
      ctx.shadowColor = '#6effc8';
      ctx.shadowBlur = 18 * openProgress;
      ctx.fillStyle = `rgba(110, 255, 200, ${0.35 * openProgress})`;
      ctx.fillRect(x + 4, y + 4, width - 8, height - 8);
      ctx.restore();
    }

    // Sliding cryo-shutter
    const shutterHeight = (height - 8) * (1 - openProgress);
    if (shutterHeight > 1) {
      ctx.fillStyle = '#1b384f';
      ctx.fillRect(x + 4, y + 4, width - 8, shutterHeight);
      ctx.strokeStyle = '#ff7b7b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 4 + shutterHeight * 0.5);
      ctx.lineTo(x + width - 8, y + 4 + shutterHeight * 0.5);
      ctx.stroke();
    }
  }
}
