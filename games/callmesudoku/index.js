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
        return { val: fixed ? val : 0, solution: val, fixed, rewarded: false };
      })
    );
    this._render();
  }

  onKeyDown(e) {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;
    const key = e.key;
    if (/^[1-9]$/.test(key)) {
      this._placeNumber(Number(key));
      return;
    }
    if (key === 'Backspace' || key === 'Delete') {
      this._clearSelected();
      return;
    }
    if (!this.selected) return;
    const moves = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1]
    };
    if (moves[key]) {
      e.preventDefault();
      const [dr, dc] = moves[key];
      this.selected = {
        r: (this.selected.r + dr + 9) % 9,
        c: (this.selected.c + dc + 9) % 9
      };
      this._render();
    }
  }

  _hasConflict(row, col) {
    const value = this.board[row][col].val;
    if (!value) return false;
    for (let i = 0; i < 9; i++) {
      if (i !== col && this.board[row][i].val === value) return true;
      if (i !== row && this.board[i][col].val === value) return true;
    }
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    for (let r = boxRow; r < boxRow + 3; r++) {
      for (let c = boxCol; c < boxCol + 3; c++) {
        if ((r !== row || c !== col) && this.board[r][c].val === value) return true;
      }
    }
    return false;
  }

  _render() {
    this.container.innerHTML = '';
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:12px;padding:clamp(8px,2vw,16px);color:#E2E8F0;font-family:system-ui,sans-serif;';
    const completed = this.board.flat().filter((cell) => cell.val !== 0).length;
    const status = document.createElement('div');
    status.textContent = `${completed} / 81 cases remplies · 1–9 pour saisir, flèches pour naviguer`;
    status.style.cssText = 'font-size:clamp(.75rem,2.6vw,.9rem);color:#94A3B8;text-align:center;';

    const gridEl = document.createElement('div');
    gridEl.setAttribute('role', 'grid');
    gridEl.setAttribute('aria-label', 'Grille de sudoku');
    gridEl.style.cssText = 'display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:1px;background:#334155;padding:3px;border-radius:10px;width:min(420px,100%);box-sizing:border-box;box-shadow:0 12px 32px #0005;';

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const cell = this.board[r][c];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('role', 'gridcell');
        btn.setAttribute('aria-label', `Ligne ${r + 1}, colonne ${c + 1}${cell.val ? `, ${cell.val}` : ', vide'}`);
        const isSel = this.selected && this.selected.r === r && this.selected.c === c;
        const sameValue = this.selected && cell.val && cell.val === this.board[this.selected.r][this.selected.c].val;
        const related = this.selected && (
          this.selected.r === r ||
          this.selected.c === c ||
          (Math.floor(this.selected.r / 3) === Math.floor(r / 3) &&
            Math.floor(this.selected.c / 3) === Math.floor(c / 3))
        );
        const conflict = this._hasConflict(r, c);
        const rightEdge = c === 2 || c === 5;
        const bottomEdge = r === 2 || r === 5;
        let background = cell.fixed ? '#17212E' : '#101820';
        if (related || sameValue) background = '#263345';
        if (conflict) background = '#542F39';
        if (isSel) background = '#6D5AE6';
        btn.textContent = cell.val ? String(cell.val) : '';
        btn.style.cssText = `width:100%;aspect-ratio:1;min-width:0;padding:0;border:0;border-radius:2px;background:${background};color:${conflict ? '#FCA5A5' : cell.fixed ? '#CBD5E1' : '#A5B4FC'};font-size:clamp(.8rem,4vw,1.15rem);font-weight:${cell.fixed ? 700 : 600};box-shadow:${rightEdge ? 'inset -2px 0 #64748B' : 'none'},${bottomEdge ? 'inset 0 -2px #64748B' : 'none'};cursor:pointer;`;
        btn.addEventListener('click', () => {
          if (!this.isRunning || this.isPaused || this.isGameOver) return;
          this.selected = { r, c };
          this._render();
        });
        gridEl.appendChild(btn);
      }
    }

    const numpad = document.createElement('div');
    numpad.style.cssText = 'display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:clamp(4px,1.5vw,8px);width:min(420px,100%);';
    for (let n = 1; n <= 9; n++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = String(n);
      b.style.cssText = 'aspect-ratio:1;border-radius:8px;background:#1B2634;border:1px solid #334155;color:#E2E8F0;font-size:clamp(.85rem,3vw,1rem);font-weight:700;touch-action:manipulation;';
      b.addEventListener('click', () => this._placeNumber(n));
      numpad.appendChild(b);
    }

    const erase = document.createElement('button');
    erase.type = 'button';
    erase.textContent = '⌫';
    erase.setAttribute('aria-label', 'Effacer la case');
    erase.style.cssText = 'aspect-ratio:1;border-radius:8px;background:#1B2634;border:1px solid #334155;color:#CBD5E1;font-size:1rem;';
    erase.addEventListener('click', () => this._clearSelected());
    numpad.appendChild(erase);

    box.appendChild(status);
    box.appendChild(gridEl);
    box.appendChild(numpad);
    this.container.appendChild(box);
  }

  _placeNumber(num) {
    if (!this.isRunning || this.isPaused || this.isGameOver || !this.selected) return;
    const cell = this.board[this.selected.r][this.selected.c];
    if (cell.fixed) return;
    if (cell.val === num) return;
    cell.val = num;
    if (num === cell.solution) {
      if (!cell.rewarded) {
        this.sound?.play('point');
        this.addScore(10);
        cell.rewarded = true;
      }
    } else {
      this.sound?.play('hit');
    }
    this._render();

    if (this.board.every((row) => row.every((item) => item.val === item.solution))) {
      this.sound?.play('win');
      this.triggerGameOver(this.score + 100);
    }
  }

  _clearSelected() {
    if (!this.isRunning || this.isPaused || this.isGameOver || !this.selected) return;
    const cell = this.board[this.selected.r][this.selected.c];
    if (cell.fixed || !cell.val) return;
    cell.val = 0;
    this._render();
  }
}
