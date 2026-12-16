import { BaseGame } from '@core/BaseGame.js';

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

export default class CallmeXo extends BaseGame {
  onStart() {
    this.board = Array(9).fill(null);
    this._render();
  }

  _checkWinner(b) {
    for (const [a, m, e] of LINES) {
      if (b[a] && b[a] === b[m] && b[a] === b[e]) return b[a];
    }
    return b.every(Boolean) ? 'DRAW' : null;
  }

  _render() {
    this.container.innerHTML = '';
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,minmax(72px,86px));gap:10px;padding:16px;width:min(278px,100%);box-sizing:border-box;';

    this.board.forEach((cell, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = cell || '';
      btn.style.cssText = `width:100%;aspect-ratio:1;border-radius:12px;background:#141821;border:1px solid #252B38;font-size:clamp(1.8rem,8vw,2.1rem);font-weight:800;color:${cell === 'X' ? '#8B5CF6' : '#3B82F6'};`;
      btn.addEventListener('click', () => this._playHuman(idx));
      grid.appendChild(btn);
    });

    this.container.appendChild(grid);
  }

  _playHuman(idx) {
    if (!this.isRunning || this.isPaused || this.isGameOver || this.board[idx]) return;
    this.board[idx] = 'X';
    this.sound?.play('click');

    const res1 = this._checkWinner(this.board);
    if (res1) {
      this._render();
      if (res1 === 'X') {
        this.sound?.play('win');
        return this.triggerGameOver(this.score + 50);
      }
      if (res1 === 'DRAW') return this.triggerGameOver(this.score + 10);
      return this.triggerGameOver(this.score + 10);
    }

    const empty = this.board.map((v, i) => (v ? null : i)).filter((v) => v !== null);
    if (empty.length) {
      const aiIdx = empty[Math.floor(Math.random() * empty.length)];
      this.board[aiIdx] = 'O';
    }

    this._render();
    const res2 = this._checkWinner(this.board);
    if (res2) {
      if (res2 === 'O') return this.triggerGameOver(this.score);
      return this.triggerGameOver(this.score + 10);
    }
  }
}
