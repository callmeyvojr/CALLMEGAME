import { GAMES_CATALOG } from '@data/gamesCatalog.js';
import { scoreService } from '@services/ScoreService.js';
import { soundService } from '@services/SoundService.js';
import { adService } from '@services/AdService.js';

const GAME_LOADERS = {
  callmedetective: () => import('@games/callmedetective/index.js'),
  callmecar: () => import('@games/callmecar/index.js'),
  callmepac: () => import('@games/callmepac/index.js'),
  callmesnake: () => import('@games/callmesnake/index.js'),
  callmememory: () => import('@games/callmememory/index.js'),
  callmepong: () => import('@games/callmepong/index.js'),
  callmebreakout: () => import('@games/callmebreakout/index.js'),
  callmeflappy: () => import('@games/callmeflappy/index.js'),
  callmetetris: () => import('@games/callmetetris/index.js'),
  callmemines: () => import('@games/callmemines/index.js'),
  callmesudoku: () => import('@games/callmesudoku/index.js'),
  callmematch: () => import('@games/callmematch/index.js'),
  callme2048: () => import('@games/callme2048/index.js'),
  callmexo: () => import('@games/callmexo/index.js'),
  callmechess: () => import('@games/callmechess/index.js'),
  callmejump: () => import('@games/callmejump/index.js'),
  callmerun: () => import('@games/callmerun/index.js'),
  callmepixel: () => import('@games/callmepixel/index.js'),
  callmespace: () => import('@games/callmespace/index.js'),
  callmepuzzle: () => import('@games/callmepuzzle/index.js'),
  callmebubble: () => import('@games/callmebubble/index.js'),
  callmedrift: () => import('@games/callmedrift/index.js'),
  callmeword: () => import('@games/callmeword/index.js'),
};

function renderTouchControls(controls = []) {
  if (!controls.length) return '';

  const hasDirs = ['up', 'down', 'left', 'right'].some((k) => controls.includes(k));
  const extraActions = controls.filter((k) => !['up', 'down', 'left', 'right'].includes(k));
  const labels = {
    jump: 'Sauter',
    rotate: 'Pivoter',
    drop: 'Chute',
    flag: 'Drapeau',
    fire: 'Tirer',
    drift: 'Drift'
  };

  return `
    <div id="touchPad" class="touch-pad active" aria-label="Commandes tactiles">
      ${hasDirs ? `
        <div class="dpad">
          <div></div>
          ${controls.includes('up') ? '<button type="button" class="touch-btn" data-touch="up">▲</button>' : '<div></div>'}
          <div></div>
          ${controls.includes('left') ? '<button type="button" class="touch-btn" data-touch="left">◀</button>' : '<div></div>'}
          ${controls.includes('down') ? '<button type="button" class="touch-btn" data-touch="down">▼</button>' : '<div></div>'}
          ${controls.includes('right') ? '<button type="button" class="touch-btn" data-touch="right">▶</button>' : '<div></div>'}
        </div>
      ` : '<div></div>'}

      <div class="action-pad">
        ${extraActions.map((act) => `
          <button type="button" class="touch-btn" data-touch="${act}">${labels[act] || act}</button>
        `).join('')}
      </div>
    </div>
  `;
}

export function renderPlayPage(gameId) {
  const game = GAMES_CATALOG.find((g) => g.id === gameId);
  if (!game) {
    return `
      <section class="section">
        <div class="container">
          <div class="detail-panel">
            <h1>Jeu introuvable</h1>
            <a href="#/catalogue" class="btn btn-primary" style="margin-top: 12px;">Retour au catalogue</a>
          </div>
        </div>
      </section>
    `;
  }

  const bestScore = scoreService.getBestScore(game.id);

  return `
    <section class="section">
      <div class="container">
        <div class="play-topbar">
          <div style="display: flex; align-items: center; gap: 12px;">
            <a href="#/jeu/${game.id}" class="btn btn-ghost btn-sm">← Fiche</a>
            <h1 style="font-size: 1.15rem; font-weight: 800;">${game.title}</h1>
          </div>

          <div class="hud-stats">
            <div>Score: <strong id="hudScore">0</strong></div>
            <div>Record: <strong id="hudBest">${bestScore}</strong></div>
          </div>

          <div class="hud-controls">
            <button type="button" id="btnPause" class="btn btn-secondary btn-sm">Pause</button>
            <button type="button" id="btnRestart" class="btn btn-secondary btn-sm">Recommencer</button>
            <a href="#/catalogue" class="btn btn-ghost btn-sm">Quitter</a>
          </div>
        </div>

        <div class="game-stage-wrapper">
          <div id="gameContainer" class="game-canvas-box">
            <div id="gameOverlay" class="overlay-banner">
              <h2 id="overlayTitle" style="font-size: 1.5rem; font-weight: 800;">${game.title}</h2>
              <p id="overlayDesc" style="color: var(--text-secondary); max-width: 420px;">${game.shortDesc}</p>
              <button type="button" id="btnStartGame" class="btn btn-primary">Démarrer la partie</button>
            </div>
          </div>

          ${renderTouchControls(game.touchControls)}
        </div>

        <div id="playAdSlot" class="ad-slot-container"></div>
      </div>
    </section>
  `;
}

export async function mountPlayPage(gameId) {
  const gameMeta = GAMES_CATALOG.find((g) => g.id === gameId);
  const loader = GAME_LOADERS[gameId];
  if (!gameMeta || !loader) return () => {};

  const container = document.getElementById('gameContainer');
  const overlay = document.getElementById('gameOverlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayDesc = document.getElementById('overlayDesc');
  const btnStart = document.getElementById('btnStartGame');
  const btnPause = document.getElementById('btnPause');
  const btnRestart = document.getElementById('btnRestart');
  const hudScore = document.getElementById('hudScore');
  const hudBest = document.getElementById('hudBest');
  const adSlot = document.getElementById('playAdSlot');

  adService.renderSlot(adSlot, `play_${gameId}`);

  let instance = null;
  let unsubs = [];

  try {
    const mod = await loader();
    const GameClass = mod.default;
    instance = new GameClass({
      container,
      gameId,
      sound: soundService
    });

    unsubs.push(instance.on('score', ({ score }) => {
      if (hudScore) hudScore.textContent = String(score);
    }));

    unsubs.push(instance.on('gameover', ({ score }) => {
      const res = scoreService.recordScore(gameId, score);
      if (hudBest) hudBest.textContent = String(res.bestScore);
      if (overlay && overlayTitle && overlayDesc && btnStart) {
        overlayTitle.textContent = 'Partie terminée';
        overlayDesc.textContent = res.isNewRecord
          ? `Nouveau record : ${res.bestScore} pts !`
          : `Score final : ${res.score} pts • Record : ${res.bestScore} pts`;
        btnStart.textContent = 'Rejouer';
        overlay.style.display = 'flex';
      }
    }));

    unsubs.push(instance.on('pause', () => {
      if (btnPause) btnPause.textContent = 'Reprendre';
      if (overlay && overlayTitle && overlayDesc && btnStart) {
        overlayTitle.textContent = 'Jeu en pause';
        overlayDesc.textContent = 'Cliquez sur Reprendre pour continuer la partie.';
        btnStart.textContent = 'Reprendre';
        overlay.style.display = 'flex';
      }
    }));

    unsubs.push(instance.on('resume', () => {
      if (btnPause) btnPause.textContent = 'Pause';
      if (overlay) overlay.style.display = 'none';
    }));
  } catch (err) {
    console.error(`[PlayPage] Erreur de chargement ${gameId}:`, err);
    if (overlayTitle && overlayDesc) {
      overlayTitle.textContent = 'Erreur de chargement';
      overlayDesc.textContent = 'Impossible de charger ce module de jeu.';
    }
    return () => {};
  }

  const startOrResume = () => {
    soundService.play('click');
    if (!instance) return;
    if (instance.isPaused) {
      instance.resume();
    } else {
      if (overlay) overlay.style.display = 'none';
      if (btnPause) btnPause.textContent = 'Pause';
      instance.start();
    }
  };

  btnStart?.addEventListener('click', startOrResume);

  btnPause?.addEventListener('click', () => {
    if (!instance || !instance.isRunning || instance.isGameOver) return;
    if (instance.isPaused) instance.resume();
    else instance.pause();
  });

  btnRestart?.addEventListener('click', () => {
    soundService.play('click');
    if (!instance) return;
    if (overlay) overlay.style.display = 'none';
    if (btnPause) btnPause.textContent = 'Pause';
    instance.restart();
  });

  const handleKeyDown = (e) => {
    if (!instance) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', ' '].includes(e.key)) {
      if (instance.isRunning && !instance.isPaused && !instance.isGameOver) {
        e.preventDefault();
      }
    }
    if (e.key === 'p' || e.key === 'P') {
      if (instance.isRunning && !instance.isGameOver) {
        if (instance.isPaused) instance.resume();
        else instance.pause();
      }
      return;
    }
    if (instance.isRunning && !instance.isPaused && !instance.isGameOver) {
      instance.onKeyDown(e);
    }
  };

  const handleKeyUp = (e) => {
    if (instance && instance.isRunning) {
      instance.onKeyUp(e);
    }
  };

  window.addEventListener('keydown', handleKeyDown, { passive: false });
  window.addEventListener('keyup', handleKeyUp);

  const touchBtns = Array.from(document.querySelectorAll('[data-touch]'));
  const touchListeners = [];
  touchBtns.forEach((btn) => {
    const action = btn.dataset.touch;
    const press = (ev) => {
      ev.preventDefault();
      if (instance && instance.isRunning && !instance.isPaused && !instance.isGameOver) {
        instance.onTouchAction(action, true);
      }
    };
    const release = (ev) => {
      ev.preventDefault();
      if (instance && instance.isRunning) {
        instance.onTouchAction(action, false);
      }
    };
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointerleave', release);
    btn.addEventListener('pointercancel', release);
    touchListeners.push(() => {
      btn.removeEventListener('pointerdown', press);
      btn.removeEventListener('pointerup', release);
      btn.removeEventListener('pointerleave', release);
      btn.removeEventListener('pointercancel', release);
    });
  });

  return () => {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
    touchListeners.forEach((fn) => fn());
    unsubs.forEach((fn) => fn());
    if (instance) {
      instance.destroy();
      instance = null;
    }
  };
}
