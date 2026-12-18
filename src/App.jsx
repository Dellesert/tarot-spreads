import { useEffect, useRef, useState } from 'react';
import { cards } from './data/cards.js';
import { runes } from './data/runes.js';
import { tarotSpreads, runeSpreads } from './data/spreads.js';
import { tones, toneMeaning, tonePosition } from './data/tones.js';
import { drawCards } from './lib/deck.js';
import { analyzeQuestion, cleanQuestion, questionHints, recommendedSpread } from './lib/question.js';
import { questionContext, summaryText } from './lib/context.js';
import TarotCard from './components/TarotCard.jsx';

const modes = {
  tarot: { title: 'Таро', deck: cards, spreads: tarotSpreads, unit: 'карт' },
  runes: { title: 'Руны', deck: runes, spreads: runeSpreads, unit: 'рун' },
};

export default function App() {
  const [mode, setMode] = useState('tarot');
  const [spreadId, setSpreadId] = useState('three');
  const [manualSpread, setManualSpread] = useState(false);
  const [question, setQuestion] = useState('');
  const [tone, setTone] = useState('neutral');
  const [allowReversed, setAllowReversed] = useState(true);
  const [drawn, setDrawn] = useState(null); // null = расклад ещё не сделан
  const [reading, setReading] = useState(null); // снимок вопроса, темы и расклада на момент гадания
  const [revealed, setRevealed] = useState([]);
  const [readingKey, setReadingKey] = useState(0);
  const resultRef = useRef(null);

  const m = modes[mode];
  const analysis = analyzeQuestion(question);
  const autoSpreadId = analysis ? recommendedSpread(analysis.category, mode) : null;
  const spread = m.spreads.find((s) => s.id === spreadId) || m.spreads[0];
  const isRunes = mode === 'runes';
  const autoSpread = autoSpreadId ? m.spreads.find((s) => s.id === autoSpreadId) : null;

  function startReading() {
    const q = cleanQuestion(question);
    const a = q ? analyzeQuestion(q) : null;
    setDrawn(drawCards(m.deck, spread.positions.length, allowReversed));
    setReading({ question: q, category: a ? a.category : null, categoryTitle: a ? a.title : null, spread, mode });
    setRevealed(spread.positions.map(() => false));
    setReadingKey((k) => k + 1);
  }

  function chooseSpread(id) {
    setSpreadId(id);
    setManualSpread(true);
    setDrawn(null);
    setRevealed([]);
  }

  function onQuestionChange(value) {
    setQuestion(value);
    const a = analyzeQuestion(value);
    if (a) {
      // Новый вопрос — снова доверяем автоматическому подбору.
      setManualSpread(false);
      setSpreadId(recommendedSpread(a.category, mode));
    }
    setDrawn(null);
    setRevealed([]);
  }

  function useAutoSpread() {
    if (!autoSpreadId) return;
    setManualSpread(false);
    setSpreadId(autoSpreadId);
    setDrawn(null);
    setRevealed([]);
  }

  function chooseMode(next) {
    if (next === mode) return;
    setMode(next);
    const list = modes[next].spreads;
    if (analysis && !manualSpread) setSpreadId(recommendedSpread(analysis.category, next));
    else if (!list.some((s) => s.id === spreadId)) setSpreadId('three');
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
  const hasQuestion = Boolean(reading && reading.question && reading.category);

  return (
    <div className="page">
      <header className="hero">
        <p className="hero-kicker">✦ Таро и руны ✦</p>
        <h1>Расклады Таро и рун</h1>
        <p className="hero-sub">
          Задайте свой вопрос — тема определится сама, и расклад подберётся под неё.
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

        <section className="panel" aria-labelledby="question-title">
          <h2 id="question-title">Ваш вопрос</h2>
          <textarea
            id="question-input"
            className="question-input"
            rows={3}
            maxLength={200}
            value={question}
            onChange={(e) => onQuestionChange(e.target.value)}
            placeholder="Например: любит ли меня этот человек? Или о работе, выборе, тревоге…"
            aria-describedby="question-hints-label"
          />
          <p className="hint-label" id="question-hints-label">Подсказки — нажмите, чтобы подставить:</p>
          <div className="hint-chips">
            {questionHints.map((h) => (
              <button key={h} type="button" className="hint-chip" onClick={() => onQuestionChange(h)}>
                {h}
              </button>
            ))}
          </div>
          {analysis ? (
            <div className="analysis" aria-live="polite">
              <p>
                <span className="analysis-label">Тема вопроса:</span> <strong>{analysis.title}</strong>
              </p>
              <p>
                <span className="analysis-label">Подходящий расклад:</span>{' '}
                <strong>{autoSpread ? autoSpread.title + ' — ' + autoSpread.subtitle : ''}</strong>
              </p>
              {manualSpread && autoSpread && spread.id !== autoSpread.id && (
                <button type="button" className="link-btn" onClick={useAutoSpread}>
                  Вернуть подобранный расклад
                </button>
              )}
              {manualSpread && autoSpread && spread.id !== autoSpread.id && (
                <p className="note-inline">Сейчас выбран вручную: {spread.title} — {spread.subtitle}</p>
              )}
            </div>
          ) : (
            <p className="note-inline">Без вопроса расклад можно выбрать вручную ниже.</p>
          )}
        </section>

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
                <span className="spread-title">
                  {s.title}
                  {autoSpreadId === s.id && <span className="auto-badge">подобран</span>}
                </span>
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

        {drawn && reading && (
          <section className="panel result" ref={resultRef} aria-labelledby="result-title">
            <h2 id="result-title">{reading.spread.title}: {reading.spread.subtitle}</h2>
            {hasQuestion && (
              <div className="question-summary">
                <p className="question-text">Вопрос: «{reading.question}»</p>
                <p className="question-meta">
                  Тема: <strong>{reading.categoryTitle}</strong> · Расклад: <strong>{reading.spread.title}</strong>
                </p>
              </div>
            )}
            <div className={'cards-row count-' + drawn.length} key={readingKey}>
              {drawn.map((d, i) => (
                <TarotCard
                  key={d.card.id}
                  drawn={d}
                  position={reading.spread.positions[i]}
                  index={i}
                  revealed={revealed[i]}
                  onReveal={() => reveal(i)}
                  mode={reading.mode}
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
                const position = reading.spread.positions[i];
                const pos = tonePosition(d.card, d.reversed, position, tone);
                const fixed = d.card.kind === 'rune' && !d.card.reversible;
                const context = hasQuestion
                  ? questionContext(d.card, d.reversed, position, reading.category, reading.question, tone)
                  : null;
                return (
                  <article className="reading" key={d.card.id}>
                    <p className="reading-pos">{position.title}</p>
                    <h3>
                      {d.card.name}
                      {d.reversed && <span className="badge">перевёрнутая</span>}
                      {fixed && <span className="badge badge-fixed">без перевёрнутого положения</span>}
                    </h3>
                    <p className="reading-suit">{d.card.suitName}</p>
                    <p className="reading-meaning">{toneMeaning(d.card, d.reversed, tone)}</p>
                    <p className="reading-position">
                      <strong>В позиции «{position.title}»:</strong> {pos.lead} {pos.tail}
                    </p>
                    {context && (
                      <p className="reading-context">
                        <strong>По вашему вопросу «{context.question}»:</strong> {context.text}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>

            {hasQuestion && allRevealed && (
              <p className="summary">{summaryText(drawn, revealed, reading.category, reading.question)}</p>
            )}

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
