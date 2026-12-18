// Оригинальные стилизованные иллюстрации 78 карт Таро (SVG, без внешних ресурсов).
// Каждая карта — своя сцена или своя раскладка символов масти, фон — одна из трёх текстур.

export const TEXTURES = ['paper', 'parchment', 'velvet'];

const SUIT_PAL = {
  wands: { ink: '#7a2e0e', main: '#d4561a', light: '#ffb347', dark: '#8e2f0c', glow: '#ffd27a' },
  cups: { ink: '#123f6b', main: '#2d7fc4', light: '#9fe3f2', dark: '#164a80', glow: '#c9f4ff' },
  swords: { ink: '#2b3442', main: '#8d9bab', light: '#e6edf3', dark: '#4b5868', glow: '#f4f8fb' },
  pentacles: { ink: '#2c4a22', main: '#4f7a34', light: '#d9b64a', dark: '#2f5524', gold: '#c9a032' },
};

const TEX_BG = {
  paper: { paper: '#f6efdc', parchment: '#ecdcb6', velvet: '#2a2046' },
  parchment: { paper: '#f6efdc', parchment: '#ecdcb6', velvet: '#2a2046' },
  velvet: { paper: '#f6efdc', parchment: '#ecdcb6', velvet: '#2a2046' },
};

const f = (n) => Math.round(n * 10) / 10;
const range = (n) => Array.from({ length: n }, (_, i) => i);

// ---------- примитивы ----------
function star(x, y, r, fill, k = '') {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.42 : r;
    pts.push(f(x + rr * Math.cos(a)) + ',' + f(y + rr * Math.sin(a)));
  }
  return <polygon key={k} points={pts.join(' ')} fill={fill} />;
}
function sparkle(x, y, r, fill, k = '') {
  return (
    <path key={k} d={'M' + f(x) + ' ' + f(y - r) + 'Q' + f(x) + ' ' + f(y) + ' ' + f(x + r) + ' ' + f(y) +
      'Q' + f(x) + ' ' + f(y) + ' ' + f(x) + ' ' + f(y + r) + 'Q' + f(x) + ' ' + f(y) + ' ' + f(x - r) + ' ' + f(y) +
      'Q' + f(x) + ' ' + f(y) + ' ' + f(x) + ' ' + f(y - r) + 'Z'} fill={fill} />
  );
}
function rays(cx, cy, n, r1, r2, stroke, w = 1.2, k = '') {
  return (
    <g key={k} stroke={stroke} strokeWidth={w} strokeLinecap="round">
      {range(n).map((i) => {
        const a = (i / n) * Math.PI * 2;
        return <line key={i} x1={f(cx + r1 * Math.cos(a))} y1={f(cy + r1 * Math.sin(a))} x2={f(cx + r2 * Math.cos(a))} y2={f(cy + r2 * Math.sin(a))} />;
      })}
    </g>
  );
}
function sun(cx, cy, r, fill, ray, k = '') {
  return (
    <g key={k}>
      {rays(cx, cy, 12, r + 2, r + 6, ray, 1.4)}
      <circle cx={cx} cy={cy} r={r} fill={fill} />
    </g>
  );
}
function crescent(cx, cy, r, fill, k = '') {
  return <path key={k} d={'M' + f(cx + r * 0.3) + ' ' + f(cy - r) + 'A' + r + ' ' + r + ' 0 1 0 ' + f(cx + r * 0.3) + ' ' + f(cy + r) + 'A' + f(r * 0.78) + ' ' + f(r * 0.78) + ' 0 1 1 ' + f(cx + r * 0.3) + ' ' + f(cy - r) + 'Z'} fill={fill} />;
}
// Силуэт человека: x, y — центр головы
function person(x, y, s, color, o = {}) {
  const hr = 4.2 * s;
  const top = y + hr + 1 * s;
  const bot = top + 20 * s;
  const hw = 6.5 * s;
  return (
    <g key={o.k} transform={o.flip ? 'translate(' + f(2 * x) + ' 0) scale(-1 1)' : undefined}>
      {o.cloak && <path d={'M' + f(x - 3 * s) + ' ' + f(top) + 'L' + f(x - hw - 3 * s) + ' ' + f(bot + 4 * s) + 'L' + f(x + hw + 3 * s) + ' ' + f(bot + 4 * s) + 'L' + f(x + 3 * s) + ' ' + f(top) + 'Z'} fill={o.cloak} />}
      <circle cx={f(x)} cy={f(y)} r={f(hr)} fill={o.skin || color} />
      {o.hair && <path d={'M' + f(x - hr - 0.6) + ' ' + f(y) + 'A' + f(hr + 0.6) + ' ' + f(hr + 0.6) + ' 0 0 1 ' + f(x + hr + 0.6) + ' ' + f(y) + 'L' + f(x + hr + 1.2) + ' ' + f(y + 7 * s) + 'L' + f(x - hr - 1.2) + ' ' + f(y + 7 * s) + 'Z'} fill={o.hair} />}
      <path d={'M' + f(x - hw) + ' ' + f(bot) + 'Q' + f(x - hw) + ' ' + f(top) + ' ' + f(x) + ' ' + f(top) + 'Q' + f(x + hw) + ' ' + f(top) + ' ' + f(x + hw) + ' ' + f(bot) + 'Z'} fill={color} />
      {o.arms && <path d={o.arms} stroke={color} strokeWidth={f(2.6 * s)} strokeLinecap="round" fill="none" />}
    </g>
  );
}

// ---------- символы мастей ----------
function suitSymbol(suit, x, y, s, p, k, rot = 0) {
  const t = 'translate(' + f(x) + ' ' + f(y) + ') rotate(' + rot + ') scale(' + f(s) + ')';
  const o = '#3a2412';
  let body;
  if (suit === 'wands') {
    body = (
      <g>
        <rect x="-2.2" y="-17" width="4.4" height="34" rx="2" fill={p.main} stroke={o} strokeWidth="0.8" />
        <path d="M-1.4 -12h2.8M-1.4 -4h2.8M-1.4 5h2.8M-1.4 12h2.8" stroke={p.dark} strokeWidth="0.7" />
        <path d="M2 -9q7 -3 8 -9q-6 1 -8 6Z" fill="#5e9a3a" stroke="#2f5524" strokeWidth="0.5" />
        <path d="M-2 -2q-7 -2 -8 -8q6 0 8 5Z" fill="#7ab648" stroke="#2f5524" strokeWidth="0.5" />
        <path d="M2 7q6 -2 7 -7q-5 1 -7 5Z" fill="#5e9a3a" stroke="#2f5524" strokeWidth="0.5" />
        <circle cx="0" cy="-17.5" r="1.6" fill={p.glow} />
      </g>
    );
  } else if (suit === 'cups') {
    body = (
      <g>
        <path d="M-10 -14h20c0 10 -4 15 -10 15s-10 -5 -10 -15Z" fill={p.main} stroke={p.ink} strokeWidth="0.9" />
        <ellipse cx="0" cy="-14" rx="10" ry="2.4" fill={p.light} stroke={p.ink} strokeWidth="0.8" />
        <path d="M-6 -9q1 6 4 8" stroke={p.light} strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <rect x="-1.6" y="1" width="3.2" height="9" fill={p.main} stroke={p.ink} strokeWidth="0.7" />
        <path d="M-9 10h18l-1.5 4h-15Z" fill={p.light} stroke={p.ink} strokeWidth="0.8" />
        <circle cx="0" cy="-7" r="2" fill={p.glow} opacity="0.8" />
      </g>
    );
  } else if (suit === 'swords') {
    body = (
      <g>
        <path d="M0 -19L3.2 -13V7H-3.2V-13Z" fill={p.light} stroke={p.ink} strokeWidth="0.8" strokeLinejoin="round" />
        <path d="M0 -17V7" stroke={p.main} strokeWidth="0.8" />
        <path d="M-9 7.5h18" stroke="#c9a032" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="-1.5" y="9" width="3" height="7" fill="#6b3f1d" />
        <circle cx="0" cy="17.5" r="2.2" fill="#c9a032" stroke={p.ink} strokeWidth="0.6" />
      </g>
    );
  } else {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? 4.4 : 10.5;
      pts.push(f(rr * Math.cos(a)) + ',' + f(rr * Math.sin(a)));
    }
    body = (
      <g>
        <circle r="15" fill={p.gold} stroke="#6b4f12" strokeWidth="0.9" />
        <circle r="12" fill={p.main} stroke="#e9cf7a" strokeWidth="0.8" />
        <polygon points={pts.join(' ')} fill="none" stroke="#f1dc8a" strokeWidth="1" strokeLinejoin="round" />
        <circle r="1.6" fill="#f1dc8a" />
      </g>
    );
  }
  return <g key={k} transform={t}>{body}</g>;
}

// ---------- текстуры и рамки ----------
function Defs({ uid, tex, dark }) {
  return (
    <defs>
      <filter id={uid + 'n'} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency={tex === 'velvet' ? '0.9' : '0.75'} numOctaves="3" seed="7" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <radialGradient id={uid + 'v'} cx="50%" cy="40%" r="70%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#000000" stopOpacity="0.35" />
      </radialGradient>
      <radialGradient id={uid + 'p'} cx="50%" cy="50%" r="72%">
        <stop offset="60%" stopColor="#000000" stopOpacity="0" />
        <stop offset="100%" stopColor={dark ? '#000000' : '#7a5a2a'} stopOpacity={dark ? 0.45 : 0.28} />
      </radialGradient>
    </defs>
  );
}
function Texture({ uid, tex, bg }) {
  return (
    <g>
      <rect width="100" height="165" fill={bg} />
      {tex === 'parchment' && (
        <g fill="#8a6a34" opacity="0.16">
          <ellipse cx="14" cy="30" rx="12" ry="7" /><ellipse cx="86" cy="120" rx="14" ry="8" />
          <ellipse cx="70" cy="20" rx="8" ry="5" /><ellipse cx="20" cy="140" rx="10" ry="6" />
        </g>
      )}
      {tex === 'velvet' && <rect width="100" height="165" fill={'url(#' + uid + 'v)'} />}
      <rect width="100" height="165" filter={'url(#' + uid + 'n)'} opacity={tex === 'paper' ? 0.13 : tex === 'parchment' ? 0.2 : 0.22} style={{ mixBlendMode: tex === 'velvet' ? 'screen' : 'multiply' }} />
      {tex === 'paper' && <g stroke="#b9a77e" strokeWidth="0.3" opacity="0.35">{range(12).map((i) => <line key={i} x1="0" y1={8 + i * 13} x2="100" y2={5 + i * 13} />)}</g>}
      <rect width="100" height="165" fill={'url(#' + uid + 'p)'} />
    </g>
  );
}
function Frame({ tex, accent }) {
  const c = tex === 'velvet' ? '#e6c27a' : accent;
  return (
    <g fill="none">
      <rect x="3" y="3" width="94" height="159" rx="4" stroke={c} strokeWidth="1.6" />
      <rect x="6" y="6" width="88" height="153" rx="3" stroke={c} strokeWidth="0.5" opacity="0.8" />
      {[[6, 6, 1], [94, 6, 1], [6, 159, 1], [94, 159, 1]].map(([x, y], i) => (
        <g key={i} stroke={c} strokeWidth="0.6">
          <path d={'M' + (x < 50 ? x : x - 8) + ' ' + y + 'h8'} opacity="0" />
          <circle cx={x} cy={y} r="2.2" fill={tex === 'velvet' ? '#3a2c5e' : 'none'} />
        </g>
      ))}
    </g>
  );
}

// ---------- старшие арканы ----------
// Каждая сцена рисуется в координатах 100x165.
const M = [];
// 0 Шут
M[0] = { tex: 'paper', sky: ['#bfe3f5', '#fdf3d0'], draw: () => (
  <g>
    <circle cx="78" cy="34" r="11" fill="#ffd23f" stroke="#e0a020" strokeWidth="0.8" />
    {rays(78, 34, 12, 13, 18, '#e0a020', 1)}
    <path d="M0 118L22 92L40 112L60 86L80 110L100 94V165H0Z" fill="#8fb7d6" />
    <path d="M0 126L30 108L58 124L100 110V165H0Z" fill="#6f9bc0" opacity="0.8" />
    <path d="M0 132H62L70 165H0Z" fill="#7d8a5a" />
    <path d="M62 132L70 165" stroke="#4d5736" strokeWidth="1" />
    <g transform="translate(52 86) rotate(14)">
      {person(0, 0, 1.25, '#e0513f', { hair: '#e8b93a', skin: '#f6d2b0', arms: 'M-6 9L-16 2 M6 9L14 16' })}
      <path d="M-7 6h14l-1 8h-12Z" fill="#f2c14e" opacity="0.0" />
      <path d="M14 16L30 4" stroke="#7a4d22" strokeWidth="1.6" />
      <circle cx="31" cy="3" r="4.5" fill="#c8453a" />
      <path d="M-6 30l-3 12M6 30l6 10" stroke="#3b4f9a" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M-2 -6q4 -6 8 -2" stroke="#e8b93a" strokeWidth="2" fill="none" />
    </g>
    <g transform="translate(30 124)">
      <ellipse rx="6" ry="3.5" fill="#f4f1ea" stroke="#6b5b45" strokeWidth="0.6" />
      <circle cx="6" cy="-3" r="3" fill="#f4f1ea" stroke="#6b5b45" strokeWidth="0.6" />
      <path d="M-5 3v3M4 3v3M-6 -1q-4 -3 -2 -6" stroke="#6b5b45" strokeWidth="1" fill="none" />
    </g>
    <path d="M20 60q4 -4 8 0q4 -4 8 0" stroke="#3c5a78" strokeWidth="1" fill="none" />
    <path d="M36 48q3 -3 6 0q3 -3 6 0" stroke="#3c5a78" strokeWidth="1" fill="none" />
  </g>
) };
// I Маг
M[1] = { tex: 'velvet', bg: '#3a1d4a', draw: () => (
  <g>
    <path d="M38 26c-6 -8 -18 -2 -12 6c4 5 12 -2 12 -6c0 4 8 11 12 6c6 -8 -6 -14 -12 -6Z" fill="none" stroke="#f1dc8a" strokeWidth="1.6" />
    {person(50, 44, 1.35, '#c8322c', { skin: '#f3cfae', hair: '#4a2c17', arms: 'M-7 8L-12 -8 M7 10L16 24' })}
    <path d="M36 82h28l-2 6h-24Z" fill="#7a2a24" />
    <path d="M44 62h12v20h-12Z" fill="#f3e7c8" opacity="0" />
    <path d="M38 20l3 -7l3 7l-3 3Z" fill="#f1dc8a" />
    <line x1="-12" y1="-9" x2="-12" y2="-20" transform="translate(50 44)" stroke="#f1dc8a" strokeWidth="2" strokeLinecap="round" />
    <rect x="18" y="112" width="64" height="6" fill="#8a5a2b" />
    <rect x="22" y="118" width="4" height="22" fill="#6b4420" /><rect x="74" y="118" width="4" height="22" fill="#6b4420" />
    {suitSymbol('wands', 28, 102, 0.42, SUIT_PAL.wands, 'w')}
    {suitSymbol('cups', 43, 104, 0.42, SUIT_PAL.cups, 'c')}
    {suitSymbol('swords', 58, 102, 0.4, SUIT_PAL.swords, 's')}
    {suitSymbol('pentacles', 73, 104, 0.4, SUIT_PAL.pentacles, 'p')}
    <path d="M10 140q20 -6 40 0t40 0" stroke="#6aa84f" strokeWidth="1.2" fill="none" />
    {[16, 30, 50, 70, 84].map((x, i) => <g key={i}><circle cx={x} cy={146 + (i % 2) * 4} r="3" fill="#d94b5a" /><circle cx={x} cy={146 + (i % 2) * 4} r="1.2" fill="#ffe08a" /></g>)}
  </g>
) };
// II Верховная Жрица
M[2] = { tex: 'velvet', bg: '#151a3a', draw: () => (
  <g>
    <rect x="8" y="22" width="14" height="120" fill="#2a2f55" stroke="#8f96c9" strokeWidth="0.8" />
    <rect x="78" y="22" width="14" height="120" fill="#d9d6ea" stroke="#8f96c9" strokeWidth="0.8" />
    <text x="15" y="40" fontSize="8" fill="#c9cdea" textAnchor="middle" fontFamily="Georgia, serif">B</text>
    <text x="85" y="40" fontSize="8" fill="#3a3f66" textAnchor="middle" fontFamily="Georgia, serif">J</text>
    <path d="M22 26h56v112H22Z" fill="#2d3f7a" opacity="0.55" />
    {range(5).map((i) => <path key={i} d={'M' + (28 + i * 11) + ' 28c-3 30 3 60 0 108'} stroke="#9fb0e6" strokeWidth="0.6" fill="none" opacity="0.6" />)}
    {crescent(50, 34, 9, '#e8e4ff')}
    {person(50, 62, 1.5, '#3a5fa8', { cloak: '#2a3f80', skin: '#f1d3b8', arms: 'M-8 10L-2 20 M8 10L2 20' })}
    <path d="M42 56l8 -10l8 10l-3 2l-5 -5l-5 5Z" fill="#c9d3f5" />
    {crescent(50, 100, 5, '#e8e4ff')}
    <rect x="44" y="78" width="12" height="9" rx="1" fill="#efe6c8" stroke="#8a7a4a" strokeWidth="0.6" />
    <path d="M50 78v9" stroke="#8a7a4a" strokeWidth="0.5" />
    <path d="M22 138q14 -8 28 0t28 0v10H22Z" fill="#1d2a5a" />
  </g>
) };
// III Императрица
M[3] = { tex: 'parchment', sky: ['#f7e7b8', '#e9c98a'], draw: () => (
  <g>
    <path d="M0 70Q25 50 50 68T100 62V165H0Z" fill="#8fb35a" />
    <path d="M0 96Q30 84 60 98T100 92V165H0Z" fill="#6d9a44" />
    {person(50, 52, 1.6, '#d8456a', { skin: '#f6d6bb', hair: '#c98b2a', arms: 'M-8 10L-18 22 M8 10L18 4' })}
    <path d="M40 44l3 -7l4 5l3 -7l3 7l4 -5l3 7Z" fill="#f1c94a" stroke="#9a7414" strokeWidth="0.5" />
    {[0, 1, 2, 3, 4, 5].map((i) => star(50 + 13 * Math.cos(-Math.PI + (i / 5) * Math.PI), 36 + 9 * Math.sin(-Math.PI + (i / 5) * Math.PI), 2, '#fff4b0', i))}
    <path d="M18 4L30 -2" stroke="none" />
    <circle cx="68" cy="58" r="4.5" fill="#f1c94a" stroke="#9a7414" strokeWidth="0.6" />
    <path d="M68 62v6M65 65h6" stroke="#9a7414" strokeWidth="1" />
    <path d="M30 92h40l4 40H26Z" fill="#b8324f" />
    <path d="M0 128c10 -6 20 -6 30 0v37H0Z" fill="#e6c75a" />
    {range(6).map((i) => <path key={i} d={'M' + (4 + i * 5) + ' 165v-30'} stroke="#b8922a" strokeWidth="0.8" />)}
    <path d="M76 165c0 -18 6 -30 18 -34c-2 16 -8 28 -18 34Z" fill="#4f8a3a" />
    <path d="M70 118q10 -4 16 4q-10 4 -16 -4Z" fill="#5aa046" />
    <path d="M60 150q10 2 20 -4" stroke="#3f7fc4" strokeWidth="3" fill="none" opacity="0.7" />
  </g>
) };
// IV Император
M[4] = { tex: 'parchment', sky: ['#f3c98a', '#d98a55'], draw: () => (
  <g>
    <path d="M0 80L20 50L38 76L58 44L80 74L100 56V165H0Z" fill="#a4503a" />
    <path d="M0 92L26 70L52 90L78 66L100 84V165H0Z" fill="#7e3a2c" />
    <rect x="22" y="70" width="56" height="72" fill="#8c8478" stroke="#4d463e" strokeWidth="1" />
    <rect x="18" y="64" width="64" height="8" fill="#a39a8c" stroke="#4d463e" strokeWidth="1" />
    {[26, 74].map((x) => <g key={x}><circle cx={x} cy="76" r="6" fill="#bdb3a3" stroke="#4d463e" strokeWidth="0.8" /><path d={'M' + (x - 6) + ' 74q-5 -6 -1 -10M' + (x + 6) + ' 74q5 -6 1 -10'} stroke="#4d463e" strokeWidth="1.2" fill="none" /></g>)}
    {person(50, 50, 1.4, '#b3262a', { skin: '#f0c9a8', hair: '#e8e2d6', arms: 'M-8 10L-16 22 M8 10L16 -2' })}
    <path d="M40 84q10 20 20 0l2 30H38Z" fill="#e6e1d6" />
    <path d="M43 42l2 -6l5 4l5 -4l2 6Z" fill="#f1c94a" stroke="#8a6410" strokeWidth="0.5" />
    <path d="M66 -2v34" transform="translate(0 4)" stroke="#e0b43a" strokeWidth="2" />
    <circle cx="66" cy="4" r="3" fill="#e0b43a" />
    <circle cx="34" cy="74" r="3.5" fill="#e0b43a" stroke="#8a6410" strokeWidth="0.5" />
    <rect x="0" y="142" width="100" height="23" fill="#5e2a22" />
  </g>
) };
// V Иерофант
M[5] = { tex: 'paper', sky: ['#e9e1f2', '#d6c8e6'], draw: () => (
  <g>
    <rect x="6" y="20" width="12" height="125" fill="#b9aecb" stroke="#5e5478" strokeWidth="0.8" />
    <rect x="82" y="20" width="12" height="125" fill="#b9aecb" stroke="#5e5478" strokeWidth="0.8" />
    <path d="M6 20L12 10L18 20Z" fill="#8d80a8" /><path d="M82 20L88 10L94 20Z" fill="#8d80a8" />
    {person(50, 56, 1.6, '#b8323a', { skin: '#f2cfb2', arms: 'M-9 10L-16 -4 M9 12L18 26' })}
    <path d="M42 50l8 -16l8 16Z" fill="#f1c94a" stroke="#8a6410" strokeWidth="0.6" />
    <path d="M44 46h12M46 42h8" stroke="#8a6410" strokeWidth="0.7" />
    <path d="M36 70q14 10 28 0v70H36Z" fill="#8e2630" opacity="0.0" />
    <path d="M44 72v40M56 72v40" stroke="#f1c94a" strokeWidth="1.4" />
    <path d="M-16 -4v-14" transform="translate(50 56)" stroke="#f1c94a" strokeWidth="2" />
    <path d="M30 36h8M34 32v8M34 40v6" stroke="#f1c94a" strokeWidth="1.6" />
    {person(30, 124, 0.9, '#4a5f9a', { skin: '#f2cfb2' })}
    {person(70, 124, 0.9, '#4a5f9a', { skin: '#f2cfb2' })}
    <g stroke="#d9b64a" strokeWidth="2.2" strokeLinecap="round">
      <path d="M40 150l20 -8" /><circle cx="38" cy="151" r="3" fill="none" />
      <path d="M60 150L40 142" /><circle cx="62" cy="151" r="3" fill="none" />
    </g>
  </g>
) };
// VI Влюблённые
M[6] = { tex: 'paper', sky: ['#ffd9c2', '#f7b7c8'], draw: () => (
  <g>
    <circle cx="50" cy="40" r="22" fill="#fff0a8" opacity="0.55" />
    {rays(50, 40, 16, 20, 28, '#f0b24a', 1)}
    <path d="M50 30c-3 -6 -12 -4 -10 2c1 4 7 8 10 11c3 -3 9 -7 10 -11c2 -6 -7 -8 -10 -2Z" fill="#e0446a" />
    <path d="M0 140Q50 126 100 140V165H0Z" fill="#7fae5a" />
    <path d="M14 140V96" stroke="#6b4420" strokeWidth="3" /><circle cx="14" cy="88" r="14" fill="#5e9a3a" />
    <circle cx="8" cy="84" r="2.5" fill="#d8403a" /><circle cx="18" cy="92" r="2.5" fill="#d8403a" /><circle cx="20" cy="82" r="2.5" fill="#d8403a" />
    <path d="M86 140V100" stroke="#6b4420" strokeWidth="3" /><circle cx="86" cy="92" r="13" fill="#e07a2a" />
    <path d="M84 80q6 8 0 16" stroke="#7a2e0e" strokeWidth="1" fill="none" />
    {person(36, 86, 1.35, '#e8dcc0', { skin: '#f4d0b2', hair: '#e0b43a', arms: 'M7 10L18 14' })}
    {person(64, 86, 1.35, '#7a5ab8', { skin: '#f4d0b2', hair: '#3a2416', arms: 'M-7 10L-18 14' })}
    <path d="M60 150c-2 -4 -8 -3 -7 1c1 3 5 5 7 7c2 -2 6 -4 7 -7c1 -4 -5 -5 -7 -1Z" fill="#e0446a" opacity="0.9" />
  </g>
) };
// VII Колесница
M[7] = { tex: 'velvet', bg: '#1c2a4e', draw: () => (
  <g>
    {range(14).map((i) => star(6 + ((i * 37) % 90), 18 + ((i * 23) % 40), 1.4, '#f1dc8a', i))}
    <path d="M24 50h52l-4 -10H28Z" fill="#3b5fa8" />
    {range(6).map((i) => star(31 + i * 8, 45, 1.6, '#f1dc8a', 'c' + i))}
    <path d="M26 40v40M74 40v40" stroke="#c9a032" strokeWidth="1.4" />
    <rect x="22" y="80" width="56" height="34" rx="3" fill="#2f4f96" stroke="#c9a032" strokeWidth="1.2" />
    {star(50, 97, 7, '#f1dc8a')}
    {person(50, 62, 1.2, '#c9cdd6', { skin: '#f2cfb2', arms: 'M-7 9L-16 16 M7 9L16 16' })}
    <path d="M44 56l6 -6l6 6Z" fill="#f1c94a" />
    <circle cx="30" cy="118" r="9" fill="none" stroke="#c9a032" strokeWidth="2" /><circle cx="70" cy="118" r="9" fill="none" stroke="#c9a032" strokeWidth="2" />
    <g transform="translate(30 136)"><ellipse rx="14" ry="8" fill="#1a1a22" /><circle cx="-12" cy="-6" r="5" fill="#1a1a22" /><path d="M-16 -10l-2 -5l4 3" fill="#1a1a22" /></g>
    <g transform="translate(70 136)"><ellipse rx="14" ry="8" fill="#ece8dc" stroke="#8a8478" strokeWidth="0.6" /><circle cx="12" cy="-6" r="5" fill="#ece8dc" stroke="#8a8478" strokeWidth="0.6" /><path d="M16 -10l2 -5l-4 3" fill="#ece8dc" /></g>
    <path d="M0 152h100" stroke="#6a78a8" strokeWidth="0.8" />
    <path d="M10 158h20M40 158h20M70 158h20" stroke="#6a78a8" strokeWidth="0.8" />
  </g>
) };
// VIII Сила
M[8] = { tex: 'parchment', sky: ['#fbe3a8', '#f2c27a'], draw: () => (
  <g>
    <path d="M40 30c-5 -7 -15 -2 -10 5c3 4 10 -1 10 -5c0 4 7 9 10 5c5 -7 -5 -12 -10 -5Z" fill="none" stroke="#a8701a" strokeWidth="1.5" />
    <path d="M0 120Q50 108 100 120V165H0Z" fill="#9ab85a" />
    <g transform="translate(60 118)">
      <ellipse rx="24" ry="13" fill="#d8902e" stroke="#7a4a12" strokeWidth="0.8" />
      <path d="M20 -4q14 -6 12 -18" stroke="#d8902e" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="-20" cy="-10" r="12" fill="#e2a040" stroke="#7a4a12" strokeWidth="0.8" />
      {range(12).map((i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={f(-20 + 11 * Math.cos(a))} y1={f(-10 + 11 * Math.sin(a))} x2={f(-20 + 16 * Math.cos(a))} y2={f(-10 + 16 * Math.sin(a))} stroke="#a8601a" strokeWidth="2.2" />; })}
      <circle cx="-20" cy="-10" r="10" fill="#e8aa48" />
      <circle cx="-24" cy="-12" r="1.3" fill="#3a2412" /><circle cx="-16" cy="-12" r="1.3" fill="#3a2412" />
      <path d="M-22 -6h4l-2 2Z" fill="#7a3a12" />
      <path d="M-30 -2q-4 6 2 8" stroke="#c0392b" strokeWidth="1.4" fill="none" />
    </g>
    {person(32, 70, 1.45, '#f4efe2', { skin: '#f4d0b2', hair: '#e0b43a', arms: 'M8 10L22 30 M-8 10L-14 26' })}
    <path d="M26 62q-6 20 0 50" stroke="#e0b43a" strokeWidth="2" fill="none" />
    {[18, 50, 82].map((x, i) => <g key={i}><path d={'M' + x + ' 150v-8'} stroke="#4f7a34" strokeWidth="1" /><circle cx={x} cy="140" r="3" fill="#e0556a" /></g>)}
  </g>
) };
// IX Отшельник
M[9] = { tex: 'velvet', bg: '#141a33', draw: () => (
  <g>
    {range(20).map((i) => <circle key={i} cx={4 + ((i * 41) % 92)} cy={16 + ((i * 29) % 60)} r={i % 3 ? 0.6 : 1} fill="#dfe6ff" />)}
    <path d="M0 150L30 80L50 112L74 70L100 150Z" fill="#252d52" />
    <path d="M0 165L40 120L70 140L100 118V165Z" fill="#1b2142" />
    <path d="M36 142q0 -50 16 -62q16 12 16 62Z" fill="#5a5f78" stroke="#2c3150" strokeWidth="0.8" />
    <circle cx="52" cy="82" r="6" fill="#3a3f5c" />
    <path d="M47 84q5 10 10 0l-1 10h-8Z" fill="#d8d4c8" />
    <path d="M34 70v86" stroke="#8a6a3a" strokeWidth="2" />
    <path d="M60 96L72 90" stroke="#5a5f78" strokeWidth="4" strokeLinecap="round" />
    <circle cx="76" cy="86" r="12" fill="#ffd76a" opacity="0.25" />
    <rect x="71" y="82" width="10" height="12" rx="1.5" fill="#3a3020" stroke="#c9a032" strokeWidth="0.8" />
    {star(76, 88, 4, '#ffe89a')}
  </g>
) };
// X Колесо Фортуны
M[10] = { tex: 'parchment', bg: '#e6d3a4', draw: () => (
  <g>
    <path d="M4 40q10 -10 22 -2q6 -10 18 -4q-4 10 -18 10q-12 2 -22 -4Z" fill="#c9d6ea" opacity="0.8" />
    <path d="M60 140q10 -8 22 -2q8 -6 14 2q-10 8 -20 6q-10 0 -16 -6Z" fill="#c9d6ea" opacity="0.8" />
    {rays(50, 86, 8, 40, 50, '#b8902e', 1.2)}
    <circle cx="50" cy="86" r="38" fill="#c9a032" stroke="#6b4f12" strokeWidth="1.2" />
    <circle cx="50" cy="86" r="30" fill="#e9d59a" stroke="#6b4f12" strokeWidth="1" />
    <circle cx="50" cy="86" r="12" fill="#b8323a" stroke="#6b4f12" strokeWidth="1" />
    {range(8).map((i) => { const a = (i / 8) * Math.PI * 2; return <line key={i} x1={f(50 + 12 * Math.cos(a))} y1={f(86 + 12 * Math.sin(a))} x2={f(50 + 30 * Math.cos(a))} y2={f(86 + 30 * Math.sin(a))} stroke="#6b4f12" strokeWidth="1.2" />; })}
    {['T', 'A', 'R', 'O'].map((ch, i) => { const a = -Math.PI / 2 + (i / 4) * Math.PI * 2 + Math.PI / 4; return <text key={ch} x={f(50 + 34 * Math.cos(a))} y={f(89 + 34 * Math.sin(a))} fontSize="6" fill="#4a3408" textAnchor="middle" fontFamily="Georgia, serif">{ch}</text>; })}
    <text x="50" y="89" fontSize="7" fill="#fff1c0" textAnchor="middle" fontFamily="Georgia, serif">✦</text>
    <path d="M44 40h12l-2 6h-8Z" fill="#3b6fb0" /><circle cx="50" cy="36" r="4" fill="#3b6fb0" />
    <path d="M80 120q10 4 6 14q-8 2 -10 -6Z" fill="#c8453a" />
    <path d="M14 118q-8 6 -2 14q8 0 8 -8Z" fill="#5a4a8a" />
  </g>
) };
// XI Справедливость
M[11] = { tex: 'paper', sky: ['#e4ecf4', '#cdd9e6'], draw: () => (
  <g>
    <rect x="6" y="22" width="12" height="124" fill="#9aa6b8" stroke="#4d5868" strokeWidth="0.8" />
    <rect x="82" y="22" width="12" height="124" fill="#9aa6b8" stroke="#4d5868" strokeWidth="0.8" />
    <path d="M18 30h64v100H18Z" fill="#7a3a8a" opacity="0.35" />
    <rect x="28" y="118" width="44" height="26" fill="#6e7888" stroke="#3d4654" strokeWidth="0.8" />
    {person(50, 62, 1.5, '#b8323a', { cloak: '#3f6a3a', skin: '#f2cfb2', arms: 'M-8 10L-20 22 M8 10L18 -8' })}
    <path d="M42 54l3 -6l5 4l5 -4l3 6Z" fill="#f1c94a" />
    <rect x="44" y="52" width="3" height="3" fill="#3b6fb0" />
    <path d="M68 -8v-22" transform="translate(0 56)" stroke="#dfe6ee" strokeWidth="2.4" />
    <path d="M65 26h6l-3 -6Z" transform="translate(0 0)" fill="#dfe6ee" />
    <path d="M22 78h18" stroke="#c9a032" strokeWidth="1.4" />
    <path d="M31 78v-4" stroke="#c9a032" strokeWidth="1" />
    <path d="M22 78l-4 10h8Z M40 78l-4 10h8Z" fill="#e0b43a" stroke="#8a6410" strokeWidth="0.5" />
    <path d="M22 88q4 4 8 0M36 88q4 4 8 0" stroke="#8a6410" strokeWidth="0.8" fill="none" />
  </g>
) };
// XII Повешенный
M[12] = { tex: 'parchment', sky: ['#d9e6c8', '#bfd2a8'], draw: () => (
  <g>
    <path d="M8 150V40q0 -14 14 -14h56q14 0 14 14v110" stroke="#6b4a26" strokeWidth="5" fill="none" />
    <path d="M14 40q10 -6 16 2M70 34q8 2 12 8" stroke="#5e9a3a" strokeWidth="2" fill="none" />
    <path d="M50 40v16" stroke="#6b4a26" strokeWidth="1.6" />
    <circle cx="50" cy="104" r="15" fill="#fff1a8" opacity="0.6" />
    {rays(50, 104, 12, 16, 20, '#d9b64a', 0.8)}
    <g transform="translate(50 90) rotate(180)">
      <circle cx="0" cy="-12" r="6" fill="#f2cfb2" />
      <path d="M-9 18Q-9 -4 0 -4Q9 -4 9 18Z" fill="#3b6fb0" />
      <path d="M-8 18l-8 14l10 -4l6 -10" fill="#c8453a" />
      <path d="M8 18l-2 22" stroke="#c8453a" strokeWidth="4" strokeLinecap="round" />
      <path d="M-8 2l-6 10M8 2l6 10" stroke="#3b6fb0" strokeWidth="3" strokeLinecap="round" />
    </g>
    <path d="M0 152h100" stroke="#5e7a3a" strokeWidth="1" />
    {[20, 80].map((x) => <path key={x} d={'M' + x + ' 158q2 -6 4 0'} stroke="#5e7a3a" strokeWidth="1" fill="none" />)}
  </g>
) };
// XIII Смерть
M[13] = { tex: 'velvet', bg: '#10131f', draw: () => (
  <g>
    <rect x="0" y="104" width="100" height="61" fill="#1c2236" />
    <circle cx="50" cy="104" r="16" fill="#f2c14e" />
    {rays(50, 104, 9, 18, 26, '#f2c14e', 1)}
    <path d="M0 104h100" stroke="#3a4360" strokeWidth="0.8" />
    <rect x="8" y="62" width="10" height="44" fill="#2a3148" /><rect x="82" y="62" width="10" height="44" fill="#2a3148" />
    <path d="M6 62h14l-7 -6Z" fill="#3a4360" /><path d="M80 62h14l-7 -6Z" fill="#3a4360" />
    <path d="M0 118q25 -6 50 0t50 0v47H0Z" fill="#161b2c" />
    <g transform="translate(50 92)">
      <path d="M-14 40q-2 -34 14 -38q16 4 14 38Z" fill="#1a1a22" stroke="#4a4a58" strokeWidth="0.8" />
      <circle cx="0" cy="-4" r="7" fill="#e6e2d6" stroke="#6a6a78" strokeWidth="0.6" />
      <ellipse cx="-2.6" cy="-4" rx="1.8" ry="2.4" fill="#1a1a22" /><ellipse cx="2.6" cy="-4" rx="1.8" ry="2.4" fill="#1a1a22" />
      <path d="M-3 2h6" stroke="#1a1a22" strokeWidth="0.7" />
    </g>
    <path d="M64 66v70" stroke="#3a2a1a" strokeWidth="1.4" />
    <rect x="64" y="66" width="24" height="16" fill="#12121a" stroke="#555" strokeWidth="0.5" />
    <circle cx="76" cy="74" r="5" fill="#f4f1e8" /><circle cx="76" cy="74" r="2" fill="#e0b43a" />
    {person(22, 134, 0.8, '#5a4a8a', { skin: '#d8c8b8' })}
    <path d="M84 150q-4 -10 2 -16q4 6 0 16" fill="#5e9a3a" />
    <path d="M86 134l4 -4" stroke="#5e9a3a" strokeWidth="1" />
  </g>
) };
// XIV Умеренность
M[14] = { tex: 'paper', sky: ['#fbe9c8', '#f3cf9e'], draw: () => (
  <g>
    <circle cx="50" cy="30" r="10" fill="#ffd76a" opacity="0.7" />
    <path d="M0 110L18 70L34 104L50 80L66 106L84 74L100 108V165H0Z" fill="#9fb4cf" />
    <path d="M42 150Q50 120 60 112" stroke="#e6c75a" strokeWidth="4" fill="none" />
    <path d="M30 80L14 60L26 92Z" fill="#f4f1ea" stroke="#9a9484" strokeWidth="0.6" />
    <path d="M70 80L86 60L74 92Z" fill="#f4f1ea" stroke="#9a9484" strokeWidth="0.6" />
    {person(50, 62, 1.5, '#f4efe2', { skin: '#f4d0b2', hair: '#d8a030', arms: 'M-8 12L-20 26 M8 12L20 22' })}
    <path d="M44 80h12l-2 40h-8Z" fill="#e8e0cc" opacity="0" />
    <path d="M46 56l4 -4l4 4l-4 3Z" fill="#e0b43a" />
    <path d="M24 86q6 2 12 0l-2 6h-8Z" fill="#c9a032" transform="rotate(-20 30 88)" />
    <path d="M64 84q6 2 12 0l-2 6h-8Z" fill="#c9a032" transform="rotate(20 70 86)" />
    <path d="M32 92q10 14 30 4" stroke="#6fb6e8" strokeWidth="2" fill="none" strokeDasharray="2 1.5" />
    <path d="M0 146q12 -6 25 0t25 0t25 0t25 0v19H0Z" fill="#5aa0c8" />
    <path d="M78 140q-2 -10 4 -14q2 8 -1 14" fill="#8a5ab8" />
  </g>
) };
// XV Дьявол
M[15] = { tex: 'velvet', bg: '#2a0f14', draw: () => (
  <g>
    <circle cx="50" cy="70" r="40" fill="#5a1a1e" opacity="0.5" />
    <path d="M50 24l3 8l8 -2l-5 7l6 5l-9 1l0 8l-6 -6l-6 6l0 -8l-9 -1l6 -5l-5 -7l8 2Z" fill="none" stroke="#d9a040" strokeWidth="1" transform="rotate(180 50 38)" />
    <path d="M30 70q-14 -10 -18 -26q14 2 22 16Z" fill="#3a1a22" stroke="#7a3a3a" strokeWidth="0.6" />
    <path d="M70 70q14 -10 18 -26q-14 2 -22 16Z" fill="#3a1a22" stroke="#7a3a3a" strokeWidth="0.6" />
    <path d="M36 60Q30 40 38 34M64 60Q70 40 62 34" stroke="#c9a070" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    <circle cx="50" cy="62" r="14" fill="#6a2a2a" stroke="#2a0f14" strokeWidth="0.8" />
    <circle cx="44" cy="60" r="2" fill="#ffcf4a" /><circle cx="56" cy="60" r="2" fill="#ffcf4a" />
    <path d="M44 70q6 4 12 0" stroke="#2a0f14" strokeWidth="1" fill="none" />
    <path d="M28 78q22 -8 44 0l6 40H22Z" fill="#4a1e22" stroke="#7a3a3a" strokeWidth="0.6" />
    <rect x="30" y="118" width="40" height="12" fill="#2a2a30" stroke="#555" strokeWidth="0.6" />
    {person(24, 136, 0.75, '#8a6a5a', { skin: '#d8b89a' })}
    {person(76, 136, 0.75, '#8a6a5a', { skin: '#d8b89a' })}
    <path d="M30 132q20 12 40 0" stroke="#8a8a92" strokeWidth="1.2" fill="none" strokeDasharray="2 1.5" />
    <path d="M44 146q6 -12 12 0q-2 8 -6 10q-4 -2 -6 -10Z" fill="#e8702a" />
    <path d="M47 150q3 -6 6 0q-1 4 -3 5q-2 -1 -3 -5Z" fill="#ffd24a" />
  </g>
) };
// XVI Башня
M[16] = { tex: 'velvet', bg: '#0f1428', draw: () => (
  <g>
    {range(10).map((i) => <circle key={i} cx={6 + i * 10} cy={20 + ((i * 17) % 30)} r="0.7" fill="#aab4d8" />)}
    <path d="M0 136L30 124L60 138L100 126V165H0Z" fill="#2a2f44" />
    <rect x="34" y="60" width="32" height="80" fill="#6a6e7c" stroke="#2a2f3c" strokeWidth="0.8" />
    <path d="M32 60h36v-8h-6v4h-6v-4h-6v4h-6v-4h-6v4h-6Z" fill="#7a7e8c" stroke="#2a2f3c" strokeWidth="0.8" />
    <rect x="45" y="72" width="10" height="14" rx="5" fill="#1a1e2c" />
    <rect x="45" y="98" width="10" height="14" rx="5" fill="#1a1e2c" />
    <path d="M72 18L56 48L66 48L50 76L62 50L52 50Z" fill="#ffe066" stroke="#f0a020" strokeWidth="0.6" />
    <path d="M50 50L44 60L58 58Z" fill="#ff9a2a" />
    <path d="M58 40l16 -10l-6 12l10 4l-14 6Z" fill="#f1c94a" stroke="#8a6410" strokeWidth="0.6" transform="rotate(30 66 40)" />
    {[[20, 60], [26, 90], [80, 70], [84, 104], [18, 116], [76, 40], [30, 40]].map(([x, y], i) => sparkle(x, y, 2.4, i % 2 ? '#ffcf4a' : '#ff8a3a', i))}
    {person(20, 122, 0.6, '#c8453a', { skin: '#e8c0a0' })}
    {person(82, 120, 0.6, '#3b6fb0', { skin: '#e8c0a0' })}
  </g>
) };
// XVII Звезда
M[17] = { tex: 'velvet', bg: '#0e1d3e', draw: () => (
  <g>
    {star(50, 40, 18, '#ffe58a')}
    {[[22, 26], [78, 26], [16, 56], [84, 56], [32, 16], [68, 16], [50, 70]].map(([x, y], i) => star(x, y, 4.5, '#f4f1ff', i))}
    <path d="M0 118Q30 100 60 116T100 108V165H0Z" fill="#1f4a3a" />
    {person(44, 92, 1.3, '#f3d2b6', { skin: '#f3d2b6', hair: '#e0b43a' })}
    <path d="M26 110q8 2 14 0l-2 6h-10Z" fill="#c9a032" transform="rotate(-25 33 112)" />
    <path d="M56 104q8 2 14 0l-2 6h-10Z" fill="#c9a032" transform="rotate(30 63 106)" />
    <path d="M30 114q-6 10 -12 20" stroke="#7fd0f0" strokeWidth="1.6" fill="none" />
    <path d="M66 108q4 6 2 14" stroke="#7fd0f0" strokeWidth="1.6" fill="none" />
    <path d="M0 140q12 -4 25 0t25 0t25 0t25 0v25H0Z" fill="#2a6fa8" />
    <path d="M6 148q8 -2 16 0M40 154q8 -2 16 0M72 146q8 -2 16 0" stroke="#8fd8f4" strokeWidth="0.8" fill="none" />
    <path d="M86 112V92" stroke="#5a3a1a" strokeWidth="1.4" />
    <path d="M80 92q6 -8 12 0Z" fill="#3a7a4a" />
    <path d="M84 88l8 -2l-6 6Z" fill="#e8e0a0" />
  </g>
) };
// XVIII Луна
M[18] = { tex: 'velvet', bg: '#0c1230', draw: () => (
  <g>
    <circle cx="50" cy="40" r="22" fill="#f3ecc0" />
    <path d="M58 22a22 22 0 1 0 0 36a17 22 0 1 1 0 -36Z" fill="#0c1230" opacity="0.0" />
    <circle cx="44" cy="36" r="2" fill="#b8ad80" /><circle cx="56" cy="32" r="1.4" fill="#b8ad80" /><circle cx="52" cy="46" r="2.4" fill="#b8ad80" />
    <path d="M40 40q3 2 6 0" stroke="#8a8060" strokeWidth="0.8" fill="none" />
    {range(12).map((i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={f(50 + 25 * Math.cos(a))} y1={f(40 + 25 * Math.sin(a))} x2={f(50 + 30 * Math.cos(a))} y2={f(40 + 30 * Math.sin(a))} stroke="#d8d0a0" strokeWidth="0.8" />; })}
    {[[30, 76], [70, 74], [50, 66], [20, 60], [82, 62]].map(([x, y], i) => <path key={i} d={'M' + x + ' ' + y + 'l-2 5h4Z'} fill="#e8dc90" />)}
    <rect x="8" y="84" width="16" height="50" fill="#4a5278" stroke="#242a48" strokeWidth="0.8" />
    <rect x="76" y="84" width="16" height="50" fill="#4a5278" stroke="#242a48" strokeWidth="0.8" />
    <path d="M6 84h20v-6h-4v3h-4v-3h-4v3h-4v-3h-4Z" fill="#5a6288" /><path d="M74 84h20v-6h-4v3h-4v-3h-4v3h-4v-3h-4Z" fill="#5a6288" />
    <path d="M44 165Q46 130 50 124Q54 130 56 165Z" fill="#c9b878" />
    <g transform="translate(32 134)"><path d="M-8 6q0 -8 8 -8q8 0 8 8Z" fill="#8a8f9e" /><circle cx="9" cy="-3" r="4" fill="#8a8f9e" /><path d="M-8 6v6M6 6v6M-6 -2l-3 -6l5 4" fill="#8a8f9e" stroke="#8a8f9e" /></g>
    <g transform="translate(68 134)"><path d="M-9 6q0 -9 9 -9q9 0 9 9Z" fill="#3a3028" /><circle cx="10" cy="-4" r="4.5" fill="#3a3028" /><path d="M8 -8l1 -5l3 4" fill="#3a3028" /><path d="M-9 0q-8 -4 -6 -12" stroke="#3a3028" strokeWidth="2" fill="none" /></g>
    <path d="M0 150q25 -6 50 0t50 0v15H0Z" fill="#1d3a6a" />
    <path d="M46 156q4 -5 8 0q-4 3 -8 0Z" fill="#c8453a" />
  </g>
) };
// XIX Солнце
M[19] = { tex: 'paper', sky: ['#bfe6f7', '#e8f4fb'], draw: () => (
  <g>
    {range(16).map((i) => { const a = (i / 16) * Math.PI * 2; const r2 = i % 2 ? 32 : 40; return <path key={i} d={'M' + f(50 + 20 * Math.cos(a - 0.12)) + ' ' + f(48 + 20 * Math.sin(a - 0.12)) + 'L' + f(50 + r2 * Math.cos(a)) + ' ' + f(48 + r2 * Math.sin(a)) + 'L' + f(50 + 20 * Math.cos(a + 0.12)) + ' ' + f(48 + 20 * Math.sin(a + 0.12)) + 'Z'} fill={i % 2 ? '#f5a623' : '#ffd23f'} />; })}
    <circle cx="50" cy="48" r="20" fill="#ffd23f" stroke="#e0901a" strokeWidth="1" />
    <circle cx="43" cy="45" r="1.8" fill="#7a4a10" /><circle cx="57" cy="45" r="1.8" fill="#7a4a10" />
    <path d="M43 53q7 6 14 0" stroke="#7a4a10" strokeWidth="1.2" fill="none" />
    <rect x="0" y="112" width="100" height="22" fill="#b8b0a0" stroke="#6a6458" strokeWidth="0.6" />
    {range(5).map((r) => range(7).map((c) => <rect key={r + '-' + c} x={(c * 15) - (r % 2) * 7} y={112 + r * 4.4} width="15" height="4.4" fill="none" stroke="#8a8478" strokeWidth="0.4" />))}
    {[12, 26, 74, 88].map((x, i) => <g key={i}><circle cx={x} cy="108" r="6" fill="#f2b632" /><circle cx={x} cy="108" r="2.5" fill="#6b4420" /></g>)}
    <path d="M0 134h100v31H0Z" fill="#8fbf5a" />
    <g transform="translate(52 124)">
      <ellipse cx="0" cy="14" rx="12" ry="7" fill="#f4f1ea" stroke="#8a8478" strokeWidth="0.6" />
      <circle cx="-12" cy="8" r="4" fill="#f4f1ea" stroke="#8a8478" strokeWidth="0.6" />
      {person(-2, 0, 0.9, '#f4efe2', { skin: '#f4d0b2', hair: '#e0b43a', arms: 'M6 8L14 -2' })}
    </g>
    <path d="M66 122v-26" stroke="#7a4a22" strokeWidth="1.4" />
    <path d="M66 96h16l-4 12h-12Z" fill="#d8403a" />
  </g>
) };
// XX Суд
M[20] = { tex: 'parchment', sky: ['#dfe8f4', '#c4d4ea'], draw: () => (
  <g>
    <ellipse cx="50" cy="50" rx="30" ry="18" fill="#f4f6fb" opacity="0.9" />
    <ellipse cx="30" cy="56" rx="16" ry="10" fill="#f4f6fb" />
    <ellipse cx="70" cy="56" rx="16" ry="10" fill="#f4f6fb" />
    {rays(50, 50, 10, 30, 40, '#e0b43a', 0.8)}
    <circle cx="50" cy="48" r="7" fill="#f4d0b2" />
    <path d="M40 58q10 -6 20 0l4 20H36Z" fill="#f4f1ea" stroke="#9a9484" strokeWidth="0.6" />
    <path d="M38 62L20 50L34 72Z" fill="#fbfbfd" stroke="#9a9484" strokeWidth="0.6" />
    <path d="M62 62L80 50L66 72Z" fill="#fbfbfd" stroke="#9a9484" strokeWidth="0.6" />
    <path d="M56 62L84 70" stroke="#e0b43a" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M84 66l8 2v8l-8 2Z" fill="#e0b43a" />
    <rect x="82" y="68" width="10" height="12" fill="#f4f1ea" stroke="#b8323a" strokeWidth="0.6" />
    <path d="M84 70h6v3h-6ZM84 75h6v3h-6Z" fill="#b8323a" />
    <path d="M0 128L30 112L70 126L100 114V165H0Z" fill="#7a8aa8" />
    {[24, 50, 76].map((x, i) => <g key={i}><rect x={x - 9} y="132" width="18" height="14" fill="#8a8070" stroke="#4a4438" strokeWidth="0.6" /><path d={'M' + (x - 11) + ' 132h22'} stroke="#4a4438" strokeWidth="1.2" />{person(x, 124 - (i === 1 ? 4 : 0), 0.75, '#d8c8b0', { skin: '#f0d0b4', arms: 'M-5 8L-9 -2 M5 8L9 -2' })}</g>)}
  </g>
) };
// XXI Мир
M[21] = { tex: 'velvet', bg: '#1d2a3a', draw: () => (
  <g>
    {range(18).map((i) => star(5 + ((i * 43) % 90), 18 + ((i * 31) % 130), 1.2, '#f1dc8a', i))}
    <ellipse cx="50" cy="88" rx="30" ry="52" fill="none" stroke="#4f8a3a" strokeWidth="6" />
    <ellipse cx="50" cy="88" rx="30" ry="52" fill="none" stroke="#7ab648" strokeWidth="1" strokeDasharray="1.5 3" />
    {[[50, 32], [20, 88], [80, 88], [50, 144]].map(([x, y], i) => <rect key={i} x={x - 5} y={y - 3} width="10" height="6" rx="2" fill="#b8323a" transform={'rotate(' + (i % 2 ? 70 : 0) + ' ' + x + ' ' + y + ')'} />)}
    {person(50, 70, 1.3, '#b58ad8', { skin: '#f4d0b2', hair: '#5a3a1a', arms: 'M-7 8L-18 0 M7 10L18 20' })}
    <path d="M42 96l-8 22M56 96l4 22" stroke="#f4d0b2" strokeWidth="3" strokeLinecap="round" />
    <path d="M38 80q12 30 26 6q-4 26 -18 30q-12 -6 -8 -36Z" fill="#7a5ab8" opacity="0.8" />
    <path d="M32 70l-4 -8M68 90l6 6" stroke="#f1dc8a" strokeWidth="1.6" strokeLinecap="round" />
    {[[12, 26, '#f4d0b2'], [88, 26, '#e0b43a'], [12, 146, '#8a6a3a'], [88, 146, '#c9a070']].map(([x, y, c], i) => <g key={'h' + i}><circle cx={x} cy={y} r="6" fill={c} /><path d={'M' + (x - 9) + ' ' + (y + 12) + 'q9 -8 18 0Z'} fill={i === 1 ? '#d8902e' : '#6a6a78'} /></g>)}
  </g>
) };

// ---------- младшие арканы: раскладки ----------
const AREA = { top: 34, bottom: 136 };
function pipPositions(n) {
  const col = (xs, ys) => ys.flatMap((y) => xs.map((x) => [x, y]));
  switch (n) {
    case 1: return [[50, 85]];
    case 2: return [[50, 56], [50, 114]];
    case 3: return [[50, 54], [32, 112], [68, 112]];
    case 4: return col([33, 67], [56, 114]);
    case 5: return [...col([33, 67], [56, 114]), [50, 85]];
    case 6: return col([33, 67], [54, 85, 116]);
    case 7: return [[50, 46], ...col([33, 67], [76, 104, 130])];
    case 8: return col([33, 67], [46, 72, 98, 124]);
    case 9: return [...col([33, 67], [46, 72, 98, 124]), [50, 85]];
    default: return [...col([33, 67], [44, 68, 92, 116]), [50, 56], [50, 104]];
  }
}
function pipScale(n) { return n === 1 ? 1.7 : n <= 3 ? 1.05 : n <= 6 ? 0.9 : 0.76; }

// Мотивы рангов — уникальные детали для каждой масти и числа
function rankMotif(suit, n, p, dark) {
  const line = dark ? 'rgba(255,255,255,0.35)' : 'rgba(60,40,20,0.3)';
  const k = suit + n;
  if (suit === 'wands') {
    const flame = (x, y, s) => <path key={'fl' + x + y} d={'M' + x + ' ' + (y + 6 * s) + 'q' + (-5 * s) + ' ' + (-4 * s) + ' 0 ' + (-12 * s) + 'q' + (1 * s) + ' ' + (4 * s) + ' ' + (3 * s) + ' ' + (5 * s) + 'q' + (3 * s) + ' ' + (-3 * s) + ' ' + (1 * s) + ' ' + (-7 * s) + 'q' + (5 * s) + ' ' + (6 * s) + ' ' + (-4 * s) + ' ' + (14 * s) + 'Z'} fill="#ff8a2a" stroke="#c8401a" strokeWidth="0.5" />;
    switch (n) {
      case 1: return <g>{rays(50, 85, 16, 32, 40, '#e07a2a', 1)}{flame(50, 36, 1.2)}</g>;
      case 2: return <g><circle cx="50" cy="85" r="26" fill="none" stroke={line} strokeWidth="0.6" strokeDasharray="2 2" /><path d="M10 140h80" stroke="#b5733a" strokeWidth="1" /></g>;
      case 3: return <g><path d="M0 128q25 -10 50 0t50 0v37H0Z" fill="#e0a45a" opacity="0.45" /><path d="M70 122l8 -6l8 6" stroke="#8a4a1a" strokeWidth="1" fill="none" /></g>;
      case 4: return <g><path d="M12 40h76" stroke="#5e9a3a" strokeWidth="1.2" />{[18, 30, 42, 54, 66, 78].map((x, i) => <path key={i} d={'M' + x + ' 40q3 6 0 12q-3 -6 0 -12Z'} fill={i % 2 ? '#e8c04a' : '#7ab648'} />)}</g>;
      case 5: return <g>{[20, 80].map((x) => flame(x, 140, 0.8))}</g>;
      case 6: return <g><path d="M50 30l3 6l6 1l-4.5 4l1 6l-5.5 -3l-5.5 3l1 -6l-4.5 -4l6 -1Z" fill="#f1c94a" stroke="#8a6410" strokeWidth="0.5" /></g>;
      case 7: return <g><path d="M0 140L20 132L40 140L60 132L80 140L100 134V165H0Z" fill="#a8642e" opacity="0.5" /></g>;
      case 8: return <g>{[40, 70, 100, 126].map((y, i) => <path key={i} d={'M8 ' + y + 'h10m64 0h10'} stroke="#e07a2a" strokeWidth="1" opacity="0.7" />)}</g>;
      case 9: return <g><rect x="8" y="34" width="6" height="106" fill="#8a5a2b" opacity="0.6" />{[50, 80, 110].map((y) => <path key={y} d={'M8 ' + y + 'h6'} stroke="#4a2c12" strokeWidth="0.6" />)}</g>;
      default: return <g>{flame(50, 146, 1)}<circle cx="50" cy="85" r="46" fill="none" stroke="#e07a2a" strokeWidth="0.5" opacity="0.5" /></g>;
    }
  }
  if (suit === 'cups') {
    const wave = (y, c, o = 0.7) => <path key={'w' + y} d={'M0 ' + y + 'q12 -5 25 0t25 0t25 0t25 0'} stroke={c} strokeWidth="1.2" fill="none" opacity={o} />;
    switch (n) {
      case 1: return <g>{rays(50, 85, 12, 32, 40, '#6fc3e0', 1)}<path d="M50 34q-4 6 0 9q4 -3 0 -9Z" fill="#6fc3e0" />{wave(136, '#3f8fc4')}</g>;
      case 2: return <g><path d="M50 76c-2 -4 -7 -3 -6 1c1 2 4 4 6 6c2 -2 5 -4 6 -6c1 -4 -4 -5 -6 -1Z" fill="#e0607a" />{wave(140, '#3f8fc4')}</g>;
      case 3: return <g>{[[24, 40], [76, 40], [50, 140]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill="#e0607a" opacity="0.8" />)}{wave(146, '#3f8fc4')}</g>;
      case 4: return <g><path d="M86 150V96" stroke="#5a3a1a" strokeWidth="2" /><circle cx="86" cy="92" r="9" fill="#4f8a3a" opacity="0.8" /></g>;
      case 5: return <g><path d="M50 140v12" stroke="#3f8fc4" strokeWidth="2" opacity="0.6" />{wave(146, '#2a6fa8', 0.5)}</g>;
      case 6: return <g>{[[20, 40], [80, 40], [14, 140], [86, 140]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.4" fill="#f2a0c0" />)}<path d="M50 140v8" stroke="#4f8a3a" strokeWidth="1" /></g>;
      case 7: return <g>{[[22, 40, '#c9a0f0'], [50, 34, '#f1dc8a'], [78, 40, '#8fd8f4']].map(([x, y, c], i) => <circle key={i} cx={x} cy={y} r="5" fill={c} opacity="0.55" />)}</g>;
      case 8: return <g>{crescent(84, 30, 7, dark ? '#f3ecc0' : '#8a8060')}{wave(146, '#3f8fc4')}</g>;
      case 9: return <g><path d="M10 140q40 -8 80 0v25H10Z" fill="#c9a032" opacity="0.25" />{wave(150, '#3f8fc4')}</g>;
      default: return <g><path d="M18 38a32 26 0 0 1 64 0" stroke="#e0607a" strokeWidth="4" fill="none" opacity="0.35" /><path d="M18 38a32 26 0 0 1 64 0" stroke="#f2c14e" strokeWidth="2" fill="none" opacity="0.6" transform="translate(0 4)" />{wave(146, '#3f8fc4')}</g>;
    }
  }
  if (suit === 'swords') {
    switch (n) {
      case 1: return <g>{rays(50, 85, 12, 34, 42, '#9fb0c4', 1)}<path d="M50 28l4 6h-8Z" fill="#f1c94a" /></g>;
      case 2: return <g>{crescent(50, 85, 12, dark ? '#e8e4c8' : '#6a7484')}<path d="M20 146h60" stroke={line} strokeWidth="0.8" /></g>;
      case 3: return <g><path d="M50 78c-3 -6 -11 -4 -9 2c1 3 6 7 9 10c3 -3 8 -7 9 -10c2 -6 -6 -8 -9 -2Z" fill="#b8323a" opacity="0.85" /><path d="M10 40q20 -6 30 2M60 36q16 -6 30 2" stroke="#8a96a6" strokeWidth="2" fill="none" opacity="0.6" /></g>;
      case 4: return <g><rect x="22" y="140" width="56" height="8" fill="#7a8090" opacity="0.6" /><rect x="28" y="148" width="44" height="6" fill="#6a7080" opacity="0.6" /></g>;
      case 5: return <g><path d="M10 34q20 -8 36 0q10 -8 26 -2q14 -4 20 4q-20 6 -40 2q-24 4 -42 -4Z" fill="#7a8696" opacity="0.55" /></g>;
      case 6: return <g><path d="M14 146q10 -6 20 0t20 0" stroke="#5f8fb8" strokeWidth="1.2" fill="none" /><path d="M70 140l10 -6l8 6l-8 3Z" fill="#6a5a48" /></g>;
      case 7: return <g>{[30, 60, 90, 120].map((y) => <path key={y} d={'M86 ' + y + 'l6 -4'} stroke="#8a96a6" strokeWidth="1" strokeDasharray="2 1" />)}</g>;
      case 8: return <g>{range(7).map((i) => <line key={i} x1={20 + i * 10} y1="36" x2={20 + i * 10} y2="140" stroke="#8a96a6" strokeWidth="0.5" opacity="0.45" />)}{range(4).map((i) => <line key={'h' + i} x1="16" y1={50 + i * 26} x2="84" y2={50 + i * 26} stroke="#8a96a6" strokeWidth="0.5" opacity="0.45" />)}</g>;
      case 9: return <g><rect x="10" y="34" width="80" height="108" fill="none" stroke="#5a6474" strokeWidth="0" />{range(5).map((i) => <path key={i} d={'M14 ' + (40 + i * 6) + 'h72'} stroke="#3a4250" strokeWidth="0.8" opacity={dark ? 0.5 : 0.25} />)}</g>;
      default: return <g><path d="M0 146L30 136L60 146L100 138V165H0Z" fill="#6a7484" opacity="0.4" /><circle cx="80" cy="32" r="6" fill="#f2c14e" opacity="0.8" /></g>;
    }
  }
  // pentacles
  const leaf = (x, y, c = '#6aa04a') => <path key={'l' + x + y} d={'M' + x + ' ' + y + 'q6 -8 12 0q-6 8 -12 0Z'} fill={c} />;
  switch (n) {
    case 1: return <g>{rays(50, 85, 12, 32, 40, '#b8a040', 1)}<path d="M50 150V128" stroke="#4f7a34" strokeWidth="1.6" />{leaf(36, 136)}{leaf(52, 132, '#7ab648')}</g>;
    case 2: return <g><path d="M50 60c10 10 14 26 8 40c-4 10 -6 16 -16 18c8 -10 4 -20 0 -30c-4 -10 0 -22 8 -28Z" fill="none" stroke="#b8a040" strokeWidth="1.4" /></g>;
    case 3: return <g><path d="M20 30h60v10H20Z" fill="#9a8a70" opacity="0.6" /><path d="M30 30v10M50 30v10M70 30v10" stroke="#5a5040" strokeWidth="0.6" /></g>;
    case 4: return <g><rect x="14" y="140" width="72" height="10" fill="#7a6a50" opacity="0.45" /><path d="M14 140h72" stroke="#4a4030" strokeWidth="0.8" /></g>;
    case 5: return <g><path d="M70 30h20v26l-10 6l-10 -6Z" fill="#3b5fa8" opacity="0.7" stroke="#c9a032" strokeWidth="0.8" />{star(80, 42, 4, '#f1dc8a')}</g>;
    case 6: return <g><path d="M50 146v-12" stroke="#c9a032" strokeWidth="1.4" /><path d="M40 134h20l-4 6H44Z" fill="#c9a032" /></g>;
    case 7: return <g>{[22, 36, 64, 78].map((x, i) => <path key={i} d={'M' + x + ' 150v-14m0 6l-4 -4m4 2l4 -5'} stroke="#5e9a3a" strokeWidth="1" fill="none" />)}</g>;
    case 8: return <g><circle cx="80" cy="146" r="7" fill="none" stroke="#8a8a92" strokeWidth="2" /><path d="M80 139v14M73 146h14" stroke="#8a8a92" strokeWidth="1" /></g>;
    case 9: return <g><path d="M14 150V90" stroke="#5a3a1a" strokeWidth="2" /><circle cx="14" cy="84" r="10" fill="#4f8a3a" opacity="0.85" /><path d="M80 130q8 -6 10 4q-6 8 -10 -4Z" fill="#7a5aa8" /><circle cx="86" cy="132" r="1.5" fill="#f1dc8a" /></g>;
    default: return <g><path d="M18 146V80h20v-14h24v14h20v66" fill="none" stroke="#7a6a50" strokeWidth="2" opacity="0.6" /><path d="M50 30l8 8h-16Z" fill="#b8323a" opacity="0.7" /></g>;
  }
}

// Придворные карты
function courtScene(suit, rank, p, dark) {
  const cloth = { wands: '#d4561a', cups: '#2d7fc4', swords: '#7d8a9a', pentacles: '#4f7a34' }[suit];
  const accent = { wands: '#f2c14e', cups: '#9fe3f2', swords: '#e6edf3', pentacles: '#d9b64a' }[suit];
  const ground = { wands: '#c8703a', cups: '#3f8fc4', swords: '#8a96a6', pentacles: '#7a9a4a' }[suit];
  const skyBit = suit === 'wands' ? sun(80, 36, 7, '#ffd23f', '#e0901a')
    : suit === 'cups' ? <path d="M0 40q12 -4 25 0t25 0t25 0t25 0" stroke="#6fc3e0" strokeWidth="1.2" fill="none" opacity="0.7" />
    : suit === 'swords' ? <g><path d="M8 34q12 -8 24 -2q8 -8 20 -2q-6 8 -20 8q-14 2 -24 -4Z" fill="#b8c2ce" opacity="0.8" />{crescent(82, 34, 6, dark ? '#e8e4c8' : '#6a7484')}</g>
    : <g><path d="M0 120L24 100L48 118L74 98L100 116" stroke="#6a8a4a" strokeWidth="1" fill="none" opacity="0" /></g>;
  const emblem = suitSymbol(suit, 0, 0, 0.55, p, 'e');
  let figure;
  if (rank === 10) { // Паж
    figure = (<g>
      {person(44, 70, 1.35, cloth, { skin: '#f4d0b2', hair: '#6b4420', arms: 'M7 9L18 -4' })}
      <path d="M36 64l8 -8l8 8l-2 2l-6 -4l-6 4Z" fill={accent} />
      <path d="M38 98l-2 22M50 98l4 22" stroke="#5a3a2a" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(66 54)">{emblem}</g>
    </g>);
  } else if (rank === 11) { // Рыцарь
    figure = (<g>
      <g transform="translate(50 116)">
        <ellipse rx="26" ry="12" fill={suit === 'swords' ? '#e8e4dc' : '#7a5232'} stroke="#3a2a1a" strokeWidth="0.7" />
        <path d="M20 -6q10 -10 12 -20q-8 2 -14 12Z" fill={suit === 'swords' ? '#e8e4dc' : '#7a5232'} stroke="#3a2a1a" strokeWidth="0.7" />
        <path d="M30 -24l6 -4l-2 8Z" fill={suit === 'swords' ? '#d8d4cc' : '#6a4528'} />
        <path d="M-24 4q-8 8 -4 16" stroke={suit === 'swords' ? '#c8c4bc' : '#4a3018'} strokeWidth="2.5" fill="none" />
        <path d="M-16 10v18M-6 12v16M8 12v16M18 10v18" stroke={suit === 'swords' ? '#d8d4cc' : '#6a4528'} strokeWidth="3.2" strokeLinecap="round" />
      </g>
      {person(46, 78, 1.2, cloth, { skin: '#f4d0b2', arms: 'M7 9L18 0' })}
      <path d="M38 72q8 -8 16 0l-1 4h-14Z" fill="#b8c0cc" stroke="#4b5868" strokeWidth="0.6" />
      <path d="M46 64q2 -8 8 -6" stroke={accent} strokeWidth="2" fill="none" />
      <g transform="translate(70 66) rotate(20)">{emblem}</g>
    </g>);
  } else if (rank === 12) { // Королева
    figure = (<g>
      <path d="M26 140V96q0 -10 24 -10t24 10v44Z" fill={accent} stroke="#6b5424" strokeWidth="0.7" opacity="0.9" />
      <path d="M30 92h40" stroke="#6b5424" strokeWidth="1" />
      {person(50, 70, 1.4, cloth, { skin: '#f4d0b2', hair: '#3a2416' })}
      <path d="M40 62l3 -8l7 5l7 -5l3 8Z" fill="#f1c94a" stroke="#8a6410" strokeWidth="0.5" />
      <path d="M40 80q-4 30 0 50h20q4 -20 0 -50Z" fill={cloth} opacity="0.95" />
      <g transform="translate(72 100)">{emblem}</g>
      {suit === 'cups' && <path d="M22 140q10 -6 18 0" stroke="#9fe3f2" strokeWidth="1" fill="none" />}
    </g>);
  } else { // Король
    figure = (<g>
      <rect x="26" y="92" width="48" height="48" fill={accent} stroke="#6b5424" strokeWidth="0.7" opacity="0.9" />
      <rect x="22" y="86" width="8" height="54" fill="#8a6a3a" /><rect x="70" y="86" width="8" height="54" fill="#8a6a3a" />
      <circle cx="26" cy="84" r="4" fill="#c9a032" /><circle cx="74" cy="84" r="4" fill="#c9a032" />
      {person(50, 66, 1.45, cloth, { skin: '#f4d0b2', hair: '#4a2c17' })}
      <path d="M43 82q7 12 14 0l1 8q-8 8 -16 0Z" fill="#d8d0c0" />
      <path d="M39 58l3 -9l8 6l8 -6l3 9Z" fill="#f1c94a" stroke="#8a6410" strokeWidth="0.5" />
      <rect x="40" y="57" width="20" height="3" fill="#b8323a" />
      <path d="M36 80q-4 30 0 50h28q4 -20 0 -50Z" fill={cloth} />
      <g transform="translate(80 104)">{emblem}</g>
    </g>);
  }
  return (
    <g>
      {skyBit}
      <path d="M0 140h100v25H0Z" fill={ground} opacity="0.55" />
      {figure}
    </g>
  );
}

function hash(str) { let h = 0; for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }

export function cardTexture(card) {
  if (card.arcana === 'major') return M[Number(card.id.split('-')[1])].tex;
  const i = Number(card.id.split('-')[1]);
  const off = { wands: 0, cups: 1, swords: 2, pentacles: 0 }[card.suit] || 0;
  return TEXTURES[(i + off) % 3];
}

export default function CardArt({ card }) {
  const uid = 'a' + card.id.replace('-', '') + 'x';
  const tex = cardTexture(card);
  const dark = tex === 'velvet';
  let scene, accent, bg;
  if (card.arcana === 'major') {
    const m = M[Number(card.id.split('-')[1])];
    accent = '#8a6a2a';
    bg = m.bg;
    scene = (
      <g>
        {m.sky && <rect width="100" height="165" fill={m.sky[0]} />}
        {m.sky && <rect y="80" width="100" height="85" fill={m.sky[1]} opacity="0.55" />}
        {m.draw()}
      </g>
    );
  } else {
    const p = SUIT_PAL[card.suit];
    const rank = Number(card.id.split('-')[1]);
    accent = p.ink;
    scene = rank >= 10 ? courtScene(card.suit, rank, p, dark) : (
      <g>
        {rankMotif(card.suit, rank + 1, p, dark)}
        {pipPositions(rank + 1).map(([x, y], i) => {
          const n = rank + 1;
          const rot = card.suit === 'swords' && n > 1 ? (i % 2 ? 18 : -18) : card.suit === 'wands' && n > 1 ? (i % 2 ? 24 : -24) : 0;
          return suitSymbol(card.suit, x, y, pipScale(n), p, 'p' + i, rot);
        })}
      </g>
    );
  }
  if (!bg) bg = dark ? '#23203f' : tex === 'parchment' ? '#ecdcb6' : '#f6efdc';
  if (card.arcana !== 'major' && dark) {
    bg = { wands: '#3a1d1a', cups: '#102a44', swords: '#1f2633', pentacles: '#1a2c1e' }[card.suit];
  }
  const labelColor = dark ? '#f1dc8a' : accent;
  return (
    <svg className="card-art" viewBox="0 0 100 165" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <Defs uid={uid} tex={tex} dark={dark} />
      <Texture uid={uid} tex={tex} bg={bg} />
      <g clipPath={undefined}>{scene}</g>
      {dark && card.arcana !== 'major' && <rect width="100" height="165" fill="#000" opacity="0" />}
      <Frame tex={tex} accent={accent} />
      <rect x="8" y="8" width="84" height="15" rx="2" fill={dark ? 'rgba(10,8,24,0.55)' : 'rgba(255,250,236,0.7)'} />
      <rect x="8" y="142" width="84" height="15" rx="2" fill={dark ? 'rgba(10,8,24,0.6)' : 'rgba(255,250,236,0.78)'} />
      <text data-lbl="top" x="50" y="19.5" textAnchor="middle" fontSize="9" fontFamily="Georgia, 'Times New Roman', serif" fill={labelColor}>{card.label}</text>
    </svg>
  );
}
