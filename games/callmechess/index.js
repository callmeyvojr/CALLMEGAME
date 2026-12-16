import { BaseGame } from '@core/BaseGame.js';

const INITIAL_BOARD = [
  ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
  ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
  ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
];

const GLYPHS = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟'
};

export default class CallmeChess extends BaseGame {
  onStart() {
    this.board = INITIAL_BOARD.map((row) => [...row]);
    this.selected = null;
    this._render();
  }

  _isWhite(p) { return Boolean(p && p === p.toUpperCase()); }

  _getMoves(r, c) {
    const p = this.board[r][c];
    if (!this._isWhite(p)) return [];
    const moves = [];
    const tryAdd = (nr, nc) => {
      if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) return false;
      const target = this.board[nr][nc];
      if (!target) {
        moves.push([nr, nc]);
        return true;
      }
      if (!this._isWhite(target)) {
        moves.push([nr, nc]);
      }
      return false;
    };

    if (p === 'P') {
      if (r > 0 && !this.board[r - 1][c]) moves.push([r - 1, c]);
      if (r === 6 && !this.board[r - 1][c] && !this.board[r - 2][c]) moves.push([r - 2, c]);
      if (r > 0 && c > 0 && this._isWhite(this.board[r - 1][c - 1]) === false && this.board[r - 1][c - 1]) moves.push([r - 1, c - 1]);
      if (r > 0 && c < 7 && this._isWhite(this.board[r - 1][c + 1]) === false && this.board[r - 1][c + 1]) moves.push([r - 1, c + 1]);
    } else if (p === 'R') {
      for (let dr = -1; dr <= 1; dr += 2) for (let k = 1; k < 8; k++) if (!tryAdd(r + dr * k, c)) break;
      for (let dc = -1; dc <= 1; dc += 2) for (let k = 1; k < 8; k++) if (!tryAdd(r, c + dc * k)) break;
    } else if (p === 'B') {
      for (let dr = -1; dr <= 1; dr += 2) for (let dc = -1; dc <= 1; dc += 2) for (let k = 1; k < 8; k++) if (!tryAdd(r + dr * k, c + dc * k)) break;
    } else if (p === 'Q') {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        for (let k = 1; k < 8; k++) if (!tryAdd(r + dr * k, c + dc * k)) break;
      }
    } else if (p === 'N') {
      [[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]].forEach(([dr, dc]) => tryAdd(r + dr, c + dc));
    } else if (p === 'K') {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) tryAdd(r + dr, c + dc);
    }
    return moves;
  }

  _render() {
    this.container.innerHTML = '';
    const legal = this.selected ? this._getMoves(this.selected.r, this.selected.c) : [];
    const boardEl = document.createElement('div');
    boardEl.style.cssText = 'display:grid;grid-template-columns:repeat(8,minmax(38px,46px));border:2px solid #252B38;border-radius:8px;overflow:hidden;width:min(382px,100%);box-sizing:border-box;';

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const isLight = (r + c) % 2 === 0;
        const isTarget = legal.some(([mr, mc]) => mr === r && mc === c);
        const isSel = this.selected && this.selected.r === r && this.selected.c === c;
        const p = this.board[r][c];

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = p ? GLYPHS[p] : '';
        btn.style.cssText = `width:100%;aspect-ratio:1;font-size:clamp(1.25rem,6vw,1.55rem);background:${isSel ? '#8B5CF6' : isTarget ? '#2563EB' : isLight ? '#1E2534' : '#11151E'};color:${this._isWhite(p) ? '#F8FAFC' : '#C4B5FD'};`;
        btn.addEventListener('click', () => this._clickSquare(r, c, legal));
        boardEl.appendChild(btn);
      }
    }

    this.container.appendChild(boardEl);
  }

  _clickSquare(r, c, legal) {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;
    if (this.selected && legal.some(([mr, mc]) => mr === r && mc === c)) {
      const captured = this.board[r][c];
      this.board[r][c] = this.board[this.selected.r][this.selected.c];
      this.board[this.selected.r][this.selected.c] = null;
      this.selected = null;
      this.sound?.play('point');
      this.addScore(captured ? 30 : 5);
      this._aiTurn();
      this._render();
      return;
    }

    if (this._isWhite(this.board[r][c])) {
      this.selected = { r, c };
      this.sound?.play('click');
      this._render();
    }
  }

  _aiTurn() {
    const blackPieces = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (this.board[r][c] && !this._isWhite(this.board[r][c])) {
          blackPieces.push([r, c]);
        }
      }
    }

    const candidates = [];
    for (const [r, c] of blackPieces) {
      for (const [nr, nc] of this._getBlackMoves(r, c)) {
        candidates.push({ r, c, nr, nc, capture: Boolean(this.board[nr][nc]) });
      }
    }

    if (!candidates.length) {
      this.triggerGameOver(this.score);
      return;
    }

    const captures = candidates.filter((move) => move.capture);
    const pool = captures.length ? captures : candidates;
    const move = pool[Math.floor(Math.random() * pool.length)];
    this.board[move.nr][move.nc] = this.board[move.r][move.c];
    this.board[move.r][move.c] = null;

    if (!this.board.some((row) => row.some((piece) => piece === 'K'))) {
      this.triggerGameOver(this.score);
    } else if (!this.board.some((row) => row.some((piece) => piece && !this._isWhite(piece)))) {
      this.triggerGameOver(this.score + 100);
    }
  }

  _getBlackMoves(r, c) {
    const piece = this.board[r][c];
    if (!piece || this._isWhite(piece)) return [];
    const moves = [];
    const tryAdd = (nr, nc) => {
      if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) return false;
      const target = this.board[nr][nc];
      if (!target) {
        moves.push([nr, nc]);
        return true;
      }
      if (this._isWhite(target)) moves.push([nr, nc]);
      return false;
    };

    if (piece === 'p') {
      if (r < 7 && !this.board[r + 1][c]) {
        moves.push([r + 1, c]);
        if (r === 1 && !this.board[r + 2][c]) moves.push([r + 2, c]);
      }
      if (r < 7 && c > 0 && this._isWhite(this.board[r + 1][c - 1])) moves.push([r + 1, c - 1]);
      if (r < 7 && c < 7 && this._isWhite(this.board[r + 1][c + 1])) moves.push([r + 1, c + 1]);
    } else if (piece === 'r') {
      for (let dr = -1; dr <= 1; dr += 2) for (let k = 1; k < 8; k++) if (!tryAdd(r + dr * k, c)) break;
      for (let dc = -1; dc <= 1; dc += 2) for (let k = 1; k < 8; k++) if (!tryAdd(r, c + dc * k)) break;
    } else if (piece === 'b') {
      for (let dr = -1; dr <= 1; dr += 2) for (let dc = -1; dc <= 1; dc += 2) for (let k = 1; k < 8; k++) if (!tryAdd(r + dr * k, c + dc * k)) break;
    } else if (piece === 'q') {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        for (let k = 1; k < 8; k++) if (!tryAdd(r + dr * k, c + dc * k)) break;
      }
    } else if (piece === 'n') {
      [[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]].forEach(([dr, dc]) => tryAdd(r + dr, c + dc));
    } else if (piece === 'k') {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) tryAdd(r + dr, c + dc);
    }
    return moves;
  }
}
