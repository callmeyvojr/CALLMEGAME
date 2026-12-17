import { BaseGame } from '@core/BaseGame.js';

const GEMS = ['violet', 'blue', 'green', 'gold', 'rose'];
const GEM_LABELS = {
  violet: 'Améthyste',
  blue: 'Saphir',
  green: 'Émeraude',
  gold: 'Topaze',
  rose: 'Rubis'
};
const BOARD_SIZE = 6;
const MOVE_LIMIT = 25;

export default class CallmeMatch extends BaseGame {
  constructor(options) {
    super(options);
    this.styles = document.createElement('style');
    this.mount = document.createElement('div');
    this.mount.className = 'callme-match-mount';
    this.styles.textContent = `
      .callme-match-mount{display:flex;justify-content:center;width:100%}
      .callme-match-shell{--match-text:#eef2ff;--match-muted:#aab4ca;display:flex;flex-direction:column;align-items:center;gap:12px;width:min(100%,560px);margin:0 auto;padding:clamp(10px,2.5vw,18px);box-sizing:border-box;color:var(--match-text);background:radial-gradient(ellipse at 12% 0%,rgba(139,92,246,.2),transparent 42%),linear-gradient(145deg,#151b2b,#0c1220);border:1px solid rgba(148,163,184,.18);border-radius:18px;box-shadow:0 16px 42px rgba(0,0,0,.26);font-family:system-ui,-apple-system,Segoe UI,sans-serif}
      .callme-match-header{display:flex;align-items:center;justify-content:space-between;gap:12px;width:min(100%,500px)}.callme-match-title{margin:0;color:#ddd6fe;font-size:.78rem;font-weight:900;letter-spacing:.14em}.callme-match-subtitle{margin:3px 0 0;color:var(--match-muted);font-size:.72rem}
      .callme-match-stats{display:flex;gap:7px}.callme-match-stat{min-width:62px;padding:7px 10px;border:1px solid rgba(148,163,184,.18);border-radius:11px;background:rgba(255,255,255,.045);text-align:center}.callme-match-stat-label{display:block;color:#9daac0;font-size:.57rem;font-weight:800;letter-spacing:.09em}.callme-match-stat-value{display:block;margin-top:1px;color:#f8fafc;font-size:1rem;font-weight:850;font-variant-numeric:tabular-nums}
      .callme-match-status{width:min(100%,500px);min-height:18px;margin:0;color:#cbd5e1;font-size:.75rem;text-align:center}.callme-match-status.is-combo{color:#fcd34d;font-weight:800}
      .callme-match-board{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:clamp(4px,1vw,8px);width:min(100%,500px);aspect-ratio:1;padding:clamp(7px,1.8vw,12px);box-sizing:border-box;border:1px solid rgba(167,139,250,.24);border-radius:16px;background:linear-gradient(145deg,rgba(30,41,59,.96),rgba(15,23,42,.98));box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 12px 30px rgba(0,0,0,.3)}
      .callme-match-tile{position:relative;display:grid;place-items:center;min-width:0;min-height:0;padding:0;border:1px solid rgba(203,213,225,.12);border-radius:clamp(7px,1.7vw,12px);background:linear-gradient(145deg,#202a3d,#151c2b 70%);box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 3px 6px rgba(0,0,0,.22);cursor:pointer;touch-action:manipulation;transition:transform .12s,border-color .12s,box-shadow .12s,filter .12s}.callme-match-tile:hover{transform:translateY(-2px);filter:brightness(1.13);box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 7px 12px rgba(0,0,0,.3)}.callme-match-tile:focus-visible{outline:3px solid #c4b5fd;outline-offset:1px;z-index:2}.callme-match-tile.neighbor{border-color:rgba(196,181,253,.42);box-shadow:inset 0 0 0 1px rgba(196,181,253,.12)}.callme-match-tile.selected{transform:scale(.94);border-color:#e9d5ff;background:linear-gradient(145deg,#5b35a9,#30205e);box-shadow:0 0 0 2px rgba(196,181,253,.28),0 0 22px rgba(139,92,246,.42);z-index:1}
      .callme-match-gem{position:relative;display:grid;place-items:center;width:68%;height:68%;border-radius:30%;font-size:clamp(1.3rem,7vw,2.65rem);line-height:1;transform:rotate(45deg);filter:drop-shadow(0 3px 3px rgba(0,0,0,.36));user-select:none}.callme-match-gem::after{position:absolute;top:15%;left:18%;width:30%;height:14%;border-radius:50%;background:rgba(255,255,255,.5);content:"";filter:blur(1px)}.callme-match-gem span{transform:rotate(-45deg)}.gem-violet{color:#d8b4fe;text-shadow:0 0 14px rgba(192,132,252,.65)}.gem-blue{color:#93c5fd;text-shadow:0 0 14px rgba(96,165,250,.65)}.gem-green{color:#86efac;text-shadow:0 0 14px rgba(74,222,128,.6)}.gem-gold{color:#fde68a;text-shadow:0 0 14px rgba(251,191,36,.65)}.gem-rose{color:#fda4af;text-shadow:0 0 14px rgba(251,113,133,.65)}
      .callme-match-hint{width:min(100%,500px);margin:0;color:#8f9bb2;font-size:.66rem;line-height:1.45;text-align:center}
      @media(max-width:420px){.callme-match-shell{gap:9px;padding:9px}.callme-match-header{align-items:flex-start}.callme-match-stats{gap:5px}.callme-match-stat{min-width:48px;padding:6px 7px}.callme-match-title{font-size:.7rem}.callme-match-subtitle{max-width:145px;font-size:.65rem}.callme-match-status{font-size:.69rem}.callme-match-gem{font-size:clamp(1.2rem,8vw,2rem)}}
    `;
  }

  onStart() {
    this.container.classList.add('game-content-fit');
    this.size = BOARD_SIZE;
    this.selected = null;
    this.movesRemaining = MOVE_LIMIT;
    this.comboCount = 0;
    this.statusMessage = 'Alignez au moins trois gemmes identiques.';
    this.grid = this._generateBoard();
    this._render();
  }

  destroy() {
    this.container.classList.remove('game-content-fit');
    super.destroy();
  }

  _randomGem(excluded = []) {
    const choices = GEMS.filter((gem) => !excluded.includes(gem));
    return choices[Math.floor(Math.random() * choices.length)];
  }

  _createStableGrid() {
    const grid = Array.from({ length: this.size }, () => Array(this.size).fill(null));
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const excluded = [];
        if (c >= 2 && grid[r][c - 1] === grid[r][c - 2]) excluded.push(grid[r][c - 1]);
        if (r >= 2 && grid[r - 1][c] === grid[r - 2][c]) excluded.push(grid[r - 1][c]);
        grid[r][c] = this._randomGem(excluded);
      }
    }
    return grid;
  }

  _createFallbackGrid() {
    const grid = Array.from({ length: this.size }, () => Array(this.size).fill(null));
    grid[0] = ['violet', 'blue', 'violet', 'gold', 'rose', 'green'];
    grid[1] = ['gold', 'violet', 'green', 'rose', 'blue', 'gold'];
    for (let r = 2; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const excluded = [];
        if (c >= 2 && grid[r][c - 1] === grid[r][c - 2]) excluded.push(grid[r][c - 1]);
        if (r >= 2 && grid[r - 1][c] === grid[r - 2][c]) excluded.push(grid[r - 1][c]);
        grid[r][c] = this._randomGem(excluded);
      }
    }
    return grid;
  }

  _generateBoard() {
    for (let attempt = 0; attempt < 100; attempt++) {
      this.grid = this._createStableGrid();
      if (!this._findMatches().size && this._hasPossibleMove()) return this.grid;
    }
    this.grid = this._createFallbackGrid();
    return this.grid;
  }

  _findMatches() {
    const matches = new Set();
    for (let r = 0; r < this.size; r++) {
      let start = 0;
      for (let c = 1; c <= this.size; c++) {
        if (c < this.size && this.grid[r][c] === this.grid[r][start]) continue;
        if (this.grid[r][start] && c - start >= 3) {
          for (let matchedCol = start; matchedCol < c; matchedCol++) {
            matches.add(`${r},${matchedCol}`);
          }
        }
        start = c;
      }
    }
    for (let c = 0; c < this.size; c++) {
      let start = 0;
      for (let r = 1; r <= this.size; r++) {
        if (r < this.size && this.grid[r][c] === this.grid[start][c]) continue;
        if (this.grid[start][c] && r - start >= 3) {
          for (let matchedRow = start; matchedRow < r; matchedRow++) {
            matches.add(`${matchedRow},${c}`);
          }
        }
        start = r;
      }
    }
    return matches;
  }

  _swap(first, second) {
    const gem = this.grid[first.r][first.c];
    this.grid[first.r][first.c] = this.grid[second.r][second.c];
    this.grid[second.r][second.c] = gem;
  }

  _hasPossibleMove() {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        for (const [nr, nc] of [[r, c + 1], [r + 1, c]]) {
          if (nr >= this.size || nc >= this.size) continue;
          this._swap({ r, c }, { r: nr, c: nc });
          const createsMatch = this._findMatches().size > 0;
          this._swap({ r, c }, { r: nr, c: nc });
          if (createsMatch) return true;
        }
      }
    }
    return false;
  }

  _shuffleBoard() {
    const gems = this.grid.flat();
    for (let attempt = 0; attempt < 60; attempt++) {
      const shuffled = [...gems];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      this.grid = Array.from({ length: this.size }, (_, r) =>
        shuffled.slice(r * this.size, (r + 1) * this.size)
      );
      if (!this._findMatches().size && this._hasPossibleMove()) return;
    }
    this.grid = this._createFallbackGrid();
  }

  _dropAndRefill(matches) {
    for (let c = 0; c < this.size; c++) {
      const remaining = [];
      for (let r = this.size - 1; r >= 0; r--) {
        if (!matches.has(`${r},${c}`)) remaining.push(this.grid[r][c]);
      }
      for (let r = this.size - 1; r >= 0; r--) {
        this.grid[r][c] = remaining[this.size - 1 - r] || this._randomGem();
      }
    }
  }

  _resolveMatches() {
    let matches = this._findMatches();
    if (!matches.size) return null;

    let cascades = 0;
    let totalCleared = 0;
    let totalPoints = 0;
    while (matches.size && cascades < 20) {
      const matchSize = matches.size;
      const multiplier = cascades + 1;
      const lengthBonus = matchSize >= 5 ? 50 : matchSize === 4 ? 20 : 0;
      totalPoints += (matchSize * 10 + lengthBonus) * multiplier;
      totalCleared += matchSize;
      this._dropAndRefill(matches);
      cascades++;
      matches = this._findMatches();
    }
    if (matches.size) this._shuffleBoard();

    this.comboCount = cascades;
    this.addScore(totalPoints);
    this.sound?.play('point');
    return { cascades, totalCleared, points: totalPoints };
  }

  _tap(r, c) {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;
    if (!this.selected) {
      this.selected = { r, c };
      this.statusMessage = 'Choisissez une gemme voisine à échanger.';
      this.sound?.play('click');
      this._render();
      return;
    }

    const first = this.selected;
    const distance = Math.abs(first.r - r) + Math.abs(first.c - c);
    if (distance !== 1) {
      this.selected = first.r === r && first.c === c ? null : { r, c };
      this.statusMessage = this.selected
        ? 'Choisissez une gemme voisine à échanger.'
        : 'Alignez au moins trois gemmes identiques.';
      this._render();
      return;
    }

    this._swap(first, { r, c });
    const result = this._resolveMatches();
    this.selected = null;
    if (!result) {
      this._swap(first, { r, c });
      this.comboCount = 0;
      this.statusMessage = 'Échange refusé : il doit créer un alignement.';
      this.sound?.play('click');
      this._render();
      return;
    }

    this.movesRemaining--;
    if (!this._hasPossibleMove()) {
      this._shuffleBoard();
      this.statusMessage = 'Plus de coups possibles — les gemmes sont mélangées.';
    } else if (result.cascades > 1) {
      this.statusMessage = `Combo ×${result.cascades} ! +${result.points} points`;
    } else {
      this.statusMessage = `+${result.points} points — encore ${this.movesRemaining} coups.`;
    }

    this._render();
    if (this.movesRemaining <= 0) this.triggerGameOver(this.score);
  }

  _render() {
    this.mount.replaceChildren(this.styles);

    const shell = document.createElement('section');
    shell.className = 'callme-match-shell';
    const header = document.createElement('header');
    header.className = 'callme-match-header';
    const titleBlock = document.createElement('div');
    const title = document.createElement('h2');
    title.className = 'callme-match-title';
    title.textContent = 'CALLME • MATCH';
    const subtitle = document.createElement('p');
    subtitle.className = 'callme-match-subtitle';
    subtitle.textContent = 'Échangez les gemmes et créez des combos.';
    titleBlock.append(title, subtitle);

    const stats = document.createElement('div');
    stats.className = 'callme-match-stats';
    const moveStat = document.createElement('div');
    moveStat.className = 'callme-match-stat';
    const moveLabel = document.createElement('span');
    moveLabel.className = 'callme-match-stat-label';
    moveLabel.textContent = 'COUPS';
    const moveValue = document.createElement('span');
    moveValue.className = 'callme-match-stat-value';
    moveValue.textContent = String(this.movesRemaining).padStart(2, '0');
    moveStat.append(moveLabel, moveValue);

    const comboStat = document.createElement('div');
    comboStat.className = 'callme-match-stat';
    const comboLabel = document.createElement('span');
    comboLabel.className = 'callme-match-stat-label';
    comboLabel.textContent = 'COMBO';
    const comboValue = document.createElement('span');
    comboValue.className = 'callme-match-stat-value';
    comboValue.textContent = `×${this.comboCount}`;
    comboStat.append(comboLabel, comboValue);
    stats.append(moveStat, comboStat);
    header.append(titleBlock, stats);
    shell.appendChild(header);

    const status = document.createElement('p');
    status.className = `callme-match-status${this.comboCount > 1 ? ' is-combo' : ''}`;
    status.setAttribute('aria-live', 'polite');
    status.textContent = this.statusMessage;
    shell.appendChild(status);

    const board = document.createElement('div');
    board.className = 'callme-match-board';
    board.setAttribute('role', 'group');
    board.setAttribute('aria-label', 'Grille de gemmes');
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const gem = this.grid[r][c];
        const isSelected = this.selected?.r === r && this.selected?.c === c;
        const isNeighbor = this.selected &&
          Math.abs(this.selected.r - r) + Math.abs(this.selected.c - c) === 1;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `callme-match-tile${isSelected ? ' selected' : ''}${isNeighbor ? ' neighbor' : ''}`;
        button.setAttribute('aria-label', `${GEM_LABELS[gem]}, ligne ${r + 1}, colonne ${c + 1}`);
        button.setAttribute('aria-pressed', String(Boolean(isSelected)));
        const icon = document.createElement('span');
        icon.className = `callme-match-gem gem-${gem}`;
        icon.setAttribute('aria-hidden', 'true');
        const symbol = document.createElement('span');
        symbol.textContent = '◆';
        icon.appendChild(symbol);
        button.appendChild(icon);
        button.addEventListener('click', () => this._tap(r, c));
        board.appendChild(button);
      }
    }
    shell.appendChild(board);

    const hint = document.createElement('p');
    hint.className = 'callme-match-hint';
    hint.textContent = 'Les échanges sans alignement sont annulés. Les colonnes tombent et les combos rapportent des points bonus.';
    shell.appendChild(hint);

    this.mount.appendChild(shell);
    this.container.appendChild(this.mount);
  }
}
