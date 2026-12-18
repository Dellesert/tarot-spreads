// Перемешивание Фишера — Йетса с криптографическим источником случайности.
function randomInt(maxExclusive) {
  const c = globalThis.crypto;
  if (c && typeof c.getRandomValues === 'function') {
    const range = 0x100000000;
    const limit = range - (range % maxExclusive); // отбрасываем хвост ради равномерности
    const buf = new Uint32Array(1);
    let x;
    do {
      c.getRandomValues(buf);
      x = buf[0];
    } while (x >= limit);
    return x % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

export function shuffle(array) {
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Тянем count карт без повторов; каждая может лечь перевёрнутой (~30%).
export function drawCards(cards, count, allowReversed = true) {
  return shuffle(cards)
    .slice(0, count)
    .map((card) => ({ card, reversed: allowReversed && card.reversible !== false && randomInt(10) < 3 }));
}
