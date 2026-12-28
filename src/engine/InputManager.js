/**
 * Handles keyboard (WASD / Arrow keys / Space) and scaled 960x540 mouse input.
 */
export class InputManager {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.justPressedKeys = new Set();

    this.mouse = {
      x: 0,
      y: 0,
      isDown: false,
      justPressed: false,
      justReleased: false,
      inside: false,
    };

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onMouseDown = this._onMouseDown.bind(this);
    this._onMouseUp = this._onMouseUp.bind(this);
    this._onMouseLeave = this._onMouseLeave.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('mousemove', this._onMouseMove);
    canvas.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mouseup', this._onMouseUp);
    canvas.addEventListener('mouseleave', this._onMouseLeave);
  }

  /**
   * @param {string} code
   * @returns {boolean}
   */
  isKeyDown(code) {
    return this.keys.has(code);
  }

  /**
   * @param {string} code
   * @returns {boolean}
   */
  wasKeyJustPressed(code) {
    return this.justPressedKeys.has(code);
  }

  /**
   * @returns {number} -1 for left, 1 for right, 0 for neutral.
   */
  getHorizontalAxis() {
    const left = this.isKeyDown('ArrowLeft') || this.isKeyDown('KeyA');
    const right = this.isKeyDown('ArrowRight') || this.isKeyDown('KeyD');
    return (right ? 1 : 0) - (left ? 1 : 0);
  }

  /**
   * @returns {boolean}
   */
  isJumpPressed() {
    return this.isKeyDown('Space');
  }

  /**
   * Reset per-frame edge-triggered mouse and keyboard flags.
   */
  endFrame() {
    this.mouse.justPressed = false;
    this.mouse.justReleased = false;
    this.justPressedKeys.clear();
  }

  _onKeyDown(e) {
    if (
      e.code === 'Space' ||
      e.code === 'Tab' ||
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight'
    ) {
      e.preventDefault();
    }
    if (!this.keys.has(e.code)) {
      this.justPressedKeys.add(e.code);
    }
    this.keys.add(e.code);
  }

  _onKeyUp(e) {
    this.keys.delete(e.code);
  }

  _updateMousePosition(e) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
    this.mouse.y = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
    this.mouse.inside = true;
  }

  _onMouseMove(e) {
    this._updateMousePosition(e);
  }

  _onMouseDown(e) {
    if (e.button !== 0) return;
    this._updateMousePosition(e);
    if (!this.mouse.isDown) {
      this.mouse.justPressed = true;
    }
    this.mouse.isDown = true;
  }

  _onMouseUp(e) {
    if (e.button !== 0) return;
    if (this.mouse.isDown) {
      this.mouse.justReleased = true;
    }
    this.mouse.isDown = false;
  }

  _onMouseLeave() {
    this.mouse.inside = false;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('mousemove', this._onMouseMove);
    this.canvas.removeEventListener('mousedown', this._onMouseDown);
    window.removeEventListener('mouseup', this._onMouseUp);
    this.canvas.removeEventListener('mouseleave', this._onMouseLeave);
  }
}
