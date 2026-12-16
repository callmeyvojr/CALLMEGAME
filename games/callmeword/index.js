import { BaseGame } from '@core/BaseGame.js';

const WORDS = ['GAMES', 'SCORE', 'SNAKE', 'DRIFT', 'PIXEL', 'FLASH', 'LASER', 'QUEST', 'TURBO', 'ARENA'];

export default class CallmeWord extends BaseGame {
  onStart() {
    this.target = WORDS[Math.floor(Math.random() * WORDS.length)];
    this.guesses = [];
    this.current = '';
    this._render();
  }

  onKeyDown(e) {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;
    const k = e.key.toUpperCase();
    if (k === 'BACKSPACE') {
      this.current = this.current.slice(0, -1);
      this._render();
    } else if (k === 'ENTER') {
      this._submit();
    } else if (/^[A-Z]$/.test(k) && this.current.length < 5) {
      this.current += k;
      this.sound?.play('click');
      this._render();
    }
  }

  _submit() {
    if (this.current.length !== 5 || this.guesses.length >= 6) return;
    const guess = this.current;
    this.guesses.push(guess);
    this.current = '';

    if (guess === this.target) {
      this.sound?.play('win');
      this._render();
      return this.triggerGameOver(this.score + (7 - this.guesses.length) * 30);
    }

    if (this.guesses.length >= 6) {
      this._render();
      return this.triggerGameOver(this.score);
    }

    this.sound?.play('hit');
    this._render();
  }

  _render() {
    this.container.innerHTML = '';
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:12px;padding:12px;';

    const rowsEl = document.createElement('div');
    rowsEl.style.cssText = 'display:flex;flex-direction:column;gap:6px;';

    for (let r = 0; r < 6; r++) {
      const word = r < this.guesses.length ? this.guesses[r] : (r === this.guesses.length ? this.current : '');
      const isSubmitted = r < this.guesses.length;
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:6px;';

      for (let c = 0; c < 5; c++) {
        const ch = word[c] || '';
        let bg = '#141821';
        let border = '#252B38';
        if (isSubmitted) {
          if (this.target[c] === ch) { bg = '#10B981'; border = '#10B981'; }
          else if (this.target.includes(ch)) { bg = '#F59E0B'; border = '#F59E0B'; }
          else { bg = '#1E2534'; }
        }
        const tile = document.createElement('div');
        tile.textContent = ch;
        tile.style.cssText = `width:clamp(42px,12vw,54px);height:clamp(42px,12vw,54px);border-radius:6px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.15rem;background:${bg};border:1px solid ${border};color:#F8FAFC;`;
        row.appendChild(tile);
      }
      rowsEl.appendChild(row);
    }

    const kbd = document.createElement('div');
    kbd.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:360px;';
    'AZERTYUIOPQSDFGHJKLMWXCVBN'.split('').forEach((ltr) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = ltr;
      b.style.cssText = 'width:44px;height:44px;border-radius:5px;background:#141821;border:1px solid #252B38;font-weight:700;font-size:0.9rem;';
      b.addEventListener('click', () => {
        if (!this.isRunning || this.isPaused || this.isGameOver) return;
        if (this.current.length < 5) {
          this.current += ltr;
          this.sound?.play('click');
          this._render();
        }
      });
      kbd.appendChild(b);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = '⌫';
    delBtn.style.cssText = 'padding:0 14px;height:44px;border-radius:5px;background:#1E2534;border:1px solid #252B38;font-weight:700;';
    delBtn.addEventListener('click', () => {
      if (!this.isRunning || this.isPaused || this.isGameOver) return;
      this.current = this.current.slice(0, -1);
      this._render();
    });

    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.textContent = 'OK';
    okBtn.style.cssText = 'padding:0 14px;height:44px;border-radius:5px;background:#8B5CF6;color:#fff;font-weight:700;font-size:0.9rem;';
    okBtn.addEventListener('click', () => {
      if (!this.isRunning || this.isPaused || this.isGameOver) return;
      this._submit();
    });

    kbd.appendChild(delBtn);
    kbd.appendChild(okBtn);

    box.appendChild(rowsEl);
    box.appendChild(kbd);
    this.container.appendChild(box);
  }
}
