import { GameObject } from '../engine/GameObject.js';

/**
 * Central frozen energy reactor with pulsing cryo-core, containment rings, and glowing ice crystals.
 */
export class EnergyReactor extends GameObject {
  constructor() {
    super({ x: 480, y: 255, width: 120, height: 160, zIndex: 9 });
    this.ringAngle = 0;
  }

  update(dt) {
    this.ringAngle += dt * 1.2;
  }

  render(ctx, context) {
    const { x, y, ringAngle } = this;
    const pulse = 0.75 + Math.sin(context.elapsedTime * 3.5) * 0.25;

    ctx.save();
    // Vertical electrical conduits
    ctx.strokeStyle = 'rgba(94, 234, 255, 0.35)';
    ctx.lineWidth = 4;
    for (const cx of [x - 42, x + 42]) {
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, 412);
      ctx.stroke();
    }

    // Rotating containment rings
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ringAngle);
    ctx.strokeStyle = '#4ef2ff';
    ctx.lineWidth = 2;
    ctx.setLineDash([14, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Pulsing cryo-plasma core
    ctx.shadowColor = '#4ef2ff';
    ctx.shadowBlur = 26 * pulse;
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(123, 244, 255, ${0.55 + pulse * 0.35})`;
    ctx.fill();

    // Glowing ice crystals around reactor base
    ctx.shadowBlur = 12;
    ctx.fillStyle = 'rgba(165, 238, 255, 0.65)';
    for (const [cx, h] of [
      [x - 30, 28],
      [x - 14, 38],
      [x + 14, 36],
      [x + 30, 26],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx - 7, 412);
      ctx.lineTo(cx + 7, 412);
      ctx.lineTo(cx, 412 - h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}
