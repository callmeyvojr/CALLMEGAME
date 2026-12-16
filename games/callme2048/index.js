import { BaseGame } from '@core/BaseGame.js';

export default class Callme2048 extends BaseGame {
  onStart() {
    this.grid = Array.from({ length: 4 }, () => Array(4).fill(0));
    this._spawn();
    this._spawn();
    this._render();
  }

  _spawn() {
    const empty = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (this.grid[r][c] === 0) empty.push([r, c]);
      }
    }
    if (!empty.length) return;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    this.grid[r][c] = Math.random() < 0.9 ? 2 : 4;
  }

  _slideRow(row) {
    const nonZero = row.filter((v) => v !== 0);
    const out = [];
    for (let i = 0; i < nonZero.length; i++) {
      if (nonZero[i] === nonZero[i + 1]) {
        const merged = nonZero[i] * 2;
        out.push(merged);
        this.addScore(merged);
        this.sound?.play('point');
        i += 1;
      } else {
        out.push(nonZero[i]);
      }
    }
    while (out.length < 4) out.push(0);
    return out;
  }

  _move(dir) {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;
    let moved = false;

    const getRow = (i) => {
      if (dir === 'left') return [...this.grid[i]];
      if (dir === 'right') return [...this.grid[i]].reverse();
      if (dir === 'up') return [0, 1, 2, 3].map((r) => this.grid[r][i]);
      return [0, 1, 2, 3].map((r) => this.grid[3 - r][i]);
    };

    const setRow = (i, line) => {
      const prev = getRow(i);
      if (prev.some((v, idx) => v !== line[idx])) moved = true;
      if (dir === 'left') this.grid[i] = line;
      else if (dir === 'right') this.grid[i] = line.reverse();
      else if (dir === 'up') [0, 1, 2, 3].forEach((r) => { this.grid[r][i] = line[r]; });
      else [0, 1, 2, 3].forEach((r) => { this.grid[3 - r][i] = line[r]; });
    };

    for (let i = 0; i < 4; i++) {
      setRow(i, this._slideRow(getRow(i)));
    }

    if (moved) {
      this._spawn();
      this._render();
      if (!this._hasMoves()) {
        this.triggerGameOver();
      }
    }
  }

  _hasMoves() {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (this.grid[r][c] === 0) return true;
        if (c < 3 && this.grid[r][c] === this.grid[r][c + 1]) return true;
        if (r < 3 && this.grid[r][c] === this.grid[r + 1][c]) return true;
      }
    }
    return false;
  }

  onKeyDown(e) {
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a' || k === 'q') this._move('left');
    else if (k === 'arrowright' || k === 'd') this._move('right');
    else if (k === 'arrowup' || k === 'w' || k === 'z') this._move('up');
    else if (k === 'arrowdown' || k === 's') this._move('down');
  }

  onTouchAction(action, pressed) {
    if (pressed && ['up', 'down', 'left', 'right'].includes(action)) {
      this._move(action);
    }
  }

  _render() {
    this.container.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:grid;grid-template-columns:repeat(4,72px);gap:8px;padding:14px;background:#141821;border-radius:12px;border:1px solid #252B38;';

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const val = this.grid[r][c];
        const tile = document.createElement('div');
        tile.textContent = val ? String(val) : '';
        tile.style.cssText = `width:72px;height:72px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.35rem;background:${val ? (val >= 128 ? '#8B5CF6' : '#1E2534') : '#0B0D12'};color:#F8FAFC;`;
        wrap.appendChild(tile);
      }
    }
    this.container.appendChild(wrap);
  }
}
