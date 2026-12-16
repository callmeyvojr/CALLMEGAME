import { Canvas2DGame } from '@core/Canvas2DGame.js';

const FRAME = 1000 / 60;

export default class CallmeFlappy extends Canvas2DGame {
  constructor(opts) {
    super({ ...opts, width: 640, height: 480 });
    this.groundHeight = 54;
    this.canvas.style.touchAction = 'none';
    const handlePointerDown = (event) => {
      event.preventDefault();
      this._flap();
    };
    this.canvas.addEventListener('pointerdown', handlePointerDown);
    this.registerCleanup(() => {
      this.canvas.removeEventListener('pointerdown', handlePointerDown);
    });
  }

  onStart() {
    this.bird = { x: 150, y: 205, vy: 0, radius: 15, rotation: 0 };
    this.pipes = [];
    this.hasStarted = false;
    this.elapsed = 0;
    this.pipeTimer = 0;
    this.groundOffset = 0;
    this.lastFrame = null;

    this._draw();
    this.requestAnimFrame((timestamp) => this._update(timestamp));
  }

  _flap() {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;
    this.hasStarted = true;
    this.bird.vy = -7.1;
    this.sound?.play('click');
  }

  onKeyDown(event) {
    const key = String(event.key || '').toLowerCase();
    if (event.repeat || ![' ', 'arrowup', 'w', 'z'].includes(key)) return;
    event.preventDefault();
    this._flap();
  }

  onTouchAction(action, pressed) {
    if (pressed && action === 'jump') this._flap();
  }

  _spawnPipe() {
    const gap = Math.max(126, 150 - Math.floor(this.score / 100) * 3);
    const margin = 52;
    const maxTop = this.height - this.groundHeight - gap - margin;
    const top = margin + Math.random() * Math.max(0, maxTop - margin);
    this.pipes.push({ x: this.width + 12, top, gap, width: 62, passed: false });
  }

  _update(timestamp) {
    const dt = this.lastFrame === null
      ? 1
      : Math.min(Math.max((timestamp - this.lastFrame) / FRAME, 0), 2);
    this.lastFrame = timestamp;

    if (!this.hasStarted) {
      this.elapsed += dt;
      this.bird.y = 205 + Math.sin(this.elapsed * 0.06) * 7;
      this._draw();
      return;
    }

    const speed = 3.2 + Math.min(this.score / 250, 1.4);
    this.elapsed += dt;
    this.pipeTimer += dt;
    this.groundOffset = (this.groundOffset + speed * dt) % 32;

    if (this.pipeTimer >= 92) {
      this.pipeTimer -= 92;
      this._spawnPipe();
    }

    this.bird.vy += 0.38 * dt;
    this.bird.y += this.bird.vy * dt;
    this.bird.rotation = Math.min(Math.PI / 3, Math.max(-0.45, this.bird.vy * 0.075));

    for (const pipe of this.pipes) {
      pipe.x -= speed * dt;
      if (!pipe.passed && pipe.x + pipe.width < this.bird.x - this.bird.radius) {
        pipe.passed = true;
        this.sound?.play('point');
        this.addScore(10);
      }

      const topHit = this._circleRectHit(
        this.bird.x, this.bird.y, this.bird.radius,
        pipe.x, 0, pipe.width, pipe.top
      );
      const bottomY = pipe.top + pipe.gap;
      const bottomHit = this._circleRectHit(
        this.bird.x, this.bird.y, this.bird.radius,
        pipe.x, bottomY, pipe.width, this.height - this.groundHeight - bottomY
      );
      if (topHit || bottomHit) {
        this._endGame();
        return;
      }
    }
    this.pipes = this.pipes.filter((pipe) => pipe.x + pipe.width > -12);

    if (this.bird.y - this.bird.radius < 0 ||
        this.bird.y + this.bird.radius > this.height - this.groundHeight) {
      this._endGame();
      return;
    }

    this._draw();
  }

  _circleRectHit(cx, cy, radius, rx, ry, rw, rh) {
    const nearestX = Math.max(rx, Math.min(cx, rx + rw));
    const nearestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - nearestX;
    const dy = cy - nearestY;
    return dx * dx + dy * dy < radius * radius;
  }

  _endGame() {
    this._draw();
    this.triggerGameOver();
  }

  _drawPipe(pipe) {
    const { ctx } = this;
    const bottomY = pipe.top + pipe.gap;
    const groundY = this.height - this.groundHeight;
    const drawBody = (y, height) => {
      const gradient = ctx.createLinearGradient(pipe.x, 0, pipe.x + pipe.width, 0);
      gradient.addColorStop(0, '#15803D');
      gradient.addColorStop(0.18, '#22C55E');
      gradient.addColorStop(0.78, '#16A34A');
      gradient.addColorStop(1, '#166534');
      ctx.fillStyle = gradient;
      ctx.fillRect(pipe.x, y, pipe.width, height);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(pipe.x + 9, y, 5, height);
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fillRect(pipe.x + pipe.width - 8, y, 8, height);
    };

    drawBody(0, pipe.top);
    drawBody(bottomY, groundY - bottomY);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(pipe.x - 5, pipe.top - 18, pipe.width + 10, 18);
    ctx.fillRect(pipe.x - 5, bottomY, pipe.width + 10, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(pipe.x + 2, pipe.top - 15, 5, 12);
    ctx.fillRect(pipe.x + 2, bottomY + 3, 5, 12);
  }

  _drawBird() {
    const { ctx, bird } = this;
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate(bird.rotation);

    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(1, 4, bird.radius + 2, bird.radius - 1, 0, 0, Math.PI * 2);
    ctx.fill();

    const body = ctx.createLinearGradient(-bird.radius, -bird.radius, bird.radius, bird.radius);
    body.addColorStop(0, '#FDE68A');
    body.addColorStop(1, '#F59E0B');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, 0, bird.radius + 1, bird.radius - 1, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.ellipse(-5, 5 + Math.sin(this.elapsed * 0.35) * 2, 8, 5, -0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.moveTo(bird.radius - 2, -2);
    ctx.lineTo(bird.radius + 10, 2);
    ctx.lineTo(bird.radius - 2, 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(6, -6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(8, -6, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _draw() {
    const { ctx } = this;
    const groundY = this.height - this.groundHeight;
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#14243A');
    sky.addColorStop(1, '#25637A');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, groundY);

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 5; i++) {
      const x = ((i * 163 - this.elapsed * 0.45) % (this.width + 100) + this.width + 100) % (this.width + 100) - 50;
      const y = 70 + (i % 3) * 48;
      ctx.beginPath();
      ctx.ellipse(x, y, 34, 9, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 19, y + 2, 23, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    this.pipes.forEach((pipe) => this._drawPipe(pipe));

    ctx.fillStyle = '#8B5E34';
    ctx.fillRect(0, groundY, this.width, this.groundHeight);
    ctx.fillStyle = '#84CC16';
    ctx.fillRect(0, groundY, this.width, 8);
    ctx.fillStyle = '#A3E635';
    for (let x = -this.groundOffset; x < this.width; x += 32) {
      ctx.fillRect(x, groundY + 8, 16, 5);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, groundY + 20, this.width, 2);

    this._drawBird();

    if (!this.hasStarted) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '800 30px system-ui, sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 8;
      ctx.fillText('Prêt à voler ?', this.width / 2, 82);
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(248,250,252,0.82)';
      ctx.font = '600 16px system-ui, sans-serif';
      ctx.fillText('Touchez, cliquez ou appuyez sur Espace', this.width / 2, 111);
    } else {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 36px system-ui, sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 6;
      ctx.fillText(String(this.score), this.width / 2, 58);
      ctx.shadowBlur = 0;
    }
  }
}
