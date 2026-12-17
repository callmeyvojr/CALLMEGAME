import { Canvas2DGame } from '@core/Canvas2DGame.js';

const CENTER_X = 320;
const CENTER_Y = 240;
const TRACK_RADIUS_X = 155;
const TRACK_RADIUS_Y = 155;
const TRACK_INNER = 0.68;
const TRACK_OUTER = 1.32;

export default class CallmeDrift extends Canvas2DGame {
  constructor(options) {
    super({ ...options, width: 640, height: 480 });
    this.canvas.style.touchAction = 'none';
  }

  onStart() {
    this.car = {
      x: CENTER_X + 40,
      y: CENTER_Y + 150,
      angle: 2.88,
      forwardSpeed: 0,
      lateralSpeed: 0
    };
    this.keys = {};
    this.frame = 0;
    this.lastFrameTime = null;
    this.lap = 0;
    this.nextCheckpoint = 0;
    this.driftFrames = 0;
    this.driftDuration = 0;
    this.driftMultiplier = 1;
    this.driftMarks = [];
    this.smoke = [];
    this.offTrackFrames = 0;
    this.eventMessage = 'Suivez les points de contrôle dans l’ordre.';
    this.eventTimer = 150;
    this.checkpoints = [
      { x: CENTER_X - TRACK_RADIUS_X, y: CENTER_Y },
      { x: CENTER_X, y: CENTER_Y - TRACK_RADIUS_Y },
      { x: CENTER_X + TRACK_RADIUS_X, y: CENTER_Y },
      { x: CENTER_X, y: CENTER_Y + TRACK_RADIUS_Y }
    ];
    this.scenery = Array.from({ length: 42 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      radius: 2 + Math.random() * 5,
      shade: Math.random()
    }));
    this._draw();
    this.requestAnimFrame((timestamp) => this._update(timestamp));
  }

  onKeyDown(event) {
    this.keys[event.key.toLowerCase()] = true;
  }

  onKeyUp(event) {
    this.keys[event.key.toLowerCase()] = false;
  }

  onTouchAction(action, pressed) {
    this.keys[`touch_${action}`] = pressed;
  }

  _clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  _isOnTrack(x = this.car.x, y = this.car.y) {
    const radius = Math.hypot(
      (x - CENTER_X) / TRACK_RADIUS_X,
      (y - CENTER_Y) / TRACK_RADIUS_Y
    );
    return radius >= TRACK_INNER && radius <= TRACK_OUTER;
  }

  _addTireMarks() {
    const { car } = this;
    const cos = Math.cos(car.angle);
    const sin = Math.sin(car.angle);
    for (const side of [-1, 1]) {
      const localX = -10;
      const localY = side * 8;
      this.driftMarks.push({
        x: car.x + localX * cos - localY * sin,
        y: car.y + localX * sin + localY * cos,
        life: 1
      });
    }
    if (this.driftMarks.length > 220) this.driftMarks.splice(0, 2);
  }

  _emitSmoke() {
    const { car } = this;
    const behind = 16;
    this.smoke.push({
      x: car.x - Math.cos(car.angle) * behind + (Math.random() - 0.5) * 7,
      y: car.y - Math.sin(car.angle) * behind + (Math.random() - 0.5) * 7,
      radius: 3 + Math.random() * 3,
      life: 1
    });
    if (this.smoke.length > 36) this.smoke.shift();
  }

  _update(timestamp) {
    const dt = Number.isFinite(timestamp) && this.lastFrameTime !== null
      ? this._clamp((timestamp - this.lastFrameTime) / (1000 / 60), 0.25, 2)
      : 1;
    this.lastFrameTime = Number.isFinite(timestamp) ? timestamp : null;
    this.frame += dt;
    this.eventTimer = Math.max(0, this.eventTimer - dt);

    const up = this.keys.arrowup || this.keys.w || this.keys.z || this.keys.touch_up;
    const down = this.keys.arrowdown || this.keys.s || this.keys.touch_down;
    const left = this.keys.arrowleft || this.keys.a || this.keys.q || this.keys.touch_left;
    const right = this.keys.arrowright || this.keys.d || this.keys.touch_right;
    const drift = this.keys[' '] || this.keys.touch_drift;
    const steer = (right ? 1 : 0) - (left ? 1 : 0);
    const { car } = this;

    if (up) car.forwardSpeed += 0.17 * dt;
    else if (!down) car.forwardSpeed *= Math.pow(0.992, dt);
    if (down) {
      if (car.forwardSpeed > 0) car.forwardSpeed = Math.max(0, car.forwardSpeed - 0.24 * dt);
      else car.forwardSpeed -= 0.1 * dt;
    }
    car.forwardSpeed = this._clamp(car.forwardSpeed, -2.2, 7.2);

    const speedFactor = this._clamp(Math.abs(car.forwardSpeed) / 6, 0.2, 1.15);
    const turnRate = (drift ? 0.043 : 0.039) * speedFactor;
    car.angle += steer * turnRate * (car.forwardSpeed < -0.15 ? -1 : 1) * dt;
    if (car.angle > Math.PI) car.angle -= Math.PI * 2;
    if (car.angle < -Math.PI) car.angle += Math.PI * 2;

    const grip = drift ? 0.985 : 0.74;
    const slipBuild = -steer * Math.abs(car.forwardSpeed) * (drift ? 0.045 : 0.014);
    car.lateralSpeed = this._clamp(
      (car.lateralSpeed + slipBuild * dt) * Math.pow(grip, dt),
      -4.4,
      4.4
    );

    const cos = Math.cos(car.angle);
    const sin = Math.sin(car.angle);
    const vx = cos * car.forwardSpeed - sin * car.lateralSpeed;
    const vy = sin * car.forwardSpeed + cos * car.lateralSpeed;
    car.x += vx * dt;
    car.y += vy * dt;

    const speed = Math.hypot(car.forwardSpeed, car.lateralSpeed);
    const slipAngle = Math.atan2(car.lateralSpeed, Math.max(Math.abs(car.forwardSpeed), 0.01));
    const onTrack = this._isOnTrack();
    const validDrift = Boolean(
      drift && steer && onTrack && Math.abs(car.forwardSpeed) > 3.2 &&
      Math.abs(slipAngle) >= 0.18 && Math.abs(slipAngle) <= 0.95
    );

    if (validDrift) {
      this.driftDuration += dt;
      this.driftFrames += dt;
      this.driftMultiplier = Math.min(5, 1 + Math.floor(this.driftDuration / 75));
      if (this.driftFrames >= 6) {
        this.driftFrames -= 6;
        this.addScore(Math.round(speed * 0.35 * this.driftMultiplier));
      }
      if (Math.floor(this.frame) % 2 === 0) this._addTireMarks();
      if (Math.floor(this.frame) % 6 === 0) this._emitSmoke();
    } else if (drift && steer && onTrack && Math.abs(car.forwardSpeed) > 3.2) {
      this.driftFrames = Math.max(0, this.driftFrames - 0.35 * dt);
      this.driftDuration = Math.max(0, this.driftDuration - 0.75 * dt);
      this.driftMultiplier = Math.min(5, 1 + Math.floor(this.driftDuration / 75));
    } else {
      this.driftFrames = 0;
      this.driftDuration = 0;
      this.driftMultiplier = 1;
    }

    this.driftMarks.forEach((mark) => { mark.life -= 0.0025 * dt; });
    this.driftMarks = this.driftMarks.filter((mark) => mark.life > 0);
    this.smoke.forEach((particle) => {
      particle.radius += 0.035 * dt;
      particle.life -= 0.018 * dt;
    });
    this.smoke = this.smoke.filter((particle) => particle.life > 0);

    if (onTrack) {
      this.offTrackFrames = 0;
      this._checkCheckpoint();
    } else {
      this.offTrackFrames += dt;
      car.forwardSpeed *= Math.pow(0.94, dt);
      car.lateralSpeed *= Math.pow(0.86, dt);
      if (this.offTrackFrames > 75 || car.x < 8 || car.x > this.width - 8 || car.y < 8 || car.y > this.height - 8) {
        this.eventMessage = 'Sortie de piste !';
        this._draw();
        return this.triggerGameOver();
      }
    }

    this._draw();
  }

  _checkCheckpoint() {
    const checkpoint = this.checkpoints[this.nextCheckpoint];
    if (Math.hypot(this.car.x - checkpoint.x, this.car.y - checkpoint.y) > 28) return;

    this.sound?.play('point');
    this.addScore(50);
    this.nextCheckpoint++;
    if (this.nextCheckpoint === this.checkpoints.length) {
      this.nextCheckpoint = 0;
      this.lap++;
      this.addScore(150);
      this.eventMessage = `Tour ${this.lap} terminé ! +200 points`;
    } else {
      this.eventMessage = `Point de contrôle validé ! +50 points`;
    }
    this.eventTimer = 150;
  }

  _drawTrack() {
    const { ctx } = this;
    const grass = ctx.createLinearGradient(0, 0, this.width, this.height);
    grass.addColorStop(0, '#17362f');
    grass.addColorStop(0.5, '#1e4939');
    grass.addColorStop(1, '#102c29');
    ctx.fillStyle = grass;
    ctx.fillRect(0, 0, this.width, this.height);

    this.scenery.forEach((tree) => {
      ctx.fillStyle = tree.shade > 0.5 ? 'rgba(110,170,113,0.12)' : 'rgba(5,20,19,0.16)';
      ctx.beginPath();
      ctx.arc(tree.x, tree.y, tree.radius, 0, Math.PI * 2);
      ctx.fill();
    });

    const road = ctx.createLinearGradient(0, CENTER_Y - 190, 0, CENTER_Y + 190);
    road.addColorStop(0, '#46515d');
    road.addColorStop(0.5, '#36414d');
    road.addColorStop(1, '#27323d');
    ctx.beginPath();
    ctx.ellipse(CENTER_X, CENTER_Y, 205, 205, 0, 0, Math.PI * 2);
    ctx.ellipse(CENTER_X, CENTER_Y, 105, 105, 0, 0, Math.PI * 2, true);
    ctx.fillStyle = road;
    ctx.fill('evenodd');

    ctx.lineWidth = 3;
    ctx.strokeStyle = '#d7e0e8';
    ctx.beginPath();
    ctx.ellipse(CENTER_X, CENTER_Y, 205, 205, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(226,232,240,0.78)';
    ctx.beginPath();
    ctx.ellipse(CENTER_X, CENTER_Y, 105, 105, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([14, 12]);
    ctx.lineDashOffset = -this.frame * 1.5;
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(238,242,247,0.38)';
    ctx.beginPath();
    ctx.ellipse(CENTER_X, CENTER_Y, TRACK_RADIUS_X, TRACK_RADIUS_Y, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 2; col++) {
        ctx.fillStyle = (row + col) % 2 === 0 ? '#f8fafc' : '#17212b';
        ctx.fillRect(CENTER_X - 8 + col * 8, 345 + row * 12.5, 8, 12.5);
      }
    }

    ctx.beginPath();
    ctx.ellipse(CENTER_X, CENTER_Y, 58, 34, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(8,30,26,0.45)';
    ctx.fill();
    ctx.fillStyle = 'rgba(167,243,208,0.28)';
    ctx.font = '800 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CALLME  •  DRIFT', CENTER_X, CENTER_Y + 3);
  }

  _drawCheckpoints() {
    const { ctx } = this;
    this.checkpoints.forEach((checkpoint, index) => {
      const active = index === this.nextCheckpoint;
      const pulse = active ? 0.82 + Math.sin(this.frame * 0.08) * 0.18 : 0.34;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = active ? '#c4b5fd' : '#a7f3d0';
      ctx.lineWidth = active ? 4 : 2;
      ctx.shadowColor = active ? '#a78bfa' : '#34d399';
      ctx.shadowBlur = active ? 18 : 5;
      ctx.beginPath();
      ctx.arc(checkpoint.x, checkpoint.y, active ? 23 : 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = active ? '#f5f3ff' : '#cbd5e1';
      ctx.font = '800 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(index + 1), checkpoint.x, checkpoint.y);
      ctx.restore();
    });
  }

  _drawTireMarks() {
    const { ctx } = this;
    this.driftMarks.forEach((mark) => {
      ctx.globalAlpha = mark.life * 0.34;
      ctx.fillStyle = '#101820';
      ctx.beginPath();
      ctx.arc(mark.x, mark.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  _drawSmoke() {
    const { ctx } = this;
    this.smoke.forEach((particle) => {
      ctx.globalAlpha = particle.life * 0.22;
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  _drawCar() {
    const { ctx, car } = this;
    const drifting = this.driftDuration > 0;
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);

    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(1, 4, 22, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#101820';
    for (const x of [-12, 10]) {
      ctx.beginPath();
      ctx.roundRect(x, -13, 8, 5, 2);
      ctx.roundRect(x, 8, 8, 5, 2);
      ctx.fill();
    }

    const body = ctx.createLinearGradient(0, -12, 0, 12);
    body.addColorStop(0, drifting ? '#c4b5fd' : '#93c5fd');
    body.addColorStop(0.45, drifting ? '#8b5cf6' : '#3b82f6');
    body.addColorStop(1, drifting ? '#5b21b6' : '#1d4ed8');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(13, -9);
    ctx.lineTo(5, -12);
    ctx.lineTo(-12, -10);
    ctx.lineTo(-19, -6);
    ctx.lineTo(-20, 6);
    ctx.lineTo(-12, 10);
    ctx.lineTo(5, 12);
    ctx.lineTo(13, 9);
    ctx.closePath();
    ctx.shadowColor = drifting ? '#a78bfa' : '#60a5fa';
    ctx.shadowBlur = drifting ? 16 : 8;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.58)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#bfe8f7';
    ctx.beginPath();
    ctx.moveTo(8, -7);
    ctx.lineTo(13, -4);
    ctx.lineTo(13, 4);
    ctx.lineTo(8, 7);
    ctx.lineTo(2, 6);
    ctx.lineTo(2, -6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#20344b';
    ctx.fillRect(-12, -7, 9, 14);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(16, -6, 3, 4);
    ctx.fillRect(16, 2, 3, 4);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(-19, -5, 3, 3);
    ctx.fillRect(-19, 2, 3, 3);
    ctx.restore();
  }

  _drawHud() {
    const { ctx } = this;
    ctx.save();
    ctx.fillStyle = 'rgba(8,13,22,0.76)';
    ctx.beginPath();
    ctx.roundRect(14, 13, 160, 55, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(226,232,240,0.14)';
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '800 12px system-ui, sans-serif';
    ctx.fillText(`TOUR ${String(this.lap + 1).padStart(2, '0')}`, 26, 34);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 10px system-ui, sans-serif';
    ctx.fillText(`CHECKPOINT ${this.nextCheckpoint + 1} / 4`, 26, 52);

    const speed = Math.round(Math.hypot(this.car.forwardSpeed, this.car.lateralSpeed) * 22);
    ctx.fillStyle = 'rgba(8,13,22,0.76)';
    ctx.beginPath();
    ctx.roundRect(this.width - 112, 13, 98, 55, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(226,232,240,0.14)';
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#a7f3d0';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(String(speed), this.width - 63, 38);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 9px system-ui, sans-serif';
    ctx.fillText('KM/H', this.width - 63, 54);

    if (this.driftDuration > 0) {
      ctx.fillStyle = 'rgba(91,33,182,0.86)';
      ctx.beginPath();
      ctx.roundRect(this.width / 2 - 48, 14, 96, 27, 13);
      ctx.fill();
      ctx.fillStyle = '#f5f3ff';
      ctx.font = '800 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`DRIFT  ×${this.driftMultiplier}`, this.width / 2, 32);
    }

    if (this.eventTimer > 0 && this.eventMessage) {
      ctx.globalAlpha = Math.min(1, this.eventTimer / 24);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.eventMessage, this.width / 2, this.height - 14);
    }
    if (this.offTrackFrames > 0) {
      ctx.fillStyle = '#fca5a5';
      ctx.font = '900 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HORS PISTE', this.width / 2, 91);
    }
    ctx.restore();
  }

  _draw() {
    this._drawTrack();
    this._drawTireMarks();
    this._drawSmoke();
    this._drawCheckpoints();
    this._drawCar();
    this._drawHud();
  }
}
