import { GAMES_CATALOG, CATEGORIES } from '@data/gamesCatalog.js';
import { renderGameCard } from '@components/GameCard.js';

export function renderHomePage() {
  const popularGames = GAMES_CATALOG.filter((g) => g.popular).slice(0, 6);
  const newGames = GAMES_CATALOG.filter((g) => g.isNew).slice(0, 6);

  return `
    <section class="hero">
      <div class="container">
        <div class="hero-badge">20 JEUX 2D JOUABLES • SANS INSCRIPTION</div>
        <h1>Des jeux 2D fluides et instantanés sur <span style="color: var(--accent-primary);">CALLMEGAME</span>.</h1>
        <p>
          Retrouvez des classiques d'arcade, des jeux de réflexion et des défis rapides conçus pour fonctionner
          sur ordinateur, tablette et smartphone avec sauvegarde automatique de vos meilleurs scores.
        </p>
        <div class="hero-actions">
          <a href="#/catalogue" class="btn btn-primary">Voir le catalogue complet</a>
          <a href="#/jouer/callmesnake" class="btn btn-secondary">Lancer CALLMESNAKE</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Jeux populaires</h2>
          <a href="#/catalogue" class="btn btn-ghost btn-sm">Tout voir →</a>
        </div>
        <div class="games-grid">
          ${popularGames.map(renderGameCard).join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Nouveautés du catalogue</h2>
          <a href="#/catalogue" class="btn btn-ghost btn-sm">Catalogue →</a>
        </div>
        <div class="games-grid">
          ${newGames.map(renderGameCard).join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Catégories</h2>
        </div>
        <div class="category-pills">
          ${CATEGORIES.filter((c) => c !== 'Tous').map((cat) => `
            <a href="#/catalogue?cat=${encodeURIComponent(cat)}" class="pill-btn">${cat}</a>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="detail-panel">
          <h2 class="section-title" style="margin-bottom: 10px;">À propos de CALLMEGAME</h2>
          <p style="color: var(--text-secondary);">
            Chaque titre porte le préfixe <strong>CALLME</strong> et dispose d'une architecture indépendante afin de faciliter
            l'ajout régulier de nouveaux jeux tout en conservant une interface moderne, légère et cohérente.
          </p>
        </div>
      </div>
    </section>
  `;
}
