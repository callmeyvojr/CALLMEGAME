import { Canvas2DGame } from '@core/Canvas2DGame.js';

export default class CallmeBreakout extends Canvas2DGame {
  constructor(opts) {
    super({ ...opts, width: 640, height: 480 });
  }

  onStart() {
    this.padW = 96;
    this.padH = 14;
    this.padX = this.width / 2 - this.padW / 2;
    this.keys = {};
    this._resetBall();
    this._buildBricks();
    this.requestAnimFrame(() => this._update());
  }

  _resetBall() {
    this.ball = { x: this.width / 2, y: this.height - 50, r: 8, vx: 4.5, vy: -4.5 };
  }

  _buildBricks() {
    const colors = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B'];
    this.bricks = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        this.bricks.push({
          x: 24 + c * 75,
          y: 36 + r * 28,
          w: 66,
          h: 18,
          color: colors[r % colors.length],
          alive: true
        });
      }
    }
  }

  onKeyDown(e) { this.keys[e.key.toLowerCase()] = true; }
  onKeyUp(e) { this.keys[e.key.toLowerCase()] = false; }

  onTouchAction(action, pressed) {
    if (action === 'left') this.keys['arrowleft'] = pressed;
    if (action === 'right') this.keys['arrowright'] = pressed;
  }

  _update() {
    if (this.keys['arrowleft'] || this.keys['a'] || this.keys['q']) this.padX -= 7;
    if (this.keys['arrowright'] || this.keys['d']) this.padX += 7;
    this.padX = Math.max(0, Math.min(this.width - this.padW, this.padX));

    this.ball.x += this.ball.vx;
    this.ball.y += this.ball.vy;

    if (this.ball.x - this.ball.r < 0 || this.ball.x + this.ball.r > this.width) this.ball.vx *= -1;
    if (this.ball.y - this.ball.r < 0) this.ball.vy *= -1;

    const padY = this.height - 32;
    if (
      this.ball.vy > 0 &&
      this.ball.y + this.ball.r >= padY &&
      this.ball.y - this.ball.r <= padY + this.padH &&
      this.ball.x >= this.padX &&
      this.ball.x <= this.padX + this.padW
    ) {
      this.ball.vy = -Math.abs(this.ball.vy);
      this.sound?.play('hit');
    }

    for (const b of this.bricks) {
      if (!b.alive) continue;
      if (
        this.ball.x + this.ball.r > b.x &&
        this.ball.x - this.ball.r < b.x + b.w &&
        this.ball.y + this.ball.r > b.y &&
        this.ball.y - this.ball.r < b.y + b.h
      ) {
        b.alive = false;
        this.ball.vy *= -1;
        this.sound?.play('point');
        this.addScore(15);
        break;
      }
    }

    if (this.bricks.every((b) => !b.alive)) {
      this.addScore(100);
      this._buildBricks();
      this._resetBall();
    }

    if (this.ball.y - this.ball.r > this.height) {
      return this.triggerGameOver();
    }

    this._draw();
  }

  _draw() {
    this.clearScreen('#0B0D12');
    for (const b of this.bricks) {
      if (!b.alive) continue;
      this.ctx.fillStyle = b.color;
      this.ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    this.ctx.fillStyle = '#F8FAFC';
    this.ctx.fillRect(this.padX, this.height - 32, this.padW, this.padH);
    this.ctx.fillStyle = '#8B5CF6';
    this.ctx.beginPath();
    this.ctx.arc(this.ball.x, this.ball.y, this.ball.r, 0, Math.PI * 2);
    this.ctx.fill();
  }
}
