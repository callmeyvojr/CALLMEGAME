import { BaseGame } from '@core/BaseGame.js';

export default class CallmePuzzle extends BaseGame {
  onStart() {
    this.tiles = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
    for (let i = 0; i < 80; i++) {
      const emptyIdx = this.tiles.indexOf(0);
      const r = Math.floor(emptyIdx / 4), c = emptyIdx % 4;
      const neighbors = [];
      if (r > 0) neighbors.push((r - 1) * 4 + c);
      if (r < 3) neighbors.push((r + 1) * 4 + c);
      if (c > 0) neighbors.push(r * 4 + (c - 1));
      if (c < 3) neighbors.push(r * 4 + (c + 1));
      const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
      [this.tiles[emptyIdx], this.tiles[pick]] = [this.tiles[pick], this.tiles[emptyIdx]];
    }
    this._render();
  }

  _render() {
    this.container.innerHTML = '';
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(4,minmax(54px,72px));gap:8px;padding:14px;background:#141821;border-radius:12px;border:1px solid #252B38;width:min(344px,100%);box-sizing:border-box;';

    this.tiles.forEach((val, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = val ? String(val) : '';
      btn.style.cssText = `width:100%;aspect-ratio:1;border-radius:8px;font-weight:800;font-size:clamp(1rem,5vw,1.2rem);background:${val ? '#1E2534' : 'transparent'};border:${val ? '1px solid #252B38' : 'none'};color:#F8FAFC;`;
      btn.addEventListener('click', () => this._tryMove(idx));
      grid.appendChild(btn);
    });

    this.container.appendChild(grid);
  }

  _tryMove(idx) {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;
    const emptyIdx = this.tiles.indexOf(0);
    const r1 = Math.floor(idx / 4), c1 = idx % 4;
    const r2 = Math.floor(emptyIdx / 4), c2 = emptyIdx % 4;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1) {
      [this.tiles[emptyIdx], this.tiles[idx]] = [this.tiles[idx], this.tiles[emptyIdx]];
      this.sound?.play('click');
      this.addScore(5);
      this._render();

      const solved = this.tiles.slice(0, 15).every((v, i) => v === i + 1);
      if (solved) {
        this.sound?.play('win');
        this.triggerGameOver(this.score + 200);
      }
    }
  }
}
