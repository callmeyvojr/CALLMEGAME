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
    this.turnQueued = false;
    this._spawnFood();
    this._draw();
    this.setIntervalSafe(() => this._step(), 135);
  }

  _spawnFood() {
    const freeCells = [];
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (!this.snake.some((segment) => segment.x === x && segment.y === y)) {
          freeCells.push({ x, y });
        }
      }
    }
    if (!freeCells.length) {
      this.food = null;
      this.triggerGameOver(this.score + 100);
      return;
    }
    this.food = freeCells[Math.floor(Math.random() * freeCells.length)];
  }

  _queueDir(dx, dy) {
    if (this.turnQueued || (dx === -this.dir.x && dy === -this.dir.y)) return;
    this.nextDir = { x: dx, y: dy };
    this.turnQueued = true;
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
    this.turnQueued = false;
    const head = { x: this.snake[0].x + this.dir.x, y: this.snake[0].y + this.dir.y };
    const eating = this.food && head.x === this.food.x && head.y === this.food.y;

    if (head.x < 0 || head.x >= this.cols || head.y < 0 || head.y >= this.rows) {
      return this.triggerGameOver();
    }
    const occupied = eating ? this.snake : this.snake.slice(0, -1);
    if (occupied.some((seg) => seg.x === head.x && seg.y === head.y)) {
      return this.triggerGameOver();
    }

    this.snake.unshift(head);
    if (eating) {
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
    this.ctx.fillStyle = '#10151E';
    this.ctx.fillRect(0, 0, this.width, this.height);
    this.ctx.strokeStyle = '#1B2430';
    this.ctx.lineWidth = 1;
    for (let x = 0; x <= this.width; x += this.grid) {
      this.ctx.beginPath();
      this.ctx.moveTo(x + 0.5, 0);
      this.ctx.lineTo(x + 0.5, this.height);
      this.ctx.stroke();
    }
    for (let y = 0; y <= this.height; y += this.grid) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y + 0.5);
      this.ctx.lineTo(this.width, y + 0.5);
      this.ctx.stroke();
    }

    if (this.food) {
      const cx = this.food.x * this.grid + this.grid / 2;
      const cy = this.food.y * this.grid + this.grid / 2;
      this.ctx.fillStyle = '#F9736B';
      this.ctx.shadowColor = '#F9736B';
      this.ctx.shadowBlur = 12;
      this.ctx.beginPath();
      this.ctx.arc(cx, cy, this.grid * 0.31, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
      this.ctx.fillStyle = '#FCA5A5';
      this.ctx.beginPath();
      this.ctx.arc(cx - 3, cy - 3, 2, 0, Math.PI * 2);
      this.ctx.fill();
    }

    this.snake.forEach((seg, idx) => {
      const inset = idx === 0 ? 2 : 3;
      this.ctx.fillStyle = idx === 0 ? '#6EE7B7' : '#34D399';
      this.ctx.beginPath();
      this.ctx.roundRect(
        seg.x * this.grid + inset,
        seg.y * this.grid + inset,
        this.grid - inset * 2,
        this.grid - inset * 2,
        idx === 0 ? 7 : 6
      );
      this.ctx.fill();
    });

    const head = this.snake[0];
    if (head) {
      const eyeOffset = this.dir.x
        ? [{ x: this.dir.x * 4, y: -4 }, { x: this.dir.x * 4, y: 4 }]
        : [{ x: -4, y: this.dir.y * 4 }, { x: 4, y: this.dir.y * 4 }];
      this.ctx.fillStyle = '#064E3B';
      eyeOffset.forEach(({ x, y }) => {
        this.ctx.beginPath();
        this.ctx.arc(head.x * this.grid + this.grid / 2 + x, head.y * this.grid + this.grid / 2 + y, 1.8, 0, Math.PI * 2);
        this.ctx.fill();
      });
    }
  }
}
