/**
 * Module publicitaire centralisé CALLMEGAME.
 * N'injecte aucune fausse publicité : prépare uniquement les emplacements
 * et gère la configuration d'une future régie web / HTML5 games.
 */
class AdService {
  constructor() {
    this.enabled = false;
    this.provider = null;
  }

  configure({ enabled = false, provider = null } = {}) {
    this.enabled = Boolean(enabled);
    this.provider = provider;
  }

  renderSlot(container, placementId = 'default') {
    if (!container) return;
    if (!this.enabled) {
      container.style.display = 'none';
      container.innerHTML = '';
      return;
    }
    container.style.display = 'flex';
    container.dataset.adPlacement = placementId;
  }
}

export const adService = new AdService();
