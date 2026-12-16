import { EventBus } from './EventBus.js';

export class BaseGame {
  /**
   * @param {Object} options
   * @param {HTMLElement} options.container
   * @param {string} options.gameId
   * @param {Object} [options.sound]
   */
  constructor({ container, gameId, sound }) {
    if (!container) {
      throw new Error('BaseGame requiert un conteneur DOM valide.');
    }
    this.container = container;
    this.gameId = gameId;
    this.sound = sound;
    this.events = new EventBus();

    this.score = 0;
    this.isPaused = false;
    this.isGameOver = false;
    this.isRunning = false;

    this._rafId = null;
    this._intervals = new Set();
    this._timeouts = new Set();
    this._cleanups = [];
  }

  on(event, cb) {
    return this.events.on(event, cb);
  }

  setScore(value) {
    const clean = Math.max(0, Math.floor(Number(value) || 0));
    this.score = clean;
    this.events.emit('score', { score: this.score, gameId: this.gameId });
  }

  addScore(delta) {
    this.setScore(this.score + delta);
  }

  triggerGameOver(finalScore = this.score) {
    if (this.isGameOver) return;
    this.isGameOver = true;
    this.isRunning = false;
    this.setScore(finalScore);
    this._clearTimers();
    this.sound?.play('gameover');
    this.events.emit('gameover', { score: this.score, gameId: this.gameId });
  }

  start() {
    this.isRunning = true;
    this.isPaused = false;
    this.isGameOver = false;
    this.setScore(0);
    this.onStart();
  }

  pause() {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;
    this.isPaused = true;
    this.onPause();
    this.events.emit('pause', { gameId: this.gameId });
  }

  resume() {
    if (!this.isRunning || !this.isPaused || this.isGameOver) return;
    this.isPaused = false;
    this.onResume();
    this.events.emit('resume', { gameId: this.gameId });
  }

  restart() {
    this.destroyTimersOnly();
    this.start();
  }

  // Hooks à surcharger par chaque jeu
  onStart() {}
  onPause() {}
  onResume() {}
  onKeyDown(_e) {}
  onKeyUp(_e) {}
  onTouchAction(_action, _pressed) {}

  registerCleanup(fn) {
    this._cleanups.push(fn);
  }

  setIntervalSafe(fn, ms) {
    const id = window.setInterval(() => {
      if (!this.isPaused && this.isRunning && !this.isGameOver) {
        fn();
      }
    }, ms);
    this._intervals.add(id);
    return id;
  }

  setTimeoutSafe(fn, ms) {
    const id = window.setTimeout(() => {
      this._timeouts.delete(id);
      if (this.isRunning && !this.isGameOver) {
        fn();
      }
    }, ms);
    this._timeouts.add(id);
    return id;
  }

  requestAnimFrame(fn) {
    if (this._rafId) cancelAnimationFrame(this._rafId);
    const loop = (ts) => {
      if (!this.isRunning) return;
      if (!this.isPaused && !this.isGameOver) {
        fn(ts);
      }
      this._rafId = requestAnimationFrame(loop);
    };
    this._rafId = requestAnimationFrame(loop);
  }

  _clearTimers() {
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    for (const id of this._intervals) clearInterval(id);
    this._intervals.clear();
    for (const id of this._timeouts) clearTimeout(id);
    this._timeouts.clear();
  }

  destroyTimersOnly() {
    this._clearTimers();
  }

  destroy() {
    this.isRunning = false;
    this._clearTimers();
    for (const fn of this._cleanups) {
      try { fn(); } catch (_) {}
    }
    this._cleanups = [];
    this.events.clear();
    this.container.innerHTML = '';
  }
}
