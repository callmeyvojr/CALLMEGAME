import { applyTheme, getSavedThemeId, THEMES } from '@services/ThemeService.js';

export function renderSettingsPage() {
  const selectedId = getSavedThemeId();

  return `
    <section class="settings-section">
      <div class="container">
        <div class="settings-header">
          <div>
            <p class="settings-eyebrow">PERSONNALISATION</p>
            <h1 class="section-title settings-title">Apparence</h1>
            <p class="settings-description">Choisissez la palette utilisée sur CALLMEGAME.</p>
          </div>
        </div>

        <div class="theme-grid" role="radiogroup" aria-label="Palettes disponibles">
          ${THEMES.map((theme) => `
            <button
              type="button"
              class="theme-card${theme.id === selectedId ? ' selected' : ''}"
              data-theme-id="${theme.id}"
              role="radio"
              aria-checked="${theme.id === selectedId ? 'true' : 'false'}"
              tabindex="${theme.id === selectedId ? '0' : '-1'}"
              aria-label="${theme.name}${theme.id === selectedId ? ', sélectionné' : ''}"
            >
              <span class="theme-preview" aria-hidden="true" style="background:${theme.background};">
                <span class="theme-preview-nav" style="background:${theme.surface};"></span>
                <span class="theme-preview-panel" style="background:${theme.surface};">
                  <span style="background:${theme.accent};"></span>
                  <span style="background:${theme.secondary};"></span>
                  <span style="background:${theme.text};"></span>
                </span>
              </span>
              <span class="theme-card-footer">
                <span>
                  <strong>${theme.name}</strong>
                  <small>${theme.id === selectedId ? 'Sélectionné' : 'Utiliser ce thème'}</small>
                </span>
                <span class="theme-check" aria-hidden="true">✓</span>
              </span>
            </button>
          `).join('')}
        </div>

        <p id="themeStatus" class="theme-status" role="status" aria-live="polite"></p>
      </div>
    </section>
  `;
}

export function mountSettingsPage() {
  const cards = Array.from(document.querySelectorAll('.theme-card'));
  const status = document.getElementById('themeStatus');

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const themeId = applyTheme(card.dataset.themeId);
      cards.forEach((item) => {
        const isSelected = item.dataset.themeId === themeId;
        item.classList.toggle('selected', isSelected);
        item.setAttribute('aria-checked', String(isSelected));
        item.setAttribute('tabindex', isSelected ? '0' : '-1');
        item.setAttribute(
          'aria-label',
          `${THEMES.find((theme) => theme.id === item.dataset.themeId)?.name || 'Thème'}${isSelected ? ', sélectionné' : ''}`
        );
        const label = item.querySelector('small');
        if (label) label.textContent = isSelected ? 'Sélectionné' : 'Utiliser ce thème';
      });
      if (status) status.textContent = 'Thème appliqué.';
    });

    card.addEventListener('keydown', (event) => {
      const directions = {
        ArrowRight: 1,
        ArrowDown: 1,
        ArrowLeft: -1,
        ArrowUp: -1
      };

      if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        const targetIndex = event.key === 'Home' ? 0 : cards.length - 1;
        cards[targetIndex].focus();
        cards[targetIndex].click();
        return;
      }

      if (!Object.prototype.hasOwnProperty.call(directions, event.key)) return;
      event.preventDefault();
      const currentIndex = cards.indexOf(card);
      const offset = directions[event.key];
      const targetIndex = (currentIndex + offset + cards.length) % cards.length;
      cards[targetIndex].focus();
      cards[targetIndex].click();
    });
  });

  return () => {};
}
