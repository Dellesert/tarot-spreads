// Синтез мягких звуков переворота карты, шёпота и рунического камня через Web Audio API.
// Без внешних аудиофайлов и сетевых запросов.

let ctx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function makeNoiseBuffer(audioCtx, durationSec) {
  const length = Math.max(1, Math.floor(audioCtx.sampleRate * durationSec));
  const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    // Мягкий розоватый шум для шелеста бумаги и шёпота
    last = (last + 0.08 * white) / 1.08;
    data[i] = last * 2.4;
  }
  return buffer;
}

export function playCardFlip(enabled = true) {
  if (!enabled) return;
  try {
    const audioCtx = getCtx();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;

    // 1. Шелест переворота картонной карты (полосовой фильтр, скользящий вверх и вниз)
    const swishSrc = audioCtx.createBufferSource();
    swishSrc.buffer = makeNoiseBuffer(audioCtx, 0.34);
    const swishFilter = audioCtx.createBiquadFilter();
    swishFilter.type = 'bandpass';
    swishFilter.frequency.setValueAtTime(650, now);
    swishFilter.frequency.exponentialRampToValueAtTime(2100, now + 0.14);
    swishFilter.frequency.exponentialRampToValueAtTime(820, now + 0.32);
    swishFilter.Q.value = 1.6;

    const swishGain = audioCtx.createGain();
    swishGain.gain.setValueAtTime(0.0001, now);
    swishGain.gain.linearRampToValueAtTime(0.16, now + 0.07);
    swishGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.33);

    swishSrc.connect(swishFilter);
    swishFilter.connect(swishGain);
    swishGain.connect(audioCtx.destination);
    swishSrc.start(now);
    swishSrc.stop(now + 0.35);

    // 2. Лёгкий воздушный «шёпот» — мягкий обертон на посадке карты
    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(396, now + 0.55);

    const oscGain = audioCtx.createGain();
    oscGain.gain.setValueAtTime(0.0001, now + 0.12);
    oscGain.gain.linearRampToValueAtTime(0.032, now + 0.22);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

    osc.connect(oscGain);
    oscGain.connect(audioCtx.destination);
    osc.start(now + 0.12);
    osc.stop(now + 0.6);
  } catch {
    // Игнорируем ограничения автовоспроизведения
  }
}

export function playRuneTap(enabled = true) {
  if (!enabled) return;
  try {
    const audioCtx = getCtx();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;

    // Приглушённый стук камня + глубокий гул
    const clickSrc = audioCtx.createBufferSource();
    clickSrc.buffer = makeNoiseBuffer(audioCtx, 0.12);
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100, now);
    bp.Q.value = 3.2;

    const cg = audioCtx.createGain();
    cg.gain.setValueAtTime(0.0001, now);
    cg.gain.linearRampToValueAtTime(0.14, now + 0.015);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    clickSrc.connect(bp);
    bp.connect(cg);
    cg.connect(audioCtx.destination);
    clickSrc.start(now);
    clickSrc.stop(now + 0.12);

    const hum = audioCtx.createOscillator();
    hum.type = 'triangle';
    hum.frequency.setValueAtTime(220, now + 0.02);
    hum.frequency.exponentialRampToValueAtTime(164, now + 0.48);

    const hg = audioCtx.createGain();
    hg.gain.setValueAtTime(0.0001, now + 0.02);
    hg.gain.linearRampToValueAtTime(0.045, now + 0.09);
    hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

    hum.connect(hg);
    hg.connect(audioCtx.destination);
    hum.start(now + 0.02);
    hum.stop(now + 0.52);
  } catch {
    // Игнорируем ограничения автовоспроизведения
  }
}

export function playShuffle(enabled = true) {
  if (!enabled) return;
  try {
    const audioCtx = getCtx();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.085;
      const src = audioCtx.createBufferSource();
      src.buffer = makeNoiseBuffer(audioCtx, 0.11);
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900 + i * 240, t);
      filter.Q.value = 1.8;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      src.connect(filter);
      filter.connect(g);
      g.connect(audioCtx.destination);
      src.start(t);
      src.stop(t + 0.11);
    }
  } catch {
    // Игнорируем
  }
}
