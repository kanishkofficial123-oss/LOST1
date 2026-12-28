import { GameObject } from '../engine/GameObject.js';

/**
 * Interactive frost-valve switch that must be activated within the metronome beat window.
 */
export class TimedSwitch extends GameObject {
  /**
   * @param {object} options
   * @param {number} options.x
   * @param {number} options.y
   * @param {import('./Metronome.js').Metronome} options.metronome
   * @param {import('../entities/Player.js').Player} options.player
   * @param {() => void} [options.onMistimed]
   */
  constructor({ x, y, metronome, player, onMistimed }) {
    super({ x, y, width: 32, height: 32, zIndex: 14 });
    this.metronome = metronome;
    this.player = player;
    this.onMistimed = onMistimed;

    this.radius = 16;
    this.isActivated = false;
    this.cooldown = 0;
    this.empLockTimer = 0;
    this.lastActivatedAt = -1;
    this.errorFlash = 0;
    this.wheelAngle = 0;
    this.targetAngle = 0;
    this.isHovered = false;
    this.isPlayerNear = false;
  }

  reset() {
    this.isActivated = false;
    this.targetAngle = 0;
    this.errorFlash = 1;
    this.cooldown = 0.45;
  }

  lockByEmp(duration) {
    this.empLockTimer = duration;
  }

  update(dt, context) {
    const { input } = context;
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.empLockTimer = Math.max(0, this.empLockTimer - dt);
    this.errorFlash = Math.max(0, this.errorFlash - dt * 2.5);
    this.wheelAngle += (this.targetAngle - this.wheelAngle) * Math.min(1, 10 * dt);

    if (!input) return;

    const dxMouse = input.mouse.x - this.x;
    const dyMouse = input.mouse.y - this.y;
    this.isHovered = dxMouse * dxMouse + dyMouse * dyMouse <= (this.radius + 6) ** 2;

    const px = this.player.x + this.player.width / 2;
    const py = this.player.y + this.player.height / 2;
    const distPlayer = Math.hypot(px - this.x, py - this.y);
    this.isPlayerNear = distPlayer <= 60;

    const clicked = this.isHovered && input.mouse.justPressed;
    const pressedE = this.isPlayerNear && input.wasKeyJustPressed('KeyE');

    if ((clicked || pressedE) && this.cooldown <= 0 && this.empLockTimer <= 0 && !this.isActivated) {
      this._attemptActivate(context.elapsedTime);
    }
  }

  _attemptActivate(elapsedTime = 0) {
    const phase = this.metronome.beatPhase;
    const inBeatWindow = this.metronome.isSynchronized && (phase <= 0.25 || phase >= 0.75);

    if (inBeatWindow) {
      this.isActivated = true;
      this.lastActivatedAt = elapsedTime;
      this.targetAngle = Math.PI * 0.75;
      this.cooldown = 0.4;
    } else {
      this.errorFlash = 1;
      this.cooldown = 0.45;
      if (this.onMistimed) {
        this.onMistimed();
      }
    }
  }

  render(ctx) {
    const { x, y, radius, isActivated, errorFlash, wheelAngle, isHovered, isPlayerNear } = this;

    ctx.save();
    ctx.translate(x, y);

    if (this.empLockTimer > 0) {
      ctx.shadowColor = '#c792ff';
      ctx.shadowBlur = 16;
    } else if (errorFlash > 0.05) {
      ctx.shadowColor = '#ff5e6c';
      ctx.shadowBlur = 18 * errorFlash;
    } else if (isActivated) {
      ctx.shadowColor = '#6effc8';
      ctx.shadowBlur = 16;
    } else if (isHovered || isPlayerNear) {
      ctx.shadowColor = '#4ef2ff';
      ctx.shadowBlur = 10;
    }

    // Valve housing
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle =
      this.empLockTimer > 0
        ? '#2d1a42'
        : errorFlash > 0.1
        ? '#4a1822'
        : isActivated
        ? '#195448'
        : '#12293b';
    ctx.fill();
    ctx.lineWidth = isHovered || isPlayerNear ? 2.5 : 1.5;
    ctx.strokeStyle =
      this.empLockTimer > 0
        ? '#c792ff'
        : errorFlash > 0.1
        ? '#ff6b78'
        : isActivated
        ? '#6effc8'
        : isHovered || isPlayerNear
        ? '#7bf4ff'
        : '#335d7a';
    ctx.stroke();

    // Rotating frost-valve wheel spokes
    ctx.rotate(wheelAngle);
    ctx.strokeStyle = isActivated ? '#9effdc' : '#7bf4ff';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(radius - 4, 0);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fillStyle = isActivated ? '#6effc8' : '#4ef2ff';
    ctx.fill();
    ctx.restore();
  }
}
