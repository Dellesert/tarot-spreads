// Тон предсказания. Меняет подачу толкования карты/руны и комментарий к позиции.
// Без пугающих и медицинских утверждений.

export const tones = [
  { id: 'hard', title: 'Жёсткий', hint: 'Прямо и без прикрас' },
  { id: 'calm', title: 'Спокойный', hint: 'Мягко и бережно' },
  { id: 'neutral', title: 'Нейтральный', hint: 'Как есть' },
  { id: 'romantic', title: 'Романтичный', hint: 'Тепло и о чувствах' },
];

const lc = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);

const text = {
  card: {
    hard: {
      lead: 'Без прикрас: ',
      uprightTail: 'Хватит ждать подходящего момента — решайте и действуйте.',
      reversedTail: 'Признайте, что здесь что-то идёт не так, и перестаньте это игнорировать.',
    },
    calm: {
      lead: 'Спокойно и бережно: ',
      uprightTail: 'Не торопитесь, всё складывается в своём темпе.',
      reversedTail: 'Отнеситесь к этому мягко: это повод замедлиться и позаботиться о себе.',
    },
    neutral: { lead: '', uprightTail: '', reversedTail: '' },
    romantic: {
      lead: 'Прислушайтесь к сердцу: ',
      uprightTail: 'Пусть это станет поводом быть теплее к себе и к тем, кто дорог.',
      reversedTail: 'Даже в этом есть место для нежности — к себе и к близким.',
    },
  },
  rune: {
    hard: {
      lead: 'Прямо: ',
      uprightTail: 'Руна не оставляет места сомнениям — действуйте решительно.',
      reversedTail: 'Перестаньте откладывать: разберитесь с тем, что мешает.',
    },
    calm: {
      lead: 'Тихо и спокойно: ',
      uprightTail: 'Позвольте этому знаку мягко направить вас.',
      reversedTail: 'Сделайте паузу и отнеситесь к себе бережно.',
    },
    neutral: { lead: '', uprightTail: '', reversedTail: '' },
    romantic: {
      lead: 'С теплом: ',
      uprightTail: 'Этот знак напоминает о тепле, которое стоит беречь.',
      reversedTail: 'Даже здесь можно найти повод для нежности и заботы.',
    },
  },
};

const positionTail = {
  hard: {
    card: { up: 'Смотрите на это честно и не обманывайте себя.', rev: 'Здесь нужна честность с собой, а не оправдания.' },
    rune: { up: 'Примите это всерьёз и действуйте.', rev: 'Признайте задержку и уберите то, что её создаёт.' },
  },
  calm: {
    card: { up: 'Пусть это будет мягкой подсказкой, а не поводом для спешки.', rev: 'Дайте себе время, всё прояснится постепенно.' },
    rune: { up: 'Примите этот знак спокойно, без спешки.', rev: 'Не торопите события — время всё расставит по местам.' },
  },
  neutral: {
    card: { up: 'Карта в прямом положении показывает эту энергию открыто.', rev: 'Перевёрнутая карта говорит, что эта энергия проявляется ослабленно, с задержкой или изнутри.' },
    rune: { up: 'Руна показывает эту энергию открыто.', rev: 'Перевёрнутая руна говорит, что эта энергия проявляется ослабленно или с задержкой.' },
  },
  romantic: {
    card: { up: 'Пусть эта подсказка согреет и вдохновит вас.', rev: 'Отнеситесь к этому с нежностью — и к себе тоже.' },
    rune: { up: 'Пусть этот знак напомнит, как важно тепло рядом.', rev: 'Даже задержка может стать временем для заботы о чувствах.' },
  },
};

const fixedNote = {
  hard: 'У этой руны нет перевёрнутого положения — её послание однозначно.',
  calm: 'У этой руны нет перевёрнутого положения, её смысл всегда звучит ровно.',
  neutral: 'Эта руна не имеет перевёрнутого положения.',
  romantic: 'У этой руны нет перевёрнутого положения — она всегда открыта и искренна.',
};

export function toneMeaning(item, reversed, tone) {
  const kind = item.kind === 'rune' ? 'rune' : 'card';
  const t = text[kind][tone] || text[kind].neutral;
  const base = reversed ? item.reversed : item.upright;
  if (tone === 'neutral') return base;
  const tail = reversed ? t.reversedTail : t.uprightTail;
  return t.lead + lc(base) + (tail ? ' ' + tail : '');
}

export function tonePosition(item, reversed, position, tone) {
  const kind = item.kind === 'rune' ? 'rune' : 'card';
  const p = (positionTail[tone] || positionTail.neutral)[kind];
  let tail;
  if (kind === 'rune' && !item.reversible) tail = fixedNote[tone] || fixedNote.neutral;
  else tail = reversed ? p.rev : p.up;
  return { lead: position.meaning, tail };
}
