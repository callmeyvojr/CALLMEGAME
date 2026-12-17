import { scoreService } from '@services/ScoreService.js';
import { renderGameThumbnail } from './GameThumbnail.js';

export function renderGameCard(game) {
  const best = scoreService.getBestScore(game.id);
  const highlight = game.isNew ? 'Nouveau' : game.popular ? 'Populaire' : '';
  return `
    <article class="game-card" data-game-id="${game.id}" style="--game-accent: ${game.accentColor || '#8B5CF6'};">
      <a href="#/jeu/${game.id}" class="game-thumb" aria-label="Découvrir ${game.title}">
        ${renderGameThumbnail(game)}
        <span class="game-thumb-badges">
          <span class="game-category-badge">${game.category}</span>
          ${highlight ? `<span class="game-highlight${game.isNew ? ' is-new' : ''}">${highlight}</span>` : ''}
        </span>
        <span class="game-thumb-open" aria-hidden="true">↗</span>
      </a>
      <div class="game-card-body">
        <div class="game-meta-top">
          <span class="game-difficulty">${game.difficulty}</span>
          <span class="best-score-tag"><span>Record</span><strong>${best}</strong></span>
        </div>
        <h3 class="game-title">${game.title}</h3>
        <p class="game-desc">${game.shortDesc}</p>
        <div class="game-card-footer">
          <a href="#/jeu/${game.id}" class="btn btn-ghost btn-sm">Détails <span aria-hidden="true">↗</span></a>
          <a href="#/jouer/${game.id}" class="btn btn-primary btn-sm">Jouer <span aria-hidden="true">→</span></a>
        </div>
      </div>
    </article>
  `;
}
