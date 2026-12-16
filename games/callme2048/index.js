import { BaseGame } from '@core/BaseGame.js';

const SIZE = 4;
const TARGET = 2048;

export default class Callme2048 extends BaseGame {
  constructor(options) {
    super(options);
    this.container.classList.add('game-content-fit');
    this.container.style.touchAction = 'none';
    this._touchStart = null;
    this._registerSwipeControls();
  }

  onStart() {
    this.grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
    this.hasWon = false;
    this.message = '';
    this.undoState = null;
    this.spawnedCell = null;
    this._spawn();
    this._spawn();
    this._render();
  }

  _registerSwipeControls() {
    const handlePointerDown = (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (event.target.closest('button')) return;
      this._touchStart = { x: event.clientX, y: event.clientY };
      if (typeof this.container.setPointerCapture === 'function') {
        this.container.setPointerCapture(event.pointerId);
      }
    };

    const handlePointerUp = (event) => {
      if (!this._touchStart) return;
      const dx = event.clientX - this._touchStart.x;
      const dy = event.clientY - this._touchStart.y;
      this._touchStart = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;

      if (Math.abs(dx) > Math.abs(dy)) this._move(dx > 0 ? 'right' : 'left');
      else this._move(dy > 0 ? 'down' : 'up');
    };

    const handlePointerCancel = () => {
      this._touchStart = null;
    };

    this.container.addEventListener('pointerdown', handlePointerDown);
    this.container.addEventListener('pointerup', handlePointerUp);
    this.container.addEventListener('pointercancel', handlePointerCancel);
    this.registerCleanup(() => {
      this.container.removeEventListener('pointerdown', handlePointerDown);
      this.container.removeEventListener('pointerup', handlePointerUp);
      this.container.removeEventListener('pointercancel', handlePointerCancel);
    });
  }

  _spawn() {
    const empty = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (this.grid[r][c] === 0) empty.push([r, c]);
      }
    }

    if (!empty.length) return;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    this.grid[r][c] = Math.random() < 0.9 ? 2 : 4;
    this.spawnedCell = `${r}-${c}`;
  }

  _slideRow(row) {
    const tiles = row.filter(Boolean);
    const result = [];
    let score = 0;

    for (let i = 0; i < tiles.length; i++) {
      if (tiles[i] === tiles[i + 1]) {
        const merged = tiles[i] * 2;
        result.push(merged);
        score += merged;
        i += 1;
      } else {
        result.push(tiles[i]);
      }
    }

    while (result.length < SIZE) result.push(0);
    return { row: result, score };
  }

  _move(direction) {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;

    const nextGrid = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
    let mergedScore = 0;

    for (let i = 0; i < SIZE; i++) {
      const indices = direction === 'left' || direction === 'right'
        ? Array.from({ length: SIZE }, (_, index) => index)
        : Array.from({ length: SIZE }, (_, index) => direction === 'up' ? index : SIZE - 1 - index);
      const line = indices.map((index) => (
        direction === 'left' || direction === 'right'
          ? this.grid[i][index]
          : this.grid[index][i]
      ));
      const { row, score } = this._slideRow(
        direction === 'right' ? [...line].reverse() : line
      );
      const movedLine = direction === 'right' ? [...row].reverse() : row;
      mergedScore += score;

      indices.forEach((index, position) => {
        if (direction === 'left' || direction === 'right') nextGrid[i][index] = movedLine[position];
        else nextGrid[index][i] = movedLine[position];
      });
    }

    const moved = nextGrid.some((row, r) => row.some((value, c) => value !== this.grid[r][c]));
    if (!moved) return;

    this.undoState = {
      grid: this.grid.map((row) => [...row]),
      score: this.score,
      hasWon: this.hasWon
    };
    this.grid = nextGrid;
    this.spawnedCell = null;
    if (mergedScore > 0) {
      this.addScore(mergedScore);
      this.sound?.play('point');
    }
    this._spawn();

    if (!this.hasWon && this.grid.some((row) => row.some((value) => value >= TARGET))) {
      this.hasWon = true;
      this.message = '2048 atteint ! Continuez pour viser plus haut.';
      this.sound?.play('win');
    } else if (!this.hasWon) {
      this.message = '';
    }

    const noMovesLeft = !this._hasMoves();
    if (noMovesLeft) this.message = 'Plus de coups possibles';
    this._render();
    if (noMovesLeft) this.triggerGameOver();
  }

  _undo() {
    if (!this.isRunning || this.isPaused || this.isGameOver || !this.undoState) return;
    const previous = this.undoState;
    this.grid = previous.grid;
    this.hasWon = previous.hasWon;
    this.message = this.hasWon ? '2048 atteint ! Continuez pour viser plus haut.' : '';
    this.undoState = null;
    this.spawnedCell = null;
    this.setScore(previous.score);
    this._render();
  }

  _hasMoves() {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (this.grid[r][c] === 0) return true;
        if (c < SIZE - 1 && this.grid[r][c] === this.grid[r][c + 1]) return true;
        if (r < SIZE - 1 && this.grid[r][c] === this.grid[r + 1][c]) return true;
      }
    }
    return false;
  }

  onKeyDown(event) {
    const key = String(event.key || '').toLowerCase();
    if (event.ctrlKey && key === 'z') this._undo();
    else if (key === 'u') this._undo();
    else if (key === 'arrowleft' || key === 'a' || key === 'q') this._move('left');
    else if (key === 'arrowright' || key === 'd') this._move('right');
    else if (key === 'arrowup' || key === 'w' || key === 'z') this._move('up');
    else if (key === 'arrowdown' || key === 's') this._move('down');
  }

  onTouchAction(action, pressed) {
    if (pressed && ['up', 'down', 'left', 'right'].includes(action)) this._move(action);
  }

  _render() {
    this.container.innerHTML = '';
    const game = document.createElement('div');
    game.className = 'callme2048';

    const toolbar = document.createElement('div');
    toolbar.className = 'callme2048-toolbar';
    const status = document.createElement('p');
    status.className = 'callme2048-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.textContent = this.message || 'Glissez les tuiles pour les fusionner.';

    const undo = document.createElement('button');
    undo.type = 'button';
    undo.className = 'callme2048-undo';
    undo.textContent = 'Annuler';
    undo.disabled = !this.undoState;
    undo.setAttribute('aria-label', 'Annuler le dernier déplacement');
    undo.addEventListener('click', () => this._undo());
    toolbar.append(status, undo);

    const board = document.createElement('div');
    board.className = 'callme2048-board';
    board.setAttribute('role', 'grid');
    board.setAttribute('aria-label', 'Plateau 2048');

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const value = this.grid[r][c];
        const tile = document.createElement('div');
        tile.className = 'callme2048-tile';
        tile.dataset.value = String(value);
        tile.setAttribute('role', 'gridcell');
        tile.setAttribute('aria-label', value ? String(value) : 'Case vide');
        if (value) tile.textContent = String(value);
        if (this.spawnedCell === `${r}-${c}`) tile.classList.add('is-new');
        board.appendChild(tile);
      }
    }

    game.append(toolbar, board);
    this.container.appendChild(game);
    this.spawnedCell = null;
  }
}
