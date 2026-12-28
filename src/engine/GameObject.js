/**
 * Base class for all entities and visual layers in Cryo Metronome.
 */
export class GameObject {
  /**
   * @param {object} [options]
   * @param {number} [options.x=0]
   * @param {number} [options.y=0]
   * @param {number} [options.width=0]
   * @param {number} [options.height=0]
   * @param {number} [options.zIndex=0]
   */
  constructor({ x = 0, y = 0, width = 0, height = 0, zIndex = 0 } = {}) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.zIndex = zIndex;
    this.active = true;
    this.visible = true;
    this.destroyed = false;
  }

  /**
   * Called once when added to the GameManager.
   * @param {import('./GameManager.js').GameManager} _manager
   */
  onAdd(_manager) {}

  /**
   * Update object state.
   * @param {number} _dt - Delta time in seconds.
   * @param {object} _context - Shared frame context.
   */
  update(_dt, _context) {}

  /**
   * Render object to the 2D canvas.
   * @param {CanvasRenderingContext2D} _ctx
   * @param {object} _context - Shared frame context.
   */
  render(_ctx, _context) {}

  /**
   * Mark this object for removal on the next cleanup pass.
   */
  destroy() {
    this.active = false;
    this.visible = false;
    this.destroyed = true;
  }
}
