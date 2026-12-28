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
   * @param {import('./PendulumTrack.js').PendulumTrack} options.track
   * @param {import('./Metronome.js').Metronome} options.metronome
   */
  constructor({ x, y, width, rangeX = 0, rangeY = 45, track, metronome }) {
    super({ x, y, width });
    this.originX = x;
    this.originY = y;
    this.rangeX = rangeX;
    this.rangeY = rangeY;
    this.track = track;
    this.metronome = metronome;
    this.phase = 0;
  }

  update(dt) {
    const span = this.track.maxX - this.track.minX;
    const normalized = span > 0 ? (this.track.weightX - this.track.minX) / span : 0.5;

    if (this.track.isAligned) {
      // Lock cadence smoothly to the metronome's beat
      const targetPhase = this.metronome.beatPhase * Math.PI * 2;
      this.phase = targetPhase;
    } else {
      // Weight position directly alters oscillation speed
      const speed = 1.2 + normalized * 4.5;
      this.phase += speed * dt;
    }

    const offset = Math.sin(this.phase);
    this.x = this.originX + offset * this.rangeX;
    this.y = this.originY + offset * this.rangeY;
  }
}
