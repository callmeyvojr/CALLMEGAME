import { GAMES_CATALOG } from '@data/gamesCatalog.js';
import { scoreService } from '@services/ScoreService.js';
import { renderGameThumbnail } from '@components/GameThumbnail.js';
import { renderGameCard } from '@components/GameCard.js';

export function renderGameDetailPage(gameId) {
  const game = GAMES_CATALOG.find((g) => g.id === gameId);
  if (!game) {
    return `
      <section class="section">
        <div class="container">
          <div class="detail-panel">
            <h1>Jeu introuvable</h1>
            <p style="color: var(--text-secondary); margin: 10px 0 18px;">Ce jeu n'existe pas dans le catalogue CALLMEGAME.</p>
            <a href="#/catalogue" class="btn btn-primary">Retour au catalogue</a>
          </div>
        </div>
      </section>
    `;
  }

  const bestScore = scoreService.getBestScore(game.id);
  const similar = GAMES_CATALOG.filter((g) => g.id !== game.id && g.category === game.category).slice(0, 3);

  return `
    <section class="section">
      <div class="container">
        <a href="#/catalogue" class="btn btn-ghost btn-sm">← Retour au catalogue</a>

        <div class="detail-layout">
          <div class="detail-panel">
            <div style="border-radius: var(--radius-md); overflow: hidden; border: 1px solid var(--border-color); margin-bottom: 18px;">
              ${renderGameThumbnail(game)}
            </div>
            <div class="game-meta-top" style="margin-bottom: 10px;">
              <span class="badge">${game.category}</span>
              <span class="badge badge-blue">Difficulté : ${game.difficulty}</span>
              <span class="best-score-tag">Meilleur score : <strong>${bestScore}</strong></span>
            </div>
            <h1 style="font-size: 1.85rem; font-weight: 800; margin-bottom: 10px;">${game.title}</h1>
            <p style="color: var(--text-secondary); margin-bottom: 20px;">${game.shortDesc}</p>
            <a href="#/jouer/${game.id}" class="btn btn-primary">Lancer ${game.title}</a>
          </div>

          <div class="detail-panel">
            <h2 class="section-title">Comment jouer</h2>
            <ul class="instructions-list">
              ${game.instructions.map((step) => `<li>${step}</li>`).join('')}
            </ul>
          </div>
        </div>

        ${similar.length ? `
          <div class="section">
            <h2 class="section-title" style="margin-bottom: 18px;">Jeux similaires</h2>
            <div class="games-grid">
              ${similar.map(renderGameCard).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    </section>
  `;
}
