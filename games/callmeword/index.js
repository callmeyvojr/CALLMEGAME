import { BaseGame } from '@core/BaseGame.js';

const WORDS = ['GAMES', 'SCORE', 'SNAKE', 'DRIFT', 'PIXEL', 'FLASH', 'LASER', 'QUEST', 'TURBO', 'ARENA'];
const KEYBOARD = 'AZERTYUIOPQSDFGHJKLMWXCVBN';

export default class CallmeWord extends BaseGame {
  onStart() {
    this.target = WORDS[Math.floor(Math.random() * WORDS.length)];
    this.guesses = [];
    this.current = '';
    this.won = false;
    this.lost = false;
    this._render();
  }

  onKeyDown(e) {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;
    const key = e.key.toUpperCase();
    if (e.key === 'Backspace') {
      e.preventDefault();
      this._backspace();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      this._submit();
    } else if (/^[A-Z]$/.test(key)) {
      this._addLetter(key);
    }
  }

  _addLetter(letter) {
    if (!this.isRunning || this.isPaused || this.isGameOver || this.current.length >= 5) return;
    this.current += letter;
    this.sound?.play('click');
    this._render();
  }

  _backspace() {
    if (!this.isRunning || this.isPaused || this.isGameOver) return;
    this.current = this.current.slice(0, -1);
    this._render();
  }

  _submit() {
    if (!this.isRunning || this.isPaused || this.isGameOver || this.current.length !== 5 || this.guesses.length >= 6) return;
    this.guesses.push(this.current);
    this.current = '';

    if (this.guesses[this.guesses.length - 1] === this.target) {
      this.won = true;
      this.sound?.play('win');
      this._render();
      return this.triggerGameOver(this.score + (7 - this.guesses.length) * 30);
    }

    if (this.guesses.length >= 6) {
      this.lost = true;
      this._render();
      return this.triggerGameOver(this.score);
    }

    this.sound?.play('hit');
    this._render();
  }

  _evaluateGuess(guess) {
    const result = Array(5).fill('absent');
    const remaining = {};
    for (let i = 0; i < 5; i++) {
      if (guess[i] === this.target[i]) result[i] = 'correct';
      else remaining[this.target[i]] = (remaining[this.target[i]] || 0) + 1;
    }
    for (let i = 0; i < 5; i++) {
      if (result[i] === 'correct') continue;
      if (remaining[guess[i]] > 0) {
        result[i] = 'present';
        remaining[guess[i]] -= 1;
      }
    }
    return result;
  }

  _render() {
    this.container.innerHTML = '';
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:clamp(8px,2vw,14px);padding:clamp(8px,2vw,16px);color:#E2E8F0;font-family:system-ui,sans-serif;';
    const status = document.createElement('div');
    status.textContent = this.won
      ? 'Bien joué ! Le mot est trouvé.'
      : this.lost
        ? `Le mot était ${this.target}.`
        : 'Devinez le mot en 6 essais · vert : bonne place, ambre : ailleurs';
    status.style.cssText = 'min-height:1.4em;font-size:clamp(.72rem,2.5vw,.9rem);text-align:center;color:#AAB7C7;';

    const rowsEl = document.createElement('div');
    rowsEl.setAttribute('aria-label', 'Grille de 6 essais');
    rowsEl.style.cssText = 'display:flex;flex-direction:column;gap:6px;';
    const keyboardState = {};
    this.guesses.forEach((guess) => {
      const results = this._evaluateGuess(guess);
      guess.split('').forEach((letter, idx) => {
        const state = results[idx];
        const priority = { absent: 1, present: 2, correct: 3 };
        if (!keyboardState[letter] || priority[state] > priority[keyboardState[letter]]) {
          keyboardState[letter] = state;
        }
      });
    });

    for (let r = 0; r < 6; r++) {
      const word = r < this.guesses.length ? this.guesses[r] : (r === this.guesses.length ? this.current : '');
      const isSubmitted = r < this.guesses.length;
      const results = isSubmitted ? this._evaluateGuess(word) : [];
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:clamp(4px,1.3vw,7px);';

      for (let c = 0; c < 5; c++) {
        const ch = word[c] || '';
        let bg = '#141821';
        let border = '#344153';
        if (isSubmitted) {
          if (results[c] === 'correct') { bg = '#16866F'; border = '#16866F'; }
          else if (results[c] === 'present') { bg = '#B7791F'; border = '#B7791F'; }
          else { bg = '#293342'; border = '#293342'; }
        } else if (ch) {
          bg = '#1E293B';
          border = '#718096';
        }
        const tile = document.createElement('div');
        tile.textContent = ch;
        tile.setAttribute('aria-label', ch ? `${ch}${isSubmitted ? `, ${results[c]}` : ''}` : 'vide');
        tile.style.cssText = `width:clamp(42px,12vw,54px);height:clamp(42px,12vw,54px);border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:clamp(1rem,5vw,1.3rem);background:${bg};border:1px solid ${border};color:#F8FAFC;`;
        row.appendChild(tile);
      }
      rowsEl.appendChild(row);
    }

    const kbd = document.createElement('div');
    kbd.setAttribute('aria-label', 'Clavier AZERTY');
    kbd.style.cssText = 'display:flex;flex-wrap:wrap;gap:clamp(3px,1vw,5px);justify-content:center;width:min(380px,100%);';
    KEYBOARD.split('').forEach((letter) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = letter;
      const state = keyboardState[letter];
      const keyColor = state === 'correct' ? '#16866F' : state === 'present' ? '#B7791F' : state === 'absent' ? '#293342' : '#1E293B';
      b.setAttribute('aria-label', `Lettre ${letter}${state ? `, ${state}` : ''}`);
      b.style.cssText = `width:clamp(25px,8.2vw,37px);height:clamp(38px,10vw,44px);border-radius:6px;background:${keyColor};border:1px solid #3B4859;color:#F8FAFC;font-weight:700;font-size:clamp(.7rem,2.7vw,.9rem);touch-action:manipulation;`;
      b.addEventListener('click', () => this._addLetter(letter));
      kbd.appendChild(b);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = '⌫';
    delBtn.setAttribute('aria-label', 'Effacer la dernière lettre');
    delBtn.style.cssText = 'padding:0 12px;height:42px;border-radius:6px;background:#1E293B;border:1px solid #3B4859;color:#F8FAFC;font-weight:700;';
    delBtn.addEventListener('click', () => this._backspace());

    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.textContent = 'ENTRÉE';
    okBtn.style.cssText = 'padding:0 10px;height:42px;border-radius:6px;background:#6D5AE6;border:0;color:#fff;font-weight:700;font-size:.75rem;';
    okBtn.addEventListener('click', () => this._submit());

    kbd.appendChild(delBtn);
    kbd.appendChild(okBtn);
    box.appendChild(status);
    box.appendChild(rowsEl);
    box.appendChild(kbd);
    this.container.appendChild(box);
  }
}
