import { authService } from '@services/authService.js';

export function renderRegisterPage() {
  return `
    <section class="auth-section">
      <div class="container">
        <div class="auth-panel">
          <div class="auth-header">
            <h1 class="section-title" style="font-size: 1.75rem;">Inscription</h1>
            <p>Créez votre compte CALLMEGAME.</p>
          </div>

          <form id="registerForm" class="auth-form">
            <div class="auth-field">
              <label for="registerEmail">Adresse e-mail</label>
              <input
                id="registerEmail"
                class="auth-input"
                type="email"
                autocomplete="email"
                required
              />
            </div>

            <div class="auth-field">
              <label for="registerPassword">Mot de passe</label>
              <input
                id="registerPassword"
                class="auth-input"
                type="password"
                autocomplete="new-password"
                minlength="6"
                required
              />
            </div>

            <div class="auth-field">
              <label for="registerPasswordConfirm">Confirmer le mot de passe</label>
              <input
                id="registerPasswordConfirm"
                class="auth-input"
                type="password"
                autocomplete="new-password"
                minlength="6"
                required
              />
            </div>

            <button id="registerSubmit" type="submit" class="btn btn-primary auth-submit">
              Créer mon compte
            </button>
          </form>

          <div class="auth-divider">ou</div>

          <button id="googleRegisterBtn" type="button" class="btn btn-secondary auth-google">
            Continuer avec Google
          </button>

          <p id="registerStatus" class="auth-status" role="status" aria-live="polite"></p>

          <p class="auth-switch">
            Déjà un compte ?
            <a href="#/connexion">Se connecter</a>
          </p>
        </div>
      </div>
    </section>
  `;
}

export function mountRegisterPage() {
  const form = document.getElementById('registerForm');
  const emailInput = document.getElementById('registerEmail');
  const passwordInput = document.getElementById('registerPassword');
  const confirmInput = document.getElementById('registerPasswordConfirm');
  const submitButton = document.getElementById('registerSubmit');
  const googleButton = document.getElementById('googleRegisterBtn');
  const status = document.getElementById('registerStatus');

  const setStatus = (message, type = '') => {
    status.textContent = message;
    status.className = `auth-status${type ? ` ${type}` : ''}`;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (passwordInput.value !== confirmInput.value) {
      setStatus('Les mots de passe ne correspondent pas.', 'error');
      confirmInput.focus();
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Création...';
    setStatus('');

    const { confirmationRequired, error } = await authService.signUp(
      emailInput.value,
      passwordInput.value
    );

    submitButton.disabled = false;
    submitButton.textContent = 'Créer mon compte';

    if (error) {
      setStatus(error.message || 'Inscription impossible.', 'error');
      return;
    }

    if (confirmationRequired) {
      setStatus('Compte créé. Vérifiez votre e-mail pour confirmer votre inscription.', 'success');
      return;
    }

    setStatus('Compte créé avec succès.', 'success');
    window.location.hash = '/';
  };

  const handleGoogleRegister = async () => {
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
  googleButton?.addEventListener('click', handleGoogleRegister);

  return () => {
    form?.removeEventListener('submit', handleSubmit);
    googleButton?.removeEventListener('click', handleGoogleRegister);
  };
}
