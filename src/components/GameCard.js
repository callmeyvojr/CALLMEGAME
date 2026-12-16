import { scoreService } from '@services/ScoreService.js';
import { renderGameThumbnail } from './GameThumbnail.js';

export function renderGameCard(game) {
  const best = scoreService.getBestScore(game.id);
  return `
    <article class="game-card" data-game-id="${game.id}">
      <a href="#/jeu/${game.id}" class="game-thumb">
        ${renderGameThumbnail(game)}
      </a>
      <div class="game-card-body">
        <div class="game-meta-top">
          <span class="badge ${game.category !== 'Arcade' ? 'badge-blue' : ''}">${game.category}</span>
          <span class="best-score-tag">Record: ${best}</span>
        </div>
        <h3 class="game-title">${game.title}</h3>
        <p class="game-desc">${game.shortDesc}</p>
        <div class="game-card-footer">
          <a href="#/jeu/${game.id}" class="btn btn-ghost btn-sm">Détails</a>
          <a href="#/jouer/${game.id}" class="btn btn-primary btn-sm">Jouer</a>
        </div>
      </div>
    </article>
  `;
}
