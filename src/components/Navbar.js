import { soundService } from '@services/SoundService.js';

export function renderNavbar(currentRoute = '/') {
  const isMuted = soundService.isMuted();
  const isHome = currentRoute === '/' || currentRoute === '';
  const isCatalog = currentRoute.startsWith('/catalogue');

  return `
    <header class="navbar">
      <div class="container navbar-inner">
        <a href="#/" class="brand-logo" aria-label="Accueil CALLMEGAME">
          <span class="brand-callme">CALLME</span><span class="brand-game">GAME</span>
        </a>

        <nav class="nav-links" aria-label="Navigation principale">
          <a href="#/" class="nav-link ${isHome ? 'active' : ''}">Accueil</a>
          <a href="#/catalogue" class="nav-link ${isCatalog ? 'active' : ''}">Catalogue (20)</a>
        </nav>

        <div class="nav-actions">
          <a href="#/catalogue" class="btn btn-primary btn-sm">Explorer</a>
          <button type="button" id="toggleSoundBtn" class="icon-btn" title="${isMuted ? 'Activer le son' : 'Couper le son'}" aria-label="Activer ou couper le son">
            ${isMuted ? '🔇' : '🔊'}
          </button>
        </div>
      </div>
    </header>
  `;
}
