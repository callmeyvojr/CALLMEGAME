import { authService } from '@services/authService.js';

export function renderLoginPage() {
  return `
    <section class="auth-section">
      <div class="container">
        <div class="auth-panel">
          <div class="auth-header">
            <h1 class="section-title" style="font-size: 1.75rem;">Connexion</h1>
            <p>Retrouvez votre compte CALLMEGAME.</p>
          </div>

          <form id="loginForm" class="auth-form">
            <div class="auth-field">
              <label for="loginEmail">Adresse e-mail</label>
              <input
                id="loginEmail"
                class="auth-input"
                type="email"
                autocomplete="email"
                required
              />
            </div>

            <div class="auth-field">
              <label for="loginPassword">Mot de passe</label>
              <input
                id="loginPassword"
                class="auth-input"
                type="password"
                autocomplete="current-password"
                required
              />
            </div>

            <button id="loginSubmit" type="submit" class="btn btn-primary auth-submit">
              Se connecter
            </button>
          </form>

          <div class="auth-divider">ou</div>

          <button id="googleLoginBtn" type="button" class="btn btn-secondary auth-google">
            Continuer avec Google
          </button>

          <p id="loginStatus" class="auth-status" role="status" aria-live="polite"></p>

          <p class="auth-switch">
            Pas encore de compte ?
            <a href="#/inscription">Créer un compte</a>
          </p>
        </div>
      </div>
    </section>
  `;
}

export function mountLoginPage() {
  const form = document.getElementById('loginForm');
  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');
  const submitButton = document.getElementById('loginSubmit');
  const googleButton = document.getElementById('googleLoginBtn');
  const status = document.getElementById('loginStatus');

  const setStatus = (message, type = '') => {
    status.textContent = message;
    status.className = `auth-status${type ? ` ${type}` : ''}`;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    submitButton.disabled = true;
    submitButton.textContent = 'Connexion...';
    setStatus('');

    const { error } = await authService.signIn(emailInput.value, passwordInput.value);

    submitButton.disabled = false;
    submitButton.textContent = 'Se connecter';

    if (error) {
      setStatus(error.message || 'Connexion impossible.', 'error');
      return;
    }

    setStatus('Connexion réussie.', 'success');
    window.location.hash = '/';
  };

  const handleGoogleLogin = async () => {
    googleButton.disabled = true;
    googleButton.textContent = 'Redirection...';
    setStatus('');

    const { error } = await authService.signInWithGoogle();
    if (error) {
      googleButton.disabled = false;
      googleButton.textContent = 'Continuer avec Google';
      setStatus(error.message || 'Connexion Google impossible.', 'error');
    }
  };

  form?.addEventListener('submit', handleSubmit);
  googleButton?.addEventListener('click', handleGoogleLogin);

  return () => {
    form?.removeEventListener('submit', handleSubmit);
    googleButton?.removeEventListener('click', handleGoogleLogin);
  };
}
