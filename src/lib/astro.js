// Локальный расчёт натальной карты в браузере (без внешних API и геокодеров).
// Используются приближённые аналитические орбитальные элементы (точность ~1–2° для планет).

export const CITIES = [
  { name: 'Москва', lat: 55.7558, lon: 37.6173, tz: 3 },
  { name: 'Санкт-Петербург', lat: 59.9343, lon: 30.3351, tz: 3 },
  { name: 'Великий Новгород', lat: 58.5228, lon: 31.2698, tz: 3 },
  { name: 'Новосибирск', lat: 55.0084, lon: 82.9357, tz: 7 },
  { name: 'Екатеринбург', lat: 56.8389, lon: 60.6057, tz: 5 },
  { name: 'Казань', lat: 55.7961, lon: 49.1064, tz: 3 },
  { name: 'Нижний Новгород', lat: 56.3269, lon: 44.0059, tz: 3 },
  { name: 'Краснодар', lat: 45.0355, lon: 38.9753, tz: 3 },
  { name: 'Самара', lat: 53.1959, lon: 50.1002, tz: 4 },
  { name: 'Ростов-на-Дону', lat: 47.2357, lon: 39.7015, tz: 3 },
  { name: 'Уфа', lat: 54.7388, lon: 55.9721, tz: 5 },
  { name: 'Воронеж', lat: 51.672, lon: 39.1843, tz: 3 },
  { name: 'Пермь', lat: 58.0105, lon: 56.2502, tz: 5 },
  { name: 'Волгоград', lat: 48.708, lon: 44.5133, tz: 3 },
  { name: 'Красноярск', lat: 56.0153, lon: 92.8932, tz: 7 },
  { name: 'Омск', lat: 54.9885, lon: 73.3242, tz: 6 },
  { name: 'Челябинск', lat: 55.1644, lon: 61.4368, tz: 5 },
  { name: 'Калининград', lat: 54.7104, lon: 20.4522, tz: 2 },
  { name: 'Сочи', lat: 43.6028, lon: 39.7342, tz: 3 },
  { name: 'Мурманск', lat: 68.9585, lon: 33.0827, tz: 3 },
  { name: 'Иркутск', lat: 52.2869, lon: 104.305, tz: 8 },
  { name: 'Владивосток', lat: 43.1155, lon: 131.8855, tz: 10 },
  { name: 'Хабаровск', lat: 48.4827, lon: 135.0838, tz: 10 },
  { name: 'Минск', lat: 53.9006, lon: 27.559, tz: 3 },
  { name: 'Алматы', lat: 43.222, lon: 76.8512, tz: 5 },
  { name: 'Астана', lat: 51.1694, lon: 71.4491, tz: 5 },
  { name: 'Киев', lat: 50.4501, lon: 30.5234, tz: 2 },
  { name: 'Тбилиси', lat: 41.7151, lon: 44.8271, tz: 4 },
  { name: 'Ереван', lat: 40.1792, lon: 44.4991, tz: 4 },
  { name: 'Ташкент', lat: 41.2995, lon: 69.2401, tz: 5 },
  { name: 'Стамбул', lat: 41.0082, lon: 28.9784, tz: 3 },
  { name: 'Лондон', lat: 51.5074, lon: -0.1278, tz: 0 },
  { name: 'Париж', lat: 48.8566, lon: 2.3522, tz: 1 },
  { name: 'Берлин', lat: 52.52, lon: 13.405, tz: 1 },
  { name: 'Нью-Йорк', lat: 40.7128, lon: -74.006, tz: -5 },
  { name: 'Токио', lat: 35.6762, lon: 139.6503, tz: 9 },
];

export const ZODIAC = [
  { id: 'aries', name: 'Овен', glyph: '♈', element: 'fire', color: '#e27d5f', trait: 'искра инициативы, прямота и смелость первопроходца' },
  { id: 'taurus', name: 'Телец', glyph: '♉', element: 'earth', color: '#6ba86b', trait: 'устойчивость, чувственная красота и верность себе' },
  { id: 'gemini', name: 'Близнецы', glyph: '♊', element: 'air', color: '#7ea8d8', trait: 'живой ум, любопытство и лёгкость в диалоге' },
  { id: 'cancer', name: 'Рак', glyph: '♋', element: 'water', color: '#6898d4', trait: 'глубокая интуиция, память сердца и бережность' },
  { id: 'leo', name: 'Лев', glyph: '♌', element: 'fire', color: '#e8a048', trait: 'внутренний свет, щедрость и творческое достоинство' },
  { id: 'virgo', name: 'Дева', glyph: '♍', element: 'earth', color: '#7ca86c', trait: 'тонкая наблюдательность, порядок и забота в деталях' },
  { id: 'libra', name: 'Весы', glyph: '♎', element: 'air', color: '#9ab0e0', trait: 'чувство меры, эстетика и стремление к гармонии' },
  { id: 'scorpio', name: 'Скорпион', glyph: '♏', element: 'water', color: '#8d6bd6', trait: 'магнетизм, глубина переживаний и сила трансформации' },
  { id: 'sagittarius', name: 'Стрелец', glyph: '♐', element: 'fire', color: '#d87a4e', trait: 'жажда горизонта, искренность и вера в смысл' },
  { id: 'capricorn', name: 'Козерог', glyph: '♑', element: 'earth', color: '#8a9468', trait: 'выдержка, стратегия и умение строить надолго' },
  { id: 'aquarius', name: 'Водолей', glyph: '♒', element: 'air', color: '#6bb8c8', trait: 'свободолюбие, нестандартный взгляд и предчувствие будущего' },
  { id: 'pisces', name: 'Рыбы', glyph: '♓', element: 'water', color: '#7c88d8', trait: 'богатое воображение, эмпатия и тонкая связь с символами' },
];

export const ELEMENTS = {
  fire: { name: 'Огонь', color: '#e27d5f', desc: 'воля, страсть, импульс к действию и личная искра' },
  earth: { name: 'Земля', color: '#7ca86c', desc: 'практичность, выдержка, опора на реальность и плоды' },
  air: { name: 'Воздух', color: '#7ea8d8', desc: 'мысль, слово, общение, идеи и свежесть взгляда' },
  water: { name: 'Вода', color: '#8d6bd6', desc: 'чувства, интуиция, сны, глубина привязанностей' },
};

const HOUSE_THEMES = [
  'личность, внешнее проявление и способ входить в мир',
  'ресурсы, самоценность, деньги и материальная опора',
  'мышление, учёба, речь, ближайший круг и поездки',
  'дом, корни, семья и внутреннее убежище',
  'творчество, влюблённость, радость и игра',
  'повседневный ритм, мастерство, забота о теле и долг',
  'партнёрство, близкие союзы и зеркало других людей',
  'глубинные перемены, доверие, тайны и общие ресурсы',
  'мировоззрение, дальние дороги, высшие смыслы и учёба',
  'призвание, статус, амбиции и видимый след в мире',
  'единомышленники, мечты, сообщества и образ будущего',
  'подсознание, уединение, интуиция и скрытые дары',
];

const PLANET_META = {
  sun: { name: 'Солнце', glyph: '☉', role: 'суть, волю и внутренний свет' },
  moon: { name: 'Луна', glyph: '☽', role: 'эмоции, интуицию и потребность в безопасности' },
  mercury: { name: 'Меркурий', glyph: '☿', role: 'ум, речь и способ принимать решения' },
  venus: { name: 'Венера', glyph: '♀', role: 'любовь, вкус, притяжение и ценности' },
  mars: { name: 'Марс', glyph: '♂', role: 'энергию, смелость и способ действовать' },
  jupiter: { name: 'Юпитер', glyph: '♃', role: 'рост, удачу и расширение горизонтов' },
  saturn: { name: 'Сатурн', glyph: '♄', role: 'границы, дисциплину и зрелую опору' },
  uranus: { name: 'Уран', glyph: '♅', role: 'свободу, озарения и личную уникальность' },
  neptune: { name: 'Нептун', glyph: '♆', role: 'воображение, мистика и тонкое чутьё' },
  pluto: { name: 'Плутон', glyph: '♇', role: 'глубинная сила и способность к обновлению' },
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

// Гелиоцентрические орбитальные элементы (J2000, приближение для натального колеса)
// [L0, dL/day, w (перигелий), e, a (а.е.)]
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
  // Уравнение Кеплера (2 итерации)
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
  // Упрощённая эклиптическая долгота Луны (точность ~0.5–1°)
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

  // Асцендент (ASC)
  const ascRad = Math.atan2(
    Math.cos(ramc),
    -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))
  );
  const asc = norm360(ascRad * RAD);

  // Середина Неба (MC)
  const mcRad = Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps));
  const mc = norm360(mcRad * RAD);

  return { asc, mc, dsc: norm360(asc + 180), ic: norm360(mc + 180) };
}

const ASPECT_DEFS = [
  { id: 'conj', name: 'Соединение', angle: 0, orb: 7, color: '#e6c27a', nature: 'слияние сил в одну яркую точку' },
  { id: 'sextile', name: 'Секстиль', angle: 60, orb: 5, color: '#6bb8c8', nature: 'мягкая возможность, которая раскрывается через шаг' },
  { id: 'square', name: 'Квадрат', angle: 90, orb: 6, color: '#e27d5f', nature: 'творческое напряжение и вызов к росту' },
  { id: 'trine', name: 'Трин', angle: 120, orb: 6, color: '#7ca86c', nature: 'природный поток, гармония и лёгкая опора' },
  { id: 'opp', name: 'Оппозиция', angle: 180, orb: 7, color: '#c87ad6', nature: 'зеркало противоположностей, ищущих баланс' },
];

export function computeNatalChart({ dateStr, timeStr, lat, lon, tz, placeName, unknownTime }) {
  const [y, mo, da] = (dateStr || '2004-06-15').split('-').map(Number);
  const [hh, mm] = (unknownTime ? '12:00' : timeStr || '12:00').split(':').map(Number);
  if (!y || !mo || !da) return null;

  const utcHours = (hh || 0) + (mm || 0) / 60 - Number(tz || 0);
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
    const house = Math.floor(norm360(info.lon - angles.asc) / 30) + 1;
    const houseTheme = HOUSE_THEMES[house - 1];
    return {
      id,
      ...meta,
      ...info,
      house,
      interpretation:
        meta.name +
        ' в знаке ' +
        info.sign.name +
        ' (' +
        house +
        '-й дом): через ' +
        meta.role +
        ' звучит ' +
        info.sign.trait +
        '. Главная сцена проявления — ' +
        houseTheme +
        '.',
    };
  });

  // Подсчёт баланса стихий
  const elemCounts = { fire: 0, earth: 0, air: 0, water: 0 };
  for (const p of planets) elemCounts[p.sign.element] += 1;
  const ascInfo = signInfo(angles.asc);
  const mcInfo = signInfo(angles.mc);
  if (!unknownTime) elemCounts[ascInfo.sign.element] += 1;

  const dominantElem = Object.entries(elemCounts).sort((a, b) => b[1] - a[1])[0][0];

  // Основные аспекты (берём самые точные среди первых 7 личных и социальных планет + мажорные)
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
          aspects.push({
            a,
            b,
            ...def,
            orbActual: Math.round(delta * 10) / 10,
            text:
              a.name +
              ' ' +
              def.name.toLowerCase() +
              ' ' +
              b.name +
              ': ' +
              def.nature +
              ' между сферами «' +
              a.role.split(',')[0] +
              '» и «' +
              b.role.split(',')[0] +
              '».',
          });
          break;
        }
      }
    }
  }
  aspects.sort((x, y) => x.orbActual - y.orbActual);

  const sun = planets[0];
  const moon = planets[1];

  const overview =
    'Ваше колесо жизни соединяет солнечную природу знака ' +
    sun.sign.name +
    ' (' +
    sun.sign.trait +
    ') и лунную глубину знака ' +
    moon.sign.name +
    ' (' +
    moon.sign.trait +
    '). ' +
    (unknownTime
      ? 'Поскольку время рождения не указано, Асцендент и сетка домов даны ориентировочно на полдень.'
      : 'Асцендент в знаке ' + ascInfo.sign.name + ' задаёт первое впечатление и личный стиль входа в новые обстоятельства.') +
    ' Ведущая стихия карты — ' +
    ELEMENTS[dominantElem].name +
    ' (' +
    ELEMENTS[dominantElem].desc +
    ').';

  return {
    placeName: placeName || 'Заданные координаты',
    dateStr,
    timeStr: unknownTime ? '12:00 (условно)' : timeStr,
    unknownTime: Boolean(unknownTime),
    lat: safeLat,
    lon: safeLon,
    tz: Number(tz || 0),
    angles: {
      asc: ascInfo,
      mc: mcInfo,
      dsc: signInfo(angles.dsc),
      ic: signInfo(angles.ic),
    },
    houses,
    planets,
    aspects: aspects.slice(0, 10),
    elemCounts,
    dominantElem,
    overview,
  };
}
