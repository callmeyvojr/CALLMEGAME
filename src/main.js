import '@styles/variables.css';
import '@styles/global.css';
import { initializeTheme } from '@services/ThemeService.js';
import { renderNavbar } from '@components/Navbar.js';
import { renderFooter } from '@components/Footer.js';
import { renderHomePage } from '@pages/HomePage.js';
import { renderCatalogPage, mountCatalogPage } from '@pages/CatalogPage.js';
import { renderGameDetailPage } from '@pages/GameDetailPage.js';
import { renderPlayPage, mountPlayPage } from '@pages/PlayPage.js';
import { renderLoginPage, mountLoginPage } from '@pages/LoginPage.js';
import { renderRegisterPage, mountRegisterPage } from '@pages/RegisterPage.js';
import { renderSettingsPage, mountSettingsPage } from '@pages/SettingsPage.js';
import { soundService } from '@services/SoundService.js';
import { authService } from '@services/authService.js';

const appEl = document.getElementById('app');
let cleanupCurrentPage = null;
let currentUser = null;
let authUnsubscribe = null;

initializeTheme();

function parseHashRoute() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const path = pathPart || '/';
  const params = new URLSearchParams(queryPart || '');
  return { path, params };
}

async function renderRoute() {
  if (typeof cleanupCurrentPage === 'function') {
    cleanupCurrentPage();
    cleanupCurrentPage = null;
  }

  const { path, params } = parseHashRoute();
  let pageHtml = '';
  let mountFn = null;

  if (path === '/' || path === '') {
    pageHtml = renderHomePage();
  } else if (path === '/catalogue') {
    pageHtml = renderCatalogPage(params);
    mountFn = mountCatalogPage;
  } else if (path.startsWith('/jeu/')) {
    const gameId = path.replace('/jeu/', '').trim();
    pageHtml = renderGameDetailPage(gameId);
  } else if (path.startsWith('/jouer/')) {
    const gameId = path.replace('/jouer/', '').trim();
    pageHtml = renderPlayPage(gameId);
    mountFn = () => mountPlayPage(gameId);
  } else if (path === '/connexion') {
    pageHtml = renderLoginPage();
    mountFn = mountLoginPage;
  } else if (path === '/inscription') {
    pageHtml = renderRegisterPage();
    mountFn = mountRegisterPage;
  } else if (path === '/parametres') {
    pageHtml = renderSettingsPage();
    mountFn = mountSettingsPage;
  } else {
    pageHtml = renderHomePage();
  }

  appEl.innerHTML = `
    ${renderNavbar(path, currentUser)}
    <main class="main-content">${pageHtml}</main>
    ${renderFooter()}
  `;

  document.getElementById('toggleSoundBtn')?.addEventListener('click', () => {
    soundService.toggleMute();
    renderRoute();
  });

  document.getElementById('logoutBtn')?.addEventListener('click', async (event) => {
    const logoutButton = event.currentTarget;
    logoutButton.disabled = true;
    logoutButton.textContent = 'Déconnexion...';

    const { error } = await authService.signOut();
    if (error) {
      logoutButton.disabled = false;
      logoutButton.textContent = 'Déconnexion';
      logoutButton.title = error.message || 'Déconnexion impossible.';
      console.error('Impossible de terminer la déconnexion:', error);
    }
  });

  if (mountFn) {
    cleanupCurrentPage = await mountFn();
  }
}

window.addEventListener('hashchange', renderRoute);

authUnsubscribe = authService.onAuthStateChange(({ session }) => {
  const nextUser = session?.user || null;
  const identityChanged = (nextUser?.id || null) !== (currentUser?.id || null);

  currentUser = nextUser;
  if (identityChanged) {
    renderRoute();
  }
});

async function initializeAuth() {
  const { session, error } = await authService.getCurrentSession();
  if (error) {
    console.error('Impossible de récupérer la session:', error);
  }
  currentUser = session?.user || null;
  await renderRoute();
}

initializeAuth();

window.addEventListener('beforeunload', () => {
  authUnsubscribe?.();
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('Impossible d’activer le service worker PWA:', error);
    });
  });
}
