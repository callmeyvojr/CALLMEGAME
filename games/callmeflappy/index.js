import { Canvas2DGame } from '@core/Canvas2DGame.js';

export default class CallmeFlappy extends Canvas2DGame {
  constructor(opts) {
    super({ ...opts, width: 640, height: 480 });
  }

  onStart() {
    this.bird = { x: 140, y: this.height / 2, vy: 0, r: 15 };
    this.pipes = [];
    this.frameCount = 0;
    this._flap();
    this.requestAnimFrame(() => this._update());
  }

  _flap() {
    this.bird.vy = -7.2;
    this.sound?.play('click');
  }

  onKeyDown(e) {
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key.toLowerCase() === 'w' || e.key.toLowerCase() === 'z') {
      this._flap();
    }
  }

  onTouchAction(action, pressed) {
    if (pressed && action === 'jump') this._flap();
  }

  _update() {
    this.frameCount += 1;
    this.bird.vy += 0.38;
    this.bird.y += this.bird.vy;

    if (this.frameCount % 105 === 0) {
      const gap = 136;
      const topH = 60 + Math.random() * (this.height - gap - 130);
      this.pipes.push({ x: this.width, topH, gap, w: 54, passed: false });
    }

    for (const p of this.pipes) {
      p.x -= 3.4;
      if (!p.passed && p.x + p.w < this.bird.x) {
        p.passed = true;
        this.sound?.play('point');
        this.addScore(10);
      }

      const hitX = this.bird.x + this.bird.r > p.x && this.bird.x - this.bird.r < p.x + p.w;
      const hitTop = this.bird.y - this.bird.r < p.topH;
      const hitBot = this.bird.y + this.bird.r > p.topH + p.gap;
      if (hitX && (hitTop || hitBot)) {
        return this.triggerGameOver();
      }
    }

    this.pipes = this.pipes.filter((p) => p.x + p.w > -20);

    if (this.bird.y + this.bird.r > this.height || this.bird.y - this.bird.r < 0) {
      return this.triggerGameOver();
    }

    this._draw();
  }

  _draw() {
    this.clearScreen('#0B0D12');
    this.ctx.fillStyle = '#3B82F6';
    for (const p of this.pipes) {
      this.ctx.fillRect(p.x, 0, p.w, p.topH);
      this.ctx.fillRect(p.x, p.topH + p.gap, p.w, this.height - (p.topH + p.gap));
    }
    this.ctx.fillStyle = '#8B5CF6';
    this.ctx.beginPath();
    this.ctx.arc(this.bird.x, this.bird.y, this.bird.r, 0, Math.PI * 2);
    this.ctx.fill();
  }
}
