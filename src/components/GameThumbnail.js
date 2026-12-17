const GAME_ARTWORK = {
  callmecar: `
    <path d="M204 111c18-19 74-19 92 0l-12 16h-68z" fill="#111827" opacity=".7"/>
    <path d="M224 82l12-27h27l18 27 8 28h-74z" fill="currentColor" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
    <path d="M237 58l-7 24h38l-7-24z" fill="#111827" stroke="#fff" stroke-opacity=".35"/>
    <rect x="216" y="101" width="12" height="7" rx="3" fill="#fff"/><rect x="271" y="101" width="12" height="7" rx="3" fill="#fff"/>
  `,
  callmepac: `
    <path d="M247 49a34 34 0 1 0 0 68l20-34z" fill="currentColor" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
    <circle cx="256" cy="68" r="3" fill="#111827"/>
    <circle cx="211" cy="79" r="5" fill="#fff"/><circle cx="196" cy="79" r="4" fill="currentColor" fill-opacity=".7"/>
  `,
  callmesnake: `
    <path d="M204 105c0-16 13-28 29-28h27c12 0 20-8 20-18 0-8-6-14-14-14-7 0-12 5-12 12" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round"/>
    <circle cx="266" cy="58" r="2" fill="#fff"/><circle cx="274" cy="58" r="2" fill="#fff"/>
    <circle cx="221" cy="48" r="9" fill="#fb7185"/><path d="M221 35v-5m-10 8-4-4m23 4 4-4" stroke="#fb7185" stroke-width="2" stroke-linecap="round"/>
  `,
  callmememory: `
    <g transform="rotate(-10 223 78)"><rect x="202" y="47" width="38" height="58" rx="7" fill="#fff" fill-opacity=".08" stroke="currentColor" stroke-width="3"/><path d="M211 76l10-12 10 12-10 12z" fill="currentColor" fill-opacity=".75"/></g>
    <g transform="rotate(10 268 78)"><rect x="249" y="47" width="38" height="58" rx="7" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="3"/><path d="M258 64h20v26h-20z" fill="#fff" fill-opacity=".08"/><circle cx="268" cy="77" r="6" fill="currentColor"/></g>
  `,
  callmepong: `
    <path d="M247 43v72" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-dasharray="5 6"/>
    <rect x="205" y="59" width="8" height="35" rx="4" fill="currentColor"/><rect x="280" y="48" width="8" height="35" rx="4" fill="currentColor" fill-opacity=".65"/>
    <circle cx="250" cy="76" r="7" fill="#fff"/><path d="M233 76h-9m43 0h-8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  `,
  callmebreakout: `
    <g stroke="#10131b" stroke-width="2">
      <rect x="204" y="42" width="23" height="11" rx="3" fill="currentColor"/><rect x="230" y="42" width="23" height="11" rx="3" fill="#fff" fill-opacity=".65"/><rect x="256" y="42" width="23" height="11" rx="3" fill="currentColor" fill-opacity=".55"/>
      <rect x="204" y="56" width="23" height="11" rx="3" fill="#fff" fill-opacity=".4"/><rect x="230" y="56" width="23" height="11" rx="3" fill="currentColor" fill-opacity=".8"/><rect x="256" y="56" width="23" height="11" rx="3" fill="#fff" fill-opacity=".35"/>
    </g>
    <circle cx="247" cy="84" r="5" fill="#fff"/><path d="M239 100h34" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
  `,
  callmeflappy: `
    <path d="M207 34h25v42h-25zm0 52h25v44h-25zm65-52h25v32h-25zm0 42h25v50h-25z" fill="currentColor" fill-opacity=".28" stroke="currentColor" stroke-width="2"/>
    <ellipse cx="252" cy="78" rx="18" ry="13" fill="#fbbf24"/><path d="M245 78c-9-17-18-10-12 2 4 8 9 10 15 9" fill="#f59e0b"/><circle cx="260" cy="74" r="2.5" fill="#111827"/><path d="M268 80l10 4-10 3z" fill="#fb7185"/>
  `,
  callmetetris: `
    <g stroke="#10131b" stroke-width="2">
      <rect x="211" y="44" width="19" height="19" rx="3" fill="currentColor"/><rect x="230" y="44" width="19" height="19" rx="3" fill="currentColor"/>
      <rect x="230" y="63" width="19" height="19" rx="3" fill="currentColor"/><rect x="249" y="63" width="19" height="19" rx="3" fill="currentColor"/>
      <rect x="211" y="82" width="19" height="19" rx="3" fill="#fff" fill-opacity=".5"/><rect x="230" y="82" width="19" height="19" rx="3" fill="#fff" fill-opacity=".5"/>
      <rect x="249" y="82" width="19" height="19" rx="3" fill="#fff" fill-opacity=".5"/><rect x="268" y="82" width="19" height="19" rx="3" fill="#fff" fill-opacity=".5"/>
    </g>
  `,
  callmemines: `
    <g stroke="#fff" stroke-opacity=".2" stroke-width="1">
      <rect x="203" y="43" width="28" height="28" rx="4" fill="#fff" fill-opacity=".08"/><rect x="234" y="43" width="28" height="28" rx="4" fill="currentColor" fill-opacity=".26"/><rect x="265" y="43" width="28" height="28" rx="4" fill="#fff" fill-opacity=".08"/>
      <rect x="203" y="74" width="28" height="28" rx="4" fill="currentColor" fill-opacity=".2"/><rect x="234" y="74" width="28" height="28" rx="4" fill="#fff" fill-opacity=".1"/><rect x="265" y="74" width="28" height="28" rx="4" fill="currentColor" fill-opacity=".26"/>
    </g>
    <circle cx="248" cy="88" r="9" fill="currentColor"/><path d="M248 73v-5m-11 9-4-4m30 0-4 4m-11 22v5m-11-9-4 4m30 0-4-4" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="245" cy="85" r="2" fill="#fff"/>
    <text x="243" y="64" fill="#fff" font-size="15" font-weight="800">2</text>
  `,
  callmesudoku: `
    <rect x="207" y="36" width="78" height="78" rx="5" fill="#fff" fill-opacity=".05" stroke="currentColor" stroke-width="2"/>
    <path d="M233 37v76m26-76v76M208 62h76m-76 26h76" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>
    <path d="M215 56h9m18-13h9m18 35h9m-45 26h9m-27-22h9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  `,
  callmematch: `
    <path d="M219 47l17 17-17 17-17-17z" fill="currentColor" fill-opacity=".45" stroke="currentColor" stroke-width="2"/>
    <path d="M252 40l20 20-20 20-20-20z" fill="currentColor" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
    <path d="M281 56l16 16-16 16-16-16z" fill="currentColor" fill-opacity=".32" stroke="currentColor" stroke-width="2"/>
    <path d="M248 46l4-7 4 7m-4 29v9" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
  `,
  callme2048: `
    <g font-family="system-ui,sans-serif" font-weight="800" text-anchor="middle">
      <rect x="204" y="48" width="36" height="36" rx="7" fill="#fff" fill-opacity=".16"/><text x="222" y="72" fill="#fff" font-size="17">2</text>
      <rect x="245" y="37" width="42" height="42" rx="8" fill="currentColor"/><text x="266" y="64" fill="#10131b" font-size="18">8</text>
      <rect x="222" y="90" width="34" height="34" rx="7" fill="currentColor" fill-opacity=".45"/><text x="239" y="113" fill="#fff" font-size="15">4</text>
    </g>
  `,
  callmexo: `
    <rect x="207" y="38" width="82" height="82" rx="8" fill="#fff" fill-opacity=".04" stroke="currentColor" stroke-width="2"/>
    <path d="M234 39v80m27-80v80M208 65h80m-80 27h80" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
    <path d="M214 45l13 13m0-13-13 13m54 28a7 7 0 1 0 0 14 7 7 0 0 0 0-14z" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
    <path d="M214 99l13 13m0-13-13 13" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <path d="M213 60h69" stroke="#fff" stroke-width="2" opacity=".8"/>
  `,
  callmechess: `
    <g fill="#fff" fill-opacity=".14">
      <path d="M205 43h22v22h-22zm44 0h22v22h-22zm-22 22h22v22h-22zm22 22h22v22h-22zm-44 0h22v22h-22z"/>
    </g>
    <path d="M245 104h38v5h-42v-4l8-5-5-8 5-8-1-12 8-12 14-9 5 5-5 8 7 7-5 4-10-3-7 8-4 14z" fill="currentColor" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="268" cy="67" r="2" fill="#10131b"/>
  `,
  callmejump: `
    <path d="M205 107h39m22 0h31M215 81h38m20 0h17M226 55h37" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
    <circle cx="259" cy="42" r="7" fill="#fff"/><path d="M258 50l-7 17 10 7 8-14m-18 7-9 10m18 0 8 10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M254 73l-9 8m16-7 5 7" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
  `,
  callmerun: `
    <path d="M205 111h92" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>
    <path d="M276 85h18v26h-18z" fill="currentColor" fill-opacity=".8"/><circle cx="235" cy="59" r="8" fill="#fff"/>
    <path d="M231 68l-10 17 15 7 9-17m-22 10-12 8m27-2 14 11m-26-17-2 20" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M218 48l-8-5m0 16h-9m18-20-3-8" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".65"/>
  `,
  callmepixel: `
    <g stroke="#10131b" stroke-width="2">
      <path d="M211 45h15v15h-15z" fill="#fb7185"/><path d="M226 45h15v15h-15z" fill="currentColor"/><path d="M241 45h15v15h-15z" fill="#fbbf24"/>
      <path d="M196 60h15v15h-15z" fill="currentColor" fill-opacity=".4"/><path d="M211 60h15v15h-15z" fill="#fbbf24"/><path d="M226 60h15v15h-15z" fill="#fff" fill-opacity=".2"/><path d="M241 60h15v15h-15z" fill="#fb7185"/>
      <path d="M211 75h15v15h-15z" fill="currentColor"/><path d="M226 75h15v15h-15z" fill="#fb7185"/><path d="M241 75h15v15h-15z" fill="currentColor" fill-opacity=".55"/>
    </g>
    <path d="M267 85l21-21 7 7-21 21-10 4z" fill="#fff" stroke="#10131b" stroke-width="2" stroke-linejoin="round"/>
  `,
  callmespace: `
    <path d="M250 41l22 48-21-9-20 10z" fill="currentColor" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linejoin="round"/>
    <path d="M246 82l-7 19 11-7 10 7-4-19" fill="#fbbf24" opacity=".9"/>
    <path d="M208 48h10m-5-5v10m73 24h9m-5-5v10m-58 28h9m-4-5v10" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".75"/>
    <circle cx="211" cy="89" r="3" fill="currentColor"/><circle cx="285" cy="46" r="2" fill="#fff"/>
  `,
  callmepuzzle: `
    <g font-family="system-ui,sans-serif" font-size="13" font-weight="800" text-anchor="middle">
      <rect x="208" y="39" width="35" height="35" rx="5" fill="currentColor" fill-opacity=".72"/><text x="225" y="62" fill="#10131b">1</text>
      <rect x="247" y="39" width="35" height="35" rx="5" fill="#fff" fill-opacity=".16"/><text x="264" y="62" fill="#fff">2</text>
      <rect x="208" y="78" width="35" height="35" rx="5" fill="#fff" fill-opacity=".16"/><text x="225" y="101" fill="#fff">5</text>
      <rect x="247" y="78" width="35" height="35" rx="5" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>
    </g>
  `,
  callmebubble: `
    <circle cx="223" cy="56" r="15" fill="currentColor" fill-opacity=".85" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
    <circle cx="249" cy="56" r="15" fill="#60a5fa" fill-opacity=".8" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
    <circle cx="275" cy="56" r="15" fill="currentColor" fill-opacity=".48" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
    <circle cx="236" cy="80" r="15" fill="#60a5fa" fill-opacity=".65" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>
    <circle cx="262" cy="80" r="15" fill="currentColor" fill-opacity=".85" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
    <circle cx="278" cy="113" r="9" fill="currentColor" stroke="#fff" stroke-width="2"/><path d="M278 103l-12-17" stroke="#fff" stroke-width="2" stroke-dasharray="3 4"/>
  `,
  callmedrift: `
    <ellipse cx="247" cy="80" rx="46" ry="38" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="14"/>
    <ellipse cx="247" cy="80" rx="46" ry="38" fill="none" stroke="currentColor" stroke-opacity=".7" stroke-width="2" stroke-dasharray="5 5"/>
    <g transform="translate(250 80) rotate(-35)">
      <rect x="-18" y="-10" width="36" height="20" rx="7" fill="currentColor" stroke="#fff" stroke-width="2"/>
      <rect x="-5" y="-7" width="12" height="14" rx="3" fill="#10131b"/>
      <path d="M-25-13h8m-8 26h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    </g>
  `,
  callmeword: `
    <g font-family="system-ui,sans-serif" font-size="15" font-weight="800" text-anchor="middle">
      <rect x="199" y="54" width="25" height="32" rx="5" fill="currentColor"/><text x="211.5" y="76" fill="#10131b">W</text>
      <rect x="228" y="54" width="25" height="32" rx="5" fill="#16a34a"/><text x="240.5" y="76" fill="#fff">O</text>
      <rect x="257" y="54" width="25" height="32" rx="5" fill="#b7791f"/><text x="269.5" y="76" fill="#fff">R</text>
      <rect x="286" y="54" width="25" height="32" rx="5" fill="#fff" fill-opacity=".12"/><text x="298.5" y="76" fill="#fff">D</text>
    </g>
  `
};

function renderArtwork(gameId, color) {
  return `<g color="${color}">${GAME_ARTWORK[gameId] || ''}</g>`;
}

export function renderGameThumbnail(game) {
  const color = game.accentColor || '#8B5CF6';
  return `
    <svg viewBox="0 0 320 160" xmlns="http://www.w3.org/2000/svg" role="presentation" aria-hidden="true">
      <defs>
        <linearGradient id="bg-${game.id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#202535"/>
          <stop offset="100%" stop-color="#10131b"/>
        </linearGradient>
        <radialGradient id="glow-${game.id}">
          <stop offset="0%" stop-color="${color}" stop-opacity=".3"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
        </radialGradient>
        <pattern id="grid-${game.id}" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#fff" stroke-opacity=".035" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="320" height="160" fill="url(#bg-${game.id})"/>
      <rect width="320" height="160" fill="url(#grid-${game.id})"/>
      <ellipse cx="243" cy="80" rx="91" ry="78" fill="url(#glow-${game.id})"/>
      <path d="M0 130c60-34 105-37 159-13s102 19 161-13v56H0z" fill="${color}" opacity=".055"/>
      <path d="M25 126h112" stroke="${color}" stroke-width="2" stroke-linecap="round" opacity=".65"/>
      <circle cx="25" cy="126" r="4" fill="${color}"/>
      ${renderArtwork(game.id, color)}
      <rect x=".5" y=".5" width="319" height="159" rx="13" fill="none" stroke="#fff" stroke-opacity=".08"/>
    </svg>
  `;
}
