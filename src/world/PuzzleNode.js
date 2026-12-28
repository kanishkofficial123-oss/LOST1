import { GameObject } from '../engine/GameObject.js';

/**
 * Interactive cryo-console node that responds to mouse hover and click.
 */
export class PuzzleNode extends GameObject {
  /**
   * @param {object} options
   * @param {number} options.x
   * @param {number} options.y
   * @param {number} [options.radius=18]
   * @param {boolean} [options.activated=false]
   */
  constructor({ x, y, radius = 18, activated = false }) {
    super({ x, y, width: radius * 2, height: radius * 2, zIndex: 14 });
    this.radius = radius;
    this.activated = activated;
    this.hovered = false;
    this.pulse = 0;
  }

  update(dt, context) {
    this.pulse += dt * 3;
    const { input } = context;
    if (!input) return;

    const dx = input.mouse.x - this.x;
    const dy = input.mouse.y - this.y;
    this.hovered = dx * dx + dy * dy <= this.radius * this.radius;

    if (this.hovered && input.mouse.justPressed) {
      this.activated = !this.activated;
    }
  }

  render(ctx) {
    const { x, y, radius, activated, hovered, pulse } = this;
    const glow = activated ? 0.8 + Math.sin(pulse) * 0.2 : 0.25;

    ctx.save();
    ctx.shadowColor = activated ? '#4ef2ff' : '#2a5f7a';
    ctx.shadowBlur = hovered ? 20 : 12 * glow;

    // Outer ring
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = activated ? '#12384c' : '#0b1e2d';
    ctx.fill();
    ctx.lineWidth = hovered ? 2.5 : 1.5;
    ctx.strokeStyle = activated ? '#7bf4ff' : hovered ? '#5cc8e6' : '#2d5773';
    ctx.stroke();

    // Inner core
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = activated ? '#7bf4ff' : '#1e4259';
    ctx.fill();
    ctx.restore();
  }
}
