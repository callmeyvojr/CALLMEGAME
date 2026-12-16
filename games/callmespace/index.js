import { Canvas2DGame } from '@core/Canvas2DGame.js';

const ENEMY_COLORS = ['#F472B6', '#A78BFA', '#38BDF8'];

export default class CallmeSpace extends Canvas2DGame {
  constructor(options) {
    super({ ...options, width: 640, height: 480 });
  }

  onStart() {
    this.ship = { x: this.width / 2 - 18, y: this.height - 48, w: 36, h: 26 };
    this.bullets = [];
    this.enemies = [];
    this.keys = {};
    this.tick = 0;
    this.wave = 1;
    this.stars = Array.from({ length: 76 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      radius: 0.6 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2
    }));
    this._buildEnemies();
    this.requestAnimFrame(() => this._update());
  }

  _buildEnemies() {
    this.enemies = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 8; c++) {
        this.enemies.push({
          x: 80 + c * 62,
          y: 58 + r * 42,
          w: 34,
          h: 25,
          row: r,
          phase: c * 0.7 + r,
          alive: true
        });
      }
    }
    this.enemyDir = 1;
  }

  _shoot() {
    if (this.bullets.length >= 8) return;
    this.bullets.push({
      x: this.ship.x + this.ship.w / 2,
      y: this.ship.y - 8,
      w: 4,
      h: 15,
      trail: []
    });
  }

  onKeyDown(event) {
    this.keys[String(event.key || '').toLowerCase()] = true;
  }

  onKeyUp(event) {
    this.keys[String(event.key || '').toLowerCase()] = false;
  }

  onTouchAction(action, pressed) {
    if (action === 'left') this.keys.arrowleft = pressed;
    if (action === 'right') this.keys.arrowright = pressed;
  }

  _update() {
    this.tick += 1;
    const moveLeft = this.keys.arrowleft || this.keys.a || this.keys.q;
    const moveRight = this.keys.arrowright || this.keys.d;
    if (moveLeft) this.ship.x -= 6;
    if (moveRight) this.ship.x += 6;
    this.ship.x = Math.max(12, Math.min(this.width - this.ship.w - 12, this.ship.x));

    const fireRate = Math.max(8, 13 - Math.floor((this.wave - 1) / 2));
    if (this.tick % fireRate === 1) this._shoot();

    for (const bullet of this.bullets) {
      bullet.trail.unshift(bullet.y + bullet.h);
      bullet.trail.length = Math.min(bullet.trail.length, 5);
      bullet.y -= 9;
    }
    this.bullets = this.bullets.filter((bullet) => bullet.y > -20);

    const stepRate = Math.max(9, 24 - (this.wave - 1) * 2);
    if (this.tick % stepRate === 0) {
      let edgeHit = false;
      for (const enemy of this.enemies) {
        if (!enemy.alive) continue;
        enemy.x += this.enemyDir * (14 + Math.min(this.wave - 1, 4));
        if (enemy.x < 12 || enemy.x + enemy.w > this.width - 12) edgeHit = true;
      }
      if (edgeHit) {
        this.enemyDir *= -1;
        for (const enemy of this.enemies) {
          if (!enemy.alive) continue;
          enemy.y += 18;
          if (enemy.y + enemy.h >= this.ship.y) {
            this._draw();
            return this.triggerGameOver();
          }
        }
      }
    }

    for (const bullet of this.bullets) {
      for (const enemy of this.enemies) {
        if (!enemy.alive) continue;
        const hit = bullet.x > enemy.x &&
          bullet.x < enemy.x + enemy.w &&
          bullet.y < enemy.y + enemy.h &&
          bullet.y + bullet.h > enemy.y;
        if (!hit) continue;

        enemy.alive = false;
        bullet.y = -100;
        this.sound?.play('point');
        this.addScore(20);
        break;
      }
    }

    if (this.enemies.every((enemy) => !enemy.alive)) {
      this.wave += 1;
      this.addScore(100);
      this.sound?.play('win');
      this._buildEnemies();
    }

    this._draw();
  }

  _drawBackground() {
    const { ctx } = this;
    const background = ctx.createLinearGradient(0, 0, this.width, this.height);
    background.addColorStop(0, '#080B1B');
    background.addColorStop(0.52, '#111438');
    background.addColorStop(1, '#071827');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, this.width, this.height);

    const nebula = ctx.createRadialGradient(320, 190, 16, 320, 190, 360);
    nebula.addColorStop(0, 'rgba(99,102,241,0.17)');
    nebula.addColorStop(0.55, 'rgba(30,64,175,0.07)');
    nebula.addColorStop(1, 'rgba(8,11,27,0)');
    ctx.fillStyle = nebula;
    ctx.fillRect(0, 0, this.width, this.height);

    this.stars.forEach((star) => {
      const shimmer = 0.35 + (Math.sin(this.tick * 0.035 + star.phase) + 1) * 0.3;
      ctx.globalAlpha = shimmer;
      ctx.fillStyle = star.radius > 1.5 ? '#C4B5FD' : '#E0F2FE';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.strokeStyle = 'rgba(129,140,248,0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, this.height - 22);
    ctx.lineTo(this.width - 20, this.height - 22);
    ctx.stroke();
  }

  _drawShip() {
    const { ctx, ship } = this;
    const centerX = ship.x + ship.w / 2;
    const centerY = ship.y + ship.h / 2;
    const flameLength = 8 + Math.sin(this.tick * 0.45) * 4;

    ctx.save();
    ctx.translate(centerX, centerY);

    ctx.fillStyle = 'rgba(34,211,238,0.8)';
    ctx.shadowColor = '#22D3EE';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(-6, 9);
    ctx.lineTo(0, 9 + flameLength);
    ctx.lineTo(6, 9);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.moveTo(-17, 7);
    ctx.lineTo(-11, -4);
    ctx.lineTo(-5, 6);
    ctx.lineTo(0, 11);
    ctx.lineTo(-13, 12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(17, 7);
    ctx.lineTo(11, -4);
    ctx.lineTo(5, 6);
    ctx.lineTo(0, 11);
    ctx.lineTo(13, 12);
    ctx.closePath();
    ctx.fill();

    const hull = ctx.createLinearGradient(-10, -13, 10, 13);
    hull.addColorStop(0, '#E0F2FE');
    hull.addColorStop(0.32, '#60A5FA');
    hull.addColorStop(1, '#2563EB');
    ctx.fillStyle = hull;
    ctx.shadowColor = 'rgba(96,165,250,0.7)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(10, 7);
    ctx.quadraticCurveTo(0, 14, -10, 7);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#CFFAFE';
    ctx.beginPath();
    ctx.ellipse(0, -1, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(-6, 7, 3, 2);
    ctx.fillRect(3, 7, 3, 2);
    ctx.restore();
  }

  _drawEnemy(enemy) {
    const { ctx } = this;
    const color = ENEMY_COLORS[enemy.row];
    const bob = Math.sin(this.tick * 0.08 + enemy.phase) * 1.7;
    ctx.save();
    ctx.translate(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2 + bob);

    ctx.fillStyle = 'rgba(2,6,23,0.32)';
    ctx.beginPath();
    ctx.ellipse(0, enemy.h * 0.42, enemy.w * 0.48, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    const body = ctx.createLinearGradient(0, -enemy.h / 2, 0, enemy.h / 2);
    body.addColorStop(0, '#FFFFFF');
    body.addColorStop(0.12, color);
    body.addColorStop(1, this._shadeColor(color, -42));
    ctx.fillStyle = body;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.roundRect(-enemy.w / 2, -enemy.h / 2, enemy.w, enemy.h * 0.78, 8);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    ctx.fillRect(-enemy.w / 2 + 5, -enemy.h / 2 + 3, enemy.w - 10, 2);

    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(-6, 0, 3.2, 0, Math.PI * 2);
    ctx.arc(6, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(-6, 0, 1.5, 0, Math.PI * 2);
    ctx.arc(6, 0, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-9, enemy.h * 0.3);
    ctx.lineTo(-12, enemy.h * 0.49);
    ctx.moveTo(0, enemy.h * 0.3);
    ctx.lineTo(0, enemy.h * 0.5);
    ctx.moveTo(9, enemy.h * 0.3);
    ctx.lineTo(12, enemy.h * 0.49);
    ctx.stroke();
    ctx.restore();
  }

  _shadeColor(hex, amount) {
    const value = Number.parseInt(hex.slice(1), 16);
    const adjust = (channel) => Math.max(0, Math.min(255, channel + amount));
    return `rgb(${adjust((value >> 16) & 255)}, ${adjust((value >> 8) & 255)}, ${adjust(value & 255)})`;
  }

  _draw() {
    const { ctx } = this;
    this._drawBackground();

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(224,231,255,0.72)';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillText('VAGUE', 18, 24);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillText(String(this.wave).padStart(2, '0'), 18, 46);

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(224,231,255,0.72)';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillText('ENNEMIS', this.width - 18, 24);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillText(String(this.enemies.filter((enemy) => enemy.alive).length).padStart(2, '0'), this.width - 18, 46);

    this.enemies.forEach((enemy) => {
      if (enemy.alive) this._drawEnemy(enemy);
    });

    this.bullets.forEach((bullet) => {
      bullet.trail.forEach((y, index) => {
        ctx.globalAlpha = (1 - index / bullet.trail.length) * 0.4;
        ctx.fillStyle = '#67E8F9';
        ctx.fillRect(bullet.x - 1, y - index * 2, 2, 4);
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ECFEFF';
      ctx.shadowColor = '#22D3EE';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.roundRect(bullet.x - bullet.w / 2, bullet.y, bullet.w, bullet.h, 3);
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    this._drawShip();
  }
}
