import { useEffect, useRef, useState } from 'react';
import { cards } from './data/cards.js';
import { runes } from './data/runes.js';
import { tarotSpreads, runeSpreads } from './data/spreads.js';
import { normalizeTone, tones, toneMeaning, tonePosition } from './data/tones.js';
import { drawCards } from './lib/deck.js';
import {
  analyzeQuestion,
  cleanQuestion,
  getMentorPrompts,
  questionHints,
  recommendedSpread,
} from './lib/question.js';
import { buildReadingSynthesis, questionContext, toneQuestionSummary } from './lib/context.js';
import { buildShareUrl, decodeShareHash } from './lib/share.js';
import { playCardFlip, playRuneTap, playShuffle } from './lib/sound.js';
import TarotCard from './components/TarotCard.jsx';
import CardOfDay from './components/CardOfDay.jsx';
import NatalChart from './components/NatalChart.jsx';

const divinationModes = {
  tarot: { title: 'Таро', deck: cards, spreads: tarotSpreads, unit: 'карт' },
  runes: { title: 'Руны', deck: runes, spreads: runeSpreads, unit: 'рун' },
};

const tabs = [
  { id: 'tarot', title: 'Таро' },
  { id: 'runes', title: 'Руны' },
  { id: 'natal', title: 'Натальная карта' },
];

function readPref(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [theme, setTheme] = useState(() => readPref('tarot-theme', 'dark'));
  const [soundEnabled, setSoundEnabled] = useState(() => readPref('tarot-sound', 'on') !== 'off');

  const [mode, setMode] = useState('tarot');
  const [spreadId, setSpreadId] = useState('three');
  const [manualSpread, setManualSpread] = useState(false);
  const [question, setQuestion] = useState('');
  const [tone, setTone] = useState(() => normalizeTone(readPref('tarot-tone', 'neutral')));
  const [allowReversed, setAllowReversed] = useState(true);

  // Режим наставника: 2 наводящих вопроса перед раскладом
  const [mentorOpen, setMentorOpen] = useState(false);
  const [mentorGoal, setMentorGoal] = useState('');
  const [mentorBlocker, setMentorBlocker] = useState('');

  // Карта дня: вытягивается свежая случайная карта при каждом заходе на сайт
  const [dayCard, setDayCard] = useState(() => drawCards(cards, 1, true)[0]);

  const [drawn, setDrawn] = useState(null);
  const [reading, setReading] = useState(null);
  const [revealed, setRevealed] = useState([]);
  const [readingKey, setReadingKey] = useState(0);
  const [userNote, setUserNote] = useState('');
  const [sharedBanner, setSharedBanner] = useState(false);
  const [shareStatus, setShareStatus] = useState('');
  const [shareUrlPreview, setShareUrlPreview] = useState('');

  const resultRef = useRef(null);

  // Применяем тему к документу и meta theme-color
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f6efe2' : '#140f24');
    try {
      localStorage.setItem('tarot-theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('tarot-sound', soundEnabled ? 'on' : 'off');
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem('tarot-tone', normalizeTone(tone));
    } catch {
      // ignore
    }
  }, [tone]);

  // Восстановление расклада из ссылки #s=... при открытии
  useEffect(() => {
    function loadFromHash() {
      const decoded = decodeShareHash(
        window.location.hash,
        { tarot: cards, runes },
        { tarot: tarotSpreads, runes: runeSpreads }
      );
      if (!decoded) return;
      const a = decoded.question ? analyzeQuestion(decoded.question) : null;
      setMode(decoded.mode);
      setSpreadId(decoded.spread.id);
      setManualSpread(true);
      setTone(decoded.tone);
      setQuestion(decoded.question);
      setMentorGoal(decoded.mentor.goal);
      setMentorBlocker(decoded.mentor.blocker);
      if (decoded.mentor.goal || decoded.mentor.blocker) setMentorOpen(true);
      setUserNote(decoded.userNote);
      setDrawn(decoded.drawn);
      setReading({
        question: decoded.question,
        analysis: a,
        spread: decoded.spread,
        mode: decoded.mode,
        mentor: decoded.mentor,
      });
      setRevealed(decoded.drawn.map(() => true));
      setSharedBanner(true);
      setReadingKey((k) => k + 1);
    }
    loadFromHash();
    window.addEventListener('hashchange', loadFromHash);
    return () => window.removeEventListener('hashchange', loadFromHash);
  }, []);

  const divMode = mode === 'runes' ? 'runes' : 'tarot';
  const m = divinationModes[divMode];
  const analysis = analyzeQuestion(question);
  const autoSpreadId = analysis ? recommendedSpread(analysis, divMode) : null;
  const spread = m.spreads.find((s) => s.id === spreadId) || m.spreads[0];
  const isRunes = divMode === 'runes';
  const autoSpread = autoSpreadId ? m.spreads.find((s) => s.id === autoSpreadId) : null;
  const mentorPrompts = getMentorPrompts(analysis ? analysis.category : 'general');

  function clearSharedHash() {
    if (window.location.hash.startsWith('#s=')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setSharedBanner(false);
    setShareStatus('');
    setShareUrlPreview('');
  }

  function startReading() {
    clearSharedHash();
    playShuffle(soundEnabled);
    const q = cleanQuestion(question);
    const a = q ? analyzeQuestion(q) : null;
    const mentor = {
      goal: cleanQuestion(mentorGoal),
      blocker: cleanQuestion(mentorBlocker),
    };
    setDrawn(drawCards(m.deck, spread.positions.length, allowReversed));
    setReading({ question: q, analysis: a, spread, mode: divMode, mentor });
    setRevealed(spread.positions.map(() => false));
    setUserNote('');
    setReadingKey((k) => k + 1);
  }

  function chooseSpread(id) {
    setSpreadId(id);
    setManualSpread(true);
    setDrawn(null);
    setRevealed([]);
    clearSharedHash();
  }

  function onQuestionChange(value) {
    setQuestion(value);
    const a = analyzeQuestion(value);
    if (a) {
      setManualSpread(false);
      setSpreadId(recommendedSpread(a, divMode));
    }
    setDrawn(null);
    setRevealed([]);
    clearSharedHash();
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
    if (next === 'natal') return;
    const list = divinationModes[next].spreads;
    if (analysis && !manualSpread) setSpreadId(recommendedSpread(analysis, next));
    else if (!list.some((s) => s.id === spreadId)) setSpreadId('three');
    setDrawn(null);
    setRevealed([]);
    clearSharedHash();
  }

  function reset() {
    clearSharedHash();
    setDrawn(null);
    setRevealed([]);
    setUserNote('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function reveal(i) {
    if (revealed[i]) return;
    if (reading?.mode === 'runes') playRuneTap(soundEnabled);
    else playCardFlip(soundEnabled);
    setRevealed((r) => r.map((v, idx) => (idx === i ? true : v)));
  }

  function revealAll() {
    if (reading?.mode === 'runes') playRuneTap(soundEnabled);
    else playCardFlip(soundEnabled);
    setRevealed((r) => r.map(() => true));
  }

  async function handleShare() {
    if (!drawn || !reading) return;
    const url = buildShareUrl({
      mode: reading.mode,
      spreadId: reading.spread.id,
      tone,
      drawn,
      deck: divinationModes[reading.mode].deck,
      question: reading.question,
      mentor: reading.mentor,
      userNote,
    });
    setShareUrlPreview(url);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        setShareStatus('Ссылка скопирована — отправьте подруге, она увидит весь расклад и толкования.');
      } else {
        setShareStatus('Ссылка готова ниже — скопируйте её и отправьте подруге.');
      }
    } catch {
      setShareStatus('Ссылка готова ниже — скопируйте её и отправьте подруге.');
    }
  }

  useEffect(() => {
    if (drawn && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [readingKey]);

  const allRevealed = Boolean(drawn && revealed.every(Boolean));
  const synthesis =
    allRevealed && reading
      ? buildReadingSynthesis({
          drawn,
          revealed,
          analysis: reading.analysis,
          tone,
          mentor: reading.mentor,
          mode: reading.mode,
          spread: reading.spread,
        })
      : null;

  return (
    <div className="page">
      <div className="top-bar" role="toolbar" aria-label="Настройки отображения и звука">
        <button
          type="button"
          className="pill-btn"
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          aria-pressed={theme === 'dark'}
        >
          {theme === 'dark' ? '☾ Ночная тема' : '☀ Пергамент'}
        </button>
        <button
          type="button"
          className="pill-btn"
          onClick={() => setSoundEnabled((s) => !s)}
          aria-pressed={soundEnabled}
        >
          {soundEnabled ? '♪ Звук вкл' : '✕ Без звука'}
        </button>
      </div>

      <header className="hero">
        <p className="hero-kicker">✦ Таро · Руны · Натальное колесо ✦</p>
        <h1>Расклады Таро и рун</h1>
        <p className="hero-sub">
          Задайте вопрос, уточните суть с наставником или загляните в натальное колесо — всё работает прямо в браузере.
        </p>
      </header>

      <main>
        {sharedBanner && (
          <div className="shared-banner" role="status">
            <div>
              <strong>Открыт расклад по ссылке</strong>
              <p>Вы видите сохранённую выкладку со всеми картами, толкованиями и выводами.</p>
            </div>
            <button type="button" className="mini-btn" onClick={reset}>
              Свой расклад
            </button>
          </div>
        )}

        {!sharedBanner && (
          <CardOfDay
            drawn={dayCard}
            tone={tone}
            soundEnabled={soundEnabled}
            onRedraw={() => setDayCard(drawCards(cards, 1, true)[0])}
          />
        )}

        <div className="mode-switch mode-switch-3" role="tablist" aria-label="Раздел">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              className={'mode-btn' + (mode === tab.id ? ' is-active' : '')}
              onClick={() => chooseMode(tab.id)}
            >
              {tab.title}
            </button>
          ))}
        </div>

        {mode === 'natal' ? (
          <NatalChart />
        ) : (
          <>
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
                    <span className="analysis-label">Тема вопроса:</span>{' '}
                    <strong>{analysis.title}</strong>
                    {analysis.secondaryTitle && (
                      <span className="analysis-sub"> · на стыке с «{analysis.secondaryTitle.toLowerCase()}»</span>
                    )}
                  </p>
                  <p>
                    <span className="analysis-label">Фокус:</span>{' '}
                    <strong>{analysis.intentLabel}</strong>
                  </p>
                  <p>
                    <span className="analysis-label">Подходящий расклад:</span>{' '}
                    <strong>{autoSpread ? autoSpread.title + ' (' + autoSpread.positions.length + ') — ' + autoSpread.subtitle : ''}</strong>
                  </p>
                  <p className="analysis-voice">{toneQuestionSummary(analysis, autoSpread || spread, tone)}</p>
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

              {/* Режим наставника */}
              <div className="mentor-box">
                <button
                  type="button"
                  className={'mentor-toggle' + (mentorOpen ? ' is-open' : '')}
                  onClick={() => setMentorOpen((v) => !v)}
                  aria-expanded={mentorOpen}
                >
                  <span>✦ Режим наставника: 2 вопроса перед раскладом</span>
                  <span className="mentor-chevron">{mentorOpen ? 'Скрыть' : 'Открыть'}</span>
                </button>

                {mentorOpen && (
                  <div className="mentor-body">
                    <p className="note-inline">
                      Ответьте коротко — наставник учтёт эти детали в толковании каждой карты и в общем выводе.
                    </p>

                    <div className="mentor-q">
                      <label htmlFor="mentor-goal">{mentorPrompts.goalQ}</label>
                      <div className="hint-chips">
                        {mentorPrompts.goalChips.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            className={'hint-chip' + (mentorGoal === chip ? ' is-selected' : '')}
                            onClick={() => setMentorGoal(chip)}
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                      <input
                        id="mentor-goal"
                        type="text"
                        className="mentor-input"
                        maxLength={100}
                        value={mentorGoal}
                        onChange={(e) => setMentorGoal(e.target.value)}
                        placeholder="Или напишите своими словами…"
                      />
                    </div>

                    <div className="mentor-q">
                      <label htmlFor="mentor-blocker">{mentorPrompts.blockerQ}</label>
                      <div className="hint-chips">
                        {mentorPrompts.blockerChips.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            className={'hint-chip' + (mentorBlocker === chip ? ' is-selected' : '')}
                            onClick={() => setMentorBlocker(chip)}
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                      <input
                        id="mentor-blocker"
                        type="text"
                        className="mentor-input"
                        maxLength={100}
                        value={mentorBlocker}
                        onChange={(e) => setMentorBlocker(e.target.value)}
                        placeholder="Или напишите, что тревожит сильнее всего…"
                      />
                    </div>

                    {(mentorGoal || mentorBlocker) && (
                      <p className="mentor-echo">
                        Запомнила:
                        {mentorGoal ? ' важнее всего для вас — «' + mentorGoal + '»' : ''}
                        {mentorGoal && mentorBlocker ? ',' : ''}
                        {mentorBlocker ? ' а держит — «' + mentorBlocker + '»' : ''}.
                        Учту это в толковании и общем выводе.
                      </p>
                    )}
                  </div>
                )}
              </div>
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
                      <span className="spread-count">
                        {s.positions.length}{' '}
                        {isRunes
                          ? s.positions.length === 1 ? 'руна' : s.positions.length < 5 ? 'руны' : 'рун'
                          : s.positions.length === 1 ? 'карта' : s.positions.length < 5 ? 'карты' : 'карт'}
                      </span>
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
                <div className="result-head">
                  <h2 id="result-title">{reading.spread.title}: {reading.spread.subtitle}</h2>
                  <button type="button" className="mini-btn share-btn" onClick={handleShare}>
                    ↗ Поделиться
                  </button>
                </div>

                {shareStatus && (
                  <div className="share-box" role="status">
                    <p>{shareStatus}</p>
                    {shareUrlPreview && (
                      <input
                        type="text"
                        readOnly
                        className="share-url-input"
                        value={shareUrlPreview}
                        onFocus={(e) => e.target.select()}
                        aria-label="Ссылка на расклад"
                      />
                    )}
                  </div>
                )}

                {reading.question && (
                  <div className="question-summary">
                    <p className="question-text">Вопрос: «{reading.question}»</p>
                    {reading.analysis && (
                      <p className="question-meta">
                        Тема: <strong>{reading.analysis.title}</strong> · Фокус: <strong>{reading.analysis.intentLabel}</strong>
                      </p>
                    )}
                    {(reading.mentor?.goal || reading.mentor?.blocker) && (
                      <p className="question-meta">
                        Наставник:
                        {reading.mentor.goal ? ' цель — «' + reading.mentor.goal + '»' : ''}
                        {reading.mentor.goal && reading.mentor.blocker ? ' ·' : ''}
                        {reading.mentor.blocker ? ' напряжение — «' + reading.mentor.blocker + '»' : ''}
                      </p>
                    )}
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
                    {reading.mode === 'runes' ? 'Открыть все руны' : 'Открыть все карты'}
                  </button>
                )}

                <div className="readings" aria-live="polite">
                  {drawn.map((d, i) => {
                    if (!revealed[i]) return null;
                    const position = reading.spread.positions[i];
                    const pos = tonePosition(d.card, d.reversed, position, tone);
                    const fixed = d.card.kind === 'rune' && !d.card.reversible;
                    const context = questionContext(
                      d.card,
                      d.reversed,
                      position,
                      reading.analysis,
                      tone,
                      reading.mentor
                    );
                    return (
                      <article key={d.card.id} className="reading">
                        <p className="reading-pos">{i + 1}. {position.title}</p>
                        <h3>
                          {d.card.name}
                          {d.reversed && <span className="badge">перевёрнутая</span>}
                          {fixed && <span className="badge badge-fixed">всегда прямая</span>}
                        </h3>
                        <p className="reading-suit">{d.card.suitName}</p>
                        <p className="reading-meaning">{toneMeaning(d.card, d.reversed, tone)}</p>
                        <p className="reading-position">
                          <strong>В позиции «{position.title}»:</strong> {pos.lead} {pos.tail}
                        </p>
                        <p className="reading-context">
                          <strong>Аналитический разбор{reading.question ? ' к вопросу' : ''}:</strong> {context.text}
                        </p>
                      </article>
                    );
                  })}
                </div>

                {allRevealed && synthesis && (
                  <div className="summary-split" aria-labelledby="summary-heading">
                    <div className="summary-col summary-user">
                      <h3 id="summary-heading">Ваш вывод</h3>
                      <p className="summary-sub">
                        Соберите своё ощущение от расклада — оно останется рядом с разбором и войдёт в ссылку, если захотите поделиться.
                      </p>
                      <textarea
                        id="user-conclusion"
                        className="question-input user-conclusion-input"
                        rows={5}
                        maxLength={400}
                        value={userNote}
                        onChange={(e) => setUserNote(e.target.value)}
                        placeholder="Что в этом раскладе отозвалось сильнее всего? Какой шаг вы готовы сделать?"
                      />
                    </div>

                    <div className="summary-col summary-system">
                      <h3>Разбор расклада</h3>
                      <p className="summary-sub">Итог по выпавшим {reading.mode === 'runes' ? 'рунам' : 'картам'}</p>
                      <p>{synthesis.mainAnswer}</p>
                      {synthesis.balanceLine && <p>{synthesis.balanceLine}</p>}
                      {synthesis.mentorLine && <p>{synthesis.mentorLine}</p>}
                      <p className="summary-closing">{synthesis.toneWrap}</p>
                    </div>
                  </div>
                )}

                <div className="actions actions-row">
                  <button type="button" className="btn btn-secondary" onClick={handleShare}>
                    Скопировать ссылку на расклад
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={reset}>
                    Новый расклад
                  </button>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <footer className="footer">
        <p>Расклады Таро, руны и натальное колесо · 78 карт и 24 руны · всё работает локально в браузере.</p>
      </footer>
    </div>
  );
}
