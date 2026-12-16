import { BaseGame } from '@core/BaseGame.js';

const PALETTE = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#F8FAFC', '#0B0D12'];

export default class CallmePixel extends BaseGame {
  onStart() {
    this.size = 16;
    this.color = PALETTE[0];
    this.painting = false;
    this.cells = Array(this.size * this.size).fill('#141821');
    const stopPaint = () => { this.painting = false; };
    window.addEventListener('pointerup', stopPaint);
    window.addEventListener('pointercancel', stopPaint);
    this.registerCleanup(() => {
      window.removeEventListener('pointerup', stopPaint);
      window.removeEventListener('pointercancel', stopPaint);
    });
    this._render();
  }

  _render() {
    this.container.innerHTML = '';
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;padding:10px;';

    const pal = document.createElement('div');
    pal.style.cssText = 'display:flex;gap:8px;align-items:center;';
    PALETTE.forEach((col) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.style.cssText = `width:44px;height:44px;border-radius:50%;background:${col};border:2px solid ${this.color === col ? '#F8FAFC' : '#252B38'};`;
      sw.addEventListener('click', () => {
        this.color = col;
        this._render();
      });
      pal.appendChild(sw);
    });

    const finishBtn = document.createElement('button');
    finishBtn.type = 'button';
    finishBtn.textContent = 'Valider mon œuvre';
    finishBtn.style.cssText = 'min-height:44px;padding:8px 12px;border-radius:6px;background:#8B5CF6;color:#fff;font-size:0.8rem;font-weight:700;';
    finishBtn.addEventListener('click', () => {
      this.sound?.play('win');
      this.triggerGameOver(this.score);
    });
    pal.appendChild(finishBtn);

    const grid = document.createElement('div');
    grid.style.cssText = `display:grid;grid-template-columns:repeat(${this.size},minmax(8px,16px));gap:1px;background:#252B38;padding:2px;border-radius:6px;width:min(302px,100%);`;

    this.cells.forEach((col, idx) => {
      const px = document.createElement('div');
      px.style.cssText = `width:100%;aspect-ratio:1;background:${col};cursor:pointer;touch-action:none;`;
      const paint = () => {
        if (!this.isRunning || this.isPaused || this.isGameOver) return;
        if (this.cells[idx] !== this.color) {
          this.cells[idx] = this.color;
          px.style.background = this.color;
          this.addScore(2);
        }
      };
      px.addEventListener('pointerdown', () => { this.painting = true; paint(); });
      px.addEventListener('pointerenter', () => { if (this.painting) paint(); });
      grid.appendChild(px);
    });

    box.appendChild(pal);
    box.appendChild(grid);
    this.container.appendChild(box);
  }
}
