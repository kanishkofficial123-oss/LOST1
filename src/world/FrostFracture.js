import { GameObject } from '../engine/GameObject.js';

/**
 * Brittle frost floor section cycling through stable, warning, and dangerous states.
 */
export class FrostFracture extends GameObject {
  /**
   * @param {object} options
   * @param {number} options.x
   * @param {number} [options.y=406]
   * @param {number} [options.width=90]
   * @param {number} [options.height=12]
   * @param {number} [options.stableDuration=2.4]
   * @param {number} [options.warningDuration=1.2]
   * @param {number} [options.dangerDuration=1.4]
   * @param {number} [options.phaseOffset=0]
   * @param {import('../entities/Player.js').Player} options.player
   * @param {import('./Metronome.js').Metronome} [options.metronome=null]
   * @param {() => void} [options.onHazardHit]
   */
  constructor({
    x,
    y = 406,
    width = 90,
    height = 12,
    stableDuration = 2.4,
    warningDuration = 1.2,
    dangerDuration = 1.4,
    phaseOffset = 0,
    player,
    metronome = null,
    onHazardHit,
  }) {
    super({ x, y, width, height, zIndex: 12 });
    this.stableDuration = stableDuration;
    this.warningDuration = warningDuration;
    this.dangerDuration = dangerDuration;
    this.totalCycle = stableDuration + warningDuration + dangerDuration;
    this.timer = phaseOffset % this.totalCycle;
    this.player = player;
    this.metronome = metronome;
    this.onHazardHit = onHazardHit;
    this.state = 'stable';
  }

  update(dt) {
    if (this.metronome && this.metronome.isSynchronized) {
      // Lock fracture cadence to 4-beat metronome cycle
      const beatCycle = 4;
      const beatPos = ((this.metronome.beatCount + this.metronome.beatPhase) % beatCycle);
      if (beatPos < 2) {
        this.state = 'stable';
      } else if (beatPos < 3) {
        this.state = 'warning';
      } else {
        this.state = 'dangerous';
      }
      this.timer = (beatPos / beatCycle) * this.totalCycle;
    } else {
      this.timer = (this.timer + dt) % this.totalCycle;

      if (this.timer < this.stableDuration) {
        this.state = 'stable';
      } else if (this.timer < this.stableDuration + this.warningDuration) {
        this.state = 'warning';
      } else {
        this.state = 'dangerous';
      }
    }

    if (this.state === 'dangerous' && this.player && this.player.active) {
      const overlaps =
        this.player.x < this.x + this.width &&
        this.player.x + this.player.width > this.x &&
        this.player.y + this.player.height >= this.y &&
        this.player.y <= this.y + this.height;

      if (overlaps && this.onHazardHit) {
        this.onHazardHit();
      }
    }
  }

  render(ctx, context) {
    const { x, y, width, height, state } = this;
    const pulse = 0.65 + Math.sin(context.elapsedTime * 10) * 0.35;

    ctx.save();
    if (state === 'warning') {
      ctx.shadowColor = '#ffb347';
      ctx.shadowBlur = 14 * pulse;
    } else if (state === 'dangerous') {
      ctx.shadowColor = '#ff5e6c';
      ctx.shadowBlur = 18 * pulse;
    }

    // Frost plate base
    ctx.fillStyle =
      state === 'dangerous'
        ? '#4a1622'
        : state === 'warning'
        ? '#3b2e1e'
        : '#1d435c';
    ctx.fillRect(x, y, width, height);

    ctx.strokeStyle =
      state === 'dangerous'
        ? '#ff6b78'
        : state === 'warning'
        ? '#ffc46b'
        : '#7bf4ff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, width, height);

    // Visible ice cracks
    ctx.strokeStyle =
      state === 'dangerous'
        ? '#ff9aa2'
        : state === 'warning'
        ? '#ffd999'
        : 'rgba(186, 244, 255, 0.55)';
    ctx.lineWidth = state === 'stable' ? 1 : 1.8;

    const segments = 4;
    const step = width / segments;
    for (let i = 1; i < segments; i++) {
      const cx = x + i * step;
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(cx - 5, y + height * 0.5);
      ctx.lineTo(cx + 4, y + height);
      ctx.stroke();
    }

    // Warning countdown progress bar
    if (state === 'warning') {
      const warningElapsed = this.timer - this.stableDuration;
      const ratio = Math.max(0, Math.min(1, 1 - warningElapsed / this.warningDuration));
      ctx.fillStyle = '#ffc46b';
      ctx.fillRect(x + 2, y - 5, (width - 4) * ratio, 3);
    }

    // Dangerous state: jagged cryo-fissure spikes
    if (state === 'dangerous') {
      ctx.fillStyle = '#ff6b78';
      for (let sx = x + 6; sx < x + width - 6; sx += 14) {
        ctx.beginPath();
        ctx.moveTo(sx - 4, y);
        ctx.lineTo(sx + 4, y);
        ctx.lineTo(sx, y - 9);
        ctx.closePath();
        ctx.fill();
      }
    }

    ctx.restore();
  }
}
