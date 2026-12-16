import { Canvas2DGame } from '@core/Canvas2DGame.js';

const BRICK_COLORS = ['#F97316', '#F59E0B', '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899', '#06B6D4'];

export default class CallmeBreakout extends Canvas2DGame {
  constructor(options) {
    super({ ...options, width: 640, height: 480 });
    this.canvas.style.touchAction = 'none';

    const handlePointerDown = (event) => {
      event.preventDefault();
      this._launchBall();
    };
    const handlePointerMove = (event) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * this.width;
      this.padX = Math.max(0, Math.min(this.width - this.padW, x - this.padW / 2));
    };

    this.canvas.addEventListener('pointerdown', handlePointerDown);
    this.canvas.addEventListener('pointermove', handlePointerMove);
    this.registerCleanup(() => {
      this.canvas.removeEventListener('pointerdown', handlePointerDown);
      this.canvas.removeEventListener('pointermove', handlePointerMove);
    });
  }

  onStart() {
    this.padW = 96;
    this.padH = 14;
    this.padY = this.height - 38;
    this.padX = this.width / 2 - this.padW / 2;
    this.keys = {};
    this.level = 1;
    this.lives = 3;
    this.launched = false;
    this.elapsed = 0;
    this._buildBricks();
    this._resetBall();
    this._draw();
    this.requestAnimFrame(() => this._update());
  }

  _resetBall() {
    this.ball = {
      x: this.padX + this.padW / 2,
      y: this.padY - 9,
      r: 8,
      vx: 0,
      vy: 0,
      trail: []
    };
    this.launched = false;
  }

  _launchBall() {
    if (!this.isRunning || this.isPaused || this.isGameOver || this.launched) return;
    const speed = 5.2 + Math.min((this.level - 1) * 0.35, 2.2);
    this.ball.vx = (Math.random() * 0.7 - 0.35) * speed;
    this.ball.vy = -Math.sqrt(speed * speed - this.ball.vx * this.ball.vx);
    this.launched = true;
    this.sound?.play('click');
  }

  _buildBricks() {
    const rows = Math.min(7, 3 + this.level);
    const columns = 8;
    const brickWidth = 66;
    const brickHeight = 18;
    const gapX = 9;
    const gapY = 9;
    const offsetX = (this.width - columns * brickWidth - (columns - 1) * gapX) / 2;
    this.bricks = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        this.bricks.push({
          x: offsetX + c * (brickWidth + gapX),
          y: 58 + r * (brickHeight + gapY),
          w: brickWidth,
          h: brickHeight,
          color: BRICK_COLORS[(r + this.level - 1) % BRICK_COLORS.length],
          alive: true
        });
      }
    }
  }

  onKeyDown(event) {
    const key = String(event.key || '').toLowerCase();
    if ([' ', 'arrowup', 'w', 'z'].includes(key)) {
      event.preventDefault();
      this._launchBall();
    }
    this.keys[key] = true;
  }

  onKeyUp(event) {
    this.keys[String(event.key || '').toLowerCase()] = false;
  }

  onTouchAction(action, pressed) {
    if (action === 'left') this.keys.arrowleft = pressed;
    if (action === 'right') this.keys.arrowright = pressed;
  }

  _update() {
    this.elapsed += 1;
    if (this.keys.arrowleft || this.keys.a || this.keys.q) this.padX -= 7;
    if (this.keys.arrowright || this.keys.d) this.padX += 7;
    this.padX = Math.max(0, Math.min(this.width - this.padW, this.padX));

    if (!this.launched) {
      this.ball.x = this.padX + this.padW / 2;
      this.ball.y = this.padY - this.ball.r - 1;
      this._draw();
      return;
    }

    this.ball.trail.unshift({ x: this.ball.x, y: this.ball.y });
    this.ball.trail.length = Math.min(this.ball.trail.length, 6);
    const previousX = this.ball.x;
    const previousY = this.ball.y;
    this.ball.x += this.ball.vx;
    this.ball.y += this.ball.vy;

    if (this.ball.x - this.ball.r < 0) {
      this.ball.x = this.ball.r;
      this.ball.vx = Math.abs(this.ball.vx);
      this.sound?.play('hit');
    } else if (this.ball.x + this.ball.r > this.width) {
      this.ball.x = this.width - this.ball.r;
      this.ball.vx = -Math.abs(this.ball.vx);
      this.sound?.play('hit');
    }
    if (this.ball.y - this.ball.r < 0) {
      this.ball.y = this.ball.r;
      this.ball.vy = Math.abs(this.ball.vy);
      this.sound?.play('hit');
    }

    if (
      this.ball.vy > 0 &&
      previousY + this.ball.r <= this.padY &&
      this.ball.y + this.ball.r >= this.padY &&
      this.ball.x + this.ball.r >= this.padX &&
      this.ball.x - this.ball.r <= this.padX + this.padW
    ) {
      this.ball.y = this.padY - this.ball.r;
      const impact = (this.ball.x - (this.padX + this.padW / 2)) / (this.padW / 2);
      const speed = Math.min(8.5, Math.hypot(this.ball.vx, this.ball.vy) + 0.08);
      const angle = impact * 0.95;
      this.ball.vx = speed * Math.sin(angle);
      this.ball.vy = -speed * Math.cos(angle);
      this.sound?.play('hit');
    }

    for (const brick of this.bricks) {
      if (!brick.alive || !this._hitBrick(brick, previousX, previousY)) continue;
      brick.alive = false;
      this.sound?.play('point');
      this.addScore(15);
      break;
    }

    if (this.bricks.every((brick) => !brick.alive)) {
      this._nextLevel();
    } else if (this.ball.y - this.ball.r > this.height) {
      this.lives -= 1;
      this.sound?.play('hit');
      if (this.lives <= 0) {
        this._draw();
        this.triggerGameOver();
        return;
      }
      this._resetBall();
    }

    this._draw();
  }

  _hitBrick(brick, previousX, previousY) {
    const nearestX = Math.max(brick.x, Math.min(this.ball.x, brick.x + brick.w));
    const nearestY = Math.max(brick.y, Math.min(this.ball.y, brick.y + brick.h));
    const dx = this.ball.x - nearestX;
    const dy = this.ball.y - nearestY;
    if (dx * dx + dy * dy > this.ball.r * this.ball.r) return false;

    const fromSide = previousX + this.ball.r <= brick.x || previousX - this.ball.r >= brick.x + brick.w;
    const fromVertical = previousY + this.ball.r <= brick.y || previousY - this.ball.r >= brick.y + brick.h;
    const hitSide = fromSide && !fromVertical;
    if (hitSide) {
      this.ball.vx *= -1;
      this.ball.x = this.ball.vx > 0 ? brick.x + brick.w + this.ball.r : brick.x - this.ball.r;
    } else {
      this.ball.vy *= -1;
      this.ball.y = this.ball.vy > 0 ? brick.y + brick.h + this.ball.r : brick.y - this.ball.r;
    }
    return true;
  }

  _nextLevel() {
    this.level += 1;
    this.addScore(100 + this.level * 25);
    this.sound?.play('win');
    this._buildBricks();
    this._resetBall();
  }

  _drawBrick(brick) {
    const { ctx } = this;
    const gradient = ctx.createLinearGradient(brick.x, brick.y, brick.x, brick.y + brick.h);
    gradient.addColorStop(0, '#FFFFFF');
    gradient.addColorStop(0.08, brick.color);
    gradient.addColorStop(1, this._shadeColor(brick.color, -34));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(brick.x, brick.y, brick.w, brick.h, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(brick.x + 7, brick.y + 3, brick.w - 14, 2);
  }

  _shadeColor(hex, amount) {
    const value = Number.parseInt(hex.slice(1), 16);
    const adjust = (channel) => Math.max(0, Math.min(255, channel + amount));
    const r = adjust((value >> 16) & 255);
    const g = adjust((value >> 8) & 255);
    const b = adjust(value & 255);
    return `rgb(${r}, ${g}, ${b})`;
  }

  _draw() {
    const { ctx } = this;
    const background = ctx.createLinearGradient(0, 0, this.width, this.height);
    background.addColorStop(0, '#111827');
    background.addColorStop(1, '#080B12');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.strokeStyle = 'rgba(148,163,184,0.045)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= this.width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`NIVEAU ${this.level}`, 22, 30);
    ctx.textAlign = 'right';
    ctx.fillText('VIES', this.width - 80, 30);
    for (let i = 0; i < this.lives; i++) {
      ctx.fillStyle = i === 0 ? '#FB7185' : '#F43F5E';
      ctx.beginPath();
      ctx.arc(this.width - 58 + i * 18, 25, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    this.bricks.forEach((brick) => {
      if (brick.alive) this._drawBrick(brick);
    });

    const paddleGradient = ctx.createLinearGradient(this.padX, this.padY, this.padX, this.padY + this.padH);
    paddleGradient.addColorStop(0, '#C4B5FD');
    paddleGradient.addColorStop(0.35, '#8B5CF6');
    paddleGradient.addColorStop(1, '#6D28D9');
    ctx.fillStyle = paddleGradient;
    ctx.shadowColor = 'rgba(139,92,246,0.45)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.roundRect(this.padX, this.padY, this.padW, this.padH, 8);
    ctx.fill();
    ctx.shadowBlur = 0;

    this.ball.trail.forEach((point, index) => {
      ctx.globalAlpha = (1 - index / this.ball.trail.length) * 0.18;
      ctx.fillStyle = '#67E8F9';
      ctx.beginPath();
      ctx.arc(point.x, point.y, this.ball.r * (1 - index * 0.08), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ECFEFF';
    ctx.shadowColor = '#22D3EE';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(this.ball.x, this.ball.y, this.ball.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    if (!this.launched) {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(226,232,240,0.8)';
      ctx.font = '600 15px system-ui, sans-serif';
      ctx.fillText('ESPACE, CLIC OU TOUCHE POUR LANCER', this.width / 2, this.height - 14);
    }
  }
}
