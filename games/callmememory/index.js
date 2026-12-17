import { BaseGame } from '@core/BaseGame.js';

const SYMBOLS = ['⚡', '🔥', '💎', '🚀', '🎯', '👾', '🛡️', '🌟'];

export default class CallmeMemory extends BaseGame {
  onStart() {
    this.moves = 0;
    this.matched = 0;
    this.flipped = [];
    this.lock = false;

    const deck = [...SYMBOLS, ...SYMBOLS].map((sym, idx) => ({
      id: idx,
      sym,
      open: false,
      done: false,
    }));
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    this.container.innerHTML = '';
    const shell = document.createElement('section');
    shell.style.cssText = 'display:grid;gap:14px;width:min(440px,100%);padding:clamp(10px,3vw,16px);box-sizing:border-box;';

    const heading = document.createElement('div');
    heading.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;';
    const title = document.createElement('strong');
    title.textContent = 'Retrouve les 8 paires';
    title.style.cssText = 'font-size:clamp(1rem,4vw,1.15rem);color:#F8FAFC;';
    const status = document.createElement('span');
    status.setAttribute('aria-live', 'polite');
    status.style.cssText = 'color:#A8B3C5;font-size:.88rem;font-variant-numeric:tabular-nums;';
    this.statusEl = status;
    heading.append(title, status);

    const board = document.createElement('div');
    board.setAttribute('role', 'group');
    board.setAttribute('aria-label', 'Plateau de mémoire, 16 cartes');
    board.style.cssText = 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(6px,2vw,10px);';

    deck.forEach((card) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '✦';
      btn.setAttribute('aria-label', 'Carte cachée');
      btn.setAttribute('aria-pressed', 'false');
      btn.style.cssText = 'width:100%;min-height:0;aspect-ratio:1;border-radius:clamp(8px,2vw,12px);background:linear-gradient(145deg,#20293A,#141821);border:1px solid #30394B;box-shadow:0 4px 12px rgba(0,0,0,.2),inset 0 1px rgba(255,255,255,.05);font-size:clamp(1.25rem,7vw,2rem);font-weight:700;color:#94A3B8;transition:transform 140ms ease,border-color 140ms ease,background 140ms ease;';
      btn.addEventListener('click', () => this._flipCard(card, btn));
      board.appendChild(btn);
      card.el = btn;
    });

    shell.append(heading, board);
    this.container.appendChild(shell);
    this._refreshStatus();
  }

  _refreshStatus() {
    if (this.statusEl) {
      this.statusEl.textContent = `Coups ${this.moves} · Paires ${this.matched}/${SYMBOLS.length}`;
    }
  }

  _flipCard(card, btn) {
    if (!this.isRunning || this.isPaused || this.isGameOver || this.lock) return;
    if (card.open || card.done) return;

    this.sound?.play('click');
    card.open = true;
    btn.textContent = card.sym;
    btn.setAttribute('aria-label', `Carte ${card.sym}${card.done ? ', paire trouvée' : ', révélée'}`);
    btn.setAttribute('aria-pressed', 'true');
    btn.style.background = 'linear-gradient(145deg,#34265B,#211C38)';
    btn.style.borderColor = '#A78BFA';
    btn.style.color = '#F8FAFC';
    btn.style.transform = 'translateY(-2px)';
    this.flipped.push(card);

    if (this.flipped.length !== 2) return;

    this.moves += 1;
    const [a, b] = this.flipped;
    this.flipped = [];

    if (a.sym === b.sym) {
      a.done = true;
      b.done = true;
      [a, b].forEach((matched) => {
        matched.el.setAttribute('aria-label', `Carte ${matched.sym}, paire trouvée`);
        matched.el.style.borderColor = '#34D399';
        matched.el.style.background = 'linear-gradient(145deg,#123A35,#142923)';
        matched.el.style.color = '#A7F3D0';
        matched.el.style.transform = 'none';
      });
      this.matched += 1;
      this.sound?.play('point');
      this.addScore(25);
      this._refreshStatus();

      if (this.matched === SYMBOLS.length) {
        const bonus = Math.max(0, 120 - this.moves * 4);
        this.addScore(bonus);
        this.sound?.play('win');
        this.triggerGameOver(this.score);
      }
      return;
    }

    this.lock = true;
    this._refreshStatus();
    this.setTimeoutSafe(() => {
      [a, b].forEach((hidden) => {
        hidden.open = false;
        hidden.el.textContent = '✦';
        hidden.el.setAttribute('aria-label', 'Carte cachée');
        hidden.el.setAttribute('aria-pressed', 'false');
        hidden.el.style.background = 'linear-gradient(145deg,#20293A,#141821)';
        hidden.el.style.borderColor = '#30394B';
        hidden.el.style.color = '#94A3B8';
        hidden.el.style.transform = 'none';
      });
      this.lock = false;
    }, 650);
  }
}
