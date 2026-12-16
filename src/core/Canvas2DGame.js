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
  }

  clearScreen(bg = '#0B0D12') {
    this.ctx.fillStyle = bg;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }
}
