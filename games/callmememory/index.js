import { BaseGame } from '@core/BaseGame.js';

const SYMBOLS = ['⚡', '🔥', '💎', '🚀', '🎯', '👾', '🛡️', '🌟'];

export default class CallmeMemory extends BaseGame {
  onStart() {
    this.moves = 0;
    this.matched = 0;
    this.flipped = [];
    this.lock = false;

    const deck = [...SYMBOLS, ...SYMBOLS]
      .map((sym, idx) => ({ id: idx, sym, open: false, done: false }))
      .sort(() => Math.random() - 0.5);

    this.container.innerHTML = '';
    const board = document.createElement('div');
    board.style.cssText = 'display:grid;grid-template-columns:repeat(4,minmax(64px,1fr));gap:10px;width:min(440px,100%);max-width:440px;padding:16px;box-sizing:border-box;';

    deck.forEach((card) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '?';
      btn.style.cssText = 'width:100%;min-height:64px;aspect-ratio:1;border-radius:10px;background:#141821;border:1px solid #252B38;font-size:clamp(1.25rem,6vw,1.6rem);font-weight:700;color:#94A3B8;';
      btn.addEventListener('click', () => this._flipCard(card, btn));
      board.appendChild(btn);
      card.el = btn;
    });

    this.container.appendChild(board);
  }

  _flipCard(card, btn) {
    if (!this.isRunning || this.isPaused || this.isGameOver || this.lock) return;
    if (card.open || card.done) return;

    this.sound?.play('click');
    card.open = true;
    btn.textContent = card.sym;
    btn.style.background = '#1E2534';
    btn.style.borderColor = '#8B5CF6';
    btn.style.color = '#F8FAFC';
    this.flipped.push(card);

    if (this.flipped.length === 2) {
      this.moves += 1;
      const [a, b] = this.flipped;
      this.flipped = [];

      if (a.sym === b.sym) {
        a.done = true;
        b.done = true;
        a.el.style.borderColor = '#10B981';
        b.el.style.borderColor = '#10B981';
        this.matched += 1;
        this.sound?.play('point');
        this.addScore(25);

        if (this.matched === SYMBOLS.length) {
          const bonus = Math.max(0, 120 - this.moves * 4);
          this.addScore(bonus);
          this.sound?.play('win');
          this.triggerGameOver(this.score);
        }
      } else {
        this.lock = true;
        this.setTimeoutSafe(() => {
          [a, b].forEach((c) => {
            c.open = false;
            c.el.textContent = '?';
            c.el.style.background = '#141821';
            c.el.style.borderColor = '#252B38';
            c.el.style.color = '#94A3B8';
          });
          this.lock = false;
        }, 650);
      }
    }
  }
}
