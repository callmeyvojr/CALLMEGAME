import { BaseGame } from '@core/BaseGame.js';

const BASE_SOLUTION = [
  [5,3,4,6,7,8,9,1,2],
  [6,7,2,1,9,5,3,4,8],
  [1,9,8,3,4,2,5,6,7],
  [8,5,9,7,6,1,4,2,3],
  [4,2,6,8,5,3,7,9,1],
  [7,1,3,9,2,4,8,5,6],
  [9,6,1,5,3,7,2,8,4],
  [2,8,7,4,1,9,6,3,5],
  [3,4,5,2,8,6,1,7,9]
];

export default class CallmeSudoku extends BaseGame {
  onStart() {
    this.selected = null;
    this.board = BASE_SOLUTION.map((row, r) =>
      row.map((val, c) => {
        const fixed = (r + c) % 2 === 0 || (r * 9 + c) % 5 === 0;
        return { val: fixed ? val : 0, solution: val, fixed };
      })
    );
    this._render();
  }

  _render() {
    this.container.innerHTML = '';
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;padding:10px;';

    const gridEl = document.createElement('div');
    gridEl.style.cssText = 'display:grid;grid-template-columns:repeat(9,minmax(30px,36px));gap:2px;background:#252B38;padding:4px;border-radius:8px;width:min(348px,100%);box-sizing:border-box;';

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const cell = this.board[r][c];
        const btn = document.createElement('button');
        btn.type = 'button';
        const isSel = this.selected && this.selected.r === r && this.selected.c === c;
        btn.textContent = cell.val ? String(cell.val) : '';
        btn.style.cssText = `width:100%;aspect-ratio:1;font-weight:700;font-size:clamp(0.75rem,3vw,0.9rem);border-radius:4px;background:${isSel ? '#8B5CF6' : cell.fixed ? '#141821' : '#1E2534'};color:${cell.fixed ? '#94A3B8' : '#F8FAFC'};`;
        btn.addEventListener('click', () => {
          this.selected = { r, c };
          this._render();
        });
        gridEl.appendChild(btn);
      }
    }

    const numpad = document.createElement('div');
    numpad.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:340px;';
    for (let n = 1; n <= 9; n++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = String(n);
      b.style.cssText = 'width:44px;height:44px;border-radius:6px;background:#141821;border:1px solid #252B38;font-weight:700;';
      b.addEventListener('click', () => this._placeNumber(n));
      numpad.appendChild(b);
    }

    box.appendChild(gridEl);
    box.appendChild(numpad);
    this.container.appendChild(box);
  }

  _placeNumber(num) {
    if (!this.isRunning || this.isPaused || this.isGameOver || !this.selected) return;
    const cell = this.board[this.selected.r][this.selected.c];
    if (cell.fixed) return;
    cell.val = num;
    if (num === cell.solution) {
      this.sound?.play('point');
      this.addScore(15);
    } else {
      this.sound?.play('hit');
    }
    this._render();

    const completed = this.board.every((row) => row.every((item) => item.val === item.solution));
    if (completed) {
      this.sound?.play('win');
      this.triggerGameOver(this.score + 100);
    }
  }
}
