import { Canvas2DGame } from '@core/Canvas2DGame.js';

export default class CallmePong extends Canvas2DGame {
  constructor(opts) {
    super({ ...opts, width: 640, height: 480 });
  }

  onStart() {
    this.padH = 84;
    this.padW = 12;
    this.playerY = this.height / 2 - this.padH / 2;
    this.aiY = this.height / 2 - this.padH / 2;
    this.keys = {};
    this._resetBall(1);

    const onMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const relY = ((clientY - rect.top) / rect.height) * this.height;
      this.playerY = Math.max(0, Math.min(this.height - this.padH, relY - this.padH / 2));
    };

    this.canvas.addEventListener('mousemove', onMove);
    this.canvas.addEventListener('touchmove', onMove, { passive: true });
    this.registerCleanup(() => {
      this.canvas.removeEventListener('mousemove', onMove);
      this.canvas.removeEventListener('touchmove', onMove);
    });

    this.requestAnimFrame(() => this._update());
  }

  _resetBall(dir) {
    this.ball = { x: this.width / 2, y: this.height / 2, r: 8, vx: 5.2 * dir, vy: (Math.random() * 4 - 2) };
  }

  onKeyDown(e) { this.keys[e.key.toLowerCase()] = true; }
  onKeyUp(e) { this.keys[e.key.toLowerCase()] = false; }

  onTouchAction(action, pressed) {
    if (action === 'up') this.keys['arrowup'] = pressed;
    if (action === 'down') this.keys['arrowdown'] = pressed;
  }

  _update() {
    if (this.keys['arrowup'] || this.keys['w'] || this.keys['z']) this.playerY -= 6.5;
    if (this.keys['arrowdown'] || this.keys['s']) this.playerY += 6.5;
    this.playerY = Math.max(0, Math.min(this.height - this.padH, this.playerY));

    const aiCenter = this.aiY + this.padH / 2;
    if (aiCenter < this.ball.y - 8) this.aiY += 4.3;
    else if (aiCenter > this.ball.y + 8) this.aiY -= 4.3;
    this.aiY = Math.max(0, Math.min(this.height - this.padH, this.aiY));

    this.ball.x += this.ball.vx;
    this.ball.y += this.ball.vy;

    if (this.ball.y - this.ball.r < 0 || this.ball.y + this.ball.r > this.height) {
      this.ball.vy *= -1;
      this.sound?.play('hit');
    }

    if (this.ball.x - this.ball.r < 28 && this.ball.y > this.playerY && this.ball.y < this.playerY + this.padH) {
      this.ball.vx = Math.abs(this.ball.vx) * 1.04;
      this.ball.vy += ((this.ball.y - (this.playerY + this.padH / 2)) / (this.padH / 2)) * 3.5;
      this.sound?.play('hit');
    }

    if (this.ball.x + this.ball.r > this.width - 28 && this.ball.y > this.aiY && this.ball.y < this.aiY + this.padH) {
      this.ball.vx = -Math.abs(this.ball.vx) * 1.04;
      this.sound?.play('hit');
    }

    if (this.ball.x < 0) {
      return this.triggerGameOver();
    }
    if (this.ball.x > this.width) {
      this.sound?.play('point');
      this.addScore(10);
      this._resetBall(-1);
    }

    this._draw();
  }

  _draw() {
    this.clearScreen('#0B0D12');
    this.ctx.setLineDash([6, 6]);
    this.ctx.strokeStyle = '#252B38';
    this.ctx.beginPath();
    this.ctx.moveTo(this.width / 2, 0);
    this.ctx.lineTo(this.width / 2, this.height);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    this.ctx.fillStyle = '#3B82F6';
    this.ctx.fillRect(16, this.playerY, this.padW, this.padH);
    this.ctx.fillStyle = '#8B5CF6';
    this.ctx.fillRect(this.width - 28, this.aiY, this.padW, this.padH);

    this.ctx.fillStyle = '#F8FAFC';
    this.ctx.beginPath();
    this.ctx.arc(this.ball.x, this.ball.y, this.ball.r, 0, Math.PI * 2);
    this.ctx.fill();
  }
}
