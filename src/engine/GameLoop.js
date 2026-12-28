/**
 * Fixed-cap requestAnimationFrame loop with delta time calculation.
 */
export class GameLoop {
  /**
   * @param {object} options
   * @param {(dt: number) => void} options.onUpdate
   * @param {() => void} options.onRender
   * @param {number} [options.maxDelta=0.05] - Maximum dt in seconds to avoid tab-switch spikes.
   */
  constructor({ onUpdate, onRender, maxDelta = 0.05 }) {
    this.onUpdate = onUpdate;
    this.onRender = onRender;
    this.maxDelta = maxDelta;

    this.running = false;
    this.rafId = null;
    this.lastTimestamp = 0;

    this._tick = this._tick.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this._tick);
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /**
   * @param {number} timestamp
   */
  _tick(timestamp) {
    if (!this.running) return;

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = Math.min(Math.max(rawDt, 0), this.maxDelta);

    this.onUpdate(dt);
    this.onRender();

    this.rafId = requestAnimationFrame(this._tick);
  }
}
