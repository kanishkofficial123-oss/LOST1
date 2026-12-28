import { GameObject } from '../engine/GameObject.js';

/**
 * Drifting cryogenic fog banks and floating ice-mist motes.
 */
export class AtmosphericFog extends GameObject {
  /**
   * @param {object} [options]
   * @param {number} [options.fogCount=8]
   * @param {number} [options.moteCount=36]
   */
  constructor({ fogCount = 8, moteCount = 36 } = {}) {
    super({ x: 0, y: 0, width: 960, height: 540, zIndex: 20 });
    this.fogBanks = [];
    this.motes = [];

    for (let i = 0; i < fogCount; i++) {
      this.fogBanks.push({
        x: (i / fogCount) * 1100 - 70,
        y: 350 + (i % 3) * 42,
        radiusX: 150 + (i % 4) * 35,
        radiusY: 32 + (i % 3) * 12,
        speed: 10 + (i % 4) * 4,
        alpha: 0.06 + (i % 3) * 0.025,
      });
    }

    for (let i = 0; i < moteCount; i++) {
      this.motes.push({
        x: (i * 97) % 960,
        y: (i * 53) % 500,
        radius: 1 + (i % 3) * 0.7,
        vx: 6 + (i % 5) * 2.5,
        vy: -3 - (i % 3) * 1.5,
        alpha: 0.2 + (i % 4) * 0.12,
      });
    }
  }

  update(dt, context) {
    const { width, height } = context;

    for (const bank of this.fogBanks) {
      bank.x += bank.speed * dt;
      if (bank.x - bank.radiusX > width) {
        bank.x = -bank.radiusX;
      }
    }

    for (const mote of this.motes) {
      mote.x += mote.vx * dt;
      mote.y += mote.vy * dt;

      if (mote.x > width + 10) mote.x = -10;
      if (mote.y < -10) mote.y = height - 20;
    }
  }

  render(ctx) {
    // Low-lying cryogenic fog banks
    for (const bank of this.fogBanks) {
      const grad = ctx.createRadialGradient(
        bank.x,
        bank.y,
        10,
        bank.x,
        bank.y,
        bank.radiusX
      );
      grad.addColorStop(0, `rgba(165, 238, 255, ${bank.alpha})`);
      grad.addColorStop(1, 'rgba(165, 238, 255, 0)');

      ctx.save();
      ctx.translate(bank.x, bank.y);
      ctx.scale(1, bank.radiusY / bank.radiusX);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, bank.radiusX, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating ice-mist motes
    for (const mote of this.motes) {
      ctx.fillStyle = `rgba(198, 246, 255, ${mote.alpha})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
