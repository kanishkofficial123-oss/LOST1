import { GameObject } from '../engine/GameObject.js';

/**
 * Level completion modal with a working Continue button to unlock the next level.
 */
export class LevelCompleteOverlay extends GameObject {
  /**
   * @param {object} options
   * @param {() => void} options.onContinue
   */
  constructor({ onContinue, onRestart }) {
    super({ x: 0, y: 0, width: 960, height: 540, zIndex: 40 });
    this.onContinue = onContinue;
    this.onRestart = onRestart;
    this.visible = false;
    this.levelNumber = 1;
    this.isFinalVictory = false;
    this.stats = { time: 0, lives: 3 };
    this.btnRect = { x: 390, y: 310, width: 180, height: 44 };
    this.btnHovered = false;
  }

  show(levelNumber = 1, stats = null) {
    this.levelNumber = levelNumber;
    this.isFinalVictory = levelNumber >= 5;
    if (stats) {
      this.stats = stats;
    }
    this.visible = true;
  }

  hide() {
    this.visible = false;
    this.btnHovered = false;
  }

  update(_dt, context) {
    if (!this.visible) return;
    const { input } = context;
    if (!input) return;

    const { x, y, width, height } = this.btnRect;
    const mx = input.mouse.x;
    const my = input.mouse.y;
    this.btnHovered = mx >= x && mx <= x + width && my >= y && my <= y + height;

    if ((this.btnHovered && input.mouse.justPressed) || input.wasKeyJustPressed('Enter')) {
      if (this.isFinalVictory && this.onRestart) {
        this.onRestart();
      } else {
        this.onContinue();
      }
    }
  }

  render(ctx) {
    if (!this.visible) return;

    ctx.save();
    // Backdrop dim
    ctx.fillStyle = 'rgba(4, 10, 18, 0.72)';
    ctx.fillRect(0, 0, 960, 540);

    // Modal card
    ctx.fillStyle = '#0c1f30';
    ctx.beginPath();
    ctx.roundRect(280, 150, 400, 240, 12);
    ctx.fill();
    ctx.strokeStyle = '#6effc8';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Title
    ctx.fillStyle = '#6effc8';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      this.isFinalVictory ? 'VICTORY — VAULT RESTORED' : `LEVEL ${this.levelNumber} COMPLETE`,
      480,
      206
    );

    // Subtitle / Final Stats
    ctx.fillStyle = '#d8f3ff';
    ctx.font = '500 14px system-ui, sans-serif';
    if (this.isFinalVictory) {
      ctx.fillText(
        `Time: ${this.stats.time.toFixed(1)}s   •   Lives: ${this.stats.lives}   •   Levels: 5/5`,
        480,
        252
      );
    } else {
      ctx.fillText(
        `Cryo Metronome Synchronized — Level ${this.levelNumber + 1} Unlocked`,
        480,
        252
      );
    }

    // Continue / Restart button
    const { x, y, width, height } = this.btnRect;
    ctx.fillStyle = this.btnHovered ? '#297a66' : '#195448';
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 8);
    ctx.fill();
    ctx.strokeStyle = '#6effc8';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(
      this.isFinalVictory ? 'Restart Game' : 'Continue →',
      x + width / 2,
      y + 27
    );
    ctx.restore();
  }
}
