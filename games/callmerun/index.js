import { Canvas2DGame } from '@core/Canvas2DGame.js';

export default class CallmeRun extends Canvas2DGame {
  constructor(opts) {
    super({ ...opts, width: 640, height: 480 });
    this.canvas.tabIndex = 0;
    this.canvas.setAttribute('role', 'img');
    this.canvas.setAttribute('aria-label', 'Jeu de course : espace, flèche haut ou toucher pour sauter');
    this.canvas.style.touchAction = 'none';
    this.pointerJump = () => this._jump();
    this.canvas.addEventListener('pointerdown', this.pointerJump);
    this.registerCleanup(() => this.canvas.removeEventListener('pointerdown', this.pointerJump));
  }

  onStart() {
    this.groundY = this.height - 70;
    this.runner = { x: 90, y: this.groundY - 38, w: 32, h: 38, vy: 0, grounded: true };
    this.obstacles = [];
    this.timer = 0;
    this.scoreTimer = 0;
    this.spawnTimer = 0;
    this.lastTimestamp = null;
    this.speed = 5.5;
    this.requestAnimFrame((timestamp) => this._update(timestamp));
  }

  onPause() {
    this.lastTimestamp = null;
  }

  onResume() {
    this.lastTimestamp = null;
  }

  _jump() {
    if (!this.isRunning || this.isPaused || this.isGameOver || !this.runner.grounded) return;
    this.runner.vy = -11.5;
    this.runner.grounded = false;
    this.sound?.play('click');
  }

  onKeyDown(event) {
    const key = event.key || '';
    if (event.repeat || !(key === ' ' || key === 'ArrowUp' || ['w', 'z'].includes(key.toLowerCase()))) return;
    event.preventDefault?.();
    this._jump();
  }

  onTouchAction(action, pressed) {
    if (pressed && action === 'jump') this._jump();
  }

  _update(timestamp = performance.now()) {
    const delta = this.lastTimestamp === null
      ? 1
      : Math.min(2.5, Math.max(0, (timestamp - this.lastTimestamp) / 16.667));
    this.lastTimestamp = timestamp;
    this.timer += delta;
    this.speed = Math.min(10, 5.5 + this.timer * 0.0018);
    this.scoreTimer += delta;
    while (this.scoreTimer >= 12) {
      this.addScore(1);
      this.scoreTimer -= 12;
    }

    this.runner.vy += 0.55 * delta;
    this.runner.y += this.runner.vy * delta;
    if (this.runner.y >= this.groundY - this.runner.h) {
      this.runner.y = this.groundY - this.runner.h;
      this.runner.vy = 0;
      this.runner.grounded = true;
    }

    this.spawnTimer += delta;
    const spawnEvery = Math.max(58, 88 - this.timer * 0.004);
    if (this.spawnTimer >= spawnEvery) {
      this.spawnTimer -= spawnEvery;
      const h = 30 + Math.random() * 27;
      const w = 22 + Math.random() * 11;
      this.obstacles.push({ x: this.width + 12, y: this.groundY - h, w, h, passed: false });
    }

    for (const obstacle of this.obstacles) {
      obstacle.x -= this.speed * delta;
      const hit = this.runner.x + this.runner.w - 5 > obstacle.x &&
        this.runner.x + 5 < obstacle.x + obstacle.w &&
        this.runner.y + this.runner.h - 4 > obstacle.y + 2;
      if (hit) return this.triggerGameOver();
      if (!obstacle.passed && obstacle.x + obstacle.w < this.runner.x) {
        obstacle.passed = true;
        this.addScore(5);
        this.sound?.play('point');
      }
    }

    this.obstacles = this.obstacles.filter((obstacle) => obstacle.x + obstacle.w > -20);
    this._draw();
  }

  _draw() {
    const { ctx } = this;
    const sky = ctx.createLinearGradient(0, 0, 0, this.height);
    sky.addColorStop(0, '#111827');
    sky.addColorStop(0.7, '#172238');
    sky.addColorStop(1, '#1A2430');
    this.clearScreen();
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.fillStyle = 'rgba(139,92,246,.14)';
    ctx.beginPath();
    ctx.arc(510, 100, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(196,181,253,.85)';
    ctx.beginPath();
    ctx.arc(510, 100, 31, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1C2A3B';
    for (let i = 0; i < 10; i++) {
      const x = i * 78 - ((this.timer * this.speed * 0.18) % 78);
      const h = 32 + (i % 3) * 17;
      ctx.fillRect(x, this.groundY - h, 42, h);
      ctx.fillStyle = '#24354A';
      ctx.fillRect(x + 9, this.groundY - h + 9, 4, 5);
      ctx.fillRect(x + 25, this.groundY - h + 19, 4, 5);
      ctx.fillStyle = '#1C2A3B';
    }

    ctx.fillStyle = '#273448';
    ctx.fillRect(0, this.groundY, this.width, this.height - this.groundY);
    ctx.fillStyle = '#74839A';
    ctx.fillRect(0, this.groundY, this.width, 3);
    ctx.fillStyle = 'rgba(148,163,184,.32)';
    for (let i = 0; i < 12; i++) {
      const x = i * 72 - ((this.timer * this.speed) % 72);
      ctx.fillRect(x, this.groundY + 27, 35, 3);
    }

    const runner = this.runner;
    ctx.fillStyle = 'rgba(3,7,18,.4)';
    ctx.beginPath();
    ctx.ellipse(runner.x + runner.w / 2, this.groundY + 4, 23, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#60A5FA';
    ctx.fillRect(runner.x + 3, runner.y + 8, runner.w - 6, runner.h - 8);
    ctx.fillStyle = '#93C5FD';
    ctx.fillRect(runner.x + 7, runner.y + 1, runner.w - 11, 13);
    ctx.fillStyle = '#0B1220';
    ctx.fillRect(runner.x + 22, runner.y + 7, 3, 3);
    ctx.fillStyle = '#BFDBFE';
    ctx.fillRect(runner.x + 6, runner.y + runner.h - 7, 9, 7);
    ctx.fillRect(runner.x + 20, runner.y + runner.h - 7, 9, 7);

    for (const obstacle of this.obstacles) {
      ctx.fillStyle = '#F87171';
      ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
      ctx.fillStyle = '#FCA5A5';
      ctx.fillRect(obstacle.x + 4, obstacle.y + 5, Math.max(4, obstacle.w - 8), 4);
      ctx.fillStyle = '#9F3245';
      ctx.fillRect(obstacle.x + 3, obstacle.y + obstacle.h - 7, obstacle.w - 6, 4);
    }

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 19px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE  ${String(this.score).padStart(4, '0')}`, 24, 34);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('ESPACE · ↑ · TOUCHER POUR SAUTER', 24, 56);
  }
}
