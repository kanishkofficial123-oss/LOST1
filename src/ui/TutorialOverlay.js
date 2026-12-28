import { GameObject } from '../engine/GameObject.js';

/**
 * Simple on-screen tutorial instructions for Level 1.
 */
export class TutorialOverlay extends GameObject {
  /**
   * @param {object} options
   * @param {import('../world/VaultPassage.js').VaultPassage} options.passage
   */
  constructor({ passage }) {
    super({ x: 0, y: 0, width: 960, height: 540, zIndex: 30 });
    this.passage = passage;
  }

  render(ctx) {
    const unlocked = this.passage?.isUnlocked ?? false;

    ctx.save();
    // Bottom-left control hints
    ctx.fillStyle = 'rgba(8, 20, 32, 0.72)';
    ctx.beginPath();
    ctx.roundRect(16, 484, 520, 40, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(94, 234, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#bfefff';
    ctx.font = '500 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Move: A / D or Arrows   •   Jump: Space   •   Weights: Drag or Tab + Q / E', 28, 509);

    // Bottom-right objective prompt
    ctx.fillStyle = unlocked ? 'rgba(16, 56, 46, 0.82)' : 'rgba(8, 20, 32, 0.72)';
    ctx.beginPath();
    ctx.roundRect(560, 484, 384, 40, 6);
    ctx.fill();
    ctx.strokeStyle = unlocked ? '#6effc8' : 'rgba(94, 234, 255, 0.25)';
    ctx.stroke();

    ctx.fillStyle = unlocked ? '#9effdc' : '#7bf4ff';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      unlocked
        ? 'Passage Unlocked! Enter the Vault Door →'
        : 'Align all 3 pendulum weights to sync platforms',
      752,
      509
    );
    ctx.restore();
  }
}
