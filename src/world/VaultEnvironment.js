import { GameObject } from '../engine/GameObject.js';

/**
 * Renders the static and subtly shimmering frozen cryogenic vault architecture:
 * icy walls, frost formations, and metallic floor plates.
 */
export class VaultEnvironment extends GameObject {
  constructor() {
    super({ x: 0, y: 0, width: 960, height: 540, zIndex: 0 });
    this.floorY = 412;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} context
   */
  render(ctx, context) {
    const { width, height, elapsedTime } = context;

    this._renderBackdrop(ctx, width, height);
    this._renderIcyWalls(ctx, width, elapsedTime);
    this._renderMetallicFloor(ctx, width, height);
  }

  _renderBackdrop(ctx, width, height) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#040a12');
    bgGrad.addColorStop(0.55, '#091929');
    bgGrad.addColorStop(1, '#050d17');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);
  }

  _renderIcyWalls(ctx, width, elapsedTime) {
    const wallHeight = this.floorY;

    // Wall panel grid
    const panelWidth = 160;
    for (let x = 0; x < width; x += panelWidth) {
      const panelGrad = ctx.createLinearGradient(x, 0, x, wallHeight);
      panelGrad.addColorStop(0, '#0b1c2c');
      panelGrad.addColorStop(0.5, '#10283d');
      panelGrad.addColorStop(1, '#0a1927');
      ctx.fillStyle = panelGrad;
      ctx.fillRect(x + 2, 0, panelWidth - 4, wallHeight);

      // Panel seam & inner bevel
      ctx.strokeStyle = 'rgba(130, 215, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 3.5, 10, panelWidth - 7, wallHeight - 16);

      // Corner rivets
      ctx.fillStyle = 'rgba(160, 225, 255, 0.28)';
      const rivets = [
        [x + 12, 20],
        [x + panelWidth - 12, 20],
        [x + 12, wallHeight - 18],
        [x + panelWidth - 12, wallHeight - 18],
      ];
      for (const [rx, ry] of rivets) {
        ctx.beginPath();
        ctx.arc(rx, ry, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Translucent ice sheen across the upper wall
    const iceSheen = ctx.createLinearGradient(0, 0, 0, 190);
    iceSheen.addColorStop(0, 'rgba(165, 238, 255, 0.16)');
    iceSheen.addColorStop(0.6, 'rgba(110, 205, 245, 0.06)');
    iceSheen.addColorStop(1, 'rgba(110, 205, 245, 0)');
    ctx.fillStyle = iceSheen;
    ctx.fillRect(0, 0, width, 190);

    // Icicles / frost shards hanging from the ceiling
    const shimmer = 0.85 + Math.sin(elapsedTime * 1.4) * 0.15;
    ctx.fillStyle = `rgba(186, 244, 255, ${0.24 * shimmer})`;
    for (let x = 24; x < width; x += 48) {
      const shardH = 18 + ((x * 17) % 26);
      ctx.beginPath();
      ctx.moveTo(x - 6, 0);
      ctx.lineTo(x + 6, 0);
      ctx.lineTo(x, shardH);
      ctx.closePath();
      ctx.fill();
    }
  }

  _renderMetallicFloor(ctx, width, height) {
    const floorH = height - this.floorY;

    // Base metallic gradient
    const floorGrad = ctx.createLinearGradient(0, this.floorY, 0, height);
    floorGrad.addColorStop(0, '#192b3b');
    floorGrad.addColorStop(0.25, '#12212f');
    floorGrad.addColorStop(1, '#08111a');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, this.floorY, width, floorH);

    // Cryo-trim strip along floor/wall junction
    ctx.fillStyle = '#25445e';
    ctx.fillRect(0, this.floorY, width, 5);
    ctx.fillStyle = 'rgba(94, 234, 255, 0.35)';
    ctx.fillRect(0, this.floorY + 1, width, 1.5);

    // Perspective floor plate seams
    ctx.strokeStyle = 'rgba(140, 210, 245, 0.16)';
    ctx.lineWidth = 1.5;
    const centerX = width / 2;
    for (let i = -5; i <= 5; i++) {
      const topX = centerX + i * 96;
      const bottomX = centerX + i * 145;
      ctx.beginPath();
      ctx.moveTo(topX, this.floorY + 5);
      ctx.lineTo(bottomX, height);
      ctx.stroke();
    }

    // Horizontal plate seams
    for (const rowY of [this.floorY + 34, this.floorY + 76]) {
      ctx.beginPath();
      ctx.moveTo(0, rowY);
      ctx.lineTo(width, rowY);
      ctx.stroke();
    }
  }
}
