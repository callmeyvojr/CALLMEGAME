export function renderGameThumbnail(game) {
  const c = game.accentColor || '#8B5CF6';
  const label = game.title.replace(/^CALLME/, '');
  return `
    <svg viewBox="0 0 320 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${game.title}">
      <defs>
        <linearGradient id="bg-${game.id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#141821"/>
          <stop offset="100%" stop-color="#0B0D12"/>
        </linearGradient>
      </defs>
      <rect width="320" height="150" fill="url(#bg-${game.id})"/>
      <circle cx="265" cy="30" r="46" fill="${c}" opacity="0.14"/>
      <circle cx="52" cy="125" r="38" fill="#3B82F6" opacity="0.10"/>
      <rect x="20" y="20" width="280" height="110" rx="10" fill="none" stroke="#252B38" stroke-width="1.5"/>
      <rect x="34" y="34" width="12" height="12" rx="3" fill="${c}"/>
      <text x="56" y="45" fill="#94A3B8" font-family="ui-monospace, monospace" font-size="11" font-weight="700">${game.category.toUpperCase()}</text>
      <text x="160" y="88" text-anchor="middle" fill="#F8FAFC" font-family="Inter, sans-serif" font-size="24" font-weight="800" letter-spacing="1">${label}</text>
      <line x1="115" y1="104" x2="205" y2="104" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
    </svg>
  `;
}
