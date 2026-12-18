// Простой клиентский анализ вопроса: нормализация, ключевые слова/основы, категории.
// Никаких внешних сервисов.

export const categories = {
  love: {
    id: 'love',
    title: 'Любовь и отношения',
    tarotSpread: 'love',
    runeSpread: 'relations',
    stems: ['люб', 'влюб', 'отношен', 'партн', 'парень', 'парн', 'девушк', 'муж', 'жен', 'бывш', 'брак', 'свадьб', 'свидан',
      'чувств', 'ревн', 'измен', 'расстал', 'расстан', 'развод', 'симпат', 'нравлюсь', 'встреч', 'роман', 'сердц', 'помир',
      'вернет', 'вернётся', 'скуча', 'он меня', 'она меня', 'мы с ним', 'мы с ней', 'замуж', 'жених', 'невест'],
  },
  work: {
    id: 'work',
    title: 'Работа и деньги',
    tarotSpread: 'situation',
    runeSpread: 'situation',
    stems: ['работ', 'карьер', 'начальник', 'коллег', 'зарплат', 'деньг', 'денег', 'финанс', 'бизнес', 'проект', 'доход',
      'уволь', 'собеседован', 'вакан', 'должност', 'повышен', 'офис', 'клиент', 'заработ', 'долг', 'кредит', 'покупк',
      'учеб', 'учёб', 'экзамен', 'сессия', 'зачет', 'зачёт', 'диплом', 'универ', 'стажировк', 'профессия', 'сделк', 'прибыл'],
  },
  choice: {
    id: 'choice',
    title: 'Выбор и решение',
    tarotSpread: 'choice',
    runeSpread: 'choice',
    stems: ['выбор', 'выбрать', 'выберу', 'или', 'решен', 'решить', 'стоит ли', 'согласиться', 'переезд', 'менять',
      'вариант', 'правильно ли', 'какой путь', 'куда пойти', 'остаться', 'уйти', 'соглашаться'],
  },
  anxiety: {
    id: 'anxiety',
    title: 'Тревога и будущее',
    tarotSpread: 'three',
    runeSpread: 'three',
    stems: ['тревог', 'тревож', 'боюс', 'боюсь', 'страх', 'страшн', 'беспоко', 'волную', 'пережива', 'будущ', 'что будет',
      'что меня ждет', 'что меня ждёт', 'что ждет', 'что ждёт', 'случится', 'получится', 'удастся', 'надежд', 'паник',
      'неизвестн', 'сомнен', 'переживан'],
  },
  general: {
    id: 'general',
    title: 'Общий вопрос',
    tarotSpread: 'situation',
    runeSpread: 'situation',
    stems: [],
  },
};

export const questionHints = [
  'Любит ли меня этот человек?',
  'Стоит ли мне менять работу?',
  'Какой выбор будет правильным?',
  'Почему мне тревожно за будущее?',
  'Что ждёт меня в этом месяце?',
];

export function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9\s-]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function cleanQuestion(text, max = 200) {
  return String(text || '').replace(/\s+/g, ' ').trim().slice(0, max);
}

export function analyzeQuestion(text) {
  const q = normalize(text);
  if (!q) return null;
  const padded = ' ' + q + ' ';
  const scores = {};
  const matched = {};
  for (const cat of Object.values(categories)) {
    let score = 0;
    const hits = [];
    for (const stem of cat.stems) {
      const s = stem.replace(/ё/g, 'е');
      const found = s.includes(' ') ? padded.includes(' ' + s) || padded.includes(s + ' ') : padded.includes(' ' + s);
      if (found) {
        score += s.includes(' ') ? 2 : 1;
        hits.push(stem);
      }
    }
    scores[cat.id] = score;
    matched[cat.id] = hits;
  }
  // «или» — сильный признак выбора, если нет явной темы
  const order = ['work', 'love', 'choice', 'anxiety'];
  let best = 'general';
  let bestScore = 0;
  for (const id of order) {
    if (scores[id] > bestScore) {
      best = id;
      bestScore = scores[id];
    }
  }
  // Если выбор набрал столько же, сколько другая тема, и в вопросе есть «или» — это выбор между вариантами.
  if (best !== 'choice' && scores.choice > 0 && /\sили\s/.test(padded) && scores.choice >= bestScore) best = 'choice';
  return { category: best, title: categories[best].title, scores, matched: matched[best] || [] };
}

export function recommendedSpread(categoryId, mode) {
  const c = categories[categoryId] || categories.general;
  return mode === 'runes' ? c.runeSpread : c.tarotSpread;
}
