import { Canvas2DGame } from '@core/Canvas2DGame.js';

const BUBBLE_COLORS = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B'];

export default class CallmeBubble extends Canvas2DGame {
  constructor(opts) {
    super({ ...opts, width: 640, height: 480 });
  }

  onStart() {
    this.angle = -Math.PI / 2;
    this.currentColor = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
    this.projectile = null;
    this.bubbles = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 12; c++) {
        this.bubbles.push({
          x: 70 + c * 44,
          y: 44 + r * 40,
          r: 18,
          color: BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)]
        });
      }
    }

    const onMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * this.width;
      const py = ((e.clientY - rect.top) / rect.height) * this.height;
      const ox = this.width / 2, oy = this.height - 36;
      this.angle = Math.max(-Math.PI + 0.2, Math.min(-0.2, Math.atan2(py - oy, px - ox)));
    };

    const onClick = () => this._fire();
    this.canvas.addEventListener('mousemove', onMove);
    this.canvas.addEventListener('click', onClick);
    this.registerCleanup(() => {
      this.canvas.removeEventListener('mousemove', onMove);
      this.canvas.removeEventListener('click', onClick);
    });

    this.requestAnimFrame(() => this._update());
  }

  _fire() {
    if (this.projectile) return;
    this.projectile = {
      x: this.width / 2,
      y: this.height - 36,
      vx: Math.cos(this.angle) * 9,
      vy: Math.sin(this.angle) * 9,
      r: 18,
      color: this.currentColor
    };
    this.currentColor = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
    this.sound?.play('click');
  }

  onTouchAction(action, pressed) {
    if (!pressed) return;
    if (action === 'left') this.angle = Math.max(-Math.PI + 0.2, this.angle - 0.14);
    if (action === 'right') this.angle = Math.min(-0.2, this.angle + 0.14);
    if (action === 'fire') this._fire();
  }

  _update() {
    if (this.projectile) {
      this.projectile.x += this.projectile.vx;
      this.projectile.y += this.projectile.vy;
      if (this.projectile.x - this.projectile.r < 0 || this.projectile.x + this.projectile.r > this.width) {
        this.projectile.vx *= -1;
      }

      let hit = this.projectile.y - this.projectile.r <= 16;
      for (const b of this.bubbles) {
        if (Math.hypot(b.x - this.projectile.x, b.y - this.projectile.y) < b.r + this.projectile.r - 2) {
          hit = true;
          break;
        }
      }

      if (hit) {
        const sameColor = this.bubbles.filter(
          (b) => b.color === this.projectile.color && Math.hypot(b.x - this.projectile.x, b.y - this.projectile.y) < 56
        );
        if (sameColor.length >= 2) {
          this.bubbles = this.bubbles.filter((b) => !sameColor.includes(b));
          this.sound?.play('point');
          this.addScore((sameColor.length + 1) * 15);
        } else {
          this.bubbles.push({ x: this.projectile.x, y: this.projectile.y, r: 18, color: this.projectile.color });
        }
        this.projectile = null;
      }
    }

    if (this.bubbles.some((b) => b.y > this.height - 80)) {
      return this.triggerGameOver();
    }
    this._draw();
  }

  _draw() {
    this.clearScreen('#0B0D12');
    for (const b of this.bubbles) {
      this.ctx.fillStyle = b.color;
      this.ctx.beginPath();
      this.ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      this.ctx.fill();
    }

    const ox = this.width / 2, oy = this.height - 36;
    this.ctx.strokeStyle = '#94A3B8';
    this.ctx.beginPath();
    this.ctx.moveTo(ox, oy);
    this.ctx.lineTo(ox + Math.cos(this.angle) * 44, oy + Math.sin(this.angle) * 44);
    this.ctx.stroke();

    const active = this.projectile || { x: ox, y: oy, r: 18, color: this.currentColor };
    this.ctx.fillStyle = active.color;
    this.ctx.beginPath();
    this.ctx.arc(active.x, active.y, active.r, 0, Math.PI * 2);
    this.ctx.fill();
  }
}
