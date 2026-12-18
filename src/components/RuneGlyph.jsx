// Руны Старшего Футарка, нарисованные SVG-линиями (без шрифтов и картинок).
export const RUNE_PATHS = {
  fehu: 'M14 4V60 M14 16L28 8 M14 30L28 22',
  uruz: 'M12 60V6 L28 22V60',
  thurisaz: 'M14 4V60 M14 20L28 32L14 44',
  ansuz: 'M14 4V60 M14 12L28 22 M14 26L28 36',
  raido: 'M12 4V60 M12 4L28 18L12 32 M12 32L28 60',
  kenaz: 'M28 8L12 32L28 56',
  gebo: 'M8 8L32 56 M32 8L8 56',
  wunjo: 'M12 60V4 L28 16L12 30',
  hagalaz: 'M10 4V60 M30 4V60 M10 22L30 42',
  nauthiz: 'M20 4V60 M8 22L32 42',
  isa: 'M20 4V60',
  jera: 'M10 10L22 22L10 34 M30 30L18 42L30 54',
  eihwaz: 'M20 4V60 M20 4L30 12 M20 60L10 52',
  perthro: 'M12 4V60 M12 4L28 16 M12 60L28 48',
  algiz: 'M20 60V8 M20 26L8 10 M20 26L32 10',
  sowilo: 'M28 6L14 24L28 40L14 58',
  tiwaz: 'M20 60V6 M20 6L8 22 M20 6L32 22',
  berkana: 'M12 4V60 M12 4L28 18L12 32 M12 32L28 46L12 60',
  ehwaz: 'M10 60V4 L20 24 L30 4V60',
  mannaz: 'M8 60V4 L32 40 M32 60V4 L8 40',
  laguz: 'M14 4V60 M14 4L28 20',
  ingwaz: 'M20 8L34 32L20 56L6 32Z',
  dagaz: 'M8 6V58 M32 6V58 M8 6L32 58 M32 6L8 58',
  othala: 'M8 60V32L20 10L32 32V60 M8 32L20 52 M32 32L20 52',
};

export function RuneGlyphPaths({ glyph, className }) {
  return (
    <svg className={className} viewBox="0 0 40 64" aria-hidden="true" focusable="false">
      <path d={RUNE_PATHS[glyph] || RUNE_PATHS.isa} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default RuneGlyphPaths;

// Знаки мастей Таро — тоже SVG, чтобы не зависеть от шрифтов с алхимическими символами.
export function SuitIcon({ suit, className }) {
  const common = { className, viewBox: '0 0 40 40', 'aria-hidden': true, focusable: 'false' };
  const st = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (suit) {
    case 'wands':
      return (<svg {...common}><path {...st} d="M12 36L28 4 M24 9l6 1 M22 15l-6-2 M19 25l6 2" /></svg>);
    case 'cups':
      return (<svg {...common}><path {...st} d="M9 7h22c0 11-5 16-11 16S9 18 9 7Z M20 23v9 M12 34h16" /></svg>);
    case 'swords':
      return (<svg {...common}><path {...st} d="M20 3v25 M13 28h14 M20 28v8 M16 36h8" /><path {...st} d="M17 8l3-5 3 5" /></svg>);
    case 'pentacles':
      return (<svg {...common}><circle {...st} cx="20" cy="20" r="16" /><path {...st} d="M20 8l3.5 8.6 9.2.4-7.2 5.8 2.5 8.9-8-5.1-8 5.1 2.5-8.9-7.2-5.8 9.2-.4Z" strokeWidth="1.8" /></svg>);
    default:
      return (<svg {...common}><path d="M20 3l3.8 12.2L36 19l-12.2 3.8L20 35l-3.8-12.2L4 19l12.2-3.8Z" fill="currentColor" /></svg>);
  }
}
