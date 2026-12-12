// Hand-drawn inline SVG portraits: the conductor and every passenger kind.
// No images are loaded; each figure is a few shapes with a hat and a mood.
const svg = (inner, w = 170, h = 210) =>
  `<svg class="art" width="${w}" height="${h}" viewBox="0 0 170 210" role="img">${inner}</svg>`;
const eyes = (x, y, gap, color = '#1c262c', r = 5) =>
  `<circle cx="${x - gap}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x + gap}" cy="${y}" r="${r}" fill="${color}"/>`;

export function conductorArt() {
  return svg(`
    <ellipse cx="85" cy="200" rx="58" ry="9" fill="#000" opacity=".35"/>
    <path d="M45 200 L52 108 Q85 92 118 108 L125 200 Z" fill="#14555c"/>
    <path d="M52 108 L85 200 L118 108 L104 100 L85 150 L66 100 Z" fill="#0e3a3f"/>
    <rect x="80" y="118" width="10" height="52" fill="#ffd98a"/>
    <circle cx="85" cy="132" r="4" fill="#c9973f"/><circle cx="85" cy="150" r="4" fill="#c9973f"/>
    <circle cx="85" cy="72" r="34" fill="#f0c8a0"/>
    <path d="M48 66 Q85 30 122 66 L122 56 Q85 22 48 56 Z" fill="#0e3a3f"/>
    <rect x="42" y="62" width="86" height="9" rx="4" fill="#c9973f"/>
    <rect x="66" y="34" width="38" height="16" rx="4" fill="#14555c"/>
    <circle cx="85" cy="42" r="6" fill="#ffd98a"/>
    ${eyes(85, 74, 12)}
    <path d="M72 90 Q85 98 98 90" stroke="#8a5a3a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M50 122 Q22 140 26 168" stroke="#14555c" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M120 122 Q148 108 146 84" stroke="#14555c" stroke-width="17" fill="none" stroke-linecap="round"/>
    <circle cx="146" cy="80" r="10" fill="#f0c8a0"/>
    <g transform="rotate(18 146 66)"><rect x="128" y="52" width="38" height="24" rx="4" fill="#f6ecd4" stroke="#8a6428" stroke-width="3"/>
    <circle cx="138" cy="64" r="4" fill="none" stroke="#b93a2c" stroke-width="2.5"/></g>
    <circle cx="28" cy="172" r="13" fill="#2a2f33"/><circle cx="28" cy="172" r="6" fill="#ffd98a"/>`);
}

const FIGURES = {
  ghost: (c) => `
    <path d="M40 196 L40 96 Q40 40 85 40 Q130 40 130 96 L130 196 L112 178 L96 196 L80 178 L62 196 L48 180 Z" fill="${c}" opacity=".92"/>
    ${eyes(85, 92, 17, '#12242a', 7)}
    <ellipse cx="85" cy="122" rx="11" ry="15" fill="#12242a"/>
    <path d="M44 130 Q18 138 16 160" stroke="${c}" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M126 130 Q152 122 154 100" stroke="${c}" stroke-width="15" fill="none" stroke-linecap="round"/>`,
  widow: (c) => `
    <path d="M18 78 Q85 6 152 78 Q118 62 104 80 Q85 60 66 80 Q52 62 18 78Z" fill="#2c2438"/>
    <rect x="82" y="30" width="6" height="74" fill="#5d4320"/>
    <path d="M52 200 L60 112 Q85 100 110 112 L118 200Z" fill="${c}"/>
    <circle cx="85" cy="86" r="27" fill="#e8e2d4"/>
    <path d="M58 82 Q85 52 112 82 L112 70 Q85 44 58 70Z" fill="#2c2438"/>
    ${eyes(85, 88, 10, '#2c2438', 4)}
    <path d="M76 102 Q85 97 94 102" stroke="#7a3a4a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  inspector: (c) => `
    <rect x="46" y="104" width="78" height="92" rx="14" fill="${c}"/>
    <circle cx="85" cy="150" r="27" fill="#f6ecd4" stroke="#8a6428" stroke-width="5"/>
    <path d="M85 150 L85 130 M85 150 L100 158" stroke="#26313a" stroke-width="5" stroke-linecap="round"/>
    <rect x="52" y="44" width="66" height="58" rx="12" fill="#b8c4c9"/>
    <rect x="44" y="34" width="82" height="16" rx="6" fill="#26313a"/>
    <rect x="62" y="10" width="46" height="28" rx="5" fill="#26313a"/>
    <circle cx="70" cy="70" r="8" fill="#ffd98a"/><circle cx="100" cy="70" r="8" fill="#ffd98a"/>
    <rect x="68" y="86" width="34" height="6" rx="3" fill="#26313a"/>
    <path d="M46 122 Q18 134 20 164 M124 122 Q152 110 150 82" stroke="${c}" stroke-width="16" fill="none" stroke-linecap="round"/>`,
  moth: (c) => `
    <ellipse cx="42" cy="104" rx="40" ry="58" fill="${c}" opacity=".8" transform="rotate(24 42 104)"/>
    <ellipse cx="128" cy="104" rx="40" ry="58" fill="${c}" opacity=".8" transform="rotate(-24 128 104)"/>
    <circle cx="40" cy="88" r="11" fill="#ffd98a" opacity=".8"/><circle cx="130" cy="88" r="11" fill="#ffd98a" opacity=".8"/>
    <ellipse cx="85" cy="126" rx="27" ry="62" fill="#4a4038"/>
    <circle cx="85" cy="62" r="25" fill="#5d5044"/>
    <path d="M72 44 Q52 16 34 14 M98 44 Q118 16 136 14" stroke="#4a4038" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${eyes(85, 62, 11, '#ffd98a', 6)}`,
  golem: (c) => `
    <rect x="34" y="86" width="102" height="108" rx="16" fill="${c}"/>
    <rect x="34" y="120" width="102" height="12" fill="#5d4320"/>
    <rect x="76" y="86" width="18" height="108" fill="#8a6428"/>
    <rect x="58" y="64" width="54" height="28" rx="8" fill="#7a5a34"/>
    <path d="M66 64 Q85 40 104 64" stroke="#5d4320" stroke-width="8" fill="none"/>
    ${eyes(85, 106, 20, '#ffd98a', 6)}
    <rect x="66" y="146" width="38" height="24" rx="4" fill="#f6ecd4" transform="rotate(-6 85 158)"/>
    <path d="M34 116 Q8 140 16 176 M136 116 Q162 140 154 176" stroke="${c}" stroke-width="20" fill="none" stroke-linecap="round"/>`,
  bat: (c) => `
    <path d="M62 96 Q10 60 8 118 Q30 104 34 132 Q52 116 64 128Z" fill="${c}"/>
    <path d="M108 96 Q160 60 162 118 Q140 104 136 132 Q118 116 106 128Z" fill="${c}"/>
    <ellipse cx="85" cy="122" rx="30" ry="42" fill="#3a3049"/>
    <path d="M64 84 L58 52 L82 72 M106 84 L112 52 L88 72" fill="#3a3049"/>
    ${eyes(85, 106, 12, '#ffd98a', 6)}
    <path d="M74 128 L80 140 L86 128 L92 140 L98 128" fill="#fff"/>
    <rect x="66" y="146" width="38" height="22" rx="4" fill="#f6ecd4" transform="rotate(8 85 157)"/>`,
  keeper: (c) => `
    <path d="M48 200 L56 104 Q85 90 114 104 L122 200Z" fill="${c}"/>
    <circle cx="85" cy="74" r="29" fill="#d8cfc0"/>
    <path d="M54 70 Q85 34 116 70 L116 58 Q85 28 54 58Z" fill="#243b2e"/>
    ${eyes(85, 76, 11, '#243b2e', 4.5)}
    <path d="M74 92 Q85 86 96 92" stroke="#5d5044" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M116 118 Q148 116 150 92" stroke="${c}" stroke-width="16" fill="none" stroke-linecap="round"/>
    <g><rect x="132" y="52" width="36" height="44" rx="7" fill="#2c2c2c"/>
    <rect x="139" y="59" width="22" height="30" rx="4" fill="#ffd98a"/>
    <circle cx="150" cy="74" r="17" fill="#ffcf6e" opacity=".45"/></g>`,
  boss: (c) => `
    <path d="M36 202 L46 96 Q85 78 124 96 L134 202Z" fill="${c}"/>
    <path d="M46 96 L85 202 L124 96 L108 88 L85 142 L62 88Z" fill="#1c1426"/>
    <circle cx="85" cy="128" r="30" fill="#f6ecd4" stroke="#c9973f" stroke-width="6"/>
    <path d="M85 128 L85 106 M85 128 L102 136" stroke="#b93a2c" stroke-width="6" stroke-linecap="round"/>
    <circle cx="85" cy="62" r="33" fill="#e8e2d4"/>
    <rect x="40" y="52" width="90" height="10" rx="5" fill="#1c1426"/>
    <rect x="58" y="8" width="54" height="48" rx="6" fill="#1c1426"/>
    <rect x="58" y="42" width="54" height="9" fill="#b93a2c"/>
    ${eyes(85, 64, 12, '#b93a2c', 5.5)}
    <path d="M70 84 Q85 76 100 84" stroke="#1c1426" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path d="M44 118 Q14 132 18 166 M126 118 Q156 104 152 72" stroke="${c}" stroke-width="18" fill="none" stroke-linecap="round"/>`,
};

const COLORS = {
  ghost: '#cfe8e2', widow: '#4a3a5c', inspector: '#6d7f8a', moth: '#8a7a5c',
  golem: '#9a6b3f', bat: '#5c4a72', keeper: '#33523f', boss: '#3d2b52',
};

export function enemyArt(kind, big = false) {
  const draw = FIGURES[kind] ?? FIGURES.ghost;
  return svg(`<ellipse cx="85" cy="200" rx="56" ry="9" fill="#000" opacity=".35"/>${draw(COLORS[kind] ?? '#888')}`,
    big ? 210 : 170, big ? 260 : 210);
}
