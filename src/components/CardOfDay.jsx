import { useState } from 'react';
import CardArt, { cardTexture } from './CardArt.jsx';
import { toneMeaning } from '../data/tones.js';
import { playCardFlip } from '../lib/sound.js';

export default function CardOfDay({ drawn, tone, soundEnabled, onRedraw }) {
  const [revealed, setRevealed] = useState(true);
  const [collapsed, setCollapsed] = useState(false);

  if (!drawn) return null;
  const { card, reversed } = drawn;
  const tex = ' tex-' + cardTexture(card);

  function toggleReveal() {
    playCardFlip(soundEnabled);
    setRevealed((v) => !v);
  }

  function handleRedraw() {
    playCardFlip(soundEnabled);
    setRevealed(true);
    onRedraw();
  }

  return (
    <section className="panel day-card-panel" aria-labelledby="day-card-title">
      <div className="day-card-head">
        <div>
          <p className="day-card-kicker">✦ Карта этого визита · прогноз на сутки ✦</p>
          <h2 id="day-card-title">Карта дня</h2>
        </div>
        <button
          type="button"
          className="mini-btn"
          onClick={() => setCollapsed((c) => !c)}
          aria-expanded={!collapsed}
        >
          {collapsed ? 'Развернуть' : 'Свернуть'}
        </button>
      </div>

      {!collapsed && (
        <div className="day-card-body">
          <button
            type="button"
            className={'tarot-card day-card-mini' + (revealed ? ' is-revealed' : '')}
            onClick={toggleReveal}
            aria-label={revealed ? 'Карта дня: ' + card.name : 'Открыть карту дня'}
          >
            <span className="card-inner">
              <span className="card-face card-back" aria-hidden="true">
                <span className="back-ornament">☾</span>
                <span className="back-hint">Карта дня</span>
              </span>
              <span
                className={'card-face card-front suit-' + (card.suit || 'major') + tex + (reversed ? ' is-reversed' : '')}
                aria-hidden="true"
              >
                <CardArt card={card} />
                <span className="front-content">
                  <span className="front-label" />
                  <span className="front-spacer" />
                  <span className="front-name">{card.name}</span>
                </span>
              </span>
            </span>
          </button>

          <div className="day-card-text">
            <h3>
              {card.name}
              {reversed && <span className="badge">перевёрнутая</span>}
            </h3>
            <p className="day-card-forecast">
              {toneMeaning(card, reversed, tone)}
            </p>
            <p className="day-card-tip">
              На ближайшие сутки держите этот образ рядом: он подскажет, где стоит замедлиться, а где — смело шагнуть вперёд.
            </p>
            <button type="button" className="link-btn" onClick={handleRedraw}>
              Вытянуть другую карту дня
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
