export class DetectiveUI {
  constructor({ container, engine, onRoundResult, onWinner }) {
    this.container = container;
    this.engine = engine;
    this.onRoundResult = onRoundResult;
    this.onWinner = onWinner;
    this.stage = 'card';
  }

  renderStyles() {
    if (document.getElementById('detectiveStyles')) return;
    const style = document.createElement('style');
    style.id = 'detectiveStyles';
    style.textContent = `
      .detective-app{width:100%;max-width:1050px;margin:auto;padding:14px;color:#f8fafc}
      .detective-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(220px,.45fr);gap:14px}
      .detective-panel{border:1px solid #252b38;border-radius:14px;background:#141821;padding:18px}
      .detective-panel h2{font-size:1.15rem;margin:0 0 8px}
      .detective-muted{color:#94a3b8}
      .detective-event{border-left:3px solid #8b5cf6;padding:10px 14px;background:#1b202c;border-radius:8px}
      .role-card{margin:12px 0;padding:18px;border-radius:12px;border:1px solid #8b5cf6;background:linear-gradient(135deg,#1b202c,#171329)}
      .role-card strong{display:block;font-size:1.5rem;color:#a78bfa}
      .detective-suspects{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}
      .suspect-btn{border:1px solid #252b38;border-radius:11px;background:#1b202c;padding:13px;text-align:left;transition:.15s}
      .suspect-btn:hover,.suspect-btn:focus-visible{border-color:#8b5cf6;transform:translateY(-1px)}
      .detective-clues{display:grid;gap:8px;margin:12px 0}
      .detective-clue{padding:9px 11px;border-radius:8px;background:#1b202c;border:1px solid #252b38;font-size:.92rem}
      .detective-score{display:grid;gap:7px}
      .detective-score-row{display:flex;justify-content:space-between;gap:8px;font-size:.86rem}
      .detective-timer{font-size:2rem;font-weight:800;color:#60a5fa;text-align:center}
      .detective-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
      .detective-result{border:1px solid #252b38;background:#1b202c;border-radius:12px;padding:16px;text-align:center}
      @media(max-width:720px){.detective-grid{grid-template-columns:1fr}.detective-suspects{grid-template-columns:1fr}.detective-app{padding:8px}}
    `;
    document.head.appendChild(style);
  }

  escape(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
    })[char]);
  }

  renderCardReveal() {
    const view = this.engine.getPublicView();
    const role = view.role;
    const clues = role === 'Commissaire' ? view.clues : [];
    this.stage = 'card';
    this.container.innerHTML = `
      <div class="detective-app">
        <div class="detective-grid">
          <section class="detective-panel">
            <p class="detective-muted">Manche ${view.roundIndex} · Cartes distribuées</p>
            <div class="role-card">
              <span class="detective-muted">Votre rôle secret</span>
              <strong>${this.escape(role)}</strong>
            </div>
            ${role === 'Voleur' ? `<p>Vous connaissez : <b>${this.escape(view.knownRoles.policier)}</b>, policier, et <b>${this.escape(view.knownRoles.commissaire)}</b>, commissaire.</p>` : ''}
            ${role === 'Commissaire' ? `<p class="detective-muted">Vous pouvez communiquer les indices suivants, sans révéler de carte secrète.</p><div class="detective-clues">${clues.map((clue) => `<div class="detective-clue">${this.escape(clue)}</div>`).join('')}</div>` : ''}
            ${role === 'Policier' ? '<p class="detective-muted">Analysez les indices puis identifiez un suspect sous 10 secondes.</p>' : ''}
            <div class="detective-actions">
              <button type="button" class="btn btn-primary" id="detectiveContinue">Commencer l’enquête</button>
            </div>
          </section>
          ${this.renderScores(view.scores)}
        </div>
      </div>`;
    document.getElementById('detectiveContinue')?.addEventListener('click', () => this.renderInvestigation());
  }

  renderScores(scores) {
    const rows = this.engine.participants
      .slice()
      .sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0))
      .map((participant) => `
        <div class="detective-score-row">
          <span>${this.escape(participant.name)}${participant.id === this.engine.playerId ? ' (vous)' : ''}</span>
          <strong>${scores[participant.id] || 0}</strong>
        </div>
      `).join('');
    return `<aside class="detective-panel"><h2>Scores</h2><div class="detective-score">${rows}</div></aside>`;
  }

  renderInvestigation() {
    const view = this.engine.getPublicView();
    const role = view.role;
    this.stage = 'investigation';
    this.container.innerHTML = `
      <div class="detective-app">
        <div class="detective-grid">
          <section class="detective-panel">
            <p class="detective-muted">Affaire en cours</p>
            <div class="detective-event"><strong>${this.escape(view.event.nature)} : ${this.escape(view.event.object)}</strong><br>${this.escape(view.event.description)}</div>
            ${role === 'Policier' ? this.renderPolice(view) : this.renderRoleAction(view)}
          </section>
          ${this.renderScores(view.scores)}
        </div>
      </div>`;

    if (role === 'Policier') {
      this.startPoliceTimer(view);
    } else {
      this.startAIAction();
    }
  }

  renderPolice(view) {
    return `
      <h2 style="margin-top:14px">Suspects</h2>
      <div class="detective-clues">${view.clues.map((clue) => `<div class="detective-clue">${this.escape(clue)}</div>`).join('')}</div>
      ${view.descriptions ? `<div class="detective-clues">${view.descriptions.map((description) => `<div class="detective-clue"><strong>${this.escape(description.name)}</strong> · ${this.escape(description.feature)}</div>`).join('')}</div>` : ''}
      <div id="detectiveTimer" class="detective-timer">10</div>
      <div class="detective-suspects">
        ${view.suspects.map((suspect) => `
          <button type="button" class="suspect-btn" data-suspect="${this.escape(suspect.id)}">
            <strong>${this.escape(suspect.name)}</strong>
            <span class="detective-muted" style="display:block">Interroger</span>
          </button>
        `).join('')}
      </div>`;
  }

  renderRoleAction(view) {
    const action = view.role === 'Commissaire'
      ? 'Communiquez les indices disponibles.'
      : view.role === 'Voleur'
        ? 'Tentez d’échapper à l’identification.'
        : 'Attendez la décision du policier.';
    return `
      <h2 style="margin-top:14px">${this.escape(view.role)}</h2>
      <p class="detective-muted">${this.escape(action)}</p>
      ${view.role === 'Commissaire' ? `<div class="detective-clues">${view.clues.map((clue) => `<div class="detective-clue">${this.escape(clue)}</div>`).join('')}</div>` : ''}
      <div class="detective-actions">
        <button type="button" class="btn btn-primary" id="detectiveRoleContinue">${view.role === 'Commissaire' ? 'Communiquer' : 'Observer'}</button>
      </div>`;
  }

  startPoliceTimer(view) {
    let timerId = null;
    let remaining = 10;
    const timerEl = document.getElementById('detectiveTimer');
    const finish = (answerId) => {
      if (timerId) window.clearInterval(timerId);
      document.querySelectorAll('[data-suspect]').forEach((button) => {
        button.disabled = true;
      });
      this.resolve(answerId);
    };

    document.querySelectorAll('[data-suspect]').forEach((button) => {
      button.addEventListener('click', () => finish(button.dataset.suspect));
    });

    timerId = window.setInterval(() => {
      remaining -= 1;
      if (timerEl) timerEl.textContent = String(Math.max(0, remaining));
      if (remaining <= 0) finish(null);
    }, 1000);
  }

  resolve(answerId) {
    if (this.stage === 'result') return;
    this.stage = 'result';
    const result = this.engine.resolveRound(answerId);
    const thief = this.engine.participants.find((participant) => participant.id === result.thiefId);
    this.onRoundResult?.(result);

    this.container.innerHTML = `
      <div class="detective-app">
        <div class="detective-grid">
          <section class="detective-panel">
            <div class="detective-result">
              <p class="detective-muted">Résultat de la manche</p>
              <h2>${result.policeAnswerCorrect ? 'Le voleur a été identifié !' : 'Le voleur a échappé à l’identification.'}</h2>
              <p style="margin-top:8px">Le voleur était <strong>${this.escape(thief?.name)}</strong>.</p>
            </div>
          </section>
          ${this.renderScores(result.scores)}
        </div>
      </div>`;

    if (result.winner) {
      window.setTimeout(() => this.onWinner?.(result.winner, result.scores), 900);
    } else {
      window.setTimeout(() => this.onRoundResult?.(result, true), 2200);
    }
  }

  startAIAction() {
    const role = this.engine.getPlayerRole();
    if (role !== 'Policier') {
      const continueButton = document.getElementById('detectiveRoleContinue');
      continueButton?.addEventListener('click', () => {
        const answerId = this.engine.choosePoliceAnswer();
        window.setTimeout(() => this.resolve(answerId), 650);
      });
    }
  }

  start() {
    this.renderStyles();
  }

  renderFinal(winner, scores) {
    const ranking = this.engine.participants
      .slice()
      .sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0))
      .map((participant, index) => `
        <div class="detective-score-row">
          <span>${index + 1}. ${this.escape(participant.name)}${participant.id === this.engine.playerId ? ' (vous)' : ''}</span>
          <strong>${scores[participant.id] || 0} pts</strong>
        </div>
      `).join('');
    this.container.innerHTML = `
      <div class="detective-app">
        <section class="detective-panel" style="max-width:620px;margin:auto;text-align:center">
          <p class="detective-muted">Classement final</p>
          <h2 style="font-size:1.6rem;margin-bottom:12px">${this.escape(winner.name)} remporte la partie</h2>
          <div class="detective-score">${ranking}</div>
          <div class="detective-actions" style="justify-content:center">
            <button type="button" class="btn btn-primary" id="detectiveRestart">Rejouer</button>
          </div>
        </section>
      </div>`;
    document.getElementById('detectiveRestart')?.addEventListener('click', () => {
      location.reload();
    });
  }
}
