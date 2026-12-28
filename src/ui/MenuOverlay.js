import { GameObject } from '../engine/GameObject.js';

/**
 * Main Menu, Level Selection (1-5), and Pause Menu overlay.
 */
export class MenuOverlay extends GameObject {
  /**
   * @param {object} options
   * @param {(level: number) => void} options.onStartLevel
   * @param {() => void} options.onResume
   * @param {() => void} options.onRestart
   */
  constructor({ onStartLevel, onResume, onRestart }) {
    super({ x: 0, y: 0, width: 960, height: 540, zIndex: 50 });
    this.onStartLevel = onStartLevel;
    this.onResume = onResume;
    this.onRestart = onRestart;

    this.mode = 'main'; // 'main' | 'pause' | 'hidden'
    this.visible = true;
    this.hoveredId = null;
  }

  showMain() {
    this.mode = 'main';
    this.visible = true;
  }

  showPause() {
    this.mode = 'pause';
    this.visible = true;
  }

  hide() {
    this.mode = 'hidden';
    this.visible = false;
    this.hoveredId = null;
  }

  _getButtons() {
    if (this.mode === 'main') {
      const buttons = [{ id: 'play', label: 'Play Game', x: 380, y: 230, w: 200, h: 42 }];
      for (let i = 1; i <= 5; i++) {
        buttons.push({
          id: `lvl-${i}`,
          level: i,
          label: `${i}`,
          x: 330 + (i - 1) * 62,
          y: 315,
          w: 50,
          h: 40,
        });
      }
      return buttons;
    }

    if (this.mode === 'pause') {
      return [
        { id: 'resume', label: 'Resume', x: 380, y: 220, w: 200, h: 40 },
        { id: 'restart', label: 'Restart Level', x: 380, y: 274, w: 200, h: 40 },
        { id: 'main', label: 'Main Menu', x: 380, y: 328, w: 200, h: 40 },
      ];
    }

    return [];
  }

  update(_dt, context) {
    if (!this.visible) return;
    const { input } = context;
    if (!input) return;

    const mx = input.mouse.x;
    const my = input.mouse.y;
    const buttons = this._getButtons();
    this.hoveredId = null;

    for (const btn of buttons) {
      if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
        this.hoveredId = btn.id;
        if (input.mouse.justPressed) {
          this._handleAction(btn);
        }
        break;
      }
    }
  }

  _handleAction(btn) {
    if (btn.id === 'play') {
      this.hide();
      this.onStartLevel(1);
    } else if (btn.id.startsWith('lvl-')) {
      this.hide();
      this.onStartLevel(btn.level);
    } else if (btn.id === 'resume') {
      this.hide();
      this.onResume();
    } else if (btn.id === 'restart') {
      this.hide();
      this.onRestart();
    } else if (btn.id === 'main') {
      this.showMain();
    }
  }

  render(ctx) {
    if (!this.visible) return;

    ctx.save();
    ctx.fillStyle = 'rgba(4, 10, 18, 0.82)';
    ctx.fillRect(0, 0, 960, 540);

    // Card
    ctx.fillStyle = '#0b1c2c';
    ctx.beginPath();
    ctx.roundRect(260, 110, 440, 310, 14);
    ctx.fill();
    ctx.strokeStyle = '#4ef2ff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Title
    ctx.fillStyle = '#7bf4ff';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.mode === 'main' ? 'CRYO METRONOME' : 'PAUSED', 480, 172);

    if (this.mode === 'main') {
      ctx.fillStyle = '#9ad8f5';
      ctx.font = '500 12px system-ui, sans-serif';
      ctx.fillText('SELECT LEVEL', 480, 298);
    }

    for (const btn of this._getButtons()) {
      const hovered = this.hoveredId === btn.id;
      ctx.fillStyle = hovered ? '#245875' : '#133147';
      ctx.beginPath();
      ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 8);
      ctx.fill();
      ctx.strokeStyle = hovered ? '#7bf4ff' : '#335d7a';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 5);
    }

    ctx.restore();
  }
}
