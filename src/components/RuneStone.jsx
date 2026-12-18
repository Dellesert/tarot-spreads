// Рунические камни: 24 руны Старшего Футарка, у каждой свой вид камня и форма.
import { RUNE_PATHS } from './RuneGlyph.jsx';

// [форма, материал, цвет основы, цвет тени, цвет резьбы, свечение?]
const STYLES = [
  ['pebble', 'granite', '#9a9590', '#5e5a56', '#f2e6c8'],
  ['slab', 'basalt', '#3a3a40', '#1c1c20', '#e8dcc0'],
  ['oval', 'sandstone', '#d8a870', '#9a6a3a', '#5a2e10'],
  ['round', 'slate', '#5c6b7a', '#303c48', '#dfe8f0'],
  ['hex', 'quartz', '#f0e6f4', '#b8a4c8', '#6a3a8a', true],
  ['pebble', 'obsidian', '#1a1a22', '#050508', '#f1dc8a', true],
  ['slab', 'marble', '#eeece6', '#b0aca4', '#3a3a44'],
  ['oval', 'river', '#8a7a66', '#4e4438', '#f4ead2'],
  ['round', 'moss', '#7a8068', '#454a38', '#e8f0c8'],
  ['hex', 'jasper', '#a8402e', '#5e2016', '#f6dcae'],
  ['pebble', 'lapis', '#27458e', '#12224e', '#f1dc8a', true],
  ['slab', 'amber', '#d88a2a', '#8a4e10', '#4a2408', true],
  ['oval', 'granite', '#b0a8a0', '#6a625c', '#3a2a1a'],
  ['round', 'sandstone', '#c89868', '#8a5e34', '#4a2810'],
  ['hex', 'slate', '#4a5a6a', '#26323e', '#cfe0ee'],
  ['pebble', 'basalt', '#44444a', '#202024', '#ffb85a', true],
  ['slab', 'quartz', '#e8f0f4', '#a0b4c0', '#2a4a6a'],
  ['oval', 'marble', '#e4dcd0', '#a89c8c', '#6a2a2a'],
  ['round', 'obsidian', '#22222a', '#08080c', '#9fe3f2', true],
  ['hex', 'river', '#9a8a72', '#564a3a', '#fff2d0'],
  ['pebble', 'lapis', '#3458a8', '#1a2e64', '#e8f0ff'],
  ['slab', 'jasper', '#8e3a2c', '#4e1c14', '#f2d8a0'],
  ['oval', 'amber', '#e0a040', '#94601a', '#4a2a08'],
  ['round', 'moss', '#6a7858', '#3a4430', '#f0e6b0'],
];

const SHAPES = {
  pebble: 'M50 14C74 12 90 34 88 78C86 122 72 150 50 152C26 152 12 124 12 80C12 36 28 16 50 14Z',
  slab: 'M22 16L76 12L86 30L84 134L72 152L24 150L14 132L16 32Z',
  oval: 'M50 12C76 12 88 42 88 82C88 124 74 154 50 154C26 154 12 124 12 82C12 42 24 12 50 12Z',
  round: 'M50 14C72 14 86 36 86 82C86 128 72 152 50 152C28 152 14 128 14 82C14 36 28 14 50 14Z',
  hex: 'M50 10L84 32L86 128L50 156L16 128L18 32Z',
};

export function runeStyle(rune) {
  const i = Number(rune.id.split('-')[1]) || 0;
  return STYLES[i % STYLES.length];
}

export default function RuneStone({ rune }) {
  const i = Number(rune.id.split('-')[1]) || 0;
  const [shape, material, base, shade, carve, glow] = STYLES[i % STYLES.length];
  const uid = 'rs' + i;
  const d = SHAPES[shape];
  return (
    <svg className="card-art rune-stone" viewBox="0 0 100 165" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={uid + 'c'}><path d={d} /></clipPath>
        <radialGradient id={uid + 'g'} cx="36%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={material === 'obsidian' ? 0.35 : 0.45} />
          <stop offset="55%" stopColor={base} stopOpacity="0" />
          <stop offset="100%" stopColor={shade} stopOpacity="0.85" />
        </radialGradient>
        <filter id={uid + 'n'} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={material === 'sandstone' ? '0.5' : '0.9'} numOctaves="3" seed={i + 1} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <linearGradient id={uid + 'bg'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2b2140" />
          <stop offset="100%" stopColor="#140f22" />
        </linearGradient>
        {glow && <filter id={uid + 'glow'} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6" /></filter>}
      </defs>
      <rect width="100" height="165" fill={'url(#' + uid + 'bg)'} />
      <rect width="100" height="165" fill="#000" opacity="0" />
      {/* ткань под камнем */}
      <g opacity="0.18" stroke="#e6c27a" strokeWidth="0.4">
        {Array.from({ length: 9 }, (_, k) => <path key={k} d={'M0 ' + (18 * k + 6) + 'q25 6 50 0t50 0'} fill="none" />)}
      </g>
      <g transform="translate(7 4) scale(0.86)">
      <ellipse cx="52" cy="141" rx="34" ry="5" fill="#000" opacity="0.45" />
      <path d={d} fill={base} />
      <g clipPath={'url(#' + uid + 'c)'}>
        <rect width="100" height="165" fill={'url(#' + uid + 'g)'} />
        {material === 'granite' && (
          <g>{Array.from({ length: 26 }, (_, k) => <circle key={k} cx={14 + ((k * 29) % 72)} cy={16 + ((k * 47) % 132)} r={0.8 + (k % 3) * 0.5} fill={k % 2 ? shade : '#e8e2da'} opacity="0.55" />)}</g>
        )}
        {material === 'marble' && (
          <g fill="none" stroke={shade} strokeWidth="0.9" opacity="0.6">
            <path d="M10 40q20 10 30 30t40 20" /><path d="M20 120q20 -10 30 -30t40 -30" /><path d="M14 80q30 4 60 -10" strokeWidth="0.5" />
          </g>
        )}
        {material === 'slate' && (
          <g stroke={shade} strokeWidth="0.6" opacity="0.55">{Array.from({ length: 12 }, (_, k) => <path key={k} d={'M8 ' + (16 + k * 12) + 'l84 ' + (k % 2 ? 4 : -3)} />)}</g>
        )}
        {material === 'sandstone' && (
          <g stroke={shade} strokeWidth="1.2" opacity="0.35" fill="none">{Array.from({ length: 6 }, (_, k) => <path key={k} d={'M8 ' + (24 + k * 22) + 'q40 ' + (k % 2 ? 8 : -8) + ' 84 0'} />)}</g>
        )}
        {material === 'moss' && (
          <g fill="#3f6a2e" opacity="0.55">{[[24, 30, 9], [74, 44, 7], [20, 120, 10], [70, 134, 8], [80, 100, 5], [30, 70, 4]].map(([x, y, r], k) => <ellipse key={k} cx={x} cy={y} rx={r} ry={r * 0.6} />)}</g>
        )}
        {material === 'lapis' && (
          <g>{Array.from({ length: 14 }, (_, k) => <circle key={k} cx={16 + ((k * 23) % 68)} cy={20 + ((k * 37) % 124)} r="0.9" fill="#f1dc8a" opacity="0.8" />)}<path d="M12 100q30 -20 76 -6" stroke="#dfe6f4" strokeWidth="1.4" fill="none" opacity="0.35" /></g>
        )}
        {material === 'jasper' && (
          <g fill="none" stroke="#e8b48a" strokeWidth="1" opacity="0.4"><path d="M14 60q30 14 70 -6" /><path d="M16 110q40 -16 70 4" /></g>
        )}
        {material === 'amber' && (
          <g><ellipse cx="36" cy="40" rx="8" ry="4" fill="#fff2c0" opacity="0.45" transform="rotate(-30 36 40)" /><circle cx="70" cy="120" r="2" fill="#7a3e08" opacity="0.5" /><circle cx="30" cy="112" r="1.4" fill="#7a3e08" opacity="0.5" /></g>
        )}
        {material === 'quartz' && (
          <g stroke="#ffffff" strokeWidth="0.8" opacity="0.7"><path d="M24 40l14 20l-6 24" fill="none" /><path d="M70 60l-8 30l10 22" fill="none" /></g>
        )}
        {material === 'obsidian' && <path d="M26 30q-8 30 0 60" stroke="#ffffff" strokeWidth="3" opacity="0.18" fill="none" strokeLinecap="round" />}
        {material === 'river' && <ellipse cx="38" cy="36" rx="12" ry="6" fill="#ffffff" opacity="0.18" transform="rotate(-25 38 36)" />}
        {material === 'basalt' && <g fill={shade} opacity="0.5">{Array.from({ length: 10 }, (_, k) => <circle key={k} cx={18 + ((k * 31) % 64)} cy={20 + ((k * 53) % 120)} r="1.6" />)}</g>}
        <rect width="100" height="165" filter={'url(#' + uid + 'n)'} opacity="0.22" style={{ mixBlendMode: 'overlay' }} />
        {/* сколы по краю */}
        <path d={d} fill="none" stroke={shade} strokeWidth="3" opacity="0.6" />
      </g>
      <path d={d} fill="none" stroke={shade} strokeWidth="1.2" />
      <g transform="translate(29 48) scale(1.05)">
        {glow && <path d={RUNE_PATHS[rune.glyph] || RUNE_PATHS.isa} fill="none" stroke={carve} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" filter={'url(#' + uid + 'glow)'} />}
        <path d={RUNE_PATHS[rune.glyph] || RUNE_PATHS.isa} fill="none" stroke={shade} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.45" transform="translate(0.8 1)" />
        <path d={RUNE_PATHS[rune.glyph] || RUNE_PATHS.isa} fill="none" stroke={carve} strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      </g>
    </svg>
  );
}
