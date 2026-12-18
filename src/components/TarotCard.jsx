import CardArt, { cardTexture } from './CardArt.jsx';
import RuneStone from './RuneStone.jsx';
import { RuneGlyphPaths } from './RuneGlyph.jsx';

export default function TarotCard({ drawn, position, index, revealed, onReveal, mode }) {
  const { card, reversed } = drawn;
  const isRune = mode === 'runes';
  const noun = isRune ? 'руну' : 'карту';
  const tex = isRune ? '' : ' tex-' + cardTexture(card);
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
            <span className="back-ornament">{isRune ? <RuneGlyphPaths glyph="dagaz" className="back-rune" /> : '☾'}</span>
            <span className="back-hint">Нажмите</span>
          </span>
          <span
            className={'card-face card-front ' + (isRune ? 'rune-front' : 'suit-' + (card.suit || 'major')) + tex + (reversed ? ' is-reversed' : '')}
            aria-hidden="true"
          >
            {isRune ? <RuneStone rune={card} /> : <CardArt card={card} />}
            <span className="front-content">
              <span className="front-label" />
              <span className="front-spacer" />
              <span className="front-name">{card.name}</span>
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}
