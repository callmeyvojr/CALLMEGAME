import { BaseGame } from '@core/BaseGame.js';

const INITIAL_BOARD = [
  ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
  ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
  ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
];

const GLYPHS = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟'
};

const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const KNIGHT_STEPS = [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];

export default class CallmeChess extends BaseGame {
  constructor(options) {
    super(options);
    this.styles = document.createElement('style');
    this.styles.textContent = `
      .callme-chess-shell{--chess-ink:#e7eaf2;--chess-muted:#aab3c5;display:grid;grid-template-columns:minmax(0,1fr) 184px;gap:14px;width:min(100%,690px);margin:0 auto;padding:14px;box-sizing:border-box;color:var(--chess-ink);background:radial-gradient(ellipse at 18% 0%,rgba(124,58,237,.18),transparent 42%),linear-gradient(145deg,#141b2a,#0d1320);border:1px solid rgba(148,163,184,.2);border-radius:18px;box-shadow:0 16px 42px rgba(0,0,0,.26);font-family:system-ui,-apple-system,Segoe UI,sans-serif}
      .callme-chess-main{min-width:0}.callme-chess-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 1px 10px}.callme-chess-brand{font-size:.77rem;font-weight:850;letter-spacing:.13em;color:#c4b5fd}.callme-chess-turn{padding:6px 10px;border:1px solid rgba(167,139,250,.28);border-radius:999px;background:rgba(124,58,237,.13);font-size:.72rem;font-weight:750;color:#ddd6fe;white-space:nowrap}
      .callme-chess-status{min-height:20px;margin:0 2px 9px;color:var(--chess-muted);font-size:.8rem}.callme-chess-status.is-check{color:#fda4af;font-weight:750}
      .callme-chess-frame{padding:7px;border-radius:14px;background:linear-gradient(145deg,#9aa6b2,#3a4655 46%,#101722);box-shadow:0 10px 24px rgba(0,0,0,.32)}.callme-chess-board{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));width:100%;aspect-ratio:1;overflow:hidden;border-radius:8px;box-shadow:0 0 0 1px rgba(255,255,255,.16)}
      .callme-chess-square{position:relative;display:grid;place-items:center;min-width:0;min-height:0;padding:0;border:0;border-radius:0;appearance:none;cursor:pointer;transition:filter .12s,background-color .12s}.callme-chess-square.light{background:#e8e5d9}.callme-chess-square.dark{background:#607873}.callme-chess-square:hover{filter:brightness(1.09)}.callme-chess-square.last-move{background-image:linear-gradient(rgba(250,204,21,.28),rgba(250,204,21,.28))}.callme-chess-square.selected{background-color:#d6a94f;box-shadow:inset 0 0 0 3px #f4d485;z-index:1}.callme-chess-square.king-check{box-shadow:inset 0 0 0 4px #f05252;background-image:linear-gradient(rgba(239,68,68,.22),rgba(239,68,68,.22))}
      .callme-chess-piece{position:relative;z-index:2;display:block;font-family:"Segoe UI Symbol",serif;font-size:clamp(1.55rem,6.6vw,3rem);line-height:1;user-select:none;filter:drop-shadow(0 2px 1px rgba(0,0,0,.28))}.callme-chess-piece.white{color:#fffdf5;text-shadow:0 1px 2px #3b4655,0 0 1px #1f2937}.callme-chess-piece.black{color:#252b39;text-shadow:0 1px 1px rgba(255,255,255,.4)}
      .callme-chess-dot{position:absolute;width:22%;aspect-ratio:1;border-radius:50%;background:rgba(20,35,34,.34);z-index:1}.callme-chess-capture{position:absolute;inset:5%;border:3px solid rgba(220,38,38,.68);border-radius:50%;z-index:1}.callme-chess-coordinate{position:absolute;z-index:3;left:3px;top:2px;font-size:clamp(.48rem,1.3vw,.65rem);font-weight:750;line-height:1;opacity:.72;pointer-events:none}.callme-chess-square.light .callme-chess-coordinate{color:#52605c}.callme-chess-square.dark .callme-chess-coordinate{color:#eef2e8}
      .callme-chess-side{display:flex;flex-direction:column;gap:10px;min-width:0}.callme-chess-card{padding:11px;border:1px solid rgba(148,163,184,.15);border-radius:13px;background:rgba(255,255,255,.035)}.callme-chess-card-title{margin:0 0 8px;color:#bdc7d8;font-size:.67rem;font-weight:850;letter-spacing:.1em;text-transform:uppercase}.callme-chess-captured{min-height:22px;color:#e5e7eb;font-family:"Segoe UI Symbol",serif;font-size:1.28rem;line-height:1.25;word-break:break-word}.callme-chess-captured.black-pieces{color:#c4b5fd}.callme-chess-moves{display:flex;flex-direction:column;gap:4px;max-height:204px;overflow:auto;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:.73rem}.callme-chess-move{display:grid;grid-template-columns:30px 1fr 1fr;gap:5px;padding:4px 5px;border-radius:6px;background:rgba(255,255,255,.035);color:#dce2ed}.callme-chess-move-number{color:#8793a7}.callme-chess-move.recent{background:rgba(124,58,237,.16);color:#f5f3ff}.callme-chess-hint{margin:0;color:#9da9bc;font-size:.7rem;line-height:1.45}.callme-chess-undo{width:100%;min-height:40px;border:1px solid rgba(167,139,250,.35);border-radius:10px;background:rgba(124,58,237,.15);color:#e9ddff;font:700 .8rem system-ui,sans-serif;cursor:pointer}.callme-chess-undo:hover:not(:disabled){background:rgba(124,58,237,.28)}.callme-chess-undo:disabled{opacity:.42;cursor:not-allowed}
      @media(max-width:620px){.callme-chess-shell{grid-template-columns:minmax(0,1fr);width:min(100%,470px);gap:10px;padding:10px}.callme-chess-side{display:grid;grid-template-columns:1fr 1fr;gap:8px}.callme-chess-move-card{grid-column:1/-1}.callme-chess-moves{max-height:110px}.callme-chess-hint-card{grid-column:1/-1}.callme-chess-piece{font-size:clamp(1.55rem,9vw,2.7rem)}}
      @media(max-width:360px){.callme-chess-shell{padding:7px;gap:8px}.callme-chess-frame{padding:5px}.callme-chess-side{gap:6px}.callme-chess-card{padding:8px}}
    `;
  }

  onStart() {
    this.container.classList.add('game-content-fit');
    this.board = INITIAL_BOARD.map((row) => [...row]);
    this.turn = 'w';
    this.selected = null;
    this.lastMove = null;
    this.castlingRights = { K: true, Q: true, k: true, q: true };
    this.enPassantTarget = null;
    this.captured = { w: [], b: [] };
    this.history = [];
    this.moveLog = [];
    this.halfMoveClock = 0;
    this.positionCounts = new Map();
    this.statusMessage = 'À vous de jouer — les blancs commencent.';
    this.positionCounts.set(this._positionKey(), 1);
    this._render();
  }

  destroy() {
    this.container.classList.remove('game-content-fit');
    super.destroy();
  }

  _pieceColor(piece) {
    if (!piece) return null;
    return piece === piece.toUpperCase() ? 'w' : 'b';
  }

  _pieceValue(piece) {
    return piece ? PIECE_VALUES[piece.toLowerCase()] : 0;
  }

  _copyBoard(board) {
    return board.map((row) => [...row]);
  }

  _positionKey() {
    const layout = this.board.map((row) => row.map((piece) => piece || '-').join('')).join('/');
    const rights = Object.keys(this.castlingRights).filter((right) => this.castlingRights[right]).join('');
    const enPassant = this.enPassantTarget
      ? `${this.enPassantTarget.r},${this.enPassantTarget.c}`
      : '-';
    return `${layout}:${this.turn}:${rights}:${enPassant}`;
  }

  _findKing(color, board = this.board) {
    const king = color === 'w' ? 'K' : 'k';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] === king) return { r, c };
      }
    }
    return null;
  }

  _isSquareAttacked(r, c, byColor, board = this.board) {
    const pawn = byColor === 'w' ? 'P' : 'p';
    const pawnRow = r + (byColor === 'w' ? 1 : -1);
    for (const dc of [-1, 1]) {
      if (board[pawnRow]?.[c + dc] === pawn) return true;
    }

    const knight = byColor === 'w' ? 'N' : 'n';
    for (const [dr, dc] of KNIGHT_STEPS) {
      if (board[r + dr]?.[c + dc] === knight) return true;
    }

    const king = byColor === 'w' ? 'K' : 'k';
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if ((dr || dc) && board[r + dr]?.[c + dc] === king) return true;
      }
    }

    const rays = [
      [-1, 0, 'r'], [1, 0, 'r'], [0, -1, 'r'], [0, 1, 'r'],
      [-1, -1, 'b'], [-1, 1, 'b'], [1, -1, 'b'], [1, 1, 'b']
    ];
    for (const [dr, dc, rayType] of rays) {
      for (let step = 1; step < 8; step++) {
        const piece = board[r + dr * step]?.[c + dc * step];
        if (!piece) continue;
        if (this._pieceColor(piece) === byColor) {
          const type = piece.toLowerCase();
          if (type === 'q' || type === rayType) return true;
        }
        break;
      }
    }
    return false;
  }

  _isInCheck(color, board = this.board) {
    const king = this._findKing(color, board);
    return king ? this._isSquareAttacked(king.r, king.c, color === 'w' ? 'b' : 'w', board) : true;
  }

  _simulateMove(board, move) {
    const next = this._copyBoard(board);
    const piece = next[move.from.r][move.from.c];
    next[move.from.r][move.from.c] = null;
    if (move.enPassant) next[move.from.r][move.to.c] = null;
    if (move.castle) {
      const rookFrom = move.to.c === 6 ? 7 : 0;
      const rookTo = move.to.c === 6 ? 5 : 3;
      next[move.to.r][rookTo] = next[move.to.r][rookFrom];
      next[move.to.r][rookFrom] = null;
    }
    const promotes = piece?.toLowerCase() === 'p' && (move.to.r === 0 || move.to.r === 7);
    next[move.to.r][move.to.c] = promotes
      ? (this._pieceColor(piece) === 'w' ? 'Q' : 'q')
      : piece;
    return next;
  }

  _getPseudoMoves(r, c, board, castlingRights, enPassantTarget) {
    const piece = board[r][c];
    const color = this._pieceColor(piece);
    if (!color) return [];
    const enemy = color === 'w' ? 'b' : 'w';
    const type = piece.toLowerCase();
    const moves = [];
    const add = (nr, nc, extra = {}) => {
      if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) return false;
      const target = board[nr][nc];
      if (target && (this._pieceColor(target) === color || target.toLowerCase() === 'k')) return false;
      const promotes = type === 'p' && (nr === 0 || nr === 7);
      moves.push({
        from: { r, c },
        to: { r: nr, c: nc },
        ...extra,
        ...(promotes ? { promotion: color === 'w' ? 'Q' : 'q' } : {})
      });
      return !target;
    };

    if (type === 'p') {
      const direction = color === 'w' ? -1 : 1;
      const startRow = color === 'w' ? 6 : 1;
      const oneStep = r + direction;
      if (oneStep >= 0 && oneStep < 8 && !board[oneStep][c]) {
        add(oneStep, c);
        const twoSteps = r + direction * 2;
        if (r === startRow && !board[twoSteps][c]) add(twoSteps, c);
      }
      for (const dc of [-1, 1]) {
        const targetRow = r + direction;
        const targetCol = c + dc;
        const target = board[targetRow]?.[targetCol];
        if (target && this._pieceColor(target) === enemy && target.toLowerCase() !== 'k') {
          add(targetRow, targetCol);
        } else if (enPassantTarget?.r === targetRow && enPassantTarget.c === targetCol) {
          moves.push({
            from: { r, c },
            to: { r: targetRow, c: targetCol },
            enPassant: true
          });
        }
      }
      return moves;
    }

    const slide = (directions, max = 7) => {
      for (const [dr, dc] of directions) {
        for (let step = 1; step <= max; step++) {
          if (!add(r + dr * step, c + dc * step)) break;
        }
      }
    };

    if (type === 'n') {
      for (const [dr, dc] of KNIGHT_STEPS) add(r + dr, c + dc);
    } else if (type === 'b') {
      slide([[-1, -1], [-1, 1], [1, -1], [1, 1]]);
    } else if (type === 'r') {
      slide([[-1, 0], [1, 0], [0, -1], [0, 1]]);
    } else if (type === 'q') {
      slide([[-1, -1], [-1, 1], [1, -1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]]);
    } else if (type === 'k') {
      slide([[-1, -1], [-1, 1], [1, -1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]], 1);
      const homeRow = color === 'w' ? 7 : 0;
      if (r === homeRow && c === 4 && !this._isInCheck(color, board)) {
        const kingSide = color === 'w' ? 'K' : 'k';
        const queenSide = color === 'w' ? 'Q' : 'q';
        const rook = color === 'w' ? 'R' : 'r';
        if (castlingRights[kingSide] && board[homeRow][7] === rook && !board[homeRow][5] && !board[homeRow][6]) {
          moves.push({ from: { r, c }, to: { r: homeRow, c: 6 }, castle: true });
        }
        if (castlingRights[queenSide] && board[homeRow][0] === rook && !board[homeRow][1] && !board[homeRow][2] && !board[homeRow][3]) {
          moves.push({ from: { r, c }, to: { r: homeRow, c: 2 }, castle: true });
        }
      }
    }
    return moves;
  }

  _getLegalMoves(r, c, color = 'w', board = this.board, castlingRights = this.castlingRights, enPassantTarget = this.enPassantTarget) {
    if (!board[r]?.[c] || this._pieceColor(board[r][c]) !== color) return [];
    const enemy = color === 'w' ? 'b' : 'w';
    const pseudo = this._getPseudoMoves(r, c, board, castlingRights, enPassantTarget);
    return pseudo.filter((move) => {
      if (move.castle) {
        const transitCol = move.to.c === 6 ? 5 : 3;
        const transit = this._copyBoard(board);
        transit[r][c] = null;
        transit[r][transitCol] = color === 'w' ? 'K' : 'k';
        if (this._isSquareAttacked(r, transitCol, enemy, transit)) return false;
      }
      const next = this._simulateMove(board, move);
      const king = this._findKing(color, next);
      return king && !this._isSquareAttacked(king.r, king.c, enemy, next);
    });
  }

  _getAllLegalMoves(color, board = this.board, castlingRights = this.castlingRights, enPassantTarget = this.enPassantTarget) {
    const moves = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (this._pieceColor(board[r][c]) === color) {
          moves.push(...this._getLegalMoves(r, c, color, board, castlingRights, enPassantTarget));
        }
      }
    }
    return moves;
  }

  _snapshot() {
    return {
      board: this._copyBoard(this.board),
      turn: this.turn,
      castlingRights: { ...this.castlingRights },
      enPassantTarget: this.enPassantTarget ? { ...this.enPassantTarget } : null,
      lastMove: this.lastMove ? { from: { ...this.lastMove.from }, to: { ...this.lastMove.to } } : null,
      captured: { w: [...this.captured.w], b: [...this.captured.b] },
      moveLog: this.moveLog.map((move) => ({ ...move })),
      score: this.score,
      halfMoveClock: this.halfMoveClock,
      positionCounts: new Map(this.positionCounts),
      statusMessage: this.statusMessage
    };
  }

  _restore(snapshot) {
    this.board = this._copyBoard(snapshot.board);
    this.turn = snapshot.turn;
    this.castlingRights = { ...snapshot.castlingRights };
    this.enPassantTarget = snapshot.enPassantTarget ? { ...snapshot.enPassantTarget } : null;
    this.lastMove = snapshot.lastMove
      ? { from: { ...snapshot.lastMove.from }, to: { ...snapshot.lastMove.to } }
      : null;
    this.captured = { w: [...snapshot.captured.w], b: [...snapshot.captured.b] };
    this.moveLog = snapshot.moveLog.map((move) => ({ ...move }));
    this.setScore(snapshot.score);
    this.halfMoveClock = snapshot.halfMoveClock;
    this.positionCounts = new Map(snapshot.positionCounts);
    this.statusMessage = snapshot.statusMessage;
    this.selected = null;
  }

  _capturedPiece(move, board = this.board) {
    return move.enPassant
      ? (this._pieceColor(board[move.from.r][move.from.c]) === 'w' ? 'p' : 'P')
      : board[move.to.r][move.to.c];
  }

  _updateCastlingRights(move, piece, captured) {
    const homeRow = (color) => color === 'w' ? 7 : 0;
    if (piece === 'K') {
      this.castlingRights.K = false;
      this.castlingRights.Q = false;
    } else if (piece === 'k') {
      this.castlingRights.k = false;
      this.castlingRights.q = false;
    }

    const rookRight = (color, row, col) => {
      if (row !== homeRow(color)) return null;
      if (color === 'w' && col === 0) return 'Q';
      if (color === 'w' && col === 7) return 'K';
      if (color === 'b' && col === 0) return 'q';
      if (color === 'b' && col === 7) return 'k';
      return null;
    };
    if (piece?.toLowerCase() === 'r') {
      const right = rookRight(this._pieceColor(piece), move.from.r, move.from.c);
      if (right) this.castlingRights[right] = false;
    }
    if (captured?.toLowerCase() === 'r') {
      const right = rookRight(this._pieceColor(captured), move.to.r, move.to.c);
      if (right) this.castlingRights[right] = false;
    }
  }

  _formatMove(move, piece, captured) {
    if (move.castle) return move.to.c === 6 ? 'O-O' : 'O-O-O';
    const files = 'abcdefgh';
    const destination = `${files[move.to.c]}${8 - move.to.r}`;
    const name = piece.toLowerCase() === 'p' ? '' : piece.toUpperCase();
    return `${name}${captured ? 'x' : ''}${destination}${move.promotion ? '=D' : ''}`;
  }

  _applyMove(move, color) {
    const piece = this.board[move.from.r][move.from.c];
    const captured = this._capturedPiece(move);
    const notation = this._formatMove(move, piece, captured);
    this._updateCastlingRights(move, piece, captured);
    this.board = this._simulateMove(this.board, move);
    this.enPassantTarget = piece.toLowerCase() === 'p' && Math.abs(move.to.r - move.from.r) === 2
      ? { r: (move.from.r + move.to.r) / 2, c: move.from.c }
      : null;
    if (captured) this.captured[color].push(captured);
    this.lastMove = { from: { ...move.from }, to: { ...move.to } };
    this.moveLog.push({
      number: Math.ceil((this.moveLog.length + 1) / 2),
      color,
      notation
    });
    this.turn = color === 'w' ? 'b' : 'w';
    this.halfMoveClock = piece.toLowerCase() === 'p' || captured
      ? 0
      : this.halfMoveClock + 1;
    const positionKey = this._positionKey();
    this.positionCounts.set(positionKey, (this.positionCounts.get(positionKey) || 0) + 1);
    if (color === 'w' && captured) this.addScore(this._pieceValue(captured) * 10);
  }

  _isInsufficientMaterial(board = this.board) {
    const minorPieces = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (!piece || piece.toLowerCase() === 'k') continue;
        const type = piece.toLowerCase();
        if (type === 'p' || type === 'r' || type === 'q') return false;
        minorPieces.push({ type, squareColor: (r + c) % 2 });
      }
    }
    if (minorPieces.length <= 1) return true;
    return minorPieces.every((piece) => piece.type === 'b') &&
      minorPieces.every((piece) => piece.squareColor === minorPieces[0].squareColor);
  }

  _finishIfNeeded(color) {
    const inCheck = this._isInCheck(color);
    const legalMoves = this._getAllLegalMoves(color);
    if (!legalMoves.length) {
      this.statusMessage = inCheck
        ? (color === 'b' ? 'Échec et mat — vous gagnez !' : 'Échec et mat — les noirs gagnent.')
        : 'Pat — partie nulle.';
      this._render();
      this.triggerGameOver(inCheck && color === 'b' ? this.score + 100 : this.score);
      return true;
    }
    if (this._isInsufficientMaterial()) {
      this.statusMessage = 'Matériel insuffisant — partie nulle.';
      this._render();
      this.triggerGameOver(this.score);
      return true;
    }
    if (this.halfMoveClock >= 100) {
      this.statusMessage = 'Règle des 50 coups — partie nulle.';
      this._render();
      this.triggerGameOver(this.score);
      return true;
    }
    if ((this.positionCounts.get(this._positionKey()) || 0) >= 3) {
      this.statusMessage = 'Position répétée trois fois — partie nulle.';
      this._render();
      this.triggerGameOver(this.score);
      return true;
    }
    this.statusMessage = inCheck
      ? (color === 'w' ? 'Échec — défendez votre roi.' : 'L’ordinateur est en échec.')
      : (color === 'w' ? 'À vous de jouer — les blancs.' : 'L’ordinateur joue — noirs.');
    return false;
  }

  _scoreComputerMove(move) {
    const piece = this.board[move.from.r][move.from.c];
    const captured = this._capturedPiece(move);
    const next = this._simulateMove(this.board, move);
    const movedPiece = next[move.to.r][move.to.c];
    let score = this._pieceValue(captured) * 12;

    const whiteKing = this._findKing('w', next);
    if (whiteKing && this._isSquareAttacked(whiteKing.r, whiteKing.c, 'b', next)) score += 35;
    if (this._isSquareAttacked(move.to.r, move.to.c, 'w', next)) {
      const defended = this._isSquareAttacked(move.to.r, move.to.c, 'b', next);
      score -= this._pieceValue(movedPiece) * (defended ? 4 : 8);
    }
    const centerDistance = Math.abs(3.5 - move.to.r) + Math.abs(3.5 - move.to.c);
    score += Math.max(0, 7 - centerDistance) * 0.35;
    if (piece.toLowerCase() === 'p' && (move.to.r === 0 || move.to.r === 7)) score += 90;
    return score + Math.random() * 0.15;
  }

  _aiTurn() {
    const candidates = this._getAllLegalMoves('b');
    if (!candidates.length) {
      this._finishIfNeeded('b');
      return;
    }
    const ranked = candidates
      .map((move) => ({ move, score: this._scoreComputerMove(move) }))
      .sort((a, b) => b.score - a.score);
    const bestScore = ranked[0].score;
    const nearBest = ranked.filter((candidate) => candidate.score >= bestScore - 0.2);
    const move = nearBest[Math.floor(Math.random() * nearBest.length)].move;
    this._applyMove(move, 'b');
    this._finishIfNeeded('w');
  }

  _clickSquare(r, c) {
    if (!this.isRunning || this.isPaused || this.isGameOver || this.turn !== 'w') return;

    if (this.selected) {
      const legalMoves = this._getLegalMoves(this.selected.r, this.selected.c);
      const move = legalMoves.find((candidate) => candidate.to.r === r && candidate.to.c === c);
      if (move) {
        this.history.push(this._snapshot());
        this._applyMove(move, 'w');
        this.selected = null;
        this.sound?.play('point');
        if (!this._finishIfNeeded('b')) {
          this._aiTurn();
          if (!this.isGameOver) this._render();
        }
        return;
      }
    }

    if (this._pieceColor(this.board[r][c]) === 'w') {
      this.selected = { r, c };
      this.sound?.play('click');
    } else if (this.selected) {
      this.selected = null;
    }
    this._render();
  }

  _undo() {
    if (!this.isRunning || this.isGameOver || !this.history.length) return;
    this._restore(this.history.pop());
    this.sound?.play('click');
    this._render();
  }

  _element(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  _render() {
    this.container.innerHTML = '';
    this.container.appendChild(this.styles);

    const shell = this._element('div', 'callme-chess-shell');
    const main = this._element('div', 'callme-chess-main');
    const heading = this._element('div', 'callme-chess-heading');
    heading.appendChild(this._element('span', 'callme-chess-brand', 'CALLME • CHESS'));
    const turnLabel = this.turn === 'w' ? 'À VOUS · BLANCS' : 'ORDINATEUR · NOIRS';
    heading.appendChild(this._element('span', 'callme-chess-turn', turnLabel));
    main.appendChild(heading);

    const status = this._element('p', 'callme-chess-status', this.statusMessage);
    if (this._isInCheck(this.turn) && !this.isGameOver) status.classList.add('is-check');
    main.appendChild(status);

    const frame = this._element('div', 'callme-chess-frame');
    const boardEl = this._element('div', 'callme-chess-board');
    const legalMoves = this.selected ? this._getLegalMoves(this.selected.r, this.selected.c) : [];
    const checkedKing = this._isInCheck(this.turn) ? this._findKing(this.turn) : null;
    const files = 'abcdefgh';

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = this.board[r][c];
        const targetMove = legalMoves.find((move) => move.to.r === r && move.to.c === c);
        const isSelected = this.selected?.r === r && this.selected?.c === c;
        const isLastMove = this.lastMove &&
          ((this.lastMove.from.r === r && this.lastMove.from.c === c) ||
           (this.lastMove.to.r === r && this.lastMove.to.c === c));
        const isCheckedKing = checkedKing?.r === r && checkedKing?.c === c;
        const classes = [
          'callme-chess-square',
          (r + c) % 2 === 0 ? 'light' : 'dark',
          isSelected ? 'selected' : '',
          isLastMove ? 'last-move' : '',
          isCheckedKing ? 'king-check' : ''
        ].filter(Boolean).join(' ');
        const square = this._element('button', classes);
        square.type = 'button';
        square.setAttribute('aria-label', `${files[c]}${8 - r}${piece ? ` ${piece.toUpperCase()}` : ''}`);
        square.setAttribute('aria-pressed', String(Boolean(isSelected)));
        square.addEventListener('click', () => this._clickSquare(r, c));

        if (targetMove && piece) square.appendChild(this._element('span', 'callme-chess-capture'));
        else if (targetMove) square.appendChild(this._element('span', 'callme-chess-dot'));
        if (piece) {
          const pieceColor = this._pieceColor(piece) === 'w' ? 'white' : 'black';
          square.appendChild(this._element('span', `callme-chess-piece ${pieceColor}`, GLYPHS[piece]));
        }
        if (c === 0) square.appendChild(this._element('span', 'callme-chess-coordinate', String(8 - r)));
        if (r === 7) square.appendChild(this._element('span', 'callme-chess-coordinate', files[c]));
        boardEl.appendChild(square);
      }
    }

    frame.appendChild(boardEl);
    main.appendChild(frame);
    shell.appendChild(main);

    const side = this._element('aside', 'callme-chess-side');
    const capturedByWhite = this._element('section', 'callme-chess-card');
    capturedByWhite.appendChild(this._element('h3', 'callme-chess-card-title', 'Pris par vous'));
    capturedByWhite.appendChild(this._element(
      'div',
      'callme-chess-captured black-pieces',
      this.captured.w.length ? this.captured.w.map((piece) => GLYPHS[piece]).join(' ') : '—'
    ));
    side.appendChild(capturedByWhite);

    const capturedByBlack = this._element('section', 'callme-chess-card');
    capturedByBlack.appendChild(this._element('h3', 'callme-chess-card-title', 'Pris par l’ordinateur'));
    capturedByBlack.appendChild(this._element(
      'div',
      'callme-chess-captured',
      this.captured.b.length ? this.captured.b.map((piece) => GLYPHS[piece]).join(' ') : '—'
    ));
    side.appendChild(capturedByBlack);

    const moveCard = this._element('section', 'callme-chess-card callme-chess-move-card');
    moveCard.appendChild(this._element('h3', 'callme-chess-card-title', 'Coups joués'));
    const moveList = this._element('div', 'callme-chess-moves');
    if (!this.moveLog.length) {
      moveList.appendChild(this._element('p', 'callme-chess-hint', 'La partie commence. Choisissez une pièce blanche.'));
    } else {
      for (let i = 0; i < this.moveLog.length; i += 2) {
        const whiteMove = this.moveLog[i];
        const blackMove = this.moveLog[i + 1];
        const row = this._element('div', `callme-chess-move${i >= this.moveLog.length - 2 ? ' recent' : ''}`);
        row.appendChild(this._element('span', 'callme-chess-move-number', `${whiteMove.number}.`));
        row.appendChild(this._element('span', '', whiteMove.notation));
        row.appendChild(this._element('span', '', blackMove?.notation || '…'));
        moveList.appendChild(row);
      }
    }
    moveCard.appendChild(moveList);
    side.appendChild(moveCard);

    const hintCard = this._element('section', 'callme-chess-card callme-chess-hint-card');
    hintCard.appendChild(this._element('p', 'callme-chess-hint', 'Roque, prise en passant, promotion en dame et règles de nulle inclus. Annulez pour reprendre un coup.'));
    side.appendChild(hintCard);

    const undo = this._element('button', 'callme-chess-undo', '↶  Annuler mon coup');
    undo.type = 'button';
    undo.disabled = !this.history.length || this.isGameOver;
    undo.addEventListener('click', () => this._undo());
    side.appendChild(undo);
    shell.appendChild(side);
    this.container.appendChild(shell);
  }
}
