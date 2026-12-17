import { BaseGame } from '@core/BaseGame.js';

export default class CallmePuzzle extends BaseGame {
  onStart() {
    this.tiles = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
    this.moves = 0;
    let previousEmpty = -1;
    for (let i = 0; i < 160; i++) {
      const emptyIdx = this.tiles.indexOf(0);
      const r = Math.floor(emptyIdx / 4), c = emptyIdx % 4;
      const neighbors = [];
      if (r > 0) neighbors.push((r - 1) * 4 + c);
      if (r < 3) neighbors.push((r + 1) * 4 + c);
      if (c > 0) neighbors.push(r * 4 + c - 1);
      if (c < 3) neighbors.push(r * 4 + c + 1);
      const choices = neighbors.filter((idx) => idx !== previousEmpty);
      const pick = choices[Math.floor(Math.random() * choices.length)];
      [this.tiles[emptyIdx], this.tiles[pick]] = [this.tiles[pick], this.tiles[emptyIdx]];
      previousEmpty = emptyIdx;
    }
    if (this.tiles.every((value, idx) => value === (idx + 1) % 16)) {
      [this.tiles[14], this.tiles[15]] = [this.tiles[15], this.tiles[14]];
    }
    this._render();
  }

  onKeyDown(event) {
    const emptyIdx = this.tiles.indexOf(0);
    const emptyRow = Math.floor(emptyIdx / 4);
    const emptyCol = emptyIdx % 4;
    const movesByKey = {};
    if (emptyCol > 0) movesByKey.ArrowLeft = emptyIdx - 1;
    if (emptyCol < 3) movesByKey.ArrowRight = emptyIdx + 1;
    if (emptyRow > 0) movesByKey.ArrowUp = emptyIdx - 4;
    if (emptyRow < 3) movesByKey.ArrowDown = emptyIdx + 4;
    const tileIdx = movesByKey[event.key];
    if (tileIdx === undefined || tileIdx < 0 || tileIdx >= this.tiles.length) return;
    event.preventDefault?.();
    this._tryMove(tileIdx);
  }

  _render(focusIdx) {
    this.container.innerHTML = '';
    const shell = document.createElement('section');
    shell.style.cssText = 'display:grid;gap:12px;width:min(376px,100%);padding:clamp(8px,2.5vw,14px);box-sizing:border-box;';

    const header = document.createElement('div');
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;';
    const title = document.createElement('strong');
    title.textContent = 'Range les nombres';
    title.style.cssText = 'color:#F8FAFC;font-size:1rem;';
    const status = document.createElement('span');
    status.setAttribute('aria-live', 'polite');
    status.textContent = `${this.moves} coups`;
    status.style.cssText = 'color:#A8B3C5;font-size:.84rem;font-variant-numeric:tabular-nums;';
    header.append(title, status);
    this.statusEl = status;

    const help = document.createElement('p');
    help.textContent = 'Glisse les cases voisines dans le vide · flèches du clavier pour déplacer le vide.';
    help.style.cssText = 'color:#94A3B8;font-size:.78rem;line-height:1.4;';

    const grid = document.createElement('div');
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', 'Taquin 4 par 4');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(5px,1.8vw,8px);padding:clamp(8px,2.5vw,12px);background:linear-gradient(145deg,#192130,#111722);border:1px solid #30394B;border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,.26);';

    this.tiles.forEach((val, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = val ? String(val) : '';
      btn.setAttribute('aria-label', val ? `Case ${val}` : 'Case vide');
      btn.style.cssText = `width:100%;min-width:0;min-height:0;aspect-ratio:1;border-radius:clamp(6px,1.8vw,10px);font-weight:800;font-size:clamp(1rem,5vw,1.45rem);background:${val ? 'linear-gradient(145deg,#2A3548,#1C2637)' : 'rgba(8,12,19,.48)'};border:${val ? '1px solid #3B475D' : '1px dashed #354054'};color:${val ? '#E2E8F0' : 'transparent'};box-shadow:${val ? 'inset 0 1px rgba(255,255,255,.07),0 3px 7px rgba(0,0,0,.2)' : 'inset 0 2px 6px rgba(0,0,0,.18)'};transition:transform 120ms ease,background 120ms ease,border-color 120ms ease;`;
      btn.addEventListener('click', () => this._tryMove(idx));
      grid.appendChild(btn);
    });

    shell.append(header, help, grid);
    this.container.appendChild(shell);
    if (focusIdx !== undefined) grid.children[focusIdx]?.focus();
  }

  _tryMove(idx) {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;
    const emptyIdx = this.tiles.indexOf(0);
    const r1 = Math.floor(idx / 4), c1 = idx % 4;
    const r2 = Math.floor(emptyIdx / 4), c2 = emptyIdx % 4;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

    [this.tiles[emptyIdx], this.tiles[idx]] = [this.tiles[idx], this.tiles[emptyIdx]];
    this.moves += 1;
    this.sound?.play('click');
    this._render(emptyIdx);

    const solved = this.tiles.slice(0, 15).every((value, i) => value === i + 1);
    if (solved) {
      this.addScore(Math.max(0, 400 - this.moves * 2));
      this.sound?.play('win');
      this.triggerGameOver(this.score);
    }
  }
}
