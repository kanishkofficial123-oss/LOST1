import { GameObject } from '../engine/GameObject.js';

/**
 * Playable cryo-explorer with physics, platform collisions, and procedural animations.
 */
export class Player extends GameObject {
  /**
   * @param {object} [options]
   * @param {number} [options.x=120]
   * @param {number} [options.y=340]
   * @param {number} [options.floorY=412]
   */
  constructor({ x = 120, y = 340, floorY = 412 } = {}) {
    super({ x, y, width: 32, height: 48, zIndex: 15 });
    this.floorY = floorY;

    // Physics
    this.vx = 0;
    this.vy = 0;
    this.moveAccel = 1900;
    this.maxSpeed = 280;
    this.groundFriction = 14;
    this.airDrag = 3;
    this.gravity = 1550;
    this.jumpForce = 560;
    this.onGround = false;
    this.wasOnGround = false;
    this.groundPlatform = null;

    // Animation state
    this.facing = 1;
    this.animTime = 0;
    this.scaleX = 1;
    this.scaleY = 1;
    this.jumpHeldLastFrame = false;
  }

  update(dt, context) {
    const { input, manager, width: screenWidth } = context;
    if (!input) return;

    this.wasOnGround = this.onGround;

    // Carry player with the moving platform they were standing on
    if (this.groundPlatform && !this.groundPlatform.destroyed) {
      this.x += this.groundPlatform.dx || 0;
      this.y += this.groundPlatform.dy || 0;
    }

    // Horizontal input (Arrow keys or WASD)
    const axis = input.getHorizontalAxis();
    if (axis !== 0) {
      this.vx += axis * this.moveAccel * dt;
      this.facing = axis;
    } else {
      const damping = this.onGround ? this.groundFriction : this.airDrag;
      this.vx -= this.vx * Math.min(1, damping * dt);
      if (Math.abs(this.vx) < 4) this.vx = 0;
    }

    // Clamp horizontal speed
    if (this.vx > this.maxSpeed) this.vx = this.maxSpeed;
    if (this.vx < -this.maxSpeed) this.vx = -this.maxSpeed;

    // Jump (Space)
    const jumpPressed = input.isJumpPressed();
    if (jumpPressed && !this.jumpHeldLastFrame && this.onGround) {
      this.vy = -this.jumpForce;
      this.onGround = false;
      this.scaleX = 0.82;
      this.scaleY = 1.22;
    }
    this.jumpHeldLastFrame = jumpPressed;

    // Gravity
    this.vy += this.gravity * dt;

    // Gather solid platforms
    const platforms = manager.objects.filter((obj) => obj.isPlatform && !obj.destroyed);

    // Move X and resolve horizontal collisions
    this.x += this.vx * dt;
    if (this.x < 0) {
      this.x = 0;
      this.vx = 0;
    } else if (this.x + this.width > screenWidth) {
      this.x = screenWidth - this.width;
      this.vx = 0;
    }

    for (const plat of platforms) {
      if (this._overlaps(plat)) {
        if (this.vx > 0) {
          this.x = plat.x - this.width;
          this.vx = 0;
        } else if (this.vx < 0) {
          this.x = plat.x + plat.width;
          this.vx = 0;
        }
      }
    }

    // Move Y and resolve vertical collisions
    this.y += this.vy * dt;
    this.onGround = false;
    this.groundPlatform = null;

    for (const plat of platforms) {
      if (this._overlaps(plat)) {
        if (this.vy > 0) {
          this.y = plat.y - this.height;
          this.vy = 0;
          this.onGround = true;
          this.groundPlatform = plat;
        } else if (this.vy < 0) {
          this.y = plat.y + plat.height;
          this.vy = 0;
        }
      }
    }

    // Vault floor collision
    if (this.y + this.height >= this.floorY) {
      this.y = this.floorY - this.height;
      this.vy = 0;
      this.onGround = true;
    }

    // Landing squash
    if (!this.wasOnGround && this.onGround) {
      this.scaleX = 1.2;
      this.scaleY = 0.82;
    }

    // Smoothly recover squash & stretch
    const recover = Math.min(1, 12 * dt);
    this.scaleX += (1 - this.scaleX) * recover;
    this.scaleY += (1 - this.scaleY) * recover;

    // Advance animation timer
    const speedRatio = Math.abs(this.vx) / this.maxSpeed;
    this.animTime += dt * (this.onGround ? 3 + speedRatio * 10 : 2);
  }

  _overlaps(other) {
    return (
      this.x < other.x + other.width &&
      this.x + this.width > other.x &&
      this.y < other.y + other.height &&
      this.y + this.height > other.y
    );
  }

  render(ctx) {
    const cx = this.x + this.width / 2;
    const bottomY = this.y + this.height;
    const speedRatio = Math.min(1, Math.abs(this.vx) / this.maxSpeed);
    const isMoving = speedRatio > 0.05 && this.onGround;
    const idleBob = this.onGround && !isMoving ? Math.sin(this.animTime) * 1.5 : 0;
    const runSwing = isMoving ? Math.sin(this.animTime) * 7 * speedRatio : 0;

    ctx.save();
    ctx.translate(cx, bottomY);
    ctx.scale(this.facing * this.scaleX, this.scaleY);

    // Legs
    ctx.strokeStyle = '#1b354a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(-5, -14);
    ctx.lineTo(-5 + runSwing, -2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(5, -14);
    ctx.lineTo(5 - runSwing, -2);
    ctx.stroke();

    // Torso (cryo-suit)
    ctx.fillStyle = '#244b66';
    ctx.beginPath();
    ctx.roundRect(-11, -34 + idleBob, 22, 22, 5);
    ctx.fill();
    ctx.strokeStyle = '#5eeaff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Helmet
    ctx.fillStyle = '#2d5c7c';
    ctx.beginPath();
    ctx.arc(0, -40 + idleBob, 10, 0, Math.PI * 2);
    ctx.fill();

    // Glowing visor
    ctx.save();
    ctx.shadowColor = '#4ef2ff';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#7bf4ff';
    ctx.beginPath();
    ctx.roundRect(1, -43 + idleBob, 8, 5, 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }
}
