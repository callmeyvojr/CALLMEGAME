import { BaseGame } from '@core/BaseGame.js';

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

export default class CallmeXo extends BaseGame {
  onStart() {
    this.board = Array(9).fill(null);
    this.selectedIndex = 4;
    this.result = null;
    this.winningLine = null;
    this._render();
  }

  _checkWinner(b) {
    const line = LINES.find(([a, m, e]) => b[a] && b[a] === b[m] && b[a] === b[e]);
    if (line) return b[line[0]];
    return b.every(Boolean) ? 'DRAW' : null;
  }

  _winningLine(b) {
    return LINES.find(([a, m, e]) => b[a] && b[a] === b[m] && b[a] === b[e]) || null;
  }

  onKeyDown(e) {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;
    if (/^[1-9]$/.test(e.key)) {
      this._playHuman(Number(e.key) - 1);
      return;
    }
    const moves = {
      ArrowUp: -3,
      ArrowDown: 3,
      ArrowLeft: -1,
      ArrowRight: 1
    };
    if (moves[e.key] !== undefined) {
      e.preventDefault();
      const step = moves[e.key];
      let next = this.selectedIndex;
      do {
        next = (next + step + 9) % 9;
      } while (this.board[next] && next !== this.selectedIndex);
      this.selectedIndex = next;
      this._render();
    } else if (e.key === 'Enter' || e.key === ' ') {
      this._playHuman(this.selectedIndex);
    }
  }

  _minimax(board, turn, depth) {
    const winner = this._checkWinner(board);
    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (winner === 'DRAW') return 0;

    const scores = [];
    for (let i = 0; i < board.length; i++) {
      if (board[i]) continue;
      board[i] = turn;
      scores.push(this._minimax(board, turn === 'O' ? 'X' : 'O', depth + 1));
      board[i] = null;
    }
    return turn === 'O' ? Math.max(...scores) : Math.min(...scores);
  }

  _bestComputerMove() {
    let bestScore = -Infinity;
    const bestMoves = [];
    for (let i = 0; i < this.board.length; i++) {
      if (this.board[i]) continue;
      this.board[i] = 'O';
      const score = this._minimax(this.board, 'X', 0);
      this.board[i] = null;
      if (score > bestScore) {
        bestScore = score;
        bestMoves.length = 0;
        bestMoves.push(i);
      } else if (score === bestScore) {
        bestMoves.push(i);
      }
    }
    return bestMoves[Math.floor(Math.random() * bestMoves.length)];
  }

  _finish(result) {
    this.result = result;
    this.winningLine = result === 'X' || result === 'O' ? this._winningLine(this.board) : null;
    this._render();
    if (result === 'X') {
      this.sound?.play('win');
      return this.triggerGameOver(this.score + 50);
    }
    if (result === 'DRAW') {
      this.sound?.play('point');
      return this.triggerGameOver(this.score + 10);
    }
    return this.triggerGameOver(this.score);
  }

  _render() {
    this.container.innerHTML = '';
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:12px;padding:clamp(8px,2vw,16px);font-family:system-ui,sans-serif;';
    const status = document.createElement('div');
    status.textContent = this.result === 'X'
      ? 'Vous gagnez !'
      : this.result === 'O'
        ? 'L’ordinateur gagne.'
        : this.result === 'DRAW'
          ? 'Match nul.'
          : 'Votre tour · vous jouez X';
    status.style.cssText = 'min-height:1.4em;color:#AAB7C7;font-size:clamp(.85rem,3vw,1rem);text-align:center;';

    const grid = document.createElement('div');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Grille de morpion');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(6px,2vw,10px);padding:clamp(8px,2vw,14px);width:min(320px,100%);box-sizing:border-box;';

    this.board.forEach((cell, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = cell || '';
      const winning = this.winningLine?.includes(idx);
      const selected = this.selectedIndex === idx && !this.result;
      btn.disabled = Boolean(cell) || Boolean(this.result);
      btn.setAttribute('role', 'gridcell');
      btn.setAttribute('aria-label', `Case ${idx + 1}${cell ? `, ${cell}` : ', vide'}`);
      btn.style.cssText = `width:100%;aspect-ratio:1;border-radius:14px;background:${winning ? '#213D39' : selected ? '#202C3A' : '#141C27'};border:${winning ? '2px solid #34D399' : selected ? '2px solid #718096' : '1px solid #2B394A'};font-size:clamp(2rem,10vw,3rem);font-weight:800;color:${cell === 'X' ? '#A78BFA' : '#60A5FA'};cursor:${cell || this.result ? 'default' : 'pointer'};transition:background .12s,border-color .12s;`;
      btn.addEventListener('click', () => this._playHuman(idx));
      grid.appendChild(btn);
    });

    const help = document.createElement('div');
    help.textContent = 'Souris / toucher · flèches puis Entrée · touches 1–9';
    help.style.cssText = 'font-size:clamp(.7rem,2.4vw,.82rem);text-align:center;color:#718096;';
    box.appendChild(status);
    box.appendChild(grid);
    box.appendChild(help);
    this.container.appendChild(box);
  }

  _playHuman(idx) {
    if (!this.isRunning || this.isPaused || this.isGameOver || this.result || this.board[idx]) return;
    this.board[idx] = 'X';
    this.selectedIndex = idx;
    this.sound?.play('click');

    const humanResult = this._checkWinner(this.board);
    if (humanResult) return this._finish(humanResult);

    const aiIdx = this._bestComputerMove();
    if (aiIdx !== undefined) this.board[aiIdx] = 'O';

    const computerResult = this._checkWinner(this.board);
    if (computerResult) return this._finish(computerResult);
    this._render();
  }
}
