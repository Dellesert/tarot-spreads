// Локальный расчёт натальной карты в браузере (без внешних API и геокодеров).
// Используются приближённые аналитические орбитальные элементы (точность ~1–2° для планет)
// и встроенная в браузер база IANA для исторического часового пояса на дату рождения.

import {
  ASC_SIGN_TEXT,
  HOUSE_CONTEXT,
  PLANET_SIGN_TEXT,
  describeAspect,
} from '../data/astroTexts.js';

export const CITIES = [
  { name: 'Москва', lat: 55.7558, lon: 37.6173, tz: 3, iana: 'Europe/Moscow' },
  { name: 'Санкт-Петербург', lat: 59.9343, lon: 30.3351, tz: 3, iana: 'Europe/Moscow' },
  { name: 'Великий Новгород', lat: 58.5228, lon: 31.2698, tz: 3, iana: 'Europe/Moscow' },
  { name: 'Новосибирск', lat: 55.0084, lon: 82.9357, tz: 7, iana: 'Asia/Novosibirsk' },
  { name: 'Екатеринбург', lat: 56.8389, lon: 60.6057, tz: 5, iana: 'Asia/Yekaterinburg' },
  { name: 'Казань', lat: 55.7961, lon: 49.1064, tz: 3, iana: 'Europe/Moscow' },
  { name: 'Нижний Новгород', lat: 56.3269, lon: 44.0059, tz: 3, iana: 'Europe/Moscow' },
  { name: 'Краснодар', lat: 45.0355, lon: 38.9753, tz: 3, iana: 'Europe/Moscow' },
  { name: 'Самара', lat: 53.1959, lon: 50.1002, tz: 4, iana: 'Europe/Samara' },
  { name: 'Ростов-на-Дону', lat: 47.2357, lon: 39.7015, tz: 3, iana: 'Europe/Moscow' },
  { name: 'Уфа', lat: 54.7388, lon: 55.9721, tz: 5, iana: 'Asia/Yekaterinburg' },
  { name: 'Воронеж', lat: 51.672, lon: 39.1843, tz: 3, iana: 'Europe/Moscow' },
  { name: 'Пермь', lat: 58.0105, lon: 56.2502, tz: 5, iana: 'Asia/Yekaterinburg' },
  { name: 'Волгоград', lat: 48.708, lon: 44.5133, tz: 3, iana: 'Europe/Volgograd' },
  { name: 'Красноярск', lat: 56.0153, lon: 92.8932, tz: 7, iana: 'Asia/Krasnoyarsk' },
  { name: 'Омск', lat: 54.9885, lon: 73.3242, tz: 6, iana: 'Asia/Omsk' },
  { name: 'Челябинск', lat: 55.1644, lon: 61.4368, tz: 5, iana: 'Asia/Yekaterinburg' },
  { name: 'Калининград', lat: 54.7104, lon: 20.4522, tz: 2, iana: 'Europe/Kaliningrad' },
  { name: 'Сочи', lat: 43.6028, lon: 39.7342, tz: 3, iana: 'Europe/Moscow' },
  { name: 'Мурманск', lat: 68.9585, lon: 33.0827, tz: 3, iana: 'Europe/Moscow' },
  { name: 'Иркутск', lat: 52.2869, lon: 104.305, tz: 8, iana: 'Asia/Irkutsk' },
  { name: 'Владивосток', lat: 43.1155, lon: 131.8855, tz: 10, iana: 'Asia/Vladivostok' },
  { name: 'Хабаровск', lat: 48.4827, lon: 135.0838, tz: 10, iana: 'Asia/Vladivostok' },
  { name: 'Минск', lat: 53.9006, lon: 27.559, tz: 3, iana: 'Europe/Minsk' },
  { name: 'Алматы', lat: 43.222, lon: 76.8512, tz: 5, iana: 'Asia/Almaty' },
  { name: 'Астана', lat: 51.1694, lon: 71.4491, tz: 5, iana: 'Asia/Almaty' },
  { name: 'Киев', lat: 50.4501, lon: 30.5234, tz: 2, iana: 'Europe/Kyiv' },
  { name: 'Тбилиси', lat: 41.7151, lon: 44.8271, tz: 4, iana: 'Asia/Tbilisi' },
  { name: 'Ереван', lat: 40.1792, lon: 44.4991, tz: 4, iana: 'Asia/Yerevan' },
  { name: 'Ташкент', lat: 41.2995, lon: 69.2401, tz: 5, iana: 'Asia/Tashkent' },
  { name: 'Стамбул', lat: 41.0082, lon: 28.9784, tz: 3, iana: 'Europe/Istanbul' },
  { name: 'Лондон', lat: 51.5074, lon: -0.1278, tz: 0, iana: 'Europe/London' },
  { name: 'Париж', lat: 48.8566, lon: 2.3522, tz: 1, iana: 'Europe/Paris' },
  { name: 'Берлин', lat: 52.52, lon: 13.405, tz: 1, iana: 'Europe/Berlin' },
  { name: 'Нью-Йорк', lat: 40.7128, lon: -74.006, tz: -5, iana: 'America/New_York' },
  { name: 'Токио', lat: 35.6762, lon: 139.6503, tz: 9, iana: 'Asia/Tokyo' },
];

// Определяем точное смещение UTC (в часах) для города на конкретную дату и время рождения,
// учитывая историческое летнее/зимнее время (например, июнь 2004 в России = UTC+4).
export function resolveHistoricalTz(iana, dateStr, timeStr, fallbackTz = 0) {
  if (!iana || !dateStr) return fallbackTz;
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const [hh, mm] = (timeStr || '12:00').split(':').map(Number);
    if (!y || !m || !d) return fallbackTz;

    const utcGuess = Date.UTC(y, m - 1, d, hh || 0, mm || 0);
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: iana,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });

    const partsToMs = (ms) => {
      const p = {};
      for (const part of fmt.formatToParts(new Date(ms))) {
        p[part.type] = part.value;
      }
      return Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute));
    };

    let offsetMs = partsToMs(utcGuess) - utcGuess;
    const realUtc = utcGuess - offsetMs;
    offsetMs = partsToMs(realUtc) - realUtc;
    const hours = Math.round((offsetMs / 3600000) * 4) / 4;
    return Number.isFinite(hours) ? hours : fallbackTz;
  } catch {
    return fallbackTz;
  }
}

export const ZODIAC = [
  { id: 'aries', name: 'Овен', prep: 'Овне', glyph: '♈', element: 'fire', color: '#e27d5f' },
  { id: 'taurus', name: 'Телец', prep: 'Тельце', glyph: '♉', element: 'earth', color: '#6ba86b' },
  { id: 'gemini', name: 'Близнецы', prep: 'Близнецах', glyph: '♊', element: 'air', color: '#7ea8d8' },
  { id: 'cancer', name: 'Рак', prep: 'Раке', glyph: '♋', element: 'water', color: '#6898d4' },
  { id: 'leo', name: 'Лев', prep: 'Льве', glyph: '♌', element: 'fire', color: '#e8a048' },
  { id: 'virgo', name: 'Дева', prep: 'Деве', glyph: '♍', element: 'earth', color: '#7ca86c' },
  { id: 'libra', name: 'Весы', prep: 'Весах', glyph: '♎', element: 'air', color: '#9ab0e0' },
  { id: 'scorpio', name: 'Скорпион', prep: 'Скорпионе', glyph: '♏', element: 'water', color: '#8d6bd6' },
  { id: 'sagittarius', name: 'Стрелец', prep: 'Стрельце', glyph: '♐', element: 'fire', color: '#d87a4e' },
  { id: 'capricorn', name: 'Козерог', prep: 'Козероге', glyph: '♑', element: 'earth', color: '#8a9468' },
  { id: 'aquarius', name: 'Водолей', prep: 'Водолее', glyph: '♒', element: 'air', color: '#6bb8c8' },
  { id: 'pisces', name: 'Рыбы', prep: 'Рыбах', glyph: '♓', element: 'water', color: '#7c88d8' },
];

export const ELEMENTS = {
  fire: { name: 'Огонь', color: '#e27d5f', desc: 'инициатива, прямота, внутренняя искра и готовность действовать' },
  earth: { name: 'Земля', color: '#7ca86c', desc: 'практичность, выдержка, опора на реальность и ощутимый результат' },
  air: { name: 'Воздух', color: '#7ea8d8', desc: 'живой ум, речь, общение, идеи и потребность понимать суть' },
  water: { name: 'Вода', color: '#8d6bd6', desc: 'глубина чувств, интуиция, эмпатия и тонкая память сердца' },
};

const HOUSE_THEMES = [
  'личность, стиль поведения и первое впечатление',
  'ресурсы, деньги, самооценка и материальная опора',
  'мышление, учёба, речь, ближайший круг и поездки',
  'дом, корни, семья и внутреннее убежище',
  'творчество, влюблённость, радость и игра',
  'повседневный ритм, мастерство, забота о здоровье и дело',
  'партнёрство, близкие союзы и зеркало других людей',
  'глубинные перемены, доверие и общие ресурсы',
  'мировоззрение, дальние дороги, учёба и большие цели',
  'призвание, карьера, репутация и видимый результат',
  'друзья, единомышленники, сообщества и планы на будущее',
  'подсознание, уединение, интуиция и скрытые ресурсы',
];

const PLANET_META = {
  sun:     { name: 'Солнце',   glyph: '☉', role: 'суть личности и воля' },
  moon:    { name: 'Луна',     glyph: '☽', role: 'эмоции и внутренняя опора' },
  mercury: { name: 'Меркурий', glyph: '☿', role: 'мышление и речь' },
  venus:   { name: 'Венера',   glyph: '♀', role: 'любовь, вкус и ценности' },
  mars:    { name: 'Марс',     glyph: '♂', role: 'энергия и способ действовать' },
  jupiter: { name: 'Юпитер',   glyph: '♃', role: 'рост и возможности' },
  saturn:  { name: 'Сатурн',   glyph: '♄', role: 'границы, дисциплина и зрелость' },
  uranus:  { name: 'Уран',     glyph: '♅', role: 'свобода и перемены' },
  neptune: { name: 'Нептун',   glyph: '♆', role: 'воображение и интуиция' },
  pluto:   { name: 'Плутон',   glyph: '♇', role: 'глубинная сила и обновление' },
};

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

function norm360(x) {
  const r = x % 360;
  return r < 0 ? r + 360 : r;
}

function julianDay(year, month, day, utcHours) {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + utcHours / 24 + B - 1524.5;
}

// Гелиоцентрические орбитальные элементы (J2000)
const ORBITS = {
  earth:   [100.4664, 0.98564736, 102.9373, 0.016709, 1.0000],
  mercury: [252.2509, 4.09233445, 77.4561,  0.205630, 0.3871],
  venus:   [181.9798, 1.60213034, 131.5637, 0.006772, 0.7233],
  mars:    [355.4330, 0.52403295, 336.0602, 0.093405, 1.5237],
  jupiter: [34.3515,  0.08309121, 14.3312,  0.048498, 5.2026],
  saturn:  [50.0774,  0.03345965, 93.0572,  0.055546, 9.5549],
  uranus:  [314.0550, 0.01173129, 173.0052, 0.046381, 19.2184],
  neptune: [304.3487, 0.00598103, 48.1202,  0.009456, 30.1104],
  pluto:   [238.9581, 0.00396400, 224.0668, 0.248808, 39.4817],
};

function helioXY(planetKey, d) {
  const [L0, dL, w, e, a] = ORBITS[planetKey];
  const L = norm360(L0 + dL * d);
  const M = norm360(L - w) * DEG;
  let E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
  E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xv = a * (Math.cos(E) - e);
  const yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const v = Math.atan2(yv, xv);
  const r = Math.hypot(xv, yv);
  const lon = v + w * DEG;
  return { x: r * Math.cos(lon), y: r * Math.sin(lon), lon: norm360(lon * RAD) };
}

function moonLongitude(d) {
  const L = norm360(218.3165 + 13.17639648 * d);
  const M = norm360(134.9634 + 13.06499295 * d) * DEG;
  const Ms = norm360(357.5291 + 0.98560028 * d) * DEG;
  const D = norm360(297.8502 + 12.19074912 * d) * DEG;
  const F = norm360(93.2721 + 13.22935024 * d) * DEG;
  const lon =
    L +
    6.289 * Math.sin(M) +
    1.274 * Math.sin(2 * D - M) +
    0.658 * Math.sin(2 * D) +
    0.214 * Math.sin(2 * M) -
    0.186 * Math.sin(Ms) -
    0.114 * Math.sin(2 * F);
  return norm360(lon);
}

function signInfo(lon) {
  const norm = norm360(lon);
  const idx = Math.floor(norm / 30);
  const deg = norm - idx * 30;
  return { sign: ZODIAC[idx], signIndex: idx, degInSign: deg, lon: norm };
}

function calcAngles(jd, lat, lon) {
  const T = (jd - 2451545.0) / 36525.0;
  const gmst = norm360(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T);
  const lst = norm360(gmst + lon);
  const eps = (23.439291 - 0.0130042 * T) * DEG;
  const ramc = lst * DEG;
  const phi = lat * DEG;

  const ascRad = Math.atan2(
    Math.cos(ramc),
    -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))
  );
  const asc = norm360(ascRad * RAD);

  const mcRad = Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps));
  const mc = norm360(mcRad * RAD);

  return { asc, mc, dsc: norm360(asc + 180), ic: norm360(mc + 180) };
}

const ASPECT_DEFS = [
  { id: 'conj', name: 'Соединение', angle: 0, orb: 7, color: '#e6c27a', nature: 'слияние энергий' },
  { id: 'sextile', name: 'Секстиль', angle: 60, orb: 5, color: '#6bb8c8', nature: 'возможность и поддержка' },
  { id: 'square', name: 'Квадрат', angle: 90, orb: 6, color: '#e27d5f', nature: 'напряжение и вызов к росту' },
  { id: 'trine', name: 'Трин', angle: 120, orb: 6, color: '#7ca86c', nature: 'гармоничный поток' },
  { id: 'opp', name: 'Оппозиция', angle: 180, orb: 7, color: '#c87ad6', nature: 'поиск равновесия' },
];

export function computeNatalChart({ dateStr, timeStr, lat, lon, tz, placeName, unknownTime }) {
  const [y, mo, da] = (dateStr || '2004-06-15').split('-').map(Number);
  const [hh, mm] = (unknownTime ? '12:00' : timeStr || '12:00').split(':').map(Number);
  if (!y || !mo || !da) return null;

  const usedTz = Number.isFinite(Number(tz)) ? Number(tz) : 0;
  const utcHours = (hh || 0) + (mm || 0) / 60 - usedTz;
  const jd = julianDay(y, mo, da, utcHours);
  const d = jd - 2451545.0;

  const earth = helioXY('earth', d);
  const sunLon = norm360(earth.lon + 180);
  const moonLon = moonLongitude(d);

  const longitudes = { sun: sunLon, moon: moonLon };
  for (const key of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']) {
    const p = helioXY(key, d);
    const gx = p.x - earth.x;
    const gy = p.y - earth.y;
    longitudes[key] = norm360(Math.atan2(gy, gx) * RAD);
  }

  const safeLat = Math.max(-65, Math.min(65, Number(lat) || 55.75));
  const safeLon = Math.max(-180, Math.min(180, Number(lon) || 37.62));
  const angles = calcAngles(jd, safeLat, safeLon);

  // Равнодомная сетка от Асцендента (12 домов по 30°)
  const houses = Array.from({ length: 12 }, (_, i) => {
    const cusp = norm360(angles.asc + i * 30);
    return { num: i + 1, cusp, ...signInfo(cusp), theme: HOUSE_THEMES[i] };
  });

  const planets = Object.entries(PLANET_META).map(([id, meta]) => {
    const info = signInfo(longitudes[id]);
    const house = unknownTime ? null : Math.floor(norm360(info.lon - angles.asc) / 30) + 1;
    const signText = PLANET_SIGN_TEXT[id]?.[info.sign.id] || '';
    const houseText = house ? ' ' + HOUSE_CONTEXT[house - 1] : '';
    return {
      id,
      ...meta,
      ...info,
      house,
      interpretation: (signText + houseText).trim(),
    };
  });

  // Подсчёт баланса стихий (по 10 планетам + ASC, если время известно)
  const elemCounts = { fire: 0, earth: 0, air: 0, water: 0 };
  for (const p of planets) elemCounts[p.sign.element] += 1;
  const ascInfo = signInfo(angles.asc);
  const mcInfo = signInfo(angles.mc);
  if (!unknownTime) elemCounts[ascInfo.sign.element] += 1;

  const sortedElems = Object.entries(elemCounts).sort((a, b) => b[1] - a[1]);
  const topCount = sortedElems[0][1];
  const dominantElems = sortedElems.filter(([, count]) => count === topCount).map(([k]) => k);
  const dominantElem = dominantElems[0];

  // Проверяем стеллиумы (3 и более планет в одном знаке)
  const bySign = {};
  for (const p of planets) {
    if (!bySign[p.sign.id]) bySign[p.sign.id] = { sign: p.sign, list: [] };
    bySign[p.sign.id].list.push(p.name);
  }
  const stelliums = Object.values(bySign).filter((g) => g.list.length >= 3);

  // Основные аспекты (сортируем по точности орба)
  const aspects = [];
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const a = planets[i];
      const b = planets[j];
      let diff = Math.abs(a.lon - b.lon);
      if (diff > 180) diff = 360 - diff;
      for (const def of ASPECT_DEFS) {
        const delta = Math.abs(diff - def.angle);
        if (delta <= def.orb) {
          const orbActual = Math.round(delta * 10) / 10;
          const desc = describeAspect(a, b, def, orbActual);
          aspects.push({
            a,
            b,
            ...def,
            orbActual,
            title: desc.title,
            text: desc.body,
          });
          break;
        }
      }
    }
  }
  aspects.sort((x, y) => x.orbActual - y.orbActual);

  const sun = planets[0];
  const moon = planets[1];
  const ascDesc = ASC_SIGN_TEXT[ascInfo.sign.id] || '';

  const elemSentence =
    dominantElems.length === 1
      ? 'Ведущая стихия карты — ' + ELEMENTS[dominantElems[0]].name + ' (' + ELEMENTS[dominantElems[0]].desc + ').'
      : 'В карте на равных лидируют две стихии — ' +
        dominantElems.map((k) => ELEMENTS[k].name).join(' и ') +
        '.';

  const stelliumSentence =
    stelliums.length > 0
      ? ' Заметный акцент карты — скопление планет в ' +
        stelliums[0].sign.prep +
        ' (' +
        stelliums[0].list.join(', ') +
        '): эта тема звучит у вас особенно ярко.'
      : '';

  const overview =
    'Солнце в ' +
    sun.sign.prep +
    ' задаёт ядро характера, а Луна в ' +
    moon.sign.prep +
    ' отвечает за ваши чувства и способ восстанавливать силы. ' +
    (unknownTime
      ? 'Время рождения не указано, поэтому сетка домов и Асцендент скрыты — для них нужна точная минута рождения.'
      : 'Асцендент в ' + ascInfo.sign.prep + ' (' + Math.round(ascInfo.degInSign) + '°): ' + ascDesc) +
    ' ' +
    elemSentence +
    stelliumSentence;

  return {
    placeName: placeName || 'Заданные координаты',
    dateStr,
    timeStr: unknownTime ? 'не указано (расчёт на 12:00)' : timeStr,
    unknownTime: Boolean(unknownTime),
    lat: safeLat,
    lon: safeLon,
    tz: usedTz,
    angles: {
      asc: { ...ascInfo, text: ascDesc },
      mc: mcInfo,
      dsc: signInfo(angles.dsc),
      ic: signInfo(angles.ic),
    },
    houses,
    planets,
    aspects: aspects.slice(0, 10),
    elemCounts,
    dominantElem,
    dominantElems,
    stelliums,
    overview,
  };
}
