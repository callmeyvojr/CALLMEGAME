import { Canvas2DGame } from '@core/Canvas2DGame.js';

const BUBBLE_COLORS = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B'];
const GRID_COLUMNS = 15;
const GRID_LEFT = 50;
const GRID_TOP = 44;
const GRID_STEP_X = 36;
const GRID_STEP_Y = 31.2;
const BUBBLE_RADIUS = 18;

export default class CallmeBubble extends Canvas2DGame {
  constructor(opts) {
    super({ ...opts, width: 640, height: 480 });
    this.canvas.style.touchAction = 'none';
  }

  onStart() {
    this.angle = -Math.PI / 2;
    this.currentColor = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
    this.nextColor = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
    this.projectile = null;
    this.particles = [];
    this.tick = 0;
    this.stars = Array.from({ length: 64 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: 0.6 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2
    }));
    this.bubbles = [];
    this.bubbleGrid = new Map();
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < GRID_COLUMNS; c++) {
        this._addBubble(r, c, BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)]);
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
    this.canvas.addEventListener('pointermove', onMove);
    this.canvas.addEventListener('click', onClick);
    this.registerCleanup(() => {
      this.canvas.removeEventListener('pointermove', onMove);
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
      r: BUBBLE_RADIUS,
      color: this.currentColor,
      trail: []
    };
    this.currentColor = this.nextColor;
    this.nextColor = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
    this.sound?.play('click');
  }

  onTouchAction(action, pressed) {
    if (!pressed) return;
    if (action === 'left') this.angle = Math.max(-Math.PI + 0.2, this.angle - 0.14);
    if (action === 'right') this.angle = Math.min(-0.2, this.angle + 0.14);
    if (action === 'fire') this._fire();
  }

  _cellKey(row, col) {
    return `${row}:${col}`;
  }

  _cellPosition(row, col) {
    return {
      x: GRID_LEFT + col * GRID_STEP_X + (row % 2) * (GRID_STEP_X / 2),
      y: GRID_TOP + row * GRID_STEP_Y
    };
  }

  _addBubble(row, col, color) {
    const position = this._cellPosition(row, col);
    const bubble = { ...position, row, col, r: BUBBLE_RADIUS, color };
    this.bubbles.push(bubble);
    this.bubbleGrid.set(this._cellKey(row, col), bubble);
    return bubble;
  }

  _neighborCells(row, col) {
    const diagonalOffset = row % 2 === 0 ? -1 : 1;
    return [
      [row, col - 1],
      [row, col + 1],
      [row - 1, col],
      [row - 1, col + diagonalOffset],
      [row + 1, col],
      [row + 1, col + diagonalOffset]
    ].filter(([neighborRow, neighborCol]) =>
      neighborRow >= 0 && neighborCol >= 0 && neighborCol < GRID_COLUMNS
    );
  }

  _findPlacement(x, y) {
    const maxRow = Math.floor((this.height - 80 - GRID_TOP) / GRID_STEP_Y);
    let bestCell = null;
    let bestDistance = Infinity;

    for (let row = 0; row <= maxRow; row++) {
      for (let col = 0; col < GRID_COLUMNS; col++) {
        if (this.bubbleGrid.has(this._cellKey(row, col))) continue;
        const isConnected = row === 0 || this._neighborCells(row, col)
          .some(([neighborRow, neighborCol]) => this.bubbleGrid.has(this._cellKey(neighborRow, neighborCol)));
        if (!isConnected) continue;

        const position = this._cellPosition(row, col);
        const distance = Math.hypot(position.x - x, position.y - y);
        if (distance < bestDistance) {
          bestCell = { row, col };
          bestDistance = distance;
        }
      }
    }

    return bestCell;
  }

  _findColorGroup(startBubble) {
    const group = [];
    const visited = new Set([this._cellKey(startBubble.row, startBubble.col)]);
    const queue = [startBubble];

    while (queue.length) {
      const bubble = queue.shift();
      group.push(bubble);
      for (const [row, col] of this._neighborCells(bubble.row, bubble.col)) {
        const key = this._cellKey(row, col);
        const neighbor = this.bubbleGrid.get(key);
        if (!visited.has(key) && neighbor?.color === startBubble.color) {
          visited.add(key);
          queue.push(neighbor);
        }
      }
    }

    return group;
  }

  _removeFloatingBubbles() {
    const connected = new Set();
    const queue = this.bubbles.filter((bubble) => bubble.row === 0);

    while (queue.length) {
      const bubble = queue.shift();
      const key = this._cellKey(bubble.row, bubble.col);
      if (connected.has(key)) continue;
      connected.add(key);
      for (const [row, col] of this._neighborCells(bubble.row, bubble.col)) {
        const neighbor = this.bubbleGrid.get(this._cellKey(row, col));
        if (neighbor) queue.push(neighbor);
      }
    }

    const floating = this.bubbles.filter(
      (bubble) => !connected.has(this._cellKey(bubble.row, bubble.col))
    );
    if (floating.length) {
      const floatingKeys = new Set(floating.map((bubble) => this._cellKey(bubble.row, bubble.col)));
      this.bubbles = this.bubbles.filter(
        (bubble) => !floatingKeys.has(this._cellKey(bubble.row, bubble.col))
      );
      floating.forEach((bubble) => {
        this.bubbleGrid.delete(this._cellKey(bubble.row, bubble.col));
        this._burst(bubble.x, bubble.y, bubble.color, 6);
      });
    }

    return floating.length;
  }

  _resolveProjectile() {
    const projectile = this.projectile;
    const cell = this._findPlacement(projectile.x, projectile.y);
    this.projectile = null;
    if (!cell) {
      this.triggerGameOver();
      return;
    }

    const placed = this._addBubble(cell.row, cell.col, projectile.color);
    const group = this._findColorGroup(placed);
    if (group.length < 3) {
      this._burst(placed.x, placed.y, placed.color, 5);
      return;
    }

    const removedKeys = new Set(group.map((bubble) => this._cellKey(bubble.row, bubble.col)));
    this.bubbles = this.bubbles.filter(
      (bubble) => !removedKeys.has(this._cellKey(bubble.row, bubble.col))
    );
    group.forEach((bubble) => {
      this.bubbleGrid.delete(this._cellKey(bubble.row, bubble.col));
      this._burst(bubble.x, bubble.y, bubble.color);
    });

    const floatingCount = this._removeFloatingBubbles();
    this.sound?.play('point');
    this.addScore(group.length * 15 + floatingCount * 10);
  }

  _update() {
    this.tick += 1;
    if (this.projectile) {
      this.projectile.trail.unshift({ x: this.projectile.x, y: this.projectile.y });
      this.projectile.trail.length = Math.min(this.projectile.trail.length, 7);
      this.projectile.x += this.projectile.vx;
      this.projectile.y += this.projectile.vy;
      if (this.projectile.x - this.projectile.r < 0 || this.projectile.x + this.projectile.r > this.width) {
        this.projectile.x = Math.max(
          this.projectile.r,
          Math.min(this.width - this.projectile.r, this.projectile.x)
        );
        this.projectile.vx *= -1;
      }

      const hitCeiling = this.projectile.y - this.projectile.r <= GRID_TOP - BUBBLE_RADIUS;
      const hitBubble = this.bubbles.some(
        (bubble) => {
          const dx = bubble.x - this.projectile.x;
          const dy = bubble.y - this.projectile.y;
          const collisionRadius = bubble.r + this.projectile.r;
          return dx * dx + dy * dy < collisionRadius * collisionRadius;
        }
      );
      if (hitCeiling || hitBubble) this._resolveProjectile();
    }

    this.particles = this.particles.filter((particle) => particle.life > 0);
    this.particles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.035;
      particle.life -= 0.035;
    });

    if (this.bubbles.some((b) => b.y > this.height - 80)) {
      return this.triggerGameOver();
    }
    this._draw();
  }

  _burst(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = 0.8 + Math.random() * 2.2;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.7 + Math.random() * 0.3,
        color
      });
    }
  }

  _lighter(hex, amount) {
    const value = Number.parseInt(hex.slice(1), 16);
    const channel = (shift) => Math.min(255, ((value >> shift) & 255) + amount);
    return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
  }

  _darker(hex, amount) {
    const value = Number.parseInt(hex.slice(1), 16);
    const channel = (shift) => Math.max(0, ((value >> shift) & 255) - amount);
    return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
  }

  _drawBubble(bubble) {
    const { ctx } = this;
    const gradient = ctx.createRadialGradient(
      bubble.x - bubble.r * 0.36,
      bubble.y - bubble.r * 0.42,
      1,
      bubble.x,
      bubble.y,
      bubble.r
    );
    gradient.addColorStop(0, this._lighter(bubble.color, 100));
    gradient.addColorStop(0.25, bubble.color);
    gradient.addColorStop(0.82, bubble.color);
    gradient.addColorStop(1, this._darker(bubble.color, 58));

    ctx.save();
    ctx.shadowColor = `${bubble.color}99`;
    ctx.shadowBlur = 9;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(bubble.x, bubble.y, bubble.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.beginPath();
    ctx.ellipse(
      bubble.x - bubble.r * 0.32,
      bubble.y - bubble.r * 0.42,
      bubble.r * 0.24,
      bubble.r * 0.13,
      -0.55,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(bubble.x + bubble.r * 0.42, bubble.y + bubble.r * 0.4, bubble.r * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawAim(ox, oy) {
    const { ctx } = this;
    let x = ox;
    let y = oy - 28;
    let vx = Math.cos(this.angle);
    let vy = Math.sin(this.angle);

    ctx.save();
    for (let i = 0; i < 180; i++) {
      x += vx * 4;
      y += vy * 4;
      if (x < 18 || x > this.width - 18) {
        vx *= -1;
        x = Math.max(18, Math.min(this.width - 18, x));
      }
      if (y < GRID_TOP - BUBBLE_RADIUS || y > this.height - 90) break;
      const collision = this.bubbles.some(
        (bubble) => {
          const dx = bubble.x - x;
          const dy = bubble.y - y;
          const collisionRadius = bubble.r + BUBBLE_RADIUS;
          return dx * dx + dy * dy < collisionRadius * collisionRadius;
        }
      );
      if (collision) break;
      if (i % 4 === 0) {
        const dot = i / 4;
        ctx.globalAlpha = 0.52 * (1 - dot / 45);
        ctx.fillStyle = '#E0E7FF';
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1.5, 3.2 - dot * 0.11), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawLauncher(ox, oy) {
    const { ctx } = this;
    const aura = ctx.createRadialGradient(ox, oy - 8, 4, ox, oy - 8, 92);
    aura.addColorStop(0, 'rgba(129,140,248,0.19)');
    aura.addColorStop(1, 'rgba(129,140,248,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(ox - 92, oy - 100, 184, 100);

    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(this.angle + Math.PI / 2);

    const barrel = ctx.createLinearGradient(-11, 0, 11, 0);
    barrel.addColorStop(0, '#334155');
    barrel.addColorStop(0.28, '#CBD5E1');
    barrel.addColorStop(0.56, '#64748B');
    barrel.addColorStop(1, '#1E293B');
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.roundRect(-13, -43, 26, 46, 10);
    ctx.fill();
    ctx.fillStyle = barrel;
    ctx.beginPath();
    ctx.roundRect(-10, -45, 20, 45, 9);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.roundRect(-5, -39, 3, 29, 2);
    ctx.fill();
    ctx.restore();

    const base = ctx.createLinearGradient(ox - 42, oy - 10, ox + 42, oy + 25);
    base.addColorStop(0, '#A78BFA');
    base.addColorStop(0.45, '#6366F1');
    base.addColorStop(1, '#312E81');
    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    ctx.beginPath();
    ctx.ellipse(ox, oy + 11, 43, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.roundRect(ox - 39, oy - 9, 78, 28, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(224,231,255,0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  _draw() {
    const { ctx } = this;
    const background = ctx.createLinearGradient(0, 0, 0, this.height);
    background.addColorStop(0, '#11152F');
    background.addColorStop(0.62, '#171B3B');
    background.addColorStop(1, '#090D1B');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, this.width, this.height);

    const glow = ctx.createRadialGradient(320, 176, 12, 320, 176, 380);
    glow.addColorStop(0, 'rgba(99,102,241,0.17)');
    glow.addColorStop(1, 'rgba(30,41,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, this.width, this.height);

    const fieldEdge = ctx.createLinearGradient(18, 0, this.width - 18, 0);
    fieldEdge.addColorStop(0, 'rgba(129,140,248,0.08)');
    fieldEdge.addColorStop(0.5, 'rgba(196,181,253,0.34)');
    fieldEdge.addColorStop(1, 'rgba(129,140,248,0.08)');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(14, 33, this.width - 28, this.height - 111, 22);
    ctx.fillStyle = 'rgba(7,11,28,0.19)';
    ctx.fill();
    ctx.strokeStyle = fieldEdge;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    this.stars.forEach((star) => {
      ctx.globalAlpha = 0.36 + (Math.sin(this.tick * 0.04 + star.phase) + 1) * 0.25;
      ctx.fillStyle = star.r > 1.4 ? '#C4B5FD' : '#E0F2FE';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    const badge = ctx.createLinearGradient(this.width / 2 - 62, 0, this.width / 2 + 62, 0);
    badge.addColorStop(0, 'rgba(49,46,129,0.82)');
    badge.addColorStop(0.5, 'rgba(79,70,169,0.9)');
    badge.addColorStop(1, 'rgba(49,46,129,0.82)');
    ctx.fillStyle = badge;
    ctx.beginPath();
    ctx.roundRect(this.width / 2 - 62, 4, 124, 20, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(196,181,253,0.32)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#F1F5F9';
    ctx.font = '800 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BUBBLE POP', this.width / 2, 18);

    for (const b of this.bubbles) {
      this._drawBubble(b);
    }

    const ox = this.width / 2, oy = this.height - 36;
    const dangerY = this.height - 80;
    const danger = ctx.createLinearGradient(22, dangerY, this.width - 22, dangerY);
    danger.addColorStop(0, 'rgba(251,113,133,0)');
    danger.addColorStop(0.5, 'rgba(251,113,133,0.65)');
    danger.addColorStop(1, 'rgba(251,113,133,0)');
    ctx.strokeStyle = danger;
    ctx.setLineDash([5, 8]);
    ctx.beginPath();
    ctx.moveTo(22, dangerY);
    ctx.lineTo(this.width - 22, dangerY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(251,113,133,0.62)';
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.fillText('LIMITE', this.width - 24, dangerY - 7);

    this._drawAim(ox, oy);
    this._drawLauncher(ox, oy);

    this.particles.forEach((particle) => {
      ctx.globalAlpha = particle.life;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, 2 + particle.life * 2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    if (this.projectile) {
      this.projectile.trail.forEach((point, index) => {
        ctx.globalAlpha = (1 - index / this.projectile.trail.length) * 0.3;
        this._drawBubble({ ...this.projectile, x: point.x, y: point.y, r: this.projectile.r * (1 - index * 0.055) });
      });
      ctx.globalAlpha = 1;
      this._drawBubble(this.projectile);
      this._drawBubble({ x: ox, y: oy, r: 14, color: this.currentColor });
    } else {
      this._drawBubble({ x: ox, y: oy, r: 18, color: this.currentColor });
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(226,232,240,0.7)';
    ctx.font = '700 9px system-ui, sans-serif';
    ctx.fillText('SUIVANTE', ox + 67, oy - 18);
    this._drawBubble({ x: ox + 67, y: oy + 2, r: 10, color: this.nextColor });
  }
}
