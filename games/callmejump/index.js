import { Canvas2DGame } from '@core/Canvas2DGame.js';

export default class CallmeJump extends Canvas2DGame {
  constructor(opts) {
    super({ ...opts, width: 640, height: 480 });
  }

  onStart() {
    this.player = { x: this.width / 2, y: this.height - 80, vy: -9, w: 24, h: 24 };
    this.platforms = [];
    for (let i = 0; i < 8; i++) {
      this.platforms.push({
        x: Math.random() * (this.width - 90),
        y: this.height - 40 - i * 60,
        w: 90,
        h: 12
      });
    }
    this.keys = {};
    this.requestAnimFrame(() => this._update());
  }

  onKeyDown(e) { this.keys[e.key.toLowerCase()] = true; }
  onKeyUp(e) { this.keys[e.key.toLowerCase()] = false; }

  onTouchAction(action, pressed) {
    if (action === 'left') this.keys['arrowleft'] = pressed;
    if (action === 'right') this.keys['arrowright'] = pressed;
  }

  _update() {
    if (this.keys['arrowleft'] || this.keys['a'] || this.keys['q']) this.player.x -= 5.5;
    if (this.keys['arrowright'] || this.keys['d']) this.player.x += 5.5;
    if (this.player.x < -this.player.w) this.player.x = this.width;
    if (this.player.x > this.width) this.player.x = -this.player.w;

    this.player.vy += 0.34;
    this.player.y += this.player.vy;

    if (this.player.vy > 0) {
      for (const p of this.platforms) {
        if (
          this.player.x + this.player.w > p.x &&
          this.player.x < p.x + p.w &&
          this.player.y + this.player.h >= p.y &&
          this.player.y + this.player.h <= p.y + p.h + 8
        ) {
          this.player.vy = -9.5;
          this.sound?.play('click');
          break;
        }
      }
    }

    if (this.player.y < this.height * 0.4) {
      const shift = this.height * 0.4 - this.player.y;
      this.player.y = this.height * 0.4;
      this.addScore(Math.floor(shift));
      for (const p of this.platforms) {
        p.y += shift;
        if (p.y > this.height) {
          p.y = -12;
          p.x = Math.random() * (this.width - p.w);
        }
      }
    }

    if (this.player.y > this.height + 20) {
      return this.triggerGameOver();
    }

    this._draw();
  }

  _draw() {
    this.clearScreen('#0B0D12');
    this.ctx.fillStyle = '#3B82F6';
    for (const p of this.platforms) {
      this.ctx.fillRect(p.x, p.y, p.w, p.h);
    }
    this.ctx.fillStyle = '#22C55E';
    this.ctx.fillRect(this.player.x, this.player.y, this.player.w, this.player.h);
  }
}
