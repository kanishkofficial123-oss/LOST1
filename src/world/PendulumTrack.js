import { GameObject } from '../engine/GameObject.js';

/**
 * Frost-valve metronome track with a horizontally movable pendulum weight,
 * alignment target, movement restrictions, and glowing alignment feedback.
 */
export class PendulumTrack extends GameObject {
  /**
   * @param {object} options
   * @param {number} options.x - Left X of the track.
   * @param {number} options.y - Center Y of the track rail.
   * @param {number} options.length - Total track length in pixels.
   * @param {number} options.targetX - Target X position along the track.
   * @param {number} [options.initialWeightX] - Starting X of the pendulum weight.
   * @param {number} [options.tolerance=10] - Alignment snap/glow tolerance in pixels.
   * @param {boolean} [options.selected=false] - Whether keyboard controls target this track.
   */
  constructor({
    x,
    y,
    length,
    targetX,
    initialWeightX,
    tolerance = 10,
    selected = false,
  }) {
    super({ x, y, width: length, height: 44, zIndex: 13 });
    this.length = length;
    this.minX = x + 22;
    this.maxX = x + length - 22;
    this.targetX = this._clamp(targetX);
    this.weightX = this._clamp(initialWeightX ?? this.minX + 30);
    this.tolerance = tolerance;
    this.nearTolerance = Math.max(tolerance + 8, tolerance * 2.6);
    this.selected = selected;

    this.weightRadius = 15;
    this.isDragging = false;
    this.isHovered = false;
    this.isAligned = false;
    this.isNearAligned = false;
    this.glowPulse = 0;
  }

  _clamp(val) {
    return Math.max(this.minX, Math.min(this.maxX, val));
  }

  update(dt, context) {
    this.glowPulse += dt * 4;
    const { input } = context;
    if (!input) return;

    const bobY = this.y + 18;
    const dx = input.mouse.x - this.weightX;
    const dy = input.mouse.y - bobY;
    this.isHovered = dx * dx + dy * dy <= (this.weightRadius + 6) ** 2;

    // Mouse drag start
    if (this.isHovered && input.mouse.justPressed) {
      this.isDragging = true;
      this.selected = true;
    }

    // Mouse drag active
    if (this.isDragging) {
      if (input.mouse.isDown) {
        this.weightX = this._clamp(input.mouse.x);
      } else {
        this.isDragging = false;
      }
    }

    // Keyboard fine adjustment when selected (Q / E or [ / ])
    if (this.selected && !this.isDragging) {
      const moveLeft = input.isKeyDown('KeyQ') || input.isKeyDown('BracketLeft');
      const moveRight = input.isKeyDown('KeyE') || input.isKeyDown('BracketRight');
      const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
      if (dir !== 0) {
        this.weightX = this._clamp(this.weightX + dir * 180 * dt);
      }
    }

    // Alignment check & gentle magnetic snap when not actively dragging
    const dist = Math.abs(this.weightX - this.targetX);
    this.isAligned = dist <= this.tolerance;
    this.isNearAligned = !this.isAligned && dist <= this.nearTolerance;
    if (this.isAligned && !this.isDragging) {
      this.weightX += (this.targetX - this.weightX) * Math.min(1, 14 * dt);
    }
  }

  render(ctx) {
    const { x, y, length, targetX, weightX, weightRadius, isAligned, isHovered, isDragging, selected, glowPulse } = this;

    // Track rail
    ctx.fillStyle = '#14293a';
    ctx.fillRect(x, y - 4, length, 8);
    ctx.strokeStyle = '#36607e';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y - 4, length, 8);

    // Tick marks along the frost-valve track
    ctx.strokeStyle = 'rgba(140, 220, 255, 0.25)';
    ctx.lineWidth = 1;
    for (let tx = this.minX; tx <= this.maxX; tx += 24) {
      ctx.beginPath();
      ctx.moveTo(tx, y - 7);
      ctx.lineTo(tx, y + 7);
      ctx.stroke();
    }

    // Frost-valve end caps
    for (const capX of [x, x + length - 10]) {
      ctx.fillStyle = '#244761';
      ctx.fillRect(capX, y - 9, 10, 18);
      ctx.strokeStyle = '#6be8ff';
      ctx.strokeRect(capX, y - 9, 10, 18);
    }

    // Alignment target marker
    ctx.save();
    ctx.strokeStyle = isAligned ? '#6effc8' : '#4ef2ff';
    ctx.lineWidth = isAligned ? 2.5 : 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(targetX, y - 14);
    ctx.lineTo(targetX, y + 36);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(targetX, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = isAligned ? '#6effc8' : 'rgba(78, 242, 255, 0.4)';
    ctx.fill();
    ctx.restore();

    // Pendulum stem & movable weight
    const bobY = y + 18;
    ctx.strokeStyle = '#89d9f5';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(weightX, y);
    ctx.lineTo(weightX, bobY);
    ctx.stroke();

    ctx.save();
    const pulse = 0.75 + Math.sin(glowPulse) * 0.25;
    if (isAligned) {
      ctx.shadowColor = '#6effc8';
      ctx.shadowBlur = 20 * pulse;
    } else if (this.isNearAligned) {
      ctx.shadowColor = '#ffc46b';
      ctx.shadowBlur = 15 * pulse;
    } else if (isDragging || isHovered || selected) {
      ctx.shadowColor = '#4ef2ff';
      ctx.shadowBlur = 12;
    }

    ctx.beginPath();
    ctx.arc(weightX, bobY, weightRadius, 0, Math.PI * 2);
    ctx.fillStyle = isAligned ? '#195448' : this.isNearAligned ? '#3b2e1e' : '#1a3b52';
    ctx.fill();
    ctx.lineWidth = selected ? 2.5 : 1.8;
    ctx.strokeStyle = isAligned
      ? '#6effc8'
      : this.isNearAligned
      ? '#ffc46b'
      : selected
      ? '#7bf4ff'
      : '#ff7b7b';
    ctx.stroke();

    // Inner weight core
    ctx.beginPath();
    ctx.arc(weightX, bobY, 5, 0, Math.PI * 2);
    ctx.fillStyle = isAligned ? '#9effdc' : this.isNearAligned ? '#ffd999' : '#ff7b7b';
    ctx.fill();

    // Directional hint when outside near-alignment zone
    if (!isAligned && !this.isNearAligned) {
      ctx.fillStyle = '#ff9aa2';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(weightX < targetX ? '►' : '◄', weightX, bobY - 22);
    }
    ctx.restore();
  }
}
