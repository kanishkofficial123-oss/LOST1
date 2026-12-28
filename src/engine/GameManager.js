/**
 * Central coordinator for game state, registered GameObjects, and frame rendering.
 */
export class GameManager {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {import('./InputManager.js').InputManager} [input]
   */
  constructor(canvas, input = null) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = input;
    this.width = canvas.width;
    this.height = canvas.height;

    this.objects = [];
    this.needsSort = false;
    this.paused = false;
    this.elapsedTime = 0;
  }

  /**
   * Register a GameObject and trigger its lifecycle hook.
   * @template {import('./GameObject.js').GameObject} T
   * @param {T} gameObject
   * @returns {T}
   */
  addObject(gameObject) {
    this.objects.push(gameObject);
    this.needsSort = true;
    gameObject.onAdd(this);
    return gameObject;
  }

  /**
   * Remove a specific GameObject immediately.
   * @param {import('./GameObject.js').GameObject} gameObject
   */
  removeObject(gameObject) {
    const idx = this.objects.indexOf(gameObject);
    if (idx !== -1) {
      this.objects.splice(idx, 1);
    }
  }

  /**
   * Advance all active objects by delta time.
   * @param {number} dt - Delta time in seconds.
   */
  update(dt) {
    if (this.paused) return;

    this.elapsedTime += dt;
    const context = {
      width: this.width,
      height: this.height,
      elapsedTime: this.elapsedTime,
      manager: this,
      input: this.input,
    };

    for (const obj of this.objects) {
      if (obj.active && !obj.destroyed) {
        obj.update(dt, context);
      }
    }

    // Purge destroyed objects
    for (let i = this.objects.length - 1; i >= 0; i--) {
      if (this.objects[i].destroyed) {
        this.objects.splice(i, 1);
      }
    }

    if (this.input) {
      this.input.endFrame();
    }
  }

  /**
   * Render all visible objects in zIndex order.
   */
  render() {
    if (this.needsSort) {
      this.objects.sort((a, b) => a.zIndex - b.zIndex);
      this.needsSort = false;
    }

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    const context = {
      width: this.width,
      height: this.height,
      elapsedTime: this.elapsedTime,
      manager: this,
      input: this.input,
    };

    for (const obj of this.objects) {
      if (obj.visible && !obj.destroyed) {
        ctx.save();
        obj.render(ctx, context);
        ctx.restore();
      }
    }
  }
}
