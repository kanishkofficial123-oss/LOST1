import { GameObject } from '../engine/GameObject.js';

/**
 * Individual alignment indicator pips for each pendulum weight.
 */
export class AlignmentIndicators extends GameObject {
  /**
   * @param {object} [options]
   * @param {number} [options.x=480]
   * @param {number} [options.y=70]
   * @param {import('../world/PendulumTrack.js').PendulumTrack[]} [options.tracks=[]]
   */
  constructor({ x = 480, y = 70, tracks = [] } = {}) {
    super({ x, y, width: 200, height: 24, zIndex: 26 });
    this.tracks = tracks;
  }

  render(ctx) {
    if (!this.tracks.length) return;

    const spacing = 34;
    const totalWidth = (this.tracks.length - 1) * spacing;
    const startX = this.x - totalWidth / 2;

    ctx.save();
    for (let i = 0; i < this.tracks.length; i++) {
      const track = this.tracks[i];
      const px = startX + i * spacing;
      const py = this.y;

      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fillStyle = track.isAligned ? '#195448' : '#0c1f30';
      ctx.fill();
      ctx.lineWidth = track.selected ? 2 : 1.5;
      ctx.strokeStyle = track.isAligned ? '#6effc8' : track.selected ? '#7bf4ff' : '#2d5878';
      ctx.stroke();

      ctx.fillStyle = track.isAligned ? '#9effdc' : '#7aa6c2';
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${i + 1}`, px, py + 0.5);
    }
    ctx.restore();
  }
}
