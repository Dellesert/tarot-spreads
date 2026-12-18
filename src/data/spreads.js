import {
  celtic10Spread,
  choiceSpread,
  deep6Spread,
  path8Spread,
  quick3Spread,
  runeRelationsSpread,
  year12Spread,
} from './extraSpreads.js';

const positions3 = [
  { title: 'Прошлое', meaning: 'Что повлияло на ситуацию и привело к ней.' },
  { title: 'Настоящее', meaning: 'Что происходит сейчас и в чём суть момента.' },
  { title: 'Будущее', meaning: 'Вероятное развитие событий при нынешнем ходе дел.' },
];

export const tarotSpreads = [
  {
    id: 'day',
    title: 'Одна карта',
    subtitle: 'Совет дня',
    description: 'Одна карта — короткая подсказка и настрой на сегодня.',
    positions: [{ title: 'Совет дня', meaning: 'Главный совет и настроение сегодняшнего дня.' }],
  },
  quick3Spread,
  {
    id: 'three',
    title: 'Три карты',
    subtitle: 'Прошлое · Настоящее · Будущее',
    description: 'Как прошлое привело к настоящему и куда движется ситуация.',
    positions: positions3,
  },
  {
    id: 'situation',
    title: 'Ситуация',
    subtitle: 'Суть · Препятствие · Совет',
    description: 'Разбор вопроса: в чём суть, что мешает и как лучше поступить.',
    positions: [
      { title: 'Суть ситуации', meaning: 'Главное, что происходит на самом деле.' },
      { title: 'Препятствие', meaning: 'Что мешает или на что стоит обратить внимание.' },
      { title: 'Совет', meaning: 'Как лучше поступить.' },
    ],
  },
  {
    id: 'love',
    title: 'Отношения',
    subtitle: 'Вы · Партнёр · Между вами',
    description: 'Взгляд на отношения с двух сторон и на связь между вами.',
    positions: [
      { title: 'Вы', meaning: 'Ваши чувства, состояние и роль в отношениях.' },
      { title: 'Партнёр', meaning: 'Чувства и состояние другого человека.' },
      { title: 'Между вами', meaning: 'Что происходит между вами и куда развиваются отношения.' },
    ],
  },
  choiceSpread,
  deep6Spread,
  path8Spread,
  celtic10Spread,
  year12Spread,
];

export const runeSpreads = [
  {
    id: 'day',
    title: 'Одна руна',
    subtitle: 'Совет дня',
    description: 'Одна руна — короткая подсказка и настрой на сегодня.',
    positions: [{ title: 'Совет дня', meaning: 'Главный совет и настроение сегодняшнего дня.' }],
  },
  quick3Spread,
  {
    id: 'three',
    title: 'Три руны',
    subtitle: 'Прошлое · Настоящее · Будущее',
    description: 'Как прошлое привело к настоящему и куда движется ситуация.',
    positions: positions3,
  },
  {
    id: 'situation',
    title: 'Ситуация',
    subtitle: 'Суть · Препятствие · Совет',
    description: 'Разбор вопроса: в чём суть, что мешает и как лучше поступить.',
    positions: [
      { title: 'Суть ситуации', meaning: 'Главное, что происходит на самом деле.' },
      { title: 'Препятствие', meaning: 'Что мешает или на что стоит обратить внимание.' },
      { title: 'Совет', meaning: 'Как лучше поступить.' },
    ],
  },
  runeRelationsSpread,
  choiceSpread,
];
