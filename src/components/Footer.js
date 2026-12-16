import packageJson from '../../package.json';

export function renderFooter() {
  const whatsappMessage = encodeURIComponent(
    'Bonjour CALLMEGAME, je souhaite signaler un bug ou proposer une mise à jour.\n\nJeu concerné :\nDescription :'
  );
  const whatsappUrl = `https://wa.me/2250718767611?text=${whatsappMessage}`;

  return `
    <footer class="footer">
      <div class="container footer-inner">
        <div>
          <strong style="color: var(--text-primary);">CALLME</strong><strong style="color: var(--accent-primary);">GAME</strong>
          <span> — Play. Enjoy. Repeat.</span>
        </div>
        <div>Plateforme 2D modulaire • Version ${packageJson.version} • Sauvegarde locale des scores • Clavier, Souris & Tactile</div>
        <a class="footer-contact" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer">
          Signaler un bug / proposer une mise à jour
        </a>
      </div>
    </footer>
  `;
}
