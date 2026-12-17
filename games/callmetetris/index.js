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
    this.cell = 22;
    this.offsetX = 26;
    this.offsetY = 20;
  }

  onStart() {
    this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
    this.lines = 0;
    this.level = 0;
    this.dropTimer = 0;
    this.nextIndex = Math.floor(Math.random() * SHAPES.length);
    this._spawnPiece();
    this.requestAnimFrame(() => this._loop());
  }

  _spawnPiece() {
    const idx = this.nextIndex;
    this.nextIndex = Math.floor(Math.random() * SHAPES.length);
    this.piece = {
      matrix: SHAPES[idx].map((r) => [...r]),
      color: COLORS[idx],
      x: Math.floor((this.cols - SHAPES[idx][0].length) / 2),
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

  _tryRotate() {
    const rotated = this._rotate(this.piece.matrix);
    for (const shift of [0, -1, 1, -2, 2]) {
      if (this._valid(rotated, this.piece.x + shift, this.piece.y)) {
        this.piece.matrix = rotated;
        this.piece.x += shift;
        return;
      }
    }
  }

  _moveDown(softDrop = false) {
    if (this._valid(this.piece.matrix, this.piece.x, this.piece.y + 1)) {
      this.piece.y += 1;
      if (softDrop) this.addScore(1);
      return true;
    }
    this._lock();
    return false;
  }

  _hardDrop() {
    let distance = 0;
    while (this._valid(this.piece.matrix, this.piece.x, this.piece.y + 1)) {
      this.piece.y += 1;
      distance += 1;
    }
    this.addScore(distance * 2);
    this._lock();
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
      const points = [0, 100, 300, 500, 800][cleared] || cleared * 200;
      this.sound?.play('point');
      this.addScore(points * (this.level + 1));
      this.lines += cleared;
      this.level = Math.floor(this.lines / 10);
    }
    this._spawnPiece();
  }

  onKeyDown(e) {
    if (!this.isRunning || this.isPaused || this.isGameOver || !this.piece) return;
    const key = e.key.toLowerCase();
    if (e.key === 'ArrowLeft' || key === 'a' || key === 'q') {
      if (this._valid(this.piece.matrix, this.piece.x - 1, this.piece.y)) this.piece.x -= 1;
    } else if (e.key === 'ArrowRight' || key === 'd') {
      if (this._valid(this.piece.matrix, this.piece.x + 1, this.piece.y)) this.piece.x += 1;
    } else if (e.key === 'ArrowDown' || key === 's') {
      this._moveDown(true);
    } else if (e.key === 'ArrowUp' || key === 'w' || key === 'z' || key === 'x') {
      this._tryRotate();
    } else if (e.key === ' ') {
      this._hardDrop();
    }
  }

  onTouchAction(action, pressed) {
    if (!pressed || !this.isRunning || this.isPaused || this.isGameOver || !this.piece) return;
    if (action === 'left' && this._valid(this.piece.matrix, this.piece.x - 1, this.piece.y)) this.piece.x -= 1;
    if (action === 'right' && this._valid(this.piece.matrix, this.piece.x + 1, this.piece.y)) this.piece.x += 1;
    if (action === 'down') this._moveDown(true);
    if (action === 'rotate') this._tryRotate();
    if (action === 'drop') this._hardDrop();
  }

  _loop() {
    this.dropTimer += 1;
    const interval = Math.max(5, 28 - this.level * 2);
    if (this.dropTimer >= interval) {
      this.dropTimer = 0;
      this._moveDown();
    }
    this._draw();
  }

  _drawBlock(x, y, color, alpha = 1) {
    const inset = 1.5;
    this.ctx.globalAlpha = alpha;
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.roundRect(
      this.offsetX + x * this.cell + inset,
      this.offsetY + y * this.cell + inset,
      this.cell - inset * 2,
      this.cell - inset * 2,
      4
    );
    this.ctx.fill();
    this.ctx.globalAlpha = 1;
  }

  _drawMatrix(matrix, x, y, color, alpha = 1) {
    matrix.forEach((row, r) => row.forEach((value, c) => {
      if (value) this._drawBlock(x + c, y + r, color, alpha);
    }));
  }

  _draw() {
    this.clearScreen('#0B0D12');
    const boardWidth = this.cols * this.cell;
    const boardHeight = this.rows * this.cell;
    this.ctx.fillStyle = '#111923';
    this.ctx.fillRect(this.offsetX, this.offsetY, boardWidth, boardHeight);
    this.ctx.strokeStyle = '#334155';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(this.offsetX, this.offsetY, boardWidth, boardHeight);
    this.ctx.lineWidth = 1;
    this.ctx.strokeStyle = '#202B38';
    for (let c = 1; c < this.cols; c++) {
      this.ctx.beginPath();
      this.ctx.moveTo(this.offsetX + c * this.cell, this.offsetY);
      this.ctx.lineTo(this.offsetX + c * this.cell, this.offsetY + boardHeight);
      this.ctx.stroke();
    }
    for (let r = 1; r < this.rows; r++) {
      this.ctx.beginPath();
      this.ctx.moveTo(this.offsetX, this.offsetY + r * this.cell);
      this.ctx.lineTo(this.offsetX + boardWidth, this.offsetY + r * this.cell);
      this.ctx.stroke();
    }

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.grid[r][c]) {
          this._drawBlock(c, r, this.grid[r][c]);
        }
      }
    }

    if (this.piece) {
      let ghostY = this.piece.y;
      while (this._valid(this.piece.matrix, this.piece.x, ghostY + 1)) ghostY += 1;
      this._drawMatrix(this.piece.matrix, this.piece.x, ghostY, this.piece.color, 0.22);
      this._drawMatrix(this.piece.matrix, this.piece.x, this.piece.y, this.piece.color);
    }

    const panelX = 288;
    this.ctx.fillStyle = '#94A3B8';
    this.ctx.font = '600 12px system-ui, sans-serif';
    this.ctx.fillText('SUIVANTE', panelX, 42);
    this.ctx.fillText('SCORE', panelX, 170);
    this.ctx.fillText('LIGNES', panelX, 242);
    this.ctx.fillText('NIVEAU', panelX, 314);

    this.ctx.fillStyle = '#F8FAFC';
    this.ctx.font = '700 22px system-ui, sans-serif';
    this.ctx.fillText(String(this.score).padStart(5, '0'), panelX, 198);
    this.ctx.fillText(String(this.lines).padStart(2, '0'), panelX, 270);
    this.ctx.fillText(String(this.level + 1).padStart(2, '0'), panelX, 342);

    this.ctx.strokeStyle = '#273444';
    this.ctx.strokeRect(panelX - 10, 52, 160, 92);
    const nextShape = SHAPES[this.nextIndex];
    const previewScale = 15;
    const previewWidth = nextShape[0].length * previewScale;
    const previewHeight = nextShape.length * previewScale;
    this.ctx.fillStyle = COLORS[this.nextIndex];
    nextShape.forEach((row, r) => row.forEach((value, c) => {
      if (value) {
        this.ctx.beginPath();
        this.ctx.roundRect(
          panelX + 70 - previewWidth / 2 + c * previewScale + 1,
          98 - previewHeight / 2 + r * previewScale + 1,
          previewScale - 2,
          previewScale - 2,
          3
        );
        this.ctx.fill();
      }
    }));

    this.ctx.fillStyle = '#64748B';
    this.ctx.font = '11px system-ui, sans-serif';
    this.ctx.fillText('← → déplacer', panelX, 392);
    this.ctx.fillText('↓ accélérer', panelX, 412);
    this.ctx.fillText('↑ tourner  ·  Espace : chute', panelX, 432);
  }
}
