// Кодирование и восстановление расклада в URL-хеше (#s=...) без сервера.
// Старые ссылки со старыми тонами (calm, romantic) автоматически преобразуются в soft.

import { normalizeTone } from '../data/tones.js';

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64) {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function encodeShareState({ mode, spreadId, tone, drawn, deck, question, mentor, userNote }) {
  const indices = drawn.map((d) => {
    const idx = deck.findIndex((item) => item.id === d.card.id);
    return [idx >= 0 ? idx : 0, d.reversed ? 1 : 0];
  });
  const payload = {
    v: 1,
    m: mode === 'runes' ? 'r' : 't',
    s: spreadId,
    t: normalizeTone(tone),
    c: indices,
  };
  const q = (question || '').trim().slice(0, 180);
  if (q) payload.q = q;
  if (mentor && (mentor.goal || mentor.blocker)) {
    payload.n = [
      (mentor.goal || '').trim().slice(0, 90),
      (mentor.blocker || '').trim().slice(0, 90),
    ];
  }
  const u = (userNote || '').trim().slice(0, 260);
  if (u) payload.u = u;

  return '#s=' + toBase64Url(JSON.stringify(payload));
}

export function decodeShareHash(hash, decksByMode, spreadsByMode) {
  if (!hash || !hash.startsWith('#s=')) return null;
  try {
    const raw = fromBase64Url(hash.slice(3));
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.c) || data.c.length === 0) return null;
    const mode = data.m === 'r' ? 'runes' : 'tarot';
    const deck = decksByMode[mode];
    const spreads = spreadsByMode[mode];
    const spread = spreads.find((sp) => sp.id === data.s) || spreads[0];
    const tone = normalizeTone(data.t);

    const drawn = data.c.slice(0, spread.positions.length).map((pair) => {
      const idx = Array.isArray(pair) ? Number(pair[0]) : 0;
      const rev = Array.isArray(pair) ? Boolean(pair[1]) : false;
      const card = deck[idx] || deck[0];
      const reversible = card.kind === 'rune' ? Boolean(card.reversible) : true;
      return { card, reversed: reversible ? rev : false };
    });
    if (drawn.length !== spread.positions.length) return null;

    const mentor = Array.isArray(data.n)
      ? { goal: String(data.n[0] || ''), blocker: String(data.n[1] || '') }
      : { goal: '', blocker: '' };

    return {
      mode,
      spread,
      tone,
      drawn,
      question: typeof data.q === 'string' ? data.q : '',
      mentor,
      userNote: typeof data.u === 'string' ? data.u : '',
    };
  } catch {
    return null;
  }
}

export function buildShareUrl(state) {
  const hash = encodeShareState(state);
  const base = window.location.origin + window.location.pathname;
  return base + hash;
}
