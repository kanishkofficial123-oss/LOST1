import { GameObject } from '../engine/GameObject.js';

/**
 * Lose-state modal with a working Retry button.
 */
export class GameOverOverlay extends GameObject {
  /**
   * @param {object} options
   * @param {() => void} options.onRetry
   */
  constructor({ onRetry }) {
    super({ x: 0, y: 0, width: 960, height: 540, zIndex: 40 });
    this.onRetry = onRetry;
    this.visible = false;
    this.btnRect = { x: 390, y: 310, width: 180, height: 44 };
    this.btnHovered = false;
  }

  show() {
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
      this.onRetry();
    }
  }

  render(ctx) {
    if (!this.visible) return;

    ctx.save();
    ctx.fillStyle = 'rgba(10, 4, 8, 0.76)';
    ctx.fillRect(0, 0, 960, 540);

    ctx.fillStyle = '#1f0d14';
    ctx.beginPath();
    ctx.roundRect(280, 150, 400, 240, 12);
    ctx.fill();
    ctx.strokeStyle = '#ff6b78';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ff6b78';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CRYO SUIT BREACHED', 480, 212);

    ctx.fillStyle = '#ffd8dc';
    ctx.font = '500 14px system-ui, sans-serif';
    ctx.fillText('Frost fracture integrity lost', 480, 252);

    const { x, y, width, height } = this.btnRect;
    ctx.fillStyle = this.btnHovered ? '#7a2936' : '#541923';
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 8);
    ctx.fill();
    ctx.strokeStyle = '#ff6b78';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('Retry Level', x + width / 2, y + 27);
    ctx.restore();
  }
}
