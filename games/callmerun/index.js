import { Canvas2DGame } from '@core/Canvas2DGame.js';

export default class CallmeRun extends Canvas2DGame {
  constructor(opts) {
    super({ ...opts, width: 640, height: 480 });
  }

  onStart() {
    this.groundY = this.height - 70;
    this.runner = { x: 90, y: this.groundY - 34, w: 30, h: 34, vy: 0, grounded: true };
    this.obstacles = [];
    this.timer = 0;
    this.speed = 5.5;
    this.requestAnimFrame(() => this._update());
  }

  _jump() {
    if (this.runner.grounded) {
      this.runner.vy = -11.5;
      this.runner.grounded = false;
      this.sound?.play('click');
    }
  }

  onKeyDown(e) {
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key.toLowerCase() === 'w' || e.key.toLowerCase() === 'z') {
      this._jump();
    }
  }

  onTouchAction(action, pressed) {
    if (pressed && action === 'jump') this._jump();
  }

  _update() {
    this.timer += 1;
    this.speed = Math.min(11, 5.5 + this.timer * 0.0025);
    if (this.timer % 12 === 0) this.addScore(1);

    this.runner.vy += 0.55;
    this.runner.y += this.runner.vy;
    if (this.runner.y >= this.groundY - this.runner.h) {
      this.runner.y = this.groundY - this.runner.h;
      this.runner.vy = 0;
      this.runner.grounded = true;
    }

    if (this.timer % 85 === 0) {
      const h = 28 + Math.random() * 24;
      this.obstacles.push({ x: this.width, y: this.groundY - h, w: 26, h });
    }

    for (const ob of this.obstacles) {
      ob.x -= this.speed;
      const hit =
        this.runner.x + this.runner.w - 4 > ob.x &&
        this.runner.x + 4 < ob.x + ob.w &&
        this.runner.y + this.runner.h - 4 > ob.y;
      if (hit) return this.triggerGameOver();
    }

    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -20);
    this._draw();
  }

  _draw() {
    this.clearScreen('#0B0D12');
    this.ctx.fillStyle = '#252B38';
    this.ctx.fillRect(0, this.groundY, this.width, 4);

    this.ctx.fillStyle = '#3B82F6';
    this.ctx.fillRect(this.runner.x, this.runner.y, this.runner.w, this.runner.h);

    this.ctx.fillStyle = '#EF4444';
    for (const ob of this.obstacles) {
      this.ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
    }
  }
}
