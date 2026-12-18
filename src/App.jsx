import { useEffect, useRef, useState } from 'react';
import { cards } from './data/cards.js';
import { runes } from './data/runes.js';
import { tarotSpreads, runeSpreads } from './data/spreads.js';
import { tones, toneMeaning, tonePosition } from './data/tones.js';
import { drawCards } from './lib/deck.js';
import TarotCard from './components/TarotCard.jsx';

const modes = {
  tarot: { title: 'Таро', deck: cards, spreads: tarotSpreads, unit: 'карт' },
  runes: { title: 'Руны', deck: runes, spreads: runeSpreads, unit: 'рун' },
};

export default function App() {
  const [mode, setMode] = useState('tarot');
  const [spreadId, setSpreadId] = useState('three');
  const [tone, setTone] = useState('neutral');
  const [allowReversed, setAllowReversed] = useState(true);
  const [drawn, setDrawn] = useState(null); // null = расклад ещё не сделан
  const [revealed, setRevealed] = useState([]);
  const [readingKey, setReadingKey] = useState(0);
  const resultRef = useRef(null);

  const m = modes[mode];
  const spread = m.spreads.find((s) => s.id === spreadId) || m.spreads[0];
  const isRunes = mode === 'runes';

  function startReading() {
    setDrawn(drawCards(m.deck, spread.positions.length, allowReversed));
    setRevealed(spread.positions.map(() => false));
    setReadingKey((k) => k + 1);
  }

  function chooseSpread(id) {
    setSpreadId(id);
    setDrawn(null);
    setRevealed([]);
  }

  function chooseMode(next) {
    if (next === mode) return;
    setMode(next);
    setDrawn(null);
    setRevealed([]);
  }

  function reset() {
    setDrawn(null);
    setRevealed([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function reveal(i) {
    setRevealed((r) => r.map((v, idx) => (idx === i ? true : v)));
  }

  function revealAll() {
    setRevealed((r) => r.map(() => true));
  }

  useEffect(() => {
    if (drawn && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [readingKey]);

  const allRevealed = drawn && revealed.every(Boolean);

  return (
    <div className="page">
      <header className="hero">
        <p className="hero-kicker">✦ Таро и руны ✦</p>
        <h1>Расклады Таро и рун</h1>
        <p className="hero-sub">
          Загадайте вопрос, выберите {isRunes ? 'расклад и откройте руны' : 'расклад и откройте карты'}.
        </p>
      </header>

      <main>
        <div className="mode-switch" role="tablist" aria-label="Таро или руны">
          {Object.entries(modes).map(([id, mm]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              className={'mode-btn' + (mode === id ? ' is-active' : '')}
              onClick={() => chooseMode(id)}
            >
              {mm.title}
            </button>
          ))}
        </div>

        <section className="panel" aria-labelledby="choose-title">
          <h2 id="choose-title">Выберите расклад</h2>
          <div className="spread-grid" role="radiogroup" aria-label="Расклад">
            {m.spreads.map((s) => (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={s.id === spread.id}
                className={'spread-option' + (s.id === spread.id ? ' is-active' : '')}
                onClick={() => chooseSpread(s.id)}
              >
                <span className="spread-title">{s.title}</span>
                <span className="spread-sub">{s.subtitle}</span>
              </button>
            ))}
          </div>
          <p className="spread-desc">{spread.description}</p>

          <p className="field-label" id="tone-label">Тон предсказания</p>
          <div className="tone-grid" role="radiogroup" aria-labelledby="tone-label">
            {tones.map((t) => (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={tone === t.id}
                className={'tone-option' + (tone === t.id ? ' is-active' : '')}
                onClick={() => setTone(t.id)}
              >
                <span className="tone-title">{t.title}</span>
                <span className="tone-hint">{t.hint}</span>
              </button>
            ))}
          </div>

          <label className="toggle">
            <input
              type="checkbox"
              checked={allowReversed}
              onChange={(e) => setAllowReversed(e.target.checked)}
            />
            <span>{isRunes ? 'Перевёрнутые руны' : 'Перевёрнутые карты'}</span>
          </label>
          {isRunes && allowReversed && (
            <p className="note">
              Некоторые руны симметричны и по традиции не имеют перевёрнутого положения — они всегда
              выпадают прямо.
            </p>
          )}

          <button type="button" className="btn btn-primary" onClick={startReading}>
            {drawn ? 'Перемешать заново' : isRunes ? 'Перемешать и вытянуть руны' : 'Перемешать и вытянуть'}
          </button>
        </section>

        {drawn && (
          <section className="panel result" ref={resultRef} aria-labelledby="result-title">
            <h2 id="result-title">{spread.title}: {spread.subtitle}</h2>
            <div className={'cards-row count-' + drawn.length} key={readingKey}>
              {drawn.map((d, i) => (
                <TarotCard
                  key={d.card.id}
                  drawn={d}
                  position={spread.positions[i]}
                  index={i}
                  revealed={revealed[i]}
                  onReveal={() => reveal(i)}
                  mode={mode}
                />
              ))}
            </div>

            {!allRevealed && (
              <button type="button" className="btn btn-secondary" onClick={revealAll}>
                {isRunes ? 'Открыть все руны' : 'Открыть все карты'}
              </button>
            )}

            <div className="readings" aria-live="polite">
              {drawn.map((d, i) => {
                if (!revealed[i]) return null;
                const pos = tonePosition(d.card, d.reversed, spread.positions[i], tone);
                const fixed = d.card.kind === 'rune' && !d.card.reversible;
                return (
                  <article className="reading" key={d.card.id}>
                    <p className="reading-pos">{spread.positions[i].title}</p>
                    <h3>
                      {d.card.name}
                      {d.reversed && <span className="badge">перевёрнутая</span>}
                      {fixed && <span className="badge badge-fixed">без перевёрнутого положения</span>}
                    </h3>
                    <p className="reading-suit">{d.card.suitName}</p>
                    <p className="reading-meaning">{toneMeaning(d.card, d.reversed, tone)}</p>
                    <p className="reading-position">
                      <strong>В позиции «{spread.positions[i].title}»:</strong> {pos.lead} {pos.tail}
                    </p>
                  </article>
                );
              })}
            </div>

            {allRevealed && (
              <div className="actions">
                <button type="button" className="btn btn-primary" onClick={startReading}>
                  Новый расклад
                </button>
                <button type="button" className="btn btn-secondary" onClick={reset}>
                  Выбрать другой расклад
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="footer">
        <p>Таро: 78 карт. Руны: 24 старшие руны. Расклады носят развлекательный характер.</p>
      </footer>
    </div>
  );
}
