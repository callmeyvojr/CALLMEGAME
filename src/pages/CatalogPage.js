import { GAMES_CATALOG, CATEGORIES } from '@data/gamesCatalog.js';
import { renderGameCard } from '@components/GameCard.js';

export function renderCatalogPage(queryParams = new URLSearchParams()) {
  const initialCat = CATEGORIES.includes(queryParams.get('cat')) ? queryParams.get('cat') : 'Tous';
  const initialSearch = queryParams.get('q') || '';

  return `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <h1 class="section-title" style="font-size: 1.75rem;">Catalogue des jeux</h1>
            <p style="color: var(--text-secondary); font-size: 0.92rem;">${GAMES_CATALOG.length} jeux 2D prêts à lancer</p>
          </div>
        </div>

        <div class="filters-bar">
          <input
            type="search"
            id="catalogSearch"
            class="search-input"
            placeholder="Rechercher un jeu (ex: CALLMESNAKE, 2048, WORD, DRIFT...)"
            value="${initialSearch.replace(/"/g, '&quot;')}"
            aria-label="Rechercher un jeu"
          />
          <div class="category-pills" id="categoryFilters">
            ${CATEGORIES.map((cat) => `
              <button
                type="button"
                class="pill-btn ${cat === initialCat ? 'active' : ''}"
                data-category="${cat}"
              >${cat}</button>
            `).join('')}
          </div>
        </div>

        <div id="catalogGrid" class="games-grid"></div>
      </div>
    </section>
  `;
}

export function mountCatalogPage() {
  const searchInput = document.getElementById('catalogSearch');
  const filterBtns = Array.from(document.querySelectorAll('#categoryFilters .pill-btn'));
  const grid = document.getElementById('catalogGrid');

  let activeCategory = filterBtns.find((b) => b.classList.contains('active'))?.dataset.category || 'Tous';

  const updateList = () => {
    const term = (searchInput?.value || '').trim().toLowerCase();
    const filtered = GAMES_CATALOG.filter((game) => {
      const matchesCat = activeCategory === 'Tous' || game.category === activeCategory;
      const matchesTerm = !term ||
        game.title.toLowerCase().includes(term) ||
        game.shortDesc.toLowerCase().includes(term) ||
        game.category.toLowerCase().includes(term);
      return matchesCat && matchesTerm;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="detail-panel" style="grid-column: 1 / -1; text-align: center;">
          <p style="color: var(--text-secondary);">Aucun jeu ne correspond à votre recherche.</p>
        </div>
      `;
      return;
    }
    grid.innerHTML = filtered.map(renderGameCard).join('');
  };

  searchInput?.addEventListener('input', updateList);
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.category;
      updateList();
    });
  });

  updateList();
}
