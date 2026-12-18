import { useMemo, useState } from 'react';
import { CITIES, ELEMENTS, ZODIAC, computeNatalChart } from '../lib/astro.js';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

function polar(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function AstroWheel({ chart }) {
  const cx = 210;
  const cy = 210;
  const rOuter = 196;
  const rSignIn = 160;
  const rHouseIn = 114;
  const rAspect = 108;

  // В традиционном астрологическом колесе Асцендент стоит слева (180° в SVG), знаки идут против часовой.
  const ascLon = chart.angles.asc.lon;
  const toSvgAngle = (eclLon) => 180 - (eclLon - ascLon);

  // Расставляем планеты с лёгким раздвиганием при близких градусах, чтобы глифы не накладывались.
  const placedPlanets = useMemo(() => {
    const items = chart.planets
      .map((p) => ({ ...p, angle: toSvgAngle(p.lon) }))
      .sort((a, b) => a.lon - b.lon);
    const displayLon = items.map((p) => p.lon);
    const minGap = 11;
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < items.length; i++) {
        const next = (i + 1) % items.length;
        let gap = displayLon[next] - displayLon[i];
        if (next === 0) gap += 360;
        if (gap < minGap) {
          const push = (minGap - gap) / 2;
          displayLon[i] -= push;
          displayLon[next] += push;
        }
      }
    }
    return items.map((p, idx) => ({
      ...p,
      drawAngle: toSvgAngle(displayLon[idx]),
    }));
  }, [chart]);

  return (
    <div className="natal-wheel-wrap">
      <svg
        className="natal-wheel"
        viewBox="0 0 420 420"
        role="img"
        aria-label="Астрологическое колесо натальной карты"
      >
        <defs>
          <radialGradient id="wheelBg" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="var(--wheel-core)" />
            <stop offset="100%" stopColor="var(--wheel-outer)" />
          </radialGradient>
        </defs>

        <circle cx={cx} cy={cy} r={rOuter} fill="url(#wheelBg)" stroke="var(--gold)" strokeWidth="2" />

        {/* 12 секторов зодиака */}
        {ZODIAC.map((sign, i) => {
          const a1 = toSvgAngle(i * 30);
          const a2 = toSvgAngle((i + 1) * 30);
          const p1o = polar(cx, cy, rOuter, a1);
          const p2o = polar(cx, cy, rOuter, a2);
          const p1i = polar(cx, cy, rSignIn, a1);
          const p2i = polar(cx, cy, rSignIn, a2);
          const mid = polar(cx, cy, (rOuter + rSignIn) / 2, toSvgAngle(i * 30 + 15));
          // Против часовой в SVG: sweep-flag = 0
          const dPath =
            'M ' + p1o.x.toFixed(1) + ' ' + p1o.y.toFixed(1) +
            ' A ' + rOuter + ' ' + rOuter + ' 0 0 0 ' + p2o.x.toFixed(1) + ' ' + p2o.y.toFixed(1) +
            ' L ' + p2i.x.toFixed(1) + ' ' + p2i.y.toFixed(1) +
            ' A ' + rSignIn + ' ' + rSignIn + ' 0 0 1 ' + p1i.x.toFixed(1) + ' ' + p1i.y.toFixed(1) +
            ' Z';
          return (
            <g key={sign.id}>
              <path d={dPath} fill={sign.color} fillOpacity="0.16" stroke="var(--wheel-line)" strokeWidth="1" />
              <text
                x={mid.x}
                y={mid.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={sign.color}
                fontSize="16"
                fontWeight="700"
              >
                {sign.glyph}
              </text>
            </g>
          );
        })}

        {/* Внутренние окружности */}
        <circle cx={cx} cy={cy} r={rSignIn} fill="none" stroke="var(--gold)" strokeWidth="1.4" />
        <circle cx={cx} cy={cy} r={rHouseIn} fill="none" stroke="var(--wheel-line)" strokeWidth="1" />

        {/* Линии 12 домов */}
        {chart.houses.map((h, idx) => {
          const ang = toSvgAngle(h.cusp);
          const isAxis = idx === 0 || idx === 3 || idx === 6 || idx === 9;
          const pOut = polar(cx, cy, rSignIn, ang);
          const pIn = polar(cx, cy, isAxis ? 46 : rHouseIn, ang);
          const labelPos = polar(cx, cy, rHouseIn + 11, toSvgAngle(h.cusp + 15));
          return (
            <g key={h.num}>
              <line
                x1={pOut.x}
                y1={pOut.y}
                x2={pIn.x}
                y2={pIn.y}
                stroke={isAxis ? 'var(--gold)' : 'var(--wheel-line)'}
                strokeWidth={isAxis ? '1.6' : '0.8'}
                strokeDasharray={isAxis ? undefined : '3 3'}
              />
              <text
                x={labelPos.x}
                y={labelPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--muted)"
                fontSize="9.5"
              >
                {ROMAN[idx]}
              </text>
            </g>
          );
        })}

        {/* Метки ASC / DSC / MC */}
        <text x={cx - rSignIn + 12} y={cy - 6} fill="var(--gold-soft)" fontSize="10" fontWeight="700">ASC</text>
        <text x={cx + rSignIn - 32} y={cy - 6} fill="var(--gold-soft)" fontSize="10" fontWeight="700">DSC</text>
        {(() => {
          const mcPos = polar(cx, cy, rSignIn - 12, toSvgAngle(chart.angles.mc.lon));
          return (
            <text x={mcPos.x} y={mcPos.y} textAnchor="middle" fill="var(--gold-soft)" fontSize="9.5" fontWeight="700">
              MC
            </text>
          );
        })()}

        {/* Линии аспектов */}
        {chart.aspects.slice(0, 8).map((asp, i) => {
          const p1 = polar(cx, cy, rAspect, toSvgAngle(asp.a.lon));
          const p2 = polar(cx, cy, rAspect, toSvgAngle(asp.b.lon));
          return (
            <line
              key={i}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={asp.color}
              strokeOpacity="0.65"
              strokeWidth="1.2"
              strokeDasharray={asp.id === 'square' || asp.id === 'opp' ? '4 2' : undefined}
            />
          );
        })}

        {/* Планеты */}
        {placedPlanets.map((p) => {
          const tickOut = polar(cx, cy, rSignIn, p.angle);
          const tickIn = polar(cx, cy, rSignIn - 6, p.angle);
          const glyphPos = polar(cx, cy, rSignIn - 21, p.drawAngle);
          return (
            <g key={p.id}>
              <line x1={tickOut.x} y1={tickOut.y} x2={tickIn.x} y2={tickIn.y} stroke={p.sign.color} strokeWidth="1.6" />
              <circle cx={glyphPos.x} cy={glyphPos.y} r="10.5" fill="var(--wheel-badge)" stroke={p.sign.color} strokeWidth="1.2" />
              <text
                x={glyphPos.x}
                y={glyphPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--text)"
                fontSize="12.5"
                fontWeight="700"
              >
                {p.glyph}
              </text>
            </g>
          );
        })}

        {/* Центр колеса */}
        <circle cx={cx} cy={cy} r="44" fill="var(--wheel-core)" stroke="var(--gold)" strokeWidth="1.2" />
        <text x={cx} y={cy - 10} textAnchor="middle" fill="var(--gold-soft)" fontSize="11" fontWeight="700">
          ☉ {chart.planets[0].sign.glyph} · ☽ {chart.planets[1].sign.glyph}
        </text>
        <text x={cx} y={cy + 8} textAnchor="middle" fill="var(--muted)" fontSize="9.5">
          ASC {chart.angles.asc.sign.glyph} {chart.angles.asc.sign.name}
        </text>
      </svg>
    </div>
  );
}

export default function NatalChart() {
  const [dateStr, setDateStr] = useState('2004-06-15');
  const [timeStr, setTimeStr] = useState('14:30');
  const [unknownTime, setUnknownTime] = useState(false);
  const [cityIndex, setCityIndex] = useState(2); // Великий Новгород по умолчанию
  const [customCoords, setCustomCoords] = useState(false);
  const [customPlace, setCustomPlace] = useState('');
  const [lat, setLat] = useState(String(CITIES[2].lat));
  const [lon, setLon] = useState(String(CITIES[2].lon));
  const [tz, setTz] = useState(String(CITIES[2].tz));
  const [submitted, setSubmitted] = useState(true);

  function selectCity(idx) {
    setCityIndex(idx);
    const c = CITIES[idx];
    if (c) {
      setLat(String(c.lat));
      setLon(String(c.lon));
      setTz(String(c.tz));
    }
  }

  const chart = useMemo(() => {
    if (!submitted) return null;
    const city = CITIES[cityIndex];
    return computeNatalChart({
      dateStr,
      timeStr,
      unknownTime,
      lat: parseFloat(lat),
      lon: parseFloat(lon),
      tz: parseFloat(tz),
      placeName: customCoords ? customPlace.trim() || 'Координаты вручную' : city?.name || '',
    });
  }, [submitted, dateStr, timeStr, unknownTime, lat, lon, tz, customCoords, customPlace, cityIndex]);

  const totalElem = chart
    ? Object.values(chart.elemCounts).reduce((a, b) => a + b, 0) || 1
    : 1;

  return (
    <section className="panel natal-panel" aria-labelledby="natal-title">
      <h2 id="natal-title">Натальная карта — колесо рождения</h2>
      <p className="spread-desc">
        Введите дату, время и место рождения — колесо соберёт положение планет, знаков, домов и ключевых аспектов прямо в браузере.
      </p>

      <form
        className="natal-form"
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(true);
        }}
      >
        <div className="natal-grid">
          <label className="natal-field">
            <span>Дата рождения</span>
            <input
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              required
            />
          </label>
          <label className="natal-field">
            <span>Время рождения</span>
            <input
              type="time"
              value={timeStr}
              disabled={unknownTime}
              onChange={(e) => setTimeStr(e.target.value)}
            />
          </label>
        </div>

        <label className="toggle natal-toggle">
          <input
            type="checkbox"
            checked={unknownTime}
            onChange={(e) => setUnknownTime(e.target.checked)}
          />
          <span>Время рождения неизвестно (расчёт на 12:00)</span>
        </label>

        <div className="natal-grid">
          <label className="natal-field">
            <span>Город рождения</span>
            <select
              value={customCoords ? 'custom' : String(cityIndex)}
              onChange={(e) => {
                if (e.target.value === 'custom') {
                  setCustomCoords(true);
                } else {
                  setCustomCoords(false);
                  selectCity(Number(e.target.value));
                }
              }}
            >
              {CITIES.map((c, idx) => (
                <option key={c.name} value={idx}>
                  {c.name} (UTC{c.tz >= 0 ? '+' + c.tz : c.tz})
                </option>
              ))}
              <option value="custom">Другое место (ввести координаты вручную)</option>
            </select>
          </label>

          <label className="natal-field">
            <span>Часовой пояс (UTC)</span>
            <input
              type="number"
              step="0.5"
              min="-12"
              max="14"
              value={tz}
              onChange={(e) => setTz(e.target.value)}
            />
          </label>
        </div>

        {customCoords && (
          <div className="natal-grid natal-custom">
            <label className="natal-field">
              <span>Название места</span>
              <input
                type="text"
                value={customPlace}
                placeholder="Например: Псков"
                onChange={(e) => setCustomPlace(e.target.value)}
              />
            </label>
            <label className="natal-field">
              <span>Широта (lat)</span>
              <input type="number" step="0.01" min="-65" max="65" value={lat} onChange={(e) => setLat(e.target.value)} />
            </label>
            <label className="natal-field">
              <span>Долгота (lon)</span>
              <input type="number" step="0.01" min="-180" max="180" value={lon} onChange={(e) => setLon(e.target.value)} />
            </label>
          </div>
        )}

        <button type="submit" className="btn btn-primary">
          Построить натальное колесо
        </button>
      </form>

      {chart && (
        <div className="natal-result">
          <div className="natal-meta">
            <strong>{chart.placeName}</strong> · {chart.dateStr} · {chart.timeStr} (UTC{chart.tz >= 0 ? '+' + chart.tz : chart.tz})
          </div>

          <AstroWheel chart={chart} />

          <div className="big-three">
            <div className="big-card">
              <span className="big-kicker">☉ Солнце</span>
              <strong>{chart.planets[0].sign.glyph} {chart.planets[0].sign.name}</strong>
              <span>{Math.round(chart.planets[0].degInSign)}° · {chart.planets[0].house}-й дом</span>
            </div>
            <div className="big-card">
              <span className="big-kicker">☽ Луна</span>
              <strong>{chart.planets[1].sign.glyph} {chart.planets[1].sign.name}</strong>
              <span>{Math.round(chart.planets[1].degInSign)}° · {chart.planets[1].house}-й дом</span>
            </div>
            <div className="big-card">
              <span className="big-kicker">↑ Асцендент</span>
              <strong>{chart.angles.asc.sign.glyph} {chart.angles.asc.sign.name}</strong>
              <span>{Math.round(chart.angles.asc.degInSign)}°{chart.unknownTime ? ' (условно)' : ''}</span>
            </div>
          </div>

          <div className="natal-overview">
            <h3>Общий портрет колеса</h3>
            <p>{chart.overview}</p>
          </div>

          <div className="elements-bar-box">
            <h3>Баланс стихий</h3>
            <div className="elements-grid">
              {Object.entries(ELEMENTS).map(([key, el]) => {
                const count = chart.elemCounts[key];
                const pct = Math.round((count / totalElem) * 100);
                return (
                  <div key={key} className="elem-row">
                    <div className="elem-head">
                      <span>{el.name}</span>
                      <span>{count} ({pct}%)</span>
                    </div>
                    <div className="elem-track">
                      <div className="elem-fill" style={{ width: pct + '%', background: el.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="natal-list">
            <h3>Планеты в знаках и домах</h3>
            {chart.planets.map((p) => (
              <article key={p.id} className="natal-planet">
                <div className="natal-planet-head">
                  <span className="planet-glyph" style={{ color: p.sign.color }}>{p.glyph}</span>
                  <strong>{p.name}</strong>
                  <span className="planet-pos">
                    {p.sign.glyph} {p.sign.name} · {Math.round(p.degInSign)}° · {p.house}-й дом
                  </span>
                </div>
                <p>{p.interpretation}</p>
              </article>
            ))}
          </div>

          {chart.aspects.length > 0 && (
            <div className="natal-list">
              <h3>Ключевые аспекты колеса</h3>
              {chart.aspects.slice(0, 6).map((asp, idx) => (
                <article key={idx} className="natal-aspect">
                  <span className="aspect-dot" style={{ background: asp.color }} />
                  <p>{asp.text}</p>
                </article>
              ))}
            </div>
          )}

          <p className="note-inline natal-disclaimer">
            Положения планет, Асцендента и домов рассчитываются локально в браузере по упрощённым астрономическим формулам (приближённая точность ~1–2°, равнодомная сетка от Асцендента; при необходимости уточните часовой пояс для даты рождения вручную).
          </p>
        </div>
      )}
    </section>
  );
}
