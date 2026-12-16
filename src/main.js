import '@styles/variables.css';
import '@styles/global.css';
import { renderNavbar } from '@components/Navbar.js';
import { renderFooter } from '@components/Footer.js';
import { renderHomePage } from '@pages/HomePage.js';
import { renderCatalogPage, mountCatalogPage } from '@pages/CatalogPage.js';
import { renderGameDetailPage } from '@pages/GameDetailPage.js';
import { renderPlayPage, mountPlayPage } from '@pages/PlayPage.js';
import { soundService } from '@services/SoundService.js';

const appEl = document.getElementById('app');
let cleanupCurrentPage = null;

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
  } else {
    pageHtml = renderHomePage();
  }

  appEl.innerHTML = `
    ${renderNavbar(path)}
    <main class="main-content">${pageHtml}</main>
    ${renderFooter()}
  `;

  document.getElementById('toggleSoundBtn')?.addEventListener('click', () => {
    soundService.toggleMute();
    renderRoute();
  });

  if (mountFn) {
    cleanupCurrentPage = await mountFn();
  }
}

window.addEventListener('hashchange', renderRoute);
window.addEventListener('DOMContentLoaded', renderRoute);
renderRoute();

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('Impossible d’activer le service worker PWA:', error);
    });
  });
}
