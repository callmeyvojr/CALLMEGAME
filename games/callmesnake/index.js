import { Canvas2DGame } from '@core/Canvas2DGame.js';

export default class CallmeSnake extends Canvas2DGame {
  constructor(opts) {
    super({ ...opts, width: 600, height: 480 });
    this.grid = 24;
    this.cols = this.width / this.grid;
    this.rows = this.height / this.grid;
  }

  onStart() {
    this.snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    this.dir = { x: 1, y: 0 };
    this.nextDir = { x: 1, y: 0 };
    this._spawnFood();
    this._draw();
    this.setIntervalSafe(() => this._step(), 135);
  }

  _spawnFood() {
    while (true) {
      const fx = Math.floor(Math.random() * this.cols);
      const fy = Math.floor(Math.random() * this.rows);
      if (!this.snake.some((s) => s.x === fx && s.y === fy)) {
        this.food = { x: fx, y: fy };
        return;
      }
    }
  }

  _queueDir(dx, dy) {
    if (dx === -this.nextDir.x && dy === -this.nextDir.y) return;
    this.nextDir = { x: dx, y: dy };
  }

  onKeyDown(e) {
    const k = e.key.toLowerCase();
    if (k === 'arrowup' || k === 'z' || k === 'w') this._queueDir(0, -1);
    else if (k === 'arrowdown' || k === 's') this._queueDir(0, 1);
    else if (k === 'arrowleft' || k === 'q' || k === 'a') this._queueDir(-1, 0);
    else if (k === 'arrowright' || k === 'd') this._queueDir(1, 0);
  }

  onTouchAction(action, pressed) {
    if (!pressed) return;
    if (action === 'up') this._queueDir(0, -1);
    if (action === 'down') this._queueDir(0, 1);
    if (action === 'left') this._queueDir(-1, 0);
    if (action === 'right') this._queueDir(1, 0);
  }

  _step() {
    this.dir = { ...this.nextDir };
    const head = { x: this.snake[0].x + this.dir.x, y: this.snake[0].y + this.dir.y };

    if (head.x < 0 || head.x >= this.cols || head.y < 0 || head.y >= this.rows) {
      return this.triggerGameOver();
    }
    if (this.snake.some((seg) => seg.x === head.x && seg.y === head.y)) {
      return this.triggerGameOver();
    }

    this.snake.unshift(head);
    if (head.x === this.food.x && head.y === this.food.y) {
      this.sound?.play('point');
      this.addScore(10);
      this._spawnFood();
    } else {
      this.snake.pop();
    }
    this._draw();
  }

  _draw() {
    this.clearScreen('#0B0D12');
    this.ctx.strokeStyle = '#141821';
    for (let x = 0; x <= this.width; x += this.grid) {
      this.ctx.beginPath(); this.ctx.moveTo(x, 0); this.ctx.lineTo(x, this.height); this.ctx.stroke();
    }
    for (let y = 0; y <= this.height; y += this.grid) {
      this.ctx.beginPath(); this.ctx.moveTo(0, y); this.ctx.lineTo(this.width, y); this.ctx.stroke();
    }

    this.ctx.fillStyle = '#8B5CF6';
    this.ctx.beginPath();
    this.ctx.arc(
      this.food.x * this.grid + this.grid / 2,
      this.food.y * this.grid + this.grid / 2,
      this.grid * 0.38,
      0,
      Math.PI * 2
    );
    this.ctx.fill();

    this.snake.forEach((seg, idx) => {
      this.ctx.fillStyle = idx === 0 ? '#34D399' : '#10B981';
      this.ctx.fillRect(seg.x * this.grid + 2, seg.y * this.grid + 2, this.grid - 4, this.grid - 4);
    });
  }
}
