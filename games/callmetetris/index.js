import { Canvas2DGame } from '@core/Canvas2DGame.js';

const SHAPES = [
  [[1, 1, 1, 1]],
  [[1, 1], [1, 1]],
  [[0, 1, 0], [1, 1, 1]],
  [[1, 0, 0], [1, 1, 1]],
  [[0, 0, 1], [1, 1, 1]],
  [[1, 1, 0], [0, 1, 1]],
  [[0, 1, 1], [1, 1, 0]]
];
const COLORS = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#EF4444'];

export default class CallmeTetris extends Canvas2DGame {
  constructor(opts) {
    super({ ...opts, width: 480, height: 480 });
    this.cols = 10;
    this.rows = 20;
    this.cell = 24;
    this.offsetX = 40;
  }

  onStart() {
    this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
    this.dropTimer = 0;
    this._spawnPiece();
    this.requestAnimFrame(() => this._loop());
  }

  _spawnPiece() {
    const idx = Math.floor(Math.random() * SHAPES.length);
    this.piece = {
      matrix: SHAPES[idx].map((r) => [...r]),
      color: COLORS[idx],
      x: 3,
      y: 0
    };
    if (!this._valid(this.piece.matrix, this.piece.x, this.piece.y)) {
      this.triggerGameOver();
    }
  }

  _valid(mat, px, py) {
    for (let r = 0; r < mat.length; r++) {
      for (let c = 0; c < mat[r].length; c++) {
        if (!mat[r][c]) continue;
        const nx = px + c;
        const ny = py + r;
        if (nx < 0 || nx >= this.cols || ny >= this.rows) return false;
        if (ny >= 0 && this.grid[ny][nx]) return false;
      }
    }
    return true;
  }

  _rotate(mat) {
    return mat[0].map((_, c) => mat.map((row) => row[c]).reverse());
  }

  _lock() {
    this.piece.matrix.forEach((row, r) => {
      row.forEach((val, c) => {
        if (val && this.piece.y + r >= 0) {
          this.grid[this.piece.y + r][this.piece.x + c] = this.piece.color;
        }
      });
    });

    let cleared = 0;
    for (let r = this.rows - 1; r >= 0; r--) {
      if (this.grid[r].every(Boolean)) {
        this.grid.splice(r, 1);
        this.grid.unshift(Array(this.cols).fill(0));
        cleared += 1;
        r += 1;
      }
    }

    if (cleared > 0) {
      this.sound?.play('point');
      this.addScore(cleared * 100);
    }
    this._spawnPiece();
  }

  onKeyDown(e) {
    if (!this.piece) return;
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a' || e.key.toLowerCase() === 'q') {
      if (this._valid(this.piece.matrix, this.piece.x - 1, this.piece.y)) this.piece.x -= 1;
    } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
      if (this._valid(this.piece.matrix, this.piece.x + 1, this.piece.y)) this.piece.x += 1;
    } else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
      if (this._valid(this.piece.matrix, this.piece.x, this.piece.y + 1)) this.piece.y += 1;
      else this._lock();
    } else if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w' || e.key.toLowerCase() === 'z' || e.key.toLowerCase() === 'x') {
      const rot = this._rotate(this.piece.matrix);
      if (this._valid(rot, this.piece.x, this.piece.y)) this.piece.matrix = rot;
    } else if (e.key === ' ') {
      while (this._valid(this.piece.matrix, this.piece.x, this.piece.y + 1)) {
        this.piece.y += 1;
      }
      this._lock();
    }
  }

  onTouchAction(action, pressed) {
    if (!pressed || !this.piece) return;
    if (action === 'left' && this._valid(this.piece.matrix, this.piece.x - 1, this.piece.y)) this.piece.x -= 1;
    if (action === 'right' && this._valid(this.piece.matrix, this.piece.x + 1, this.piece.y)) this.piece.x += 1;
    if (action === 'down') {
      if (this._valid(this.piece.matrix, this.piece.x, this.piece.y + 1)) this.piece.y += 1;
      else this._lock();
    }
    if (action === 'rotate') {
      const rot = this._rotate(this.piece.matrix);
      if (this._valid(rot, this.piece.x, this.piece.y)) this.piece.matrix = rot;
    }
    if (action === 'drop') {
      while (this._valid(this.piece.matrix, this.piece.x, this.piece.y + 1)) this.piece.y += 1;
      this._lock();
    }
  }

  _loop() {
    this.dropTimer += 1;
    if (this.dropTimer >= 28) {
      this.dropTimer = 0;
      if (this._valid(this.piece.matrix, this.piece.x, this.piece.y + 1)) {
        this.piece.y += 1;
      } else {
        this._lock();
      }
    }
    this._draw();
  }

  _draw() {
    this.clearScreen('#0B0D12');
    this.ctx.strokeStyle = '#252B38';
    this.ctx.strokeRect(this.offsetX, 0, this.cols * this.cell, this.rows * this.cell);

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.grid[r][c]) {
          this.ctx.fillStyle = this.grid[r][c];
          this.ctx.fillRect(this.offsetX + c * this.cell + 1, r * this.cell + 1, this.cell - 2, this.cell - 2);
        }
      }
    }

    if (this.piece) {
      this.ctx.fillStyle = this.piece.color;
      this.piece.matrix.forEach((row, r) => {
        row.forEach((val, c) => {
          if (val) {
            this.ctx.fillRect(
              this.offsetX + (this.piece.x + c) * this.cell + 1,
              (this.piece.y + r) * this.cell + 1,
              this.cell - 2,
              this.cell - 2
            );
          }
        });
      });
    }
  }
}
