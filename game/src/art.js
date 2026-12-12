// All art is drawn in code: card motifs and enemy figures as inline SVG.
// Silhouettes with glowing eyes against stained-glass light — the
// congregation of the frozen cathedral.

const ICON_PATHS = {
  flame: 'M32 6 C38 18 48 24 48 38 a16 16 0 1 1 -32 0 C16 26 26 18 32 6 Z M32 30 c4 6 8 8 8 13 a8 8 0 1 1 -16 0 c0-5 4-7 8-13 Z',
  shard: 'M32 4 L44 30 L36 60 L26 60 L20 30 Z M32 4 L32 60',
  bell: 'M32 8 a4 4 0 1 1 0.1 0 M20 44 c0-14 4-22 12-22 s12 8 12 22 l4 8 H16 Z M26 56 a6 6 0 0 0 12 0',
  dart: 'M8 56 L48 12 L40 40 L52 44 L22 52 Z',
  lash: 'M10 54 C26 40 20 22 38 12 M38 12 l10-6 M38 12 l12 2',
  hammer: 'M14 14 h30 v14 h-30 Z M29 28 v28 M22 56 h14',
  brand: 'M32 8 v34 M20 20 h24 M24 52 l8-10 8 10',
  stoke: 'M14 52 h36 M20 52 c0-12 6-16 6-26 M32 52 c0-14 8-18 8-30 M44 52 c0-10 4-14 4-22',
  pyre: 'M12 56 L52 56 M20 56 L32 34 L44 56 M32 10 c6 10 12 14 12 24 a12 12 0 1 1 -24 0 c0-10 6-14 12-24Z',
  heart: 'M32 56 C14 42 10 30 16 20 a10 10 0 0 1 16 2 a10 10 0 0 1 16-2 c6 10 2 22-16 36Z',
  arc: 'M10 50 C22 20 42 20 54 50 M10 50 l-2-12 M54 50 l2-12 M32 34 v14',
  skin: 'M18 12 c10 6 18 6 28 0 v26 c0 10-6 16-14 18 C24 54 18 48 18 38 Z',
  wildfire: 'M18 58 C10 40 22 30 20 14 c8 8 10 12 10 20 4-8 2-16 8-24 2 12 12 18 12 32 a16 14 0 1 1 -32 16Z',
  crown: 'M12 48 L16 22 L28 36 L32 16 L36 36 L48 22 L52 48 Z M12 56 h40',
  storm: 'M20 20 a12 10 0 1 1 20-6 a10 9 0 1 1 6 16 H24 a9 8 0 0 1 -4-10Z M30 38 l-6 12 h8 l-6 10',
  wall: 'M10 18 h44 M10 34 h44 M10 50 h44 M22 18 v16 M42 18 v16 M32 34 v16 M22 50 v8 M42 50 v8',
  step: 'M12 52 h14 V38 h14 V24 h14',
  palm: 'M32 58 V30 M32 34 C24 30 18 22 18 12 M32 30 c0-10 4-18 10-22 M32 36 c8-2 14-8 16-16',
  lance: 'M14 56 L46 14 M46 14 l-14 2 M46 14 l-2 14 M20 44 l6 6',
  freeze: 'M32 8 v48 M14 18 L50 46 M50 18 L14 46 M32 8 l-6 8 M32 8 l6 8 M32 56 l-6-8 M32 56 l6-8',
  cold: 'M20 44 a12 12 0 1 1 24 0 M32 20 v-8 M24 14 l8-6 8 6',
  veil: 'M16 10 c8 14 8 30 0 44 M32 8 c8 16 8 32 0 48 M48 10 c8 14 8 30 0 44',
  choir: 'M18 50 V22 M32 54 V14 M46 50 V22 M12 50 h40',
  zero: 'M32 10 a22 22 0 1 0 0.1 0 M32 22 a10 10 0 1 0 0.1 0',
  peal: 'M32 14 a18 18 0 1 0 0.1 0 M32 24 a8 8 0 1 0 0.1 0',
  dirge: 'M14 54 C24 44 40 44 50 54 M20 44 V24 M44 44 V24 M20 24 h24',
  echo: 'M16 20 a16 16 0 0 1 0 24 M28 14 a22 22 0 0 1 0 36 M42 10 a26 26 0 0 1 0 44',
  vesper: 'M44 10 a20 22 0 1 0 10 34 A24 24 0 0 1 44 10Z',
  carillon: 'M14 40 c0-10 3-16 8-16 s8 6 8 16 l3 6 H11 Z M40 34 c0-12 3-18 8-18 s8 6 8 18 l3 6 H37 Z',
  tower: 'M22 58 V22 l10-12 10 12 v36 M28 58 V42 a4 5 0 0 1 8 0 v16 M32 10 v8',
  toll2: 'M32 6 v10 M18 46 c0-16 5-24 14-24 s14 8 14 24 l5 8 H13 Z M25 58 a7 7 0 0 0 14 0',
  brace: 'M32 8 L50 16 v18 c0 12-8 20-18 24 C22 54 14 46 14 34 V16 Z',
  shatter: 'M32 8 L38 26 L56 22 L42 34 L52 50 L34 42 L28 58 L24 40 L8 44 L20 30 L10 16 L28 24 Z',
  whet: 'M12 48 L44 16 M44 16 l8-4-2 10 M18 54 l6-6',
  shroud: 'M20 58 C16 38 20 18 32 8 c12 10 16 30 12 50 M26 58 c-2-16 0-30 6-40 c6 10 8 24 6 40',
  wind: 'M10 26 h30 a8 8 0 1 0 -8-8 M8 40 h38 a8 8 0 1 1 -8 8',
  measure: 'M14 14 h36 v36 H14 Z M14 26 h12 M14 38 h12 M38 14 v12 M38 38 v12',
  mercy: 'M32 14 v36 M18 28 h28 M32 14 a6 6 0 1 1 0.1 0',
  wax: 'M26 58 V26 a6 6 0 0 1 12 0 v32 M32 12 c4 5 6 7 6 10 a6 6 0 1 1 -12 0 c0-3 2-5 6-10Z',
  rosary: 'M32 10 a18 20 0 1 0 0.1 0 M32 48 v10 M26 53 h12',
  glove: 'M22 58 V30 a5 5 0 0 1 10 0 V22 a5 5 0 0 1 10 0 v20 c0 10-6 16-12 16 Z',
  coin: 'M32 10 a22 22 0 1 0 0.1 0 M32 22 v20 M26 28 c0-3 12-3 12 2 c0 6-12 4-12 9 c0 5 12 5 12 1',
  book: 'M18 10 h26 a4 4 0 0 1 4 4 v40 H22 a4 4 0 0 1 -4-4 Z M18 46 a4 4 0 0 1 4-4 h26',
  seed: 'M32 56 C32 40 32 28 32 18 M32 30 C22 30 16 22 16 12 c10 0 16 6 16 16 M32 24 c10 0 16-6 16-14 c-10 0-16 5-16 14',
  bone: 'M22 22 a7 7 0 1 1 8-8 l14 14 a7 7 0 1 1 8 8 a7 7 0 1 1 -8 8 L30 30 a7 7 0 1 1 -8-8Z',
  scale: 'M32 12 v36 M14 20 h36 M14 20 l-7 14 a9 6 0 0 0 14 0 Z M50 20 l-7 14 a9 6 0 0 0 14 0 Z M22 56 h20',
  rope: 'M24 8 c10 10-6 16 4 26 c8 8-2 14 4 22',
  swords: 'M14 12 L44 42 M44 42 l6 8 M50 12 L20 42 M20 42 l-6 8 M12 34 l8 8 M52 34 l-8 8',
  skull: 'M20 30 a12 13 0 1 1 24 0 c0 8-4 10-4 16 H24 c0-6-4-8-4-16Z M26 32 a3 4 0 1 0 0.1 0 M38 32 a3 4 0 1 0 0.1 0',
  camp: 'M32 14 c6 9 12 13 12 22 a12 12 0 1 1 -24 0 c0-9 6-13 12-22Z M12 56 h40',
  question: 'M24 22 a9 9 0 1 1 12 8 c-3 2-4 4-4 8 M32 50 v2',
  chest: 'M12 28 h40 v26 H12 Z M12 28 c0-10 8-16 20-16 s20 6 20 16 M28 38 h8 v8 h-8 Z',
};

export function icon(name, size = 40, color = 'currentColor') {
  const path = ICON_PATHS[name] || ICON_PATHS.flame;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
}

// Enemy figures: layered silhouettes. Each returns inner SVG for a 200x220 box.
function eyes(x1, x2, y, color = '#ffd166') {
  return `<circle cx="${x1}" cy="${y}" r="4.5" fill="${color}"/><circle cx="${x2}" cy="${y}" r="4.5" fill="${color}"/>`;
}

const FIGURES = {
  wraith: (c) => `<path d="M100 30 C70 30 58 66 60 104 L52 196 L74 178 L88 200 L100 180 L114 202 L126 178 L148 196 L140 104 C142 66 130 30 100 30Z" fill="${c.body}"/><path d="M100 44 c-16 0-24 16-23 34 l6 30 c4 10 30 10 34 0 l6-30 c1-18-7-34-23-34Z" fill="${c.dark}"/>${eyes(88, 112, 78, '#ffb35c')}<path d="M100 118 c5 8 10 11 10 18 a10 10 0 1 1 -20 0 c0-7 5-10 10-18Z" fill="#ff9a3c"/>`,
  hound: (c) => `<path d="M30 150 L44 104 L78 88 L128 84 L160 62 L178 74 L162 96 L150 128 L156 182 L136 182 L128 142 L76 146 L66 184 L46 184 L48 148 Z" fill="${c.body}"/><path d="M150 62 L142 38 L162 52 M168 70 L176 46 L184 68" stroke="${c.body}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M34 148 C18 138 12 118 20 100" stroke="${c.body}" stroke-width="10" fill="none" stroke-linecap="round"/>${eyes(158, 172, 78, '#aee6ff')}<path d="M164 92 l6 10 M154 94 l4 9" stroke="#eaf6ff" stroke-width="4" stroke-linecap="round"/>`,
  ghoul: (c) => `<path d="M66 196 L74 108 C76 74 88 52 104 50 C126 48 138 72 138 106 L146 196 L122 196 L116 150 L92 150 L86 196Z" fill="${c.body}"/><circle cx="104" cy="38" r="22" fill="${c.body}"/><path d="M74 112 L40 158 M136 112 L168 150" stroke="${c.body}" stroke-width="15" stroke-linecap="round"/>${eyes(96, 113, 36, '#ff6b6b')}<path d="M94 50 q10 6 20 0" stroke="${c.dark}" stroke-width="5" fill="none"/>`,
  ghost: (c) => `<path d="M100 26 C68 26 54 58 56 96 L50 178 L72 160 L86 184 L100 162 L115 186 L128 160 L150 178 L144 96 C146 58 132 26 100 26Z" fill="${c.body}" opacity="0.92"/><ellipse cx="100" cy="86" rx="17" ry="24" fill="${c.dark}"/>${eyes(88, 112, 62, '#b8f1ff')}<path d="M58 108 C40 100 30 84 32 66 M142 108 C160 100 170 84 168 66" stroke="${c.body}" stroke-width="12" fill="none" stroke-linecap="round"/>`,
  knight: (c) => `<path d="M64 198 L70 116 L58 96 L76 66 L124 66 L142 96 L130 116 L136 198 L112 198 L106 156 L94 156 L88 198Z" fill="${c.body}"/><path d="M76 70 C76 40 86 24 100 24 C114 24 124 40 124 70 L132 84 H68Z" fill="${c.metal}"/><rect x="84" y="52" width="32" height="7" rx="3" fill="${c.dark}"/>${eyes(92, 108, 55, '#ffd166')}<path d="M140 110 L172 70 M172 70 l10-14" stroke="${c.metal}" stroke-width="9" stroke-linecap="round"/><circle cx="100" cy="112" r="13" fill="none" stroke="#ffd166" stroke-width="5"/>`,
  golem: (c) => `<path d="M52 198 L58 96 L142 96 L148 198 L118 198 L112 150 L88 150 L82 198Z" fill="${c.body}"/><g fill="${c.metal}"><rect x="62" y="26" width="13" height="74" rx="5"/><rect x="82" y="14" width="13" height="86" rx="5"/><rect x="102" y="20" width="13" height="80" rx="5"/><rect x="122" y="32" width="13" height="68" rx="5"/></g>${eyes(88, 112, 118, '#7fe3c1')}<path d="M56 110 L28 160 M144 110 L172 160" stroke="${c.body}" stroke-width="17" stroke-linecap="round"/>`,
  gargoyle: (c) => `<path d="M100 84 C60 60 34 34 30 8 C56 22 84 30 100 44 C116 30 144 22 170 8 C166 34 140 60 100 84Z" fill="${c.dark}"/><path d="M70 198 L78 116 C80 92 88 78 100 78 C112 78 120 92 122 116 L130 198 L110 198 L104 160 L96 160 L90 198Z" fill="${c.body}"/><path d="M84 66 L76 44 M116 66 L124 44" stroke="${c.body}" stroke-width="9" stroke-linecap="round"/><circle cx="100" cy="66" r="19" fill="${c.body}"/>${eyes(92, 108, 64, '#ff8a5c')}<path d="M90 78 l5 8 M110 78 l-5 8" stroke="#f4ead8" stroke-width="4" stroke-linecap="round"/>`,
  priest: (c) => `<path d="M62 200 L74 96 C78 62 88 44 100 44 C112 44 122 62 126 96 L138 200Z" fill="${c.body}"/><path d="M100 30 c-13 0-20 12-19 26 l4 20 c3 8 27 8 30 0 l4-20 c1-14-6-26-19-26Z" fill="${c.dark}"/>${eyes(91, 109, 58, '#ffb35c')}<path d="M132 108 L162 84" stroke="${c.metal}" stroke-width="6" stroke-linecap="round"/><circle cx="168" cy="98" r="13" fill="none" stroke="${c.metal}" stroke-width="5"/><path d="M168 88 c4 6 7 8 7 12 a7 7 0 1 1 -14 0 c0-4 3-6 7-12Z" fill="#ff9a3c"/><path d="M100 104 v44 M86 120 h28" stroke="#ffd166" stroke-width="5" stroke-linecap="round"/>`,
  seraph: (c) => `<path d="M96 92 C56 74 30 44 26 10 C58 26 84 44 96 66Z M104 92 C144 74 170 44 174 10 C142 26 116 44 104 66Z" fill="${c.dark}"/><path d="M74 200 L84 110 C86 84 92 70 100 70 C108 70 114 84 116 110 L126 200Z" fill="${c.body}"/><circle cx="100" cy="52" r="17" fill="${c.body}"/><ellipse cx="100" cy="28" rx="20" ry="6" fill="none" stroke="#aee6ff" stroke-width="4"/>${eyes(93, 107, 50, '#aee6ff')}<path d="M84 118 L52 158 M116 118 L148 158" stroke="${c.body}" stroke-width="12" stroke-linecap="round"/>`,
  brute: (c) => `<path d="M48 200 L54 116 C56 78 74 56 100 56 C126 56 144 78 146 116 L152 200 L120 200 L112 156 L88 156 L80 200Z" fill="${c.body}"/><circle cx="100" cy="42" r="21" fill="${c.body}"/><path d="M100 14 c5 7 9 10 9 15 a9 9 0 1 1 -18 0 c0-5 4-8 9-15Z" fill="#ffb35c"/>${eyes(91, 109, 40, '#ffd166')}<path d="M54 120 L24 168 M146 120 L176 168" stroke="${c.body}" stroke-width="19" stroke-linecap="round"/><path d="M70 96 q30 14 60 0" stroke="${c.dark}" stroke-width="7" fill="none"/>`,
  verger: (c) => `<path d="M60 202 L72 98 C76 60 86 42 100 42 C114 42 124 60 128 98 L140 202Z" fill="${c.body}"/><circle cx="100" cy="30" r="17" fill="${c.body}"/>${eyes(93, 107, 28, '#ffd166')}<path d="M146 202 V58" stroke="${c.metal}" stroke-width="7" stroke-linecap="round"/><circle cx="146" cy="46" r="11" fill="none" stroke="#ffd166" stroke-width="5"/><path d="M76 96 h48 M74 130 h52" stroke="#ffd166" stroke-width="4" opacity="0.7"/><path d="M64 120 L44 152" stroke="${c.body}" stroke-width="13" stroke-linecap="round"/>`,
  mother: (c) => `<path d="M100 18 C66 18 48 58 50 104 L42 150 H158 L150 104 C152 58 134 18 100 18Z" fill="${c.metal}"/><path d="M62 60 C74 40 88 32 100 32" stroke="#ffe9b0" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.8"/><circle cx="100" cy="168" r="17" fill="${c.dark}"/>${eyes(88, 112, 96, '#2a1c08')}<path d="M84 122 q16 10 32 0" stroke="${c.dark}" stroke-width="6" fill="none"/><path d="M52 150 L34 196 M148 150 L166 196" stroke="${c.body}" stroke-width="13" stroke-linecap="round"/>`,
  abbot: (c) => `<path d="M56 202 L68 94 C72 56 84 38 100 38 C116 38 128 56 132 94 L144 202Z" fill="${c.body}"/><path d="M78 44 L100 12 L122 44 L114 58 H86Z" fill="${c.metal}"/>${eyes(91, 109, 66, '#aee6ff')}<path d="M150 202 V70 c0-16-22-16-22 0" stroke="${c.metal}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M100 96 v52 M82 116 h36" stroke="#aee6ff" stroke-width="5" stroke-linecap="round"/>`,
  keeper: (c) => `<path d="M100 8 C58 8 38 52 42 102 L32 156 H168 L158 102 C162 52 142 8 100 8Z" fill="${c.metal}"/><path d="M58 52 C72 28 88 20 100 20" stroke="#ffe9b0" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.85"/>${eyes(82, 118, 92, '#2a1c08')}<path d="M78 124 q22 14 44 0" stroke="${c.dark}" stroke-width="7" fill="none"/><circle cx="100" cy="180" r="19" fill="${c.dark}"/><path d="M44 156 L22 202 M156 156 L178 202" stroke="${c.body}" stroke-width="15" stroke-linecap="round"/>`,
  organist: (c) => `<g fill="${c.metal}"><rect x="30" y="40" width="15" height="120" rx="6"/><rect x="52" y="22" width="15" height="138" rx="6"/><rect x="133" y="22" width="15" height="138" rx="6"/><rect x="155" y="40" width="15" height="120" rx="6"/></g><path d="M64 202 L74 104 C78 68 88 50 100 50 C112 50 122 68 126 104 L136 202Z" fill="${c.body}"/><circle cx="100" cy="38" r="18" fill="${c.body}"/>${eyes(92, 108, 36, '#7fe3c1')}<path d="M74 126 L44 158 M126 126 L156 158" stroke="${c.body}" stroke-width="13" stroke-linecap="round"/><g fill="#eaf6ff"><rect x="72" y="168" width="8" height="24"/><rect x="84" y="168" width="8" height="24"/><rect x="96" y="168" width="8" height="24"/><rect x="108" y="168" width="8" height="24"/><rect x="120" y="168" width="8" height="24"/></g>`,
  saint: (c) => `<ellipse cx="100" cy="30" rx="34" ry="10" fill="none" stroke="#ffb35c" stroke-width="6"/><path d="M58 202 L70 100 C74 60 86 42 100 42 C114 42 126 60 130 100 L142 202Z" fill="${c.body}"/><circle cx="100" cy="56" r="18" fill="${c.body}"/>${eyes(92, 108, 54, '#ffb35c')}<path d="M100 108 c8 12 16 17 16 28 a16 16 0 1 1 -32 0 c0-11 8-16 16-28Z" fill="#ff9a3c"/><path d="M68 112 C44 96 32 70 36 44 M132 112 C156 96 168 70 164 44" stroke="${c.body}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M52 196 c10-14 22-14 30 0 M118 196 c8-14 20-14 30 0" stroke="#ff7a3c" stroke-width="6" fill="none" stroke-linecap="round"/>`,
};

const PALETTES = [
  { body: '#3d4a7a', dark: '#232c4d', metal: '#8a6d3b' },
  { body: '#2e5a56', dark: '#1b3835', metal: '#97783f' },
  { body: '#6a3a4a', dark: '#40222e', metal: '#a87c40' },
];

export function enemyFigure(art, actIndex = 0) {
  const palette = PALETTES[Math.min(actIndex, PALETTES.length - 1)];
  const draw = FIGURES[art] || FIGURES.wraith;
  return `<svg class="enemy-art" viewBox="0 0 200 220" aria-hidden="true">${draw(palette)}</svg>`;
}

export function heroFigure() {
  return `<svg class="hero-art" viewBox="0 0 200 220" aria-hidden="true">
    <path d="M58 202 L70 104 C74 64 86 44 100 44 C114 44 126 64 130 104 L142 202Z" fill="#5a2e3e"/>
    <path d="M100 26 c-15 0-23 14-22 30 l5 24 c3 9 31 9 34 0 l5-24 c1-16-7-30-22-30Z" fill="#2c1a26"/>
    ${eyes(90, 110, 58, '#ffb35c')}
    <path d="M100 104 c7 10 13 14 13 23 a13 13 0 1 1 -26 0 c0-9 6-13 13-23Z" fill="#ff9a3c"/>
    <path d="M70 112 L42 150 M130 112 L158 146" stroke="#5a2e3e" stroke-width="14" stroke-linecap="round"/>
    <path d="M158 146 l14-22" stroke="#ffd166" stroke-width="6" stroke-linecap="round"/>
    <circle cx="176" cy="116" r="7" fill="#ffb35c"/>
    <path d="M74 202 c8-12 18-12 26 0 M102 202 c8-12 18-12 26 0" stroke="#ff7a3c" stroke-width="5" fill="none" stroke-linecap="round"/>
  </svg>`;
}
