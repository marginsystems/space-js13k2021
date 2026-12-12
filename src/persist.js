import cards from './cards.js';

const SAVE_KEY = 'shuttledeck_owa_v2';

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { bestScore: 0, bestSector: 0, deliveries: 0 };
    const p = JSON.parse(raw);
    return {
      bestScore: Number(p.bestScore) || 0,
      bestSector: Number(p.bestSector) || 0,
      deliveries: Number(p.deliveries) || 0,
    };
  } catch (_) {
    return { bestScore: 0, bestSector: 0, deliveries: 0 };
  }
}

function saveStats(s) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
  } catch (_) {}
}

export default (() => {
  let minerals = 0;
  let level = 0;
  let handSize = 3;
  let maxEnergy = 5;
  let maxShield = 3;
  let deck = [];
  let score = 0;
  let lastSubmitted = 0;
  let asteroidsBlasted = 0;
  let stats = loadSave();

  const submitOwaScore = (finalFlag) => {
    const val = Math.max(0, Math.round(score));
    if (val > stats.bestScore) {
      stats.bestScore = val;
      saveStats(stats);
    }
    const sectorNum = Math.min(14, level + 1);
    if (sectorNum > stats.bestSector) {
      stats.bestSector = sectorNum;
      saveStats(stats);
    }
    if (val <= 0) return;
    if (!finalFlag && val <= lastSubmitted) return;
    lastSubmitted = Math.max(lastSubmitted, val);
    try {
      if (typeof window !== 'undefined' && window.OWA && typeof window.OWA.score === 'function') {
        window.OWA.score(val, {
          final: Boolean(finalFlag),
          meta: { sector: sectorNum, minerals, blasts: asteroidsBlasted },
        });
      }
    } catch (_) {}
  };

  const a = {
    reset: () => {
      minerals = 0;
      level = 0;
      handSize = 3;
      maxEnergy = 5;
      maxShield = 3;
      score = 0;
      lastSubmitted = 0;
      asteroidsBlasted = 0;
      deck = [
        cards[0], cards[0], cards[0],
        cards[1], cards[1], cards[1],
        cards[2], cards[2], cards[2],
      ];
    },

    getMinerals: () => minerals,
    addMineral: (m) => { minerals += m; },

    getScore: () => score,
    addScore: (pts) => {
      score = Math.max(0, score + Math.round(pts));
      if (score > stats.bestScore) {
        stats.bestScore = score;
        saveStats(stats);
      }
      if (window.__SD_UI && window.__SD_UI.syncHud) window.__SD_UI.syncHud();
    },
    recordBlast: () => { asteroidsBlasted += 1; },
    getBlasts: () => asteroidsBlasted,
    submitScore: (finalFlag = false) => submitOwaScore(finalFlag),
    recordDelivery: () => {
      stats.deliveries = (stats.deliveries || 0) + 1;
      stats.bestSector = 14;
      saveStats(stats);
    },
    getStats: () => stats,

    getLevel: () => level,
    setLevel: (l) => {
      level = l;
      if (window.__SD_UI && window.__SD_UI.syncHud) window.__SD_UI.syncHud();
    },

    getHandSize: () => handSize,
    setHandSize: (e) => { handSize = e; },

    getMaxEnergy: () => maxEnergy,
    setMaxEnergy: (e) => { maxEnergy = e; },

    getMaxShield: () => maxShield,
    setMaxShield: (e) => { maxShield = e; },

    getDeck: () => deck,
    addToDeck: (c) => { deck.push(c); },
  };
  a.reset();

  return a;
})();
