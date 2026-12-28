import { GameObject } from '../engine/GameObject.js';

/**
 * Cryo-beacon checkpoint that saves the player's respawn position on contact.
 */
export class Checkpoint extends GameObject {
  /**
   * @param {object} options
   * @param {number} options.x
   * @param {number} options.y
   * @param {import('../entities/Player.js').Player} options.player
   * @param {(x: number, y: number) => void} options.onActivate
   */
  constructor({ x, y, player, onActivate }) {
    super({ x, y, width: 24, height: 40, zIndex: 11 });
    this.player = player;
    this.onActivate = onActivate;
    this.activated = false;
    this.pulse = 0;
  }

  update(dt) {
    this.pulse += dt * 3;
    if (this.activated || !this.player) return;

    const overlaps =
      this.player.x < this.x + this.width &&
      this.player.x + this.player.width > this.x &&
      this.player.y < this.y + this.height &&
      this.player.y + this.player.height > this.y;

    if (overlaps) {
      this.activated = true;
      if (this.onActivate) {
        this.onActivate(this.x, this.y - 12);
      }
    }
  }

  render(ctx) {
    const { x, y, width, height, activated, pulse } = this;
    const glow = 0.7 + Math.sin(pulse) * 0.3;

    ctx.save();
    ctx.fillStyle = '#142c3e';
    ctx.fillRect(x + width / 2 - 3, y + 10, 6, height - 10);

    if (activated) {
      ctx.shadowColor = '#6effc8';
      ctx.shadowBlur = 16 * glow;
    }

    ctx.beginPath();
    ctx.arc(x + width / 2, y + 10, 8, 0, Math.PI * 2);
    ctx.fillStyle = activated ? '#6effc8' : '#2a5875';
    ctx.fill();
    ctx.strokeStyle = activated ? '#9effdc' : '#4ef2ff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}
