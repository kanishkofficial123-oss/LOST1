import { GameObject } from '../engine/GameObject.js';

/**
 * Solid cryo-metallic platform for player traversal.
 */
export class Platform extends GameObject {
  /**
   * @param {object} options
   * @param {number} options.x
   * @param {number} options.y
   * @param {number} options.width
   * @param {number} [options.height=18]
   */
  constructor({ x, y, width, height = 18 }) {
    super({ x, y, width, height, zIndex: 12 });
    this.isPlatform = true;
  }

  render(ctx) {
    const { x, y, width, height } = this;

    // Metallic body
    const bodyGrad = ctx.createLinearGradient(x, y, x, y + height);
    bodyGrad.addColorStop(0, '#244159');
    bodyGrad.addColorStop(1, '#112130');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(x, y, width, height);

    // Icy top trim
    ctx.fillStyle = '#7beeff';
    ctx.fillRect(x, y, width, 3);

    // Border & rivets
    ctx.strokeStyle = '#386385';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);

    ctx.fillStyle = 'rgba(165, 238, 255, 0.35)';
    for (let rx = x + 12; rx < x + width - 8; rx += 32) {
      ctx.beginPath();
      ctx.arc(rx, y + height * 0.55, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
