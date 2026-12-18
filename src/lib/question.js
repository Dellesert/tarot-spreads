// Локальный разбор вопроса пользователя в браузере: тема, подтема, намерение, ключевые слова,
// подбор расклада и наводящие вопросы режима наставника.

export const questionHints = [
  'Любит ли меня этот человек?',
  'Стоит ли мне менять работу?',
  'Что ждёт меня в ближайший месяц?',
  'Как справиться с тревогой и найти опору?',
  'Какой путь выбрать: остаться или уйти?',
];

const CATEGORIES = [
  {
    id: 'choice',
    title: 'Выбор и развилка',
    weight: 2,
    patterns: [
      'выбрат', 'выбор', 'стоит ли', 'или ', 'решить', 'решени', 'перейти', 'уйти или',
      'остаться', 'соглаш', 'отказ', 'вариант', 'путь', 'поступать', 'рискнуть',
    ],
  },
  {
    id: 'love',
    title: 'Любовь и отношения',
    weight: 1.8,
    patterns: [
      'люб', 'отношен', 'чувств', 'парен', 'девуш', 'муж', 'жен', 'бывш', 'встреч',
      'напишет', 'вернёт', 'вернет', 'измен', 'ревн', 'брак', 'свидан', 'влюб',
      'партн', 'сердц', 'расста', 'помирим', 'скуча', 'нравл', 'симпат',
    ],
  },
  {
    id: 'work',
    title: 'Работа, учёба и деньги',
    weight: 1.8,
    patterns: [
      'работ', 'деньг', 'денег', 'финанс', 'карьер', 'должн', 'зарплат', 'проект',
      'бизнес', 'учёб', 'учеб', 'экзамен', 'сесси', 'универ', 'коллег', 'начальн',
      'собесед', 'доход', 'сделк', 'подработ', 'диплом', 'заказ',
    ],
  },
  {
    id: 'anxiety',
    title: 'Тревога, страхи и опора',
    weight: 1.6,
    patterns: [
      'тревог', 'боюсь', 'страх', 'пережив', 'устал', 'выгор', 'тяжел', 'одиноч',
      'груст', 'паник', 'сомнен', 'спокой', 'опор', 'сил нет', 'депресс', 'плохо',
      'больно', 'напряж', 'запутал', 'потерял',
    ],
  },
  {
    id: 'self',
    title: 'Путь и самопознание',
    weight: 1.4,
    patterns: [
      'предназнач', 'талант', 'куда двиг', 'чего я хочу', 'мой путь', 'урок',
      'смысл', 'развит', 'внутренн', 'интуиц', 'перемен', 'новый этап', 'рост',
    ],
  },
];

const INTENTS = [
  { id: 'decision', label: 'принять решение', patterns: ['стоит ли', 'выбрат', 'или ', 'решить', 'уйти', 'остаться', 'рискнуть'] },
  { id: 'feelings', label: 'понять истинные чувства', patterns: ['любит', 'чувств', 'думает обо мне', 'напишет', 'скуча', 'относится'] },
  { id: 'forecast', label: 'увидеть развитие событий', patterns: ['что жд', 'будет ли', 'как сложит', 'в ближайш', 'перспектив', 'итог'] },
  { id: 'clarity', label: 'найти причину и ясность', patterns: ['почему', 'зачем', 'в чём причина', 'что происходит', 'что скрыто'] },
  { id: 'support', label: 'вернуть спокойствие и опору', patterns: ['как справиться', 'тревог', 'устал', 'боюсь', 'опор', 'успоко'] },
];

const STOP_WORDS = new Set([
  'что', 'как', 'где', 'когда', 'почему', 'зачем', 'или', 'меня', 'мне', 'мой', 'моя', 'мои',
  'это', 'этот', 'эта', 'эти', 'быть', 'есть', 'для', 'над', 'под', 'при', 'про', 'без',
  'если', 'чтобы', 'будет', 'стоит', 'можно', 'нужно', 'надо', 'очень', 'сейчас', 'после',
  'перед', 'между', 'через', 'себя', 'себе', 'тебя', 'него', 'неё', 'ними', 'оно', 'они',
]);

export function cleanQuestion(raw) {
  return String(raw || '').replace(/\s+/g, ' ').trim();
}

function extractFocusWords(text) {
  const words = text
    .toLowerCase()
    .replace(/[^a-zа-яё0-9\s-]/gi, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  const unique = [];
  for (const w of words) {
    if (!unique.includes(w)) unique.push(w);
    if (unique.length >= 3) break;
  }
  return unique;
}

export function analyzeQuestion(raw) {
  const q = cleanQuestion(raw);
  if (!q) return null;
  const low = q.toLowerCase();

  const scores = CATEGORIES.map((cat) => {
    let hits = 0;
    for (const p of cat.patterns) {
      if (low.includes(p)) hits += 1;
    }
    return { cat, score: hits * cat.weight, hits };
  }).filter((x) => x.hits > 0);

  scores.sort((a, b) => b.score - a.score);

  const primary = scores[0]
    ? { id: scores[0].cat.id, title: scores[0].cat.title }
    : { id: 'general', title: 'Общий запрос' };
  const secondary = scores[1]
    ? { id: scores[1].cat.id, title: scores[1].cat.title }
    : null;

  let intent = { id: 'advice', label: 'увидеть подсказку и верный шаг' };
  for (const item of INTENTS) {
    if (item.patterns.some((p) => low.includes(p))) {
      intent = { id: item.id, label: item.label };
      break;
    }
  }

  const focusWords = extractFocusWords(q);

  return {
    question: q,
    category: primary.id,
    title: primary.title,
    secondaryCategory: secondary ? secondary.id : null,
    secondaryTitle: secondary ? secondary.title : null,
    intent: intent.id,
    intentLabel: intent.label,
    focusWords,
  };
}

export function recommendedSpread(category, mode) {
  if (mode === 'runes') {
    if (category === 'love') return 'relations';
    if (category === 'choice') return 'choice';
    if (category === 'anxiety') return 'situation';
    if (category === 'work' || category === 'self') return 'three';
    return 'three';
  }
  if (category === 'love') return 'love';
  if (category === 'choice') return 'choice';
  if (category === 'anxiety') return 'situation';
  if (category === 'work' || category === 'self') return 'three';
  return 'three';
}

export function getMentorPrompts(category) {
  const byCat = {
    love: {
      goalQ: 'Чего вы на самом деле ждёте от этого расклада в чувствах?',
      goalChips: ['Понять искренность человека', 'Решить, давать ли шанс', 'Увидеть, куда мы идём', 'Отпустить и исцелить сердце'],
      blockerQ: 'Что сейчас ранит или держит в напряжении сильнее всего?',
      blockerChips: ['Молчание и неясность', 'Страх снова обжечься', 'Недосказанность между нами', 'Сомнения в своих чувствах'],
    },
    work: {
      goalQ: 'Какой результат для вас сейчас главный в деле или учёбе?',
      goalChips: ['Понять, стоит ли менять курс', 'Увидеть рост и доход', 'Найти скрытую возможность', 'Справиться с нагрузкой'],
      blockerQ: 'Что тормозит движение прямо сейчас?',
      blockerChips: ['Страх нестабильности', 'Усталость и выгорание', 'Нехватка ясности в шагах', 'Давление окружения'],
    },
    choice: {
      goalQ: 'По какому критерию вы хотите выбрать свой путь?',
      goalChips: ['Где больше спокойствия', 'Где больше роста и свободы', 'Что честнее по отношению к себе', 'Где меньше потерь'],
      blockerQ: 'Из-за чего решение откладывается?',
      blockerChips: ['Боюсь пожалеть о выборе', 'Жалко отпускать привычное', 'Слишком мало фактов', 'Разрываюсь между «надо» и «хочу»'],
    },
    anxiety: {
      goalQ: 'Какую опору вам важнее всего услышать сегодня?',
      goalChips: ['Увидеть, что на самом деле под контролем', 'Понять, откуда берётся тревога', 'Найти один бережный шаг', 'Услышать знак надежды'],
      blockerQ: 'Какая мысль крутится по кругу чаще остальных?',
      blockerChips: ['Что я не справлюсь', 'Что время уходит', 'Что случится худшее', 'Что я одна с этим'],
    },
  };
  return (
    byCat[category] || {
      goalQ: 'Что для вас сейчас важнее всего прояснить в этом вопросе?',
      goalChips: ['Увидеть скрытую причину', 'Понять ближайший шаг', 'Проверить свою интуицию', 'Увидеть перспективу'],
      blockerQ: 'Что больше всего мешает или тревожит прямо сейчас?',
      blockerChips: ['Неопределённость', 'Сомнения в себе', 'Внешние обстоятельства', 'Усталость от ожидания'],
    }
  );
}
