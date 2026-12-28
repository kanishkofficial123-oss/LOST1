import { Platform } from './Platform.js';

/**
 * Moving cryo-platform whose speed and cadence are driven by a PendulumTrack
 * and synchronized with the Metronome when aligned.
 */
export class MovingPlatform extends Platform {
  /**
   * @param {object} options
   * @param {number} options.x
   * @param {number} options.y
   * @param {number} options.width
   * @param {number} [options.rangeX=0]
   * @param {number} [options.rangeY=45]
   * @param {'sine'|'linear'|'circular'} [options.pattern='sine']
   * @param {number} [options.speedMultiplier=1]
   * @param {number} [options.phaseOffset=0]
   * @param {import('./PendulumTrack.js').PendulumTrack} options.track
   * @param {import('./Metronome.js').Metronome} options.metronome
   * @param {import('./TimedSwitch.js').TimedSwitch} [options.requiresSwitch=null]
   */
  constructor({
    x,
    y,
    width,
    rangeX = 0,
    rangeY = 45,
    pattern = 'sine',
    speedMultiplier = 1,
    phaseOffset = 0,
    track,
    metronome,
    requiresSwitch = null,
  }) {
    super({ x, y, width });
    this.originX = x;
    this.originY = y;
    this.rangeX = rangeX;
    this.rangeY = rangeY;
    this.pattern = pattern;
    this.speedMultiplier = speedMultiplier;
    this.phaseOffset = phaseOffset;
    this.track = track;
    this.metronome = metronome;
    this.requiresSwitch = requiresSwitch;
    this.phase = phaseOffset;
    this.dx = 0;
    this.dy = 0;
  }

  update(dt) {
    const prevX = this.x;
    const prevY = this.y;

    if (this.requiresSwitch && !this.requiresSwitch.isActivated) {
      this.dx = 0;
      this.dy = 0;
      return;
    }

    const span = this.track.maxX - this.track.minX;
    const normalized = span > 0 ? (this.track.weightX - this.track.minX) / span : 0.5;

    if (this.track.isAligned && this.metronome.isSynchronized) {
      this.phase = this.metronome.beatPhase * Math.PI * 2 + this.phaseOffset;
    } else {
      const speed = (1.2 + normalized * 4.2) * this.speedMultiplier;
      this.phase += speed * dt;
    }

    let offsetX = 0;
    let offsetY = 0;

    if (this.pattern === 'circular') {
      offsetX = Math.cos(this.phase);
      offsetY = Math.sin(this.phase);
    } else if (this.pattern === 'linear') {
      // Triangle wave in [-1, 1]
      const t = ((this.phase / (Math.PI * 2)) % 1 + 1) % 1;
      const tri = 1 - 4 * Math.abs(t - 0.5);
      offsetX = tri;
      offsetY = tri;
    } else {
      const s = Math.sin(this.phase);
      offsetX = s;
      offsetY = s;
    }

    this.x = this.originX + offsetX * this.rangeX;
    this.y = this.originY + offsetY * this.rangeY;
    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }
}
