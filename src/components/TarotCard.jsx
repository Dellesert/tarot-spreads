import RuneGlyph, { SuitIcon } from './RuneGlyph.jsx';

export default function TarotCard({ drawn, position, index, revealed, onReveal, mode }) {
  const { card, reversed } = drawn;
  const isRune = mode === 'runes';
  const noun = isRune ? 'руну' : 'карту';
  return (
    <div className="card-slot">
      <p className="position-title">
        <span className="position-num">{index + 1}</span> {position.title}
      </p>
      <button
        type="button"
        className={'tarot-card' + (isRune ? ' rune-tile' : '') + (revealed ? ' is-revealed' : '')}
        onClick={onReveal}
        aria-label={
          revealed
            ? position.title + ': ' + card.name + (reversed ? ', перевёрнутая' : '')
            : 'Открыть ' + noun + ': ' + position.title
        }
        aria-pressed={revealed}
      >
        <span className="card-inner">
          <span className={'card-face card-back' + (isRune ? ' rune-back' : '')} aria-hidden="true">
            <span className="back-ornament">{isRune ? <RuneGlyph glyph="dagaz" className="back-rune" /> : "☾"}</span>
            <span className="back-hint">Нажмите</span>
          </span>
          <span
            className={
              'card-face card-front ' +
              (isRune ? 'rune-front' : 'suit-' + (card.suit || 'major')) +
              (reversed ? ' is-reversed' : '')
            }
            aria-hidden="true"
          >
            <span className="front-content">
              <span className="front-label">{card.label}</span>
              {isRune ? (
                <RuneGlyph glyph={card.glyph} className="front-rune" />
              ) : (
                <SuitIcon suit={card.suit} className="front-symbol" />
              )}
              <span className="front-name">{card.name}</span>
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}
