import { BaseGame } from '@core/BaseGame.js';

export default class CallmeMines extends BaseGame {
  constructor(options) {
    super(options);
    this.container.classList.add('game-content-fit');
  }

  onStart() {
    this.size = 8;
    this.minesCount = 10;
    this.flagMode = false;
    this.firstMove = true;
    this.revealed = 0;
    this.grid = Array.from({ length: this.size }, () =>
      Array.from({ length: this.size }, () => ({ mine: false, open: false, flag: false, adj: 0 }))
    );
    this._renderBoard();
  }

  onTouchAction(action, pressed) {
    if (pressed && action === 'flag') this._toggleFlagMode();
  }

  _placeMines(safeRow, safeCol) {
    const candidates = [];
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const inSafeArea = Math.abs(r - safeRow) <= 1 && Math.abs(c - safeCol) <= 1;
        if (!inSafeArea) candidates.push([r, c]);
        this.grid[r][c].mine = false;
        this.grid[r][c].adj = 0;
      }
    }

    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    candidates.slice(0, this.minesCount).forEach(([r, c]) => {
      this.grid[r][c].mine = true;
    });

    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.grid[r][c].mine) continue;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < this.size && nc >= 0 && nc < this.size && this.grid[nr][nc].mine) {
              this.grid[r][c].adj += 1;
            }
          }
        }
      }
    }
  }

  _toggleFlagMode(toggle) {
    this.flagMode = !this.flagMode;
    const button = toggle || this.container.querySelector('.mines-toggle');
    if (button) {
      button.textContent = this.flagMode ? '🚩 Mode drapeau actif' : '✦ Révéler les cases';
      button.setAttribute('aria-pressed', String(this.flagMode));
    }
    this._refreshStatus();
  }

  _renderBoard() {
    this.container.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'mines-game';

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'mines-toggle';
    toggle.textContent = this.flagMode ? '🚩 Mode drapeau actif' : '✦ Révéler les cases';
    toggle.setAttribute('aria-pressed', String(this.flagMode));
    toggle.addEventListener('click', () => this._toggleFlagMode(toggle));

    const toolbar = document.createElement('div');
    toolbar.className = 'mines-toolbar';
    toolbar.appendChild(toggle);

    const stats = document.createElement('div');
    stats.className = 'mines-stats';
    stats.innerHTML = `
      <span class="mines-counter" data-mines-flags></span>
      <span class="mines-counter" data-mines-safe aria-live="polite"></span>
    `;
    toolbar.appendChild(stats);
    wrap.appendChild(toolbar);

    const help = document.createElement('p');
    help.className = 'mines-help';
    help.textContent = 'Premier coup toujours sûr · touchez une case pour la révéler, ou activez le drapeau pour la marquer.';
    wrap.appendChild(help);

    const gridEl = document.createElement('div');
    gridEl.className = 'mines-board';
    gridEl.setAttribute('role', 'grid');
    gridEl.setAttribute('aria-label', 'Champ de mines, 8 colonnes et 8 lignes');

    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const cell = this.grid[r][c];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mines-tile';
        btn.setAttribute('role', 'gridcell');
        btn.setAttribute('aria-label', `Ligne ${r + 1}, colonne ${c + 1}, case cachée`);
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
    this._refreshStatus();
  }

  _refreshStatus() {
    const flags = this.grid.flat().filter((cell) => cell.flag).length;
    const safeTotal = this.size * this.size - this.minesCount;
    const flagsLabel = this.container.querySelector('[data-mines-flags]');
    const safeLabel = this.container.querySelector('[data-mines-safe]');
    if (flagsLabel) flagsLabel.textContent = `🚩 ${flags} / ${this.minesCount}`;
    if (safeLabel) safeLabel.textContent = `Cases sûres ${this.revealed} / ${safeTotal}`;
  }

  _onCellClick(r, c, btn, forceFlag) {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;
    const cell = this.grid[r][c];
    if (cell.open) return;

    if (forceFlag) {
      cell.flag = !cell.flag;
      btn.textContent = cell.flag ? '⚑' : '';
      btn.classList.toggle('is-flagged', cell.flag);
      btn.setAttribute('aria-label', `Ligne ${r + 1}, colonne ${c + 1}, ${cell.flag ? 'drapeau posé' : 'case cachée'}`);
      this._refreshStatus();
      this.sound?.play('click');
      return;
    }
    if (cell.flag) return;

    if (this.firstMove) {
      this._placeMines(r, c);
      this.firstMove = false;
    }
    this.sound?.play('click');

    if (cell.mine) {
      btn.textContent = '✹';
      btn.classList.add('is-exploded');
      btn.setAttribute('aria-label', `Ligne ${r + 1}, colonne ${c + 1}, mine déclenchée`);
      this.grid.flat().forEach((mineCell) => {
        if (mineCell.mine && !mineCell.flag && mineCell.el) {
          mineCell.el.textContent = '✹';
          mineCell.el.classList.add('is-mine');
          mineCell.el.setAttribute('aria-label', 'Mine');
        } else if (mineCell.flag && !mineCell.mine && mineCell.el) {
          mineCell.el.textContent = '×';
          mineCell.el.classList.add('is-wrong-flag');
        }
      });
      return this.triggerGameOver();
    }

    this._floodReveal(r, c);
    this._refreshStatus();
    const totalSafe = this.size * this.size - this.minesCount;
    if (this.revealed >= totalSafe) {
      this.sound?.play('win');
      this.triggerGameOver(this.score + 50);
    }
  }

  _floodReveal(startRow, startCol) {
    const pending = [[startRow, startCol]];
    while (pending.length) {
      const [r, c] = pending.pop();
      if (r < 0 || r >= this.size || c < 0 || c >= this.size) continue;
      const cell = this.grid[r][c];
      if (cell.open || cell.flag || cell.mine) continue;

      cell.open = true;
      this.revealed += 1;
      this.addScore(10);
      cell.el.classList.add('is-open');
      cell.el.dataset.number = String(cell.adj);
      cell.el.setAttribute('aria-label', cell.adj
        ? `Ligne ${r + 1}, colonne ${c + 1}, ${cell.adj} mines à proximité`
        : `Ligne ${r + 1}, colonne ${c + 1}, case vide révélée`);
      if (cell.adj > 0) {
        cell.el.textContent = String(cell.adj);
        continue;
      }

      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr !== 0 || dc !== 0) pending.push([r + dr, c + dc]);
        }
      }
    }
  }
}
