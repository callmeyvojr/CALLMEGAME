import { Canvas2DGame } from '@core/Canvas2DGame.js';

export default class CallmeDrift extends Canvas2DGame {
  constructor(opts) {
    super({ ...opts, width: 640, height: 480 });
  }

  onStart() {
    this.car = { x: this.width / 2, y: this.height * 0.72, angle: -Math.PI / 2, vx: 0, vy: 0 };
    this.keys = {};
    this._spawnGate();
    this.requestAnimFrame(() => this._update());
  }

  _spawnGate() {
    this.gate = {
      x: 90 + Math.random() * (this.width - 180),
      y: 70 + Math.random() * (this.height - 200),
      r: 34
    };
  }

  onKeyDown(e) { this.keys[e.key.toLowerCase()] = true; }
  onKeyUp(e) { this.keys[e.key.toLowerCase()] = false; }

  onTouchAction(action, pressed) {
    this.keys[`touch_${action}`] = pressed;
  }

  _update() {
    const up = this.keys['arrowup'] || this.keys['w'] || this.keys['z'] || this.keys['touch_up'];
    const left = this.keys['arrowleft'] || this.keys['a'] || this.keys['q'] || this.keys['touch_left'];
    const right = this.keys['arrowright'] || this.keys['d'] || this.keys['touch_right'];
    const drift = this.keys[' '] || this.keys['touch_drift'];

    const turnSpeed = drift ? 0.075 : 0.05;
    if (left) this.car.angle -= turnSpeed;
    if (right) this.car.angle += turnSpeed;

    if (up) {
      this.car.vx += Math.cos(this.car.angle) * 0.28;
      this.car.vy += Math.sin(this.car.angle) * 0.28;
    }

    const damping = drift ? 0.965 : 0.93;
    this.car.vx *= damping;
    this.car.vy *= damping;

    this.car.x += this.car.vx;
    this.car.y += this.car.vy;

    const speed = Math.hypot(this.car.vx, this.car.vy);
    if (drift && speed > 2.2) {
      this.addScore(1);
    }

    if (this.car.x < 18 || this.car.x > this.width - 18 || this.car.y < 18 || this.car.y > this.height - 18) {
      return this.triggerGameOver();
    }

    if (Math.hypot(this.car.x - this.gate.x, this.car.y - this.gate.y) < this.gate.r + 14) {
      this.sound?.play('point');
      this.addScore(25);
      this._spawnGate();
    }

    this._draw();
  }

  _draw() {
    this.clearScreen('#0B0D12');
    this.ctx.strokeStyle = '#8B5CF6';
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.arc(this.gate.x, this.gate.y, this.gate.r, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.save();
    this.ctx.translate(this.car.x, this.car.y);
    this.ctx.rotate(this.car.angle);
    this.ctx.fillStyle = '#3B82F6';
    this.ctx.fillRect(-16, -10, 32, 20);
    this.ctx.fillStyle = '#F8FAFC';
    this.ctx.fillRect(8, -7, 6, 14);
    this.ctx.restore();
  }
}
