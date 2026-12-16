import { BaseGame } from '@core/BaseGame.js';

const GEMS = ['🟣', '🔵', '🟢', '🟡', '🔴'];

export default class CallmeMatch extends BaseGame {
  onStart() {
    this.size = 6;
    this.selected = null;
    this.grid = Array.from({ length: this.size }, () =>
      Array.from({ length: this.size }, () => GEMS[Math.floor(Math.random() * GEMS.length)])
    );
    this._clearInitialMatches();
    this._render();
  }

  _clearInitialMatches() {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        while (
          (c >= 2 && this.grid[r][c] === this.grid[r][c - 1] && this.grid[r][c] === this.grid[r][c - 2]) ||
          (r >= 2 && this.grid[r][c] === this.grid[r - 1][c] && this.grid[r][c] === this.grid[r - 2][c])
        ) {
          this.grid[r][c] = GEMS[Math.floor(Math.random() * GEMS.length)];
        }
      }
    }
  }

  _render() {
    this.container.innerHTML = '';
    const board = document.createElement('div');
    board.style.cssText = `display:grid;grid-template-columns:repeat(${this.size},minmax(42px,52px));gap:6px;padding:14px;background:#141821;border-radius:12px;border:1px solid #252B38;width:min(358px,100%);box-sizing:border-box;`;

    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const isSel = this.selected && this.selected.r === r && this.selected.c === c;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = this.grid[r][c];
        btn.style.cssText = `width:100%;aspect-ratio:1;border-radius:8px;font-size:clamp(1.05rem,5vw,1.35rem);background:#0B0D12;border:2px solid ${isSel ? '#8B5CF6' : '#252B38'};`;
        btn.addEventListener('click', () => this._tap(r, c));
        board.appendChild(btn);
      }
    }

    this.container.appendChild(board);
  }

  _tap(r, c) {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;
    if (!this.selected) {
      this.selected = { r, c };
      this.sound?.play('click');
      this._render();
      return;
    }

    const dist = Math.abs(this.selected.r - r) + Math.abs(this.selected.c - c);
    if (dist === 1) {
      const a = this.selected;
      const tmp = this.grid[a.r][a.c];
      this.grid[a.r][a.c] = this.grid[r][c];
      this.grid[r][c] = tmp;
      this.selected = null;
      if (!this._resolveMatches()) {
        const back = this.grid[a.r][a.c];
        this.grid[a.r][a.c] = this.grid[r][c];
        this.grid[r][c] = back;
      }
    } else {
      this.selected = { r, c };
    }
    this._render();
  }

  _resolveMatches() {
    const toClear = new Set();
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size - 2; c++) {
        if (this.grid[r][c] === this.grid[r][c + 1] && this.grid[r][c] === this.grid[r][c + 2]) {
          toClear.add(`${r},${c}`); toClear.add(`${r},${c + 1}`); toClear.add(`${r},${c + 2}`);
        }
      }
    }
    for (let c = 0; c < this.size; c++) {
      for (let r = 0; r < this.size - 2; r++) {
        if (this.grid[r][c] === this.grid[r + 1][c] && this.grid[r][c] === this.grid[r + 2][c]) {
          toClear.add(`${r},${c}`); toClear.add(`${r + 1},${c}`); toClear.add(`${r + 2},${c}`);
        }
      }
    }

    if (toClear.size > 0) {
      this.sound?.play('point');
      this.addScore(toClear.size * 15);
      toClear.forEach((key) => {
        const [r, c] = key.split(',').map(Number);
        this.grid[r][c] = GEMS[Math.floor(Math.random() * GEMS.length)];
      });
      return true;
    }
    return false;
  }
}
