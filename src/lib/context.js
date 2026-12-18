// Живые толкования карт и связный итоговый вывод таролога (локально в браузере).
// Все тексты опираются на реально выпавшие карты, их позиции, перевёрнутость, вопрос и выбранный тон.

import { cardValence, normalizeTone } from '../data/tones.js';

function positionRole(title) {
  const t = String(title || '').toLowerCase();
  if (t.startsWith('месяц')) return 'month';
  if (t.includes('путь а')) return 'pathA';
  if (t.includes('путь б')) return 'pathB';
  if (t.includes('прошл') || t.includes('корн')) return 'past';
  if (t.includes('настоящ') || t.includes('где вы') || t.includes('ваша позиц') || t.includes('сердце') || t.includes('ситуац')) return 'present';
  if (t.includes('будущ') || t.includes('итог') || t.includes('ближайший шаг') || t.includes('венец') || t.includes('горизонт') || t.includes('вершин')) return 'future';
  if (t.includes('совет') || t.includes('действ') || t.includes('компас')) return 'advice';
  if (t.includes('препятств') || t.includes('помех') || t.includes('пересечен') || t.includes('риск')) return 'obstacle';
  if (t.includes('скрыт') || t.includes('надежд') || t.includes('окружен')) return 'hidden';
  if (t.includes('опор') || t.includes('ресурс') || t.includes('основ') || t.includes('плюс')) return 'resource';
  if (t === 'вы') return 'self';
  if (t.includes('партн') || t.includes('другой')) return 'other';
  if (t.includes('между')) return 'between';
  return 'core';
}

function lowerFirst(text) {
  const s = String(text || '').trim();
  if (!s) return s;
  return s.charAt(0).toLowerCase() + s.slice(1);
}

function trimStop(text) {
  return String(text || '').trim().replace(/[.!?…]+$/, '');
}

// Короткая суть значения карты (первое предложение) — удобно вплетать в живой итоговый разбор.
function shortMeaning(card, reversed) {
  const full = String((reversed ? card.reversed : card.upright) || '').trim();
  const first = full.split(/[.!?]/)[0] || full;
  return lowerFirst(trimStop(first));
}

function cardLabel(d) {
  return '«' + d.card.name + '»' + (d.reversed ? ' (перевёрнутая)' : '');
}

function cardBrief(d) {
  return '«' + d.card.name + '» (' + (d.reversed ? 'перевёрнутая: ' : '') + d.short + ')';
}

const ROLE_NOTE = {
  hard: {
    past: 'Это то, что уже привело вас в сегодняшнюю точку.',
    present: 'Такова реальная картина прямо сейчас — без иллюзий.',
    future: 'Сюда дело придёт, если вы оставите всё как есть.',
    advice: 'Это прямой ориентир к действию.',
    obstacle: 'Вот что на самом деле мешает сдвинуться с места.',
    hidden: 'Фактор, который остаётся за кадром, но реально влияет на исход.',
    resource: 'На это можно и нужно опереться.',
    self: 'Так выглядите вы сами в этой истории.',
    other: 'Так сейчас настроен другой человек.',
    between: 'Вот что происходит между вами на деле.',
    pathA: 'Вот цена и суть первого пути.',
    pathB: 'Вот что принесёт второй путь.',
    month: 'Главная тема и проверка этого месяца.',
    core: 'В этом корень всего вопроса.',
  },
  neutral: {
    past: 'Это показывает, откуда выросла нынешняя ситуация.',
    present: 'Так выглядит текущий момент.',
    future: 'Вероятное развитие событий при нынешнем ходе дел.',
    advice: 'Это практическая подсказка, как лучше поступить.',
    obstacle: 'Здесь обозначено главное ограничение или помеха.',
    hidden: 'Скрытое обстоятельство, которое важно учесть.',
    resource: 'Сильная сторона и опора, доступная вам сейчас.',
    self: 'Ваше состояние и позиция в этих отношениях.',
    other: 'Точка зрения и настрой другого человека.',
    between: 'Реальная динамика между вами.',
    pathA: 'Так раскрывается первый вариант.',
    pathB: 'Так раскрывается второй вариант.',
    month: 'Ключевое настроение и задача этого месяца.',
    core: 'Главный смысл происходящего.',
  },
  soft: {
    past: 'Этот след из прошлого помогает понять, почему вы сейчас чувствуете себя именно так.',
    present: 'Вот что сейчас живёт в центре вашей ситуации.',
    future: 'В эту сторону мягко разворачивается дорога, если сохранять нынешний ритм.',
    advice: 'Бережная подсказка, какой шаг сейчас поддержит вас лучше всего.',
    obstacle: 'Здесь лежит то, что сейчас забирает силы — заметив это, легче себя поберечь.',
    hidden: 'Тихий подтекст ситуации, который стоит услышать.',
    resource: 'Тёплая опора, которая уже есть у вас под рукой.',
    self: 'Ваше живое состояние и то, чего просит сердце.',
    other: 'То, как чувствует и видит происходящее другой человек.',
    between: 'Живая нить между вами прямо сейчас.',
    pathA: 'Вот какую атмосферу принесёт первый путь.',
    pathB: 'Вот как откликнется второй путь.',
    month: 'Настроение и главная подсказка на этот месяц.',
    core: 'Сердцевина вашего вопроса.',
  },
};

const VALENCE_CLOSE = {
  hard: {
    supportive: 'Позиция рабочая и сильная — не упускайте момент.',
    challenging: 'Сигнал серьёзный: учтите этот риск заранее, а не постфактум.',
    balanced: 'Решение за вами — определите конкретный шаг и действуйте.',
  },
  neutral: {
    supportive: 'Знак благоприятный: на это можно опираться при решении.',
    challenging: 'Здесь нужна осмотрительность — не спешите, пока не проясните детали.',
    balanced: 'Положение нейтральное: многое решит ваш ближайший выбор.',
  },
  soft: {
    supportive: 'Добрый знак — позвольте себе опереться на эту поддержку.',
    challenging: 'Отнеситесь к этому месту бережно: не требуйте от себя невозможного и дайте себе опору.',
    balanced: 'У вас есть свобода выбора — двигайтесь в том темпе, в котором вам спокойно.',
  },
};

// Короткий комментарий к разбору вопроса в панели «Ваш вопрос», меняющийся от тона.
export function toneQuestionSummary(analysis, spread, tone) {
  if (!analysis || !spread) return '';
  const t = normalizeTone(tone);
  if (t === 'hard') {
    return 'Вопрос про «' + analysis.title.toLowerCase() + '». Берём расклад «' + spread.title + '» (' + spread.positions.length + ' ' + pluralUnit(spread.positions.length) + ') — разберём всё прямо и без воды.';
  }
  if (t === 'soft') {
    return 'Вижу, что сейчас важнее всего — ' + analysis.intentLabel + '. Расклад «' + spread.title + '» бережно разложит ситуацию по шагам.';
  }
  return 'Запрос относится к теме «' + analysis.title + '». Для такой задачи подходит расклад «' + spread.title + '» (' + spread.positions.length + ' ' + pluralUnit(spread.positions.length) + ').';
}

function pluralUnit(n) {
  const m = n % 10;
  const m100 = n % 100;
  if (m === 1 && m100 !== 11) return 'карта';
  if (m >= 2 && m <= 4 && (m100 < 12 || m100 > 14)) return 'карты';
  return 'карт';
}

export function questionContext(card, reversed, position, analysis, tone, mentor) {
  const t = normalizeTone(tone);
  const meaning = trimStop(reversed ? card.reversed : card.upright);
  const role = positionRole(position.title);
  const question = analysis?.question || '';
  const pos = position.title || 'этой позиции';
  const state = reversed ? ' (перевёрнутая)' : '';
  const val = cardValence(card, reversed);

  const parts = [];
  if (question) {
    const intro =
      t === 'hard'
        ? 'На ваш вопрос «' + question + '» в позиции «' + pos + '» выпала «' + card.name + '»' + state + ' — ' + lowerFirst(meaning) + '.'
        : t === 'soft'
          ? 'В ответ на вопрос «' + question + '» позиция «' + pos + '» открывает «' + card.name + '»' + state + ': ' + lowerFirst(meaning) + '.'
          : 'По вопросу «' + question + '» карта «' + card.name + '»' + state + ' в позиции «' + pos + '» означает: ' + lowerFirst(meaning) + '.';
    parts.push(intro);
  } else {
    parts.push('В позиции «' + pos + '» карта «' + card.name + '»' + state + ' говорит о следующем: ' + lowerFirst(meaning) + '.');
  }

  parts.push(ROLE_NOTE[t][role] || ROLE_NOTE[t].core);

  if (mentor?.goal && (role === 'advice' || role === 'future' || role === 'core')) {
    parts.push('Вы отметили, что для вас главное — «' + trimStop(mentor.goal) + '»: эта карта отвечает именно на этот запрос.');
  }
  if (mentor?.blocker && (role === 'obstacle' || role === 'hidden' || role === 'present' || reversed)) {
    parts.push('Здесь же откликается то, что вас сдерживает: «' + trimStop(mentor.blocker) + '».');
  }

  parts.push(VALENCE_CLOSE[t][val]);

  return {
    question,
    text: parts.join(' '),
  };
}

// Итоговый разбор расклада: живой связный вывод по реально выпавшим картам и вопросу пользователя.
export function buildReadingSynthesis({ drawn, revealed, analysis, tone, mentor, mode, spread }) {
  if (!drawn || !revealed.every(Boolean)) return null;

  const t = normalizeTone(tone);
  const isRunes = mode === 'runes';
  const total = drawn.length;
  const positions = spread.positions;
  const q = analysis?.question || '';

  const enriched = drawn.map((d, idx) => ({
    ...d,
    idx,
    pos: positions[idx]?.title || 'Позиция ' + (idx + 1),
    role: positionRole(positions[idx]?.title || ''),
    val: cardValence(d.card, d.reversed),
    short: shortMeaning(d.card, d.reversed),
  }));

  const first = enriched[0];
  const last = enriched[enriched.length - 1];
  const supportive = enriched.filter((x) => x.val === 'supportive');
  const challenging = enriched.filter((x) => x.val === 'challenging');
  const adviceCard = enriched.find((x) => x.role === 'advice') || last;
  const obstacleCard = enriched.find((x) => x.role === 'obstacle');
  const resourceCard = enriched.find((x) => x.role === 'resource');

  // 1. Главный ответ по конкретному раскладу и реальным картам
  let mainAnswer = '';

  if (total === 1) {
    mainAnswer =
      (q ? 'На вопрос «' + q + '» выпал один знак — ' : 'Главная карта расклада — ') +
      cardLabel(first) +
      ': ' +
      first.short +
      '.';
  } else if (spread.id === 'quick3' || analysis?.category === 'yesno') {
    const score = supportive.length - challenging.length + (last.val === 'supportive' ? 1 : last.val === 'challenging' ? -1 : 0);
    let verdict;
    if (score >= 2) {
      verdict =
        t === 'hard'
          ? 'Ответ склоняется к «да», но при условии, что вы сделаете шаг, на который указывает вторая карта.'
          : t === 'soft'
            ? 'Карты тёплые и склоняются к «да» — у этой задумки есть живой шанс сложиться удачно.'
            : 'По сочетанию карт ответ скорее «да», с опорой на действие из средней позиции.';
    } else if (score <= -2) {
      verdict =
        t === 'hard'
          ? 'Сейчас карты говорят скорее «нет» или «рано»: идти напролом выйдет себе дороже.'
          : t === 'soft'
            ? 'Сейчас карты бережно придерживают вас — ответ скорее «пока нет», нужно сначала убрать напряжение.'
            : 'Текущий расклад склоняется к «нет» или паузе: условия пока не в вашу пользу.';
    } else {
      verdict =
        t === 'hard'
          ? 'Однозначного «да» или «нет» нет — всё решит то, как вы поведёте себя на следующем шаге.'
          : t === 'soft'
            ? 'Ответ живой и не предрешён: здесь многое зависит от вашего настроя и выбранного шага.'
            : 'Ситуация 50 на 50: исход напрямую зависит от выбранного действия.';
    }
    const mid = enriched[1];
    mainAnswer =
      (q ? 'По вопросу «' + q + '»: ' : '') +
      verdict +
      ' Сейчас в деле ' + cardBrief(first) + ', ключ к действию — ' +
      cardBrief(mid) + ', а итог показывает ' + cardBrief(last) + '.';
  } else if (spread.id === 'choice' || spread.id === 'path8') {
    const aCards = enriched.filter((x) => x.role === 'pathA');
    const bCards = enriched.filter((x) => x.role === 'pathB');
    const aText = aCards.map((x) => cardLabel(x) + ' — ' + x.short).join('; ');
    const bText = bCards.map((x) => cardLabel(x) + ' — ' + x.short).join('; ');
    mainAnswer =
      (q ? 'По вашему выбору «' + q + '» карты разводят два сценария. ' : 'Сравнение двух дорог: ') +
      'Путь А: ' + aText + '. ' +
      'Путь Б: ' + bText + '. ' +
      'Ориентир для решения даёт «' + adviceCard.pos + '» — ' + cardLabel(adviceCard) + ' (' + adviceCard.short + ').';
  } else if (spread.id === 'love' || spread.id === 'relations') {
    const selfC = enriched[0];
    const otherC = enriched[1];
    const betweenC = enriched[2];
    mainAnswer =
      (q ? 'По вопросу «' + q + '» расклад показывает обе стороны связи. ' : '') +
      'С вашей стороны звучит ' + cardBrief(selfC) + ', со стороны другого человека — ' +
      cardBrief(otherC) + '. Между вами сейчас ' +
      cardLabel(betweenC) + ' — ' + betweenC.short + '.';
  } else if (spread.id === 'year12') {
    const bestMonths = supportive.slice(0, 3).map((x) => x.pos.split(' · ')[0] + ' (' + x.card.name + ')');
    const carefulMonths = challenging.slice(0, 3).map((x) => x.pos.split(' · ')[0] + ' (' + x.card.name + ')');
    mainAnswer =
      (q ? 'По запросу «' + q + '» год открывается картой ' : 'Год открывается картой ') +
      cardBrief(first) + ', а завершается знаком ' + cardBrief(last) + '. ' +
      (bestMonths.length ? 'Самые ресурсные отрезки: ' + bestMonths.join(', ') + '. ' : '') +
      (carefulMonths.length ? 'Больше внимания и бережности потребуют: ' + carefulMonths.join(', ') + '.' : '');
  } else {
    // Общие, глубокие и большие расклады (three, situation, deep6, celtic10)
    const leadStart =
      t === 'hard'
        ? (q ? 'По вопросу «' + q + '» картина без прикрас такая: ' : 'Картина без прикрас: ') + 'в основе лежит ' + cardBrief(first) + ' («' + first.pos + '»).'
        : t === 'soft'
          ? (q ? 'По вопросу «' + q + '» расклад начинает разговор с карты ' : 'Расклад начинается с карты ') + cardBrief(first) + ' в позиции «' + first.pos + '».'
          : (q ? 'По вопросу «' + q + '» ' : '') + 'исходная точка — ' + cardBrief(first) + ' в позиции «' + first.pos + '».';
    const pieces = [leadStart];
    if (obstacleCard) {
      pieces.push(
        (t === 'hard' ? 'Тормозит дело ' : t === 'soft' ? 'Бережного внимания просит ' : 'Главное, что мешает, — ') +
          cardBrief(obstacleCard) + '.'
      );
    }
    if (resourceCard) {
      pieces.push(
        (t === 'hard' ? 'Ваш рабочий рычаг — ' : t === 'soft' ? 'Тёплая опора рядом — ' : 'Опереться можно на ') +
          cardBrief(resourceCard) + '.'
      );
    }
    if (adviceCard && adviceCard.idx !== last.idx && adviceCard.idx !== first.idx) {
      pieces.push('Подсказка к действию — ' + cardBrief(adviceCard) + '.');
    }
    pieces.push('Итог подводит ' + cardLabel(last) + ' в позиции «' + last.pos + '»: ' + last.short + '.');
    mainAnswer = pieces.join(' ');
  }

  // 2. Баланс опоры и рисков по реально выпавшим картам (без сухой статистики)
  let balanceLine = '';
  if (total > 1) {
    if (supportive.length > 0 && challenging.length > 0) {
      const sup = supportive[0];
      const ch = challenging[0];
      balanceLine =
        t === 'hard'
          ? 'В раскладе есть и рычаг, и риск: сила на вашей стороне в позиции «' + sup.pos + '» (' + sup.card.name + '), но позиция «' + ch.pos + '» (' + ch.card.name + ') требует трезвого расчёта.'
          : t === 'soft'
            ? 'Картина живая и честная: тёплая опора есть в позиции «' + sup.pos + '» (' + sup.card.name + '), а позицию «' + ch.pos + '» (' + ch.card.name + ') стоит пройти чуть мягче и без спешки.'
            : 'Опора расклада — «' + sup.card.name + '» («' + sup.pos + '»), а зона повышенного внимания — «' + ch.card.name + '» («' + ch.pos + '»).';
    } else if (supportive.length === total) {
      balanceLine =
        t === 'hard'
          ? 'Все ' + (isRunes ? 'руны' : 'карты') + ' легли в плюс — редкий случай, когда дорога действительно открыта. Не тормозите сами.'
          : t === 'soft'
            ? 'Весь расклад звучит на редкость светло и ровно — можно доверять этому периоду и двигаться спокойно.'
            : 'Все позиции выкладки складываются благоприятно, без явных скрытых противоречий.';
    } else if (challenging.length === total) {
      balanceLine =
        t === 'hard'
          ? 'Расклад напряжённый целиком: сейчас не время давить на газ. Сначала разберите причины, потом действуйте.'
          : t === 'soft'
            ? 'Карты показывают, что вы устали или ситуация сейчас давит со всех сторон. Сейчас важнее не подвиг, а бережная пауза и забота о себе.'
            : 'Выкладка указывает на сложный период — лучше не форсировать события и пересмотреть план.';
    } else {
      balanceLine =
        t === 'hard'
          ? 'Перевеса судьбы нет — всё в ваших руках. Исход определит то, выполните ли вы совет карты «' + adviceCard.card.name + '».'
          : t === 'soft'
            ? 'Карты оставляют вам много свободы: здесь нет жёсткого приговора, вы сами задаёте тон следующему шагу.'
            : 'Расклад сбалансирован: события будут зависеть от вашего ближайшего решения.';
    }
  }

  // 3. Связка с ответами наставника
  let mentorLine = '';
  if (mentor?.goal || mentor?.blocker) {
    const bits = [];
    if (mentor.goal) bits.push('вы хотите «' + trimStop(mentor.goal) + '»');
    if (mentor.blocker) bits.push('а держит вас «' + trimStop(mentor.blocker) + '»');
    mentorLine =
      'С учётом ваших слов (' +
      bits.join(', ') +
      ') особенно важно присмотреться к карте «' +
      adviceCard.card.name +
      '» в позиции «' +
      adviceCard.pos +
      '» и сопоставить её со своим выводом слева.';
  }

  // 4. Финальное слово таролога в выбранном тоне
  const toneWrap = {
    hard:
      'Итог напрямую: опирайтесь на «' + adviceCard.card.name + '» (' + adviceCard.short + ') и переведите это в один конкретный шаг без откладываний.',
    neutral:
      'Главный вывод: соедините подсказку карты «' + adviceCard.card.name + '» (' + adviceCard.short + ') с реальными фактами вашей ситуации.',
    soft:
      'Тёплый итог: не обязательно решать всё за один вечер — возьмите с собой смысл карты «' + adviceCard.card.name + '» (' + adviceCard.short + ') и сделайте тот шаг, от которого внутри станет спокойнее.',
  }[t];

  return {
    mainAnswer,
    balanceLine,
    mentorLine,
    toneWrap,
  };
}
