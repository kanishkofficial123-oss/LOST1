import { GameObject } from '../engine/GameObject.js';

/**
 * Reusable glowing cryogenic conduit pipe (horizontal or vertical).
 */
export class CryoPipe extends GameObject {
  /**
   * @param {object} options
   * @param {number} options.x
   * @param {number} options.y
   * @param {number} options.length
   * @param {number} [options.thickness=18]
   * @param {'horizontal'|'vertical'} [options.orientation='horizontal']
   * @param {number} [options.pulseSpeed=2.2]
   * @param {number} [options.pulseOffset=0]
   */
  constructor({
    x,
    y,
    length,
    thickness = 18,
    orientation = 'horizontal',
    pulseSpeed = 2.2,
    pulseOffset = 0,
  }) {
    const width = orientation === 'horizontal' ? length : thickness;
    const height = orientation === 'horizontal' ? thickness : length;
    super({ x, y, width, height, zIndex: 10 });

    this.length = length;
    this.thickness = thickness;
    this.orientation = orientation;
    this.pulseSpeed = pulseSpeed;
    this.pulseOffset = pulseOffset;
    this.glowIntensity = 0.7;
  }

  update(_dt, context) {
    const wave = Math.sin(context.elapsedTime * this.pulseSpeed + this.pulseOffset);
    this.glowIntensity = 0.65 + wave * 0.35;
  }

  render(ctx) {
    const { x, y, width, height, thickness, orientation, glowIntensity } = this;

    // Outer metallic casing
    ctx.fillStyle = '#15293a';
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = '#2d516e';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, width, height);

    // Glowing cryo-coolant core
    const coreInset = Math.max(4, Math.floor(thickness * 0.28));
    ctx.save();
    ctx.shadowColor = '#3de8ff';
    ctx.shadowBlur = 14 * glowIntensity;
    ctx.fillStyle = `rgba(92, 240, 255, ${0.55 + glowIntensity * 0.4})`;

    if (orientation === 'horizontal') {
      ctx.fillRect(x + 2, y + coreInset, width - 4, height - coreInset * 2);
    } else {
      ctx.fillRect(x + coreInset, y + 2, width - coreInset * 2, height - 4);
    }
    ctx.restore();

    // Pipe clamps/joints every 120px
    ctx.fillStyle = '#26435b';
    const step = 120;
    for (let offset = 60; offset < this.length - 20; offset += step) {
      if (orientation === 'horizontal') {
        ctx.fillRect(x + offset, y - 2, 10, height + 4);
      } else {
        ctx.fillRect(x - 2, y + offset, width + 4, 10);
      }
    }
  }
}
