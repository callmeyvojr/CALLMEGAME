import { BaseGame } from '@core/BaseGame.js';

export default class Callme2048 extends BaseGame {
  onStart() {
    this.grid = Array.from({ length: 4 }, () => Array(4).fill(0));
    this._touchStart = null;
    this._registerSwipeControls();
    this._spawn();
    this._spawn();
    this._render();
  }

  _registerSwipeControls() {
    const handlePointerDown = (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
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

      if (Math.max(Math.abs(dx), Math.abs(dy)) < 28) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        this._move(dx > 0 ? 'right' : 'left');
      } else {
        this._move(dy > 0 ? 'down' : 'up');
      }
    };

    this.container.addEventListener('pointerdown', handlePointerDown);
    this.container.addEventListener('pointerup', handlePointerUp);
    const handlePointerCancel = () => {
      this._touchStart = null;
    };
    this.container.addEventListener('pointercancel', handlePointerCancel);

    this.registerCleanup(() => {
      this.container.removeEventListener('pointerdown', handlePointerDown);
      this.container.removeEventListener('pointerup', handlePointerUp);
      this.container.removeEventListener('pointercancel', handlePointerCancel);
    });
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
      let finalLine = line;
      if (dir === 'right') finalLine = [...line].reverse();
      if (dir === 'down') finalLine = [...line].reverse();

      if (dir === 'left') {
        if (this.grid[i].some((value, c) => value !== finalLine[c])) moved = true;
        this.grid[i] = [...finalLine];
      } else if (dir === 'right') {
        if (this.grid[i].some((value, c) => value !== finalLine[c])) moved = true;
        this.grid[i] = [...finalLine];
      } else if (dir === 'up') {
        [0, 1, 2, 3].forEach((r) => {
          if (this.grid[r][i] !== line[r]) moved = true;
          this.grid[r][i] = line[r];
        });
      } else {
        [0, 1, 2, 3].forEach((r) => {
          const value = line[3 - r];
          if (this.grid[r][i] !== value) moved = true;
          this.grid[r][i] = value;
        });
      }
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
    const k = String(e.key).toLowerCase();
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
    wrap.className = 'callme2048-grid';
    wrap.setAttribute('role', 'grid');
    wrap.setAttribute('aria-label', 'Plateau 2048');
    wrap.style.cssText = 'display:grid;grid-template-columns:repeat(4,minmax(56px,72px));gap:8px;padding:14px;background:#141821;border-radius:12px;border:1px solid #252B38;width:fit-content;max-width:calc(100% - 28px);box-sizing:border-box;';

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const val = this.grid[r][c];
        const tile = document.createElement('div');
        tile.textContent = val ? String(val) : '';
        tile.setAttribute('role', 'gridcell');
        tile.setAttribute('aria-label', val ? String(val) : 'Case vide');
        tile.style.cssText = `width:clamp(56px,18vw,72px);height:clamp(56px,18vw,72px);border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:clamp(1rem,4vw,1.35rem);background:${val ? (val >= 128 ? '#8B5CF6' : '#1E2534') : '#0B0D12'};color:#F8FAFC;`;
        wrap.appendChild(tile);
      }
    }
    this.container.appendChild(wrap);
  }
}
