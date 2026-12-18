import { soundService } from '@services/SoundService.js';
import { GAMES_CATALOG } from '@data/gamesCatalog.js';

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function renderNavbar(currentRoute = '/', currentUser = null) {
  const isMuted = soundService.isMuted();
  const isHome = currentRoute === '/' || currentRoute === '';
  const isCatalog = currentRoute.startsWith('/catalogue');
  const isLogin = currentRoute === '/connexion';
  const isRegister = currentRoute === '/inscription';
  const isSettings = currentRoute === '/parametres';
  const displayName = currentUser
    ? (currentUser.user_metadata?.full_name
      || currentUser.user_metadata?.name
      || currentUser.email
      || 'Utilisateur')
    : null;

  return `
    <header class="navbar">
      <div class="container navbar-inner">
        <a href="#/" class="brand-logo" aria-label="Accueil CALLMEGAME">
          <span class="brand-callme">CALLME</span><span class="brand-game">GAME</span>
        </a>

        <nav class="nav-links" aria-label="Navigation principale">
          <a href="#/" class="nav-link ${isHome ? 'active' : ''}">Accueil</a>
          <a href="#/catalogue" class="nav-link ${isCatalog ? 'active' : ''}">Catalogue (${GAMES_CATALOG.length})</a>
        </nav>

        <div class="nav-actions">
          <a href="#/catalogue" class="btn btn-primary btn-sm nav-explore">Explorer</a>
          ${currentUser ? `
            <span class="nav-user" title="${escapeHtml(currentUser.email || displayName)}">
              ${escapeHtml(displayName)}
            </span>
            <button type="button" id="logoutBtn" class="btn btn-secondary btn-sm">
              Déconnexion
            </button>
          ` : `
            <a href="#/connexion" class="btn btn-secondary btn-sm ${isLogin ? 'active' : ''}">
              Connexion
            </a>
            <a href="#/inscription" class="btn btn-primary btn-sm ${isRegister ? 'active' : ''}">
              Inscription
            </a>
          `}
          <button type="button" id="toggleSoundBtn" class="icon-btn" title="${isMuted ? 'Activer le son' : 'Couper le son'}" aria-label="Activer ou couper le son">
            ${isMuted ? '🔇' : '🔊'}
          </button>
          <a
            href="#/parametres"
            class="icon-btn ${isSettings ? 'active' : ''}"
            title="Paramètres d'apparence"
            aria-label="Paramètres d'apparence"
          >⚙</a>
        </div>
      </div>
    </header>
  `;
}
