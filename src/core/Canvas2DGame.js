import { BaseGame } from './BaseGame.js';

export class Canvas2DGame extends BaseGame {
  constructor({ container, gameId, sound, width = 640, height = 480 }) {
    super({ container, gameId, sound });
    this.container.classList.add('game-canvas-stage');
    this.width = width;
    this.height = height;
    this.canvas = document.createElement('canvas');
    this.canvas.width = width;
    this.canvas.height = height;
    this.ctx = this.canvas.getContext('2d');
    this.container.appendChild(this.canvas);

    this._handleThemeChange = () => {
      if (this.isRunning && typeof this._draw === 'function') {
        this._draw();
      }
    };
    window.addEventListener('callmegame-theme-change', this._handleThemeChange);
    this.registerCleanup(() => {
      window.removeEventListener('callmegame-theme-change', this._handleThemeChange);
    });
  }

  clearScreen(bg) {
    const resolvedBg = bg || getComputedStyle(document.documentElement).getPropertyValue('--bg-primary').trim();
    this.ctx.fillStyle = resolvedBg;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }
}
