import { BaseGame } from '@core/BaseGame.js';

const PALETTE = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#F8FAFC', '#0B0D12'];
const EMPTY = '#141821';

export default class CallmePixel extends BaseGame {
  onStart() {
    this.size = 16;
    this.color = PALETTE[0];
    this.painting = false;
    this.cells = Array(this.size * this.size).fill(EMPTY);

    if (this._stopPaint) {
      window.removeEventListener('pointerup', this._stopPaint);
      window.removeEventListener('pointercancel', this._stopPaint);
    }
    this._stopPaint = () => { this.painting = false; };
    window.addEventListener('pointerup', this._stopPaint);
    window.addEventListener('pointercancel', this._stopPaint);
    if (!this._paintCleanupRegistered) {
      this.registerCleanup(() => {
        window.removeEventListener('pointerup', this._stopPaint);
        window.removeEventListener('pointercancel', this._stopPaint);
      });
      this._paintCleanupRegistered = true;
    }
    this._render();
  }

  _render() {
    this.container.innerHTML = '';
    const box = document.createElement('section');
    box.style.cssText = 'display:grid;justify-items:center;gap:12px;width:min(440px,100%);padding:clamp(8px,2.5vw,14px);box-sizing:border-box;';

    const heading = document.createElement('div');
    heading.style.cssText = 'width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;';
    const title = document.createElement('strong');
    title.textContent = 'Atelier pixel · 16 × 16';
    title.style.cssText = 'color:#F8FAFC;font-size:1rem;';
    this.progress = document.createElement('span');
    this.progress.setAttribute('aria-live', 'polite');
    this.progress.style.cssText = 'color:#A8B3C5;font-size:.82rem;font-variant-numeric:tabular-nums;';
    heading.append(title, this.progress);

    const tools = document.createElement('div');
    tools.style.cssText = 'display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;width:100%;';
    const palette = document.createElement('div');
    palette.setAttribute('aria-label', 'Palette de couleurs');
    palette.style.cssText = 'display:flex;justify-content:center;flex-wrap:wrap;gap:7px;';
    PALETTE.forEach((col, idx) => {
      const swatch = document.createElement('button');
      swatch.type = 'button';
      swatch.setAttribute('aria-label', `Choisir la couleur ${idx + 1}`);
      swatch.setAttribute('aria-pressed', String(this.color === col));
      swatch.style.cssText = `width:40px;height:40px;min-width:40px;border-radius:50%;background:${col};border:3px solid ${this.color === col ? '#F8FAFC' : '#30394B'};box-shadow:${this.color === col ? '0 0 0 2px #8B5CF6' : 'inset 0 1px rgba(255,255,255,.2)'};`;
      swatch.addEventListener('click', () => {
        this.color = col;
        this._render();
        this.container.querySelector('[aria-pressed="true"]')?.focus();
      });
      palette.appendChild(swatch);
    });

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.textContent = 'Effacer';
    clearBtn.style.cssText = 'min-height:40px;padding:0 12px;border:1px solid #3B4254;border-radius:9px;background:#1A202D;color:#CBD5E1;font-size:.82rem;font-weight:700;';
    clearBtn.addEventListener('click', () => {
      if (!this.isRunning || this.isPaused || this.isGameOver) return;
      this.cells.fill(EMPTY);
      this._updateProgress();
      this._renderPixels();
    });

    const finishBtn = document.createElement('button');
    finishBtn.type = 'button';
    finishBtn.textContent = 'Valider mon œuvre';
    finishBtn.style.cssText = 'min-height:40px;padding:0 14px;border:1px solid #9B7CF4;border-radius:9px;background:linear-gradient(135deg,#8B5CF6,#6D49CC);color:#fff;font-size:.82rem;font-weight:750;box-shadow:0 4px 12px rgba(109,73,204,.25);';
    finishBtn.addEventListener('click', () => {
      if (!this.isRunning || this.isPaused || this.isGameOver) return;
      this.sound?.play('win');
      this.triggerGameOver(this.score);
    });
    tools.append(palette, clearBtn, finishBtn);

    const grid = document.createElement('div');
    grid.className = 'pixel-board';
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Grille de dessin de 16 colonnes et 16 lignes');
    grid.style.cssText = `display:grid;grid-template-columns:repeat(${this.size},minmax(0,1fr));gap:1px;background:#30394B;padding:3px;border:1px solid #394457;border-radius:10px;width:min(100%,360px);aspect-ratio:1;touch-action:none;box-shadow:0 12px 30px rgba(0,0,0,.25);`;

    this.cells.forEach((col, idx) => {
      const px = document.createElement('button');
      px.type = 'button';
      px.setAttribute('role', 'gridcell');
      px.setAttribute('aria-label', `Pixel ${Math.floor(idx / this.size) + 1}, ${idx % this.size + 1}`);
      px.style.cssText = `min-width:0;min-height:0;padding:0;border:0;border-radius:1px;background:${col};touch-action:none;`;
      const paint = () => this._paintCell(idx, px);
      px.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        this.painting = true;
        paint();
      });
      px.addEventListener('pointerenter', () => {
        if (this.painting) paint();
      });
      px.addEventListener('click', paint);
      grid.appendChild(px);
    });

    box.append(heading, tools, grid);
    this.container.appendChild(box);
    this._updateProgress();
  }

  _paintCell(idx, pixel) {
    if (!this.isRunning || this.isPaused || this.isGameOver || this.cells[idx] === this.color) return;
    this.cells[idx] = this.color;
    pixel.style.background = this.color;
    this.addScore(2);
    this._updateProgress();
  }

  _renderPixels() {
    const pixels = this.container.querySelectorAll('.pixel-board button');
    pixels.forEach((pixel, idx) => {
      pixel.style.background = this.cells[idx];
    });
  }

  _updateProgress() {
    if (!this.progress) return;
    const painted = this.cells.filter((color) => color !== EMPTY).length;
    const colorsUsed = new Set(this.cells.filter((color) => color !== EMPTY)).size;
    this.progress.textContent = `${painted}/${this.cells.length} pixels · ${colorsUsed} couleurs`;
    this.setScore(painted * 2);
  }
}
