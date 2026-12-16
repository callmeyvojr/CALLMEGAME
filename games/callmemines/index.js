import { BaseGame } from '@core/BaseGame.js';

export default class CallmeMines extends BaseGame {
  onStart() {
    this.size = 8;
    this.minesCount = 10;
    this.flagMode = false;
    this.revealed = 0;
    this.grid = Array.from({ length: this.size }, () =>
      Array.from({ length: this.size }, () => ({ mine: false, open: false, flag: false, adj: 0 }))
    );

    let placed = 0;
    while (placed < this.minesCount) {
      const r = Math.floor(Math.random() * this.size);
      const c = Math.floor(Math.random() * this.size);
      if (!this.grid[r][c].mine) {
        this.grid[r][c].mine = true;
        placed += 1;
      }
    }

    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.grid[r][c].mine) continue;
        let cnt = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < this.size && nc >= 0 && nc < this.size && this.grid[nr][nc].mine) cnt += 1;
          }
        }
        this.grid[r][c].adj = cnt;
      }
    }

    this._renderBoard();
  }

  onTouchAction(action, pressed) {
    if (pressed && action === 'flag') {
      this._toggleFlagMode();
    }
  }

  _toggleFlagMode(toggle) {
    this.flagMode = !this.flagMode;
    const label = this.flagMode ? 'Mode Drapeau : ACTIF' : 'Mode Révéler (Clic droit = Drapeau)';
    const button = toggle || this.container.querySelector('button');
    if (button) button.textContent = label;
  }

  _renderBoard() {
    this.container.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;padding:12px;';

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.textContent = this.flagMode ? 'Mode Drapeau : ACTIF' : 'Mode Révéler (Clic droit = Drapeau)';
    toggle.style.cssText = 'min-height:44px;padding:8px 12px;border-radius:8px;background:#141821;border:1px solid #252B38;color:#F8FAFC;font-size:0.82rem;';
    toggle.addEventListener('click', () => this._toggleFlagMode(toggle));
    wrap.appendChild(toggle);

    const gridEl = document.createElement('div');
    gridEl.style.cssText = `display:grid;grid-template-columns:repeat(${this.size},minmax(34px,42px));gap:4px;width:min(364px,100%);`;

    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const cell = this.grid[r][c];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.style.cssText = 'width:100%;aspect-ratio:1;border-radius:6px;background:#141821;border:1px solid #252B38;font-weight:700;font-size:clamp(0.8rem,4vw,0.95rem);';
        btn.addEventListener('click', () => this._onCellClick(r, c, btn, this.flagMode));
        btn.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          this._onCellClick(r, c, btn, true);
        });
        gridEl.appendChild(btn);
        cell.el = btn;
      }
    }

    wrap.appendChild(gridEl);
    this.container.appendChild(wrap);
  }

  _onCellClick(r, c, btn, forceFlag) {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;
    const cell = this.grid[r][c];
    if (cell.open) return;

    if (forceFlag) {
      cell.flag = !cell.flag;
      btn.textContent = cell.flag ? '🚩' : '';
      return;
    }
    if (cell.flag) return;

    if (cell.mine) {
      btn.textContent = '💣';
      btn.style.background = '#7F1D1D';
      return this.triggerGameOver();
    }

    this._floodReveal(r, c);
    const totalSafe = this.size * this.size - this.minesCount;
    if (this.revealed >= totalSafe) {
      this.sound?.play('win');
      this.triggerGameOver(this.score + 50);
    }
  }

  _floodReveal(r, c) {
    if (r < 0 || r >= this.size || c < 0 || c >= this.size) return;
    const cell = this.grid[r][c];
    if (cell.open || cell.flag || cell.mine) return;

    cell.open = true;
    this.revealed += 1;
    this.addScore(10);
    this.sound?.play('click');
    cell.el.style.background = '#1E2534';
    cell.el.style.color = '#93C5FD';
    if (cell.adj > 0) {
      cell.el.textContent = String(cell.adj);
    } else {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr !== 0 || dc !== 0) this._floodReveal(r + dr, c + dc);
        }
      }
    }
  }
}
