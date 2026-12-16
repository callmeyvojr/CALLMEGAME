import { Canvas2DGame } from '@core/Canvas2DGame.js';

export default class CallmeSpace extends Canvas2DGame {
  constructor(opts) {
    super({ ...opts, width: 640, height: 480 });
  }

  onStart() {
    this.ship = { x: this.width / 2 - 18, y: this.height - 46, w: 36, h: 20 };
    this.bullets = [];
    this.enemies = [];
    this.keys = {};
    this.tick = 0;

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 8; c++) {
        this.enemies.push({ x: 80 + c * 62, y: 40 + r * 38, w: 34, h: 22, alive: true });
      }
    }
    this.enemyDir = 1;
    this.requestAnimFrame(() => this._update());
  }

  _shoot() {
    if (this.bullets.length < 5) {
      this.bullets.push({ x: this.ship.x + this.ship.w / 2 - 2, y: this.ship.y - 8, w: 4, h: 12 });
      this.sound?.play('click');
    }
  }

  onKeyDown(e) {
    this.keys[e.key.toLowerCase()] = true;
    if (e.key === ' ') this._shoot();
  }
  onKeyUp(e) { this.keys[e.key.toLowerCase()] = false; }

  onTouchAction(action, pressed) {
    if (action === 'left') this.keys['arrowleft'] = pressed;
    if (action === 'right') this.keys['arrowright'] = pressed;
    if (action === 'fire' && pressed) this._shoot();
  }

  _update() {
    this.tick += 1;
    if (this.keys['arrowleft'] || this.keys['a'] || this.keys['q']) this.ship.x -= 6;
    if (this.keys['arrowright'] || this.keys['d']) this.ship.x += 6;
    this.ship.x = Math.max(0, Math.min(this.width - this.ship.w, this.ship.x));

    for (const b of this.bullets) b.y -= 8;
    this.bullets = this.bullets.filter((b) => b.y > -16);

    if (this.tick % 24 === 0) {
      let edgeHit = false;
      for (const en of this.enemies) {
        if (!en.alive) continue;
        en.x += this.enemyDir * 14;
        if (en.x < 12 || en.x + en.w > this.width - 12) edgeHit = true;
      }
      if (edgeHit) {
        this.enemyDir *= -1;
        for (const en of this.enemies) {
          if (!en.alive) continue;
          en.y += 18;
          if (en.y + en.h >= this.ship.y) return this.triggerGameOver();
        }
      }
    }

    for (const b of this.bullets) {
      for (const en of this.enemies) {
        if (!en.alive) continue;
        if (b.x < en.x + en.w && b.x + b.w > en.x && b.y < en.y + en.h && b.y + b.h > en.y) {
          en.alive = false;
          b.y = -100;
          this.sound?.play('point');
          this.addScore(20);
        }
      }
    }

    if (this.enemies.every((e) => !e.alive)) {
      this.addScore(100);
      for (const e of this.enemies) { e.alive = true; e.y = 40; }
    }

    this._draw();
  }

  _draw() {
    this.clearScreen('#0B0D12');
    this.ctx.fillStyle = '#3B82F6';
    this.ctx.fillRect(this.ship.x, this.ship.y, this.ship.w, this.ship.h);

    this.ctx.fillStyle = '#F8FAFC';
    for (const b of this.bullets) this.ctx.fillRect(b.x, b.y, b.w, b.h);

    this.ctx.fillStyle = '#8B5CF6';
    for (const en of this.enemies) {
      if (en.alive) this.ctx.fillRect(en.x, en.y, en.w, en.h);
    }
  }
}
