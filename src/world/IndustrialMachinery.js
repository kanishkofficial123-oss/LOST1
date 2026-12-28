import { GameObject } from '../engine/GameObject.js';

/**
 * Additional frost-valve industrial machinery for Level 2's frozen industrial vault.
 */
export class IndustrialMachinery extends GameObject {
  constructor() {
    super({ x: 0, y: 0, width: 960, height: 540, zIndex: 8 });
    this.turbineAngle = 0;
  }

  update(dt) {
    this.turbineAngle += dt * 1.4;
  }

  render(ctx) {
    // Left & Right cryo-turbine housings
    this._renderTurbine(ctx, 110, 250, 38);
    this._renderTurbine(ctx, 845, 210, 34);

    // Central frost-valve pressure manifold
    ctx.save();
    ctx.fillStyle = '#0f2436';
    ctx.fillRect(448, 96, 64, 110);
    ctx.strokeStyle = '#2d5878';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(448, 96, 64, 110);

    // Pressure gauge
    ctx.beginPath();
    ctx.arc(480, 134, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#07131e';
    ctx.fill();
    ctx.strokeStyle = '#5eeaff';
    ctx.stroke();

    // Gauge needle
    const needleAngle = -Math.PI * 0.7 + Math.sin(this.turbineAngle * 2) * 0.6;
    ctx.beginPath();
    ctx.moveTo(480, 134);
    ctx.lineTo(480 + Math.cos(needleAngle) * 12, 134 + Math.sin(needleAngle) * 12);
    ctx.strokeStyle = '#6effc8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  _renderTurbine(ctx, cx, cy, radius) {
    ctx.save();
    ctx.translate(cx, cy);

    // Outer casing
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#0d1f2e';
    ctx.fill();
    ctx.strokeStyle = '#2c5573';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rotating blades
    ctx.rotate(this.turbineAngle);
    ctx.strokeStyle = 'rgba(123, 244, 255, 0.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(radius - 6, 0);
      ctx.stroke();
    }

    // Center hub
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#4ef2ff';
    ctx.fill();
    ctx.restore();
  }
}
