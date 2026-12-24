/** Original crests. Fictional clubs can reuse the same mark system later. */

let crestSeq = 0;

export function crestSvg(team, size = 88) {
  const c = team.colors;
  const uid = `c${++crestSeq}`;
  if (team.id === "crown") {
    return `
      <svg class="crest" width="${size}" height="${size}" viewBox="0 0 88 88" aria-hidden="true">
        <defs>
          <linearGradient id="crownMetal${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#F6E7B2"/>
            <stop offset="1" stop-color="#B8892D"/>
          </linearGradient>
        </defs>
        <path d="M44 4 L78 16 V42 C78 62 64 76 44 84 C24 76 10 62 10 42 V16 Z" fill="${c.secondary}" stroke="url(#crownMetal${uid})" stroke-width="3"/>
        <path d="M44 12 L70 21 V42 C70 57 59 68 44 75 C29 68 18 57 18 42 V21 Z" fill="${c.primary}"/>
        <path d="M24 40 L30 26 L38 36 L44 22 L50 36 L58 26 L64 40 L60 46 H28 Z" fill="url(#crownMetal${uid})"/>
        <rect x="28" y="46" width="32" height="5" rx="1" fill="url(#crownMetal${uid})"/>
        <text x="44" y="66" text-anchor="middle" font-family="Bebas Neue, sans-serif" font-size="16" fill="${c.ink}">MCN</text>
      </svg>`;
  }
  if (team.id === "solstice") {
    return `
      <svg class="crest" width="${size}" height="${size}" viewBox="0 0 88 88" aria-hidden="true">
        <defs>
          <linearGradient id="solMetal${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#FFE08A"/>
            <stop offset="1" stop-color="#D08912"/>
          </linearGradient>
        </defs>
        <circle cx="44" cy="44" r="38" fill="${c.secondary}" stroke="url(#solMetal${uid})" stroke-width="3"/>
        <circle cx="44" cy="44" r="30" fill="${c.primary}"/>
        <g fill="url(#solMetal${uid})">
          <circle cx="44" cy="44" r="10"/>
          <rect x="42" y="16" width="4" height="12" rx="1"/>
          <rect x="42" y="60" width="4" height="12" rx="1"/>
          <rect x="16" y="42" width="12" height="4" rx="1"/>
          <rect x="60" y="42" width="12" height="4" rx="1"/>
          <rect x="24" y="24" width="4" height="11" rx="1" transform="rotate(-45 26 29)"/>
          <rect x="60" y="24" width="4" height="11" rx="1" transform="rotate(45 62 29)"/>
          <rect x="24" y="53" width="4" height="11" rx="1" transform="rotate(45 26 58)"/>
          <rect x="60" y="53" width="4" height="11" rx="1" transform="rotate(-45 62 58)"/>
        </g>
        <text x="44" y="80" text-anchor="middle" font-family="Bebas Neue, sans-serif" font-size="11" fill="${c.accent}">SOL</text>
      </svg>`;
  }
  return `
    <svg class="crest" width="${size}" height="${size}" viewBox="0 0 88 88" aria-hidden="true">
      <rect x="8" y="8" width="72" height="72" rx="16" fill="${c.primary}"/>
      <text x="44" y="52" text-anchor="middle" font-family="Bebas Neue, sans-serif" font-size="22" fill="${c.ink}">${team.abbr}</text>
    </svg>`;
}

export function trophySvg() {
  return `
    <svg class="trophy" viewBox="0 0 160 200" aria-hidden="true">
      <defs>
        <linearGradient id="cupGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#FFF4C8"/>
          <stop offset="0.45" stop-color="#E0B84A"/>
          <stop offset="1" stop-color="#8A5A12"/>
        </linearGradient>
      </defs>
      <path d="M46 28 H114 V70 C114 98 98 116 80 122 C62 116 46 98 46 70 Z" fill="url(#cupGold)"/>
      <path d="M46 40 H28 C28 62 38 74 50 78" fill="none" stroke="url(#cupGold)" stroke-width="8"/>
      <path d="M114 40 H132 C132 62 122 74 110 78" fill="none" stroke="url(#cupGold)" stroke-width="8"/>
      <rect x="72" y="120" width="16" height="28" fill="url(#cupGold)"/>
      <rect x="52" y="148" width="56" height="12" rx="2" fill="#C8962E"/>
      <rect x="42" y="160" width="76" height="16" rx="2" fill="#8A5A12"/>
      <text x="80" y="78" text-anchor="middle" font-family="Bebas Neue, sans-serif" font-size="22" fill="#3A2506">ATF</text>
    </svg>`;
}
