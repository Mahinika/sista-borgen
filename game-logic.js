(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SistaBorgenLogic = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const RUN_UPS = Object.freeze([
    { id: 'dmg',   n: 'Pilskada',      c: l => Math.ceil(15 * Math.pow(1.22, l)), max: 30 },
    { id: 'rate',  n: 'Båghastighet',  c: l => Math.ceil(30 * Math.pow(1.28, l)), max: 15 },
    { id: 'multi', n: 'Dubbelpilar',   c: l => Math.ceil(80 * Math.pow(1.90, l)), max: 3 },
    { id: 'wall',  n: 'Murverk',       c: l => Math.ceil(35 * Math.pow(1.30, l)), max: 25 },
    { id: 'gold',  n: 'Guldämbete',    c: l => Math.ceil(40 * Math.pow(1.33, l)), max: 15 }
  ]);

  const META_UPS = Object.freeze([
    { id: 'm_wall',  n: 'Tjockare mur',        d: '+150 murpoäng',            c: l => Math.ceil(5 * Math.pow(1.65, l)),  max: 25 },
    { id: 'm_regen', n: 'Snabb reparation',    d: '+0,6 muråterställning/s',  c: l => Math.ceil(4 * Math.pow(1.60, l)),  max: 25 },
    { id: 'm_dmg',   n: 'Erfarna bågskytter',  d: '+2 permanent pils skada',  c: l => Math.ceil(6 * Math.pow(1.75, l)),  max: 20 },
    { id: 'm_rate',  n: 'Tränade händer',      d: '6 % snabbare skott',       c: l => Math.ceil(6 * Math.pow(1.75, l)),  max: 20 },
    { id: 'm_gold',  n: 'Skatteindrivare',     d: '+10 % guld',               c: l => Math.ceil(5 * Math.pow(1.60, l)),  max: 20 },
    { id: 'm_start', n: 'Krigskassa',          d: '+30 startguld',            c: l => Math.ceil(4 * Math.pow(1.55, l)),  max: 20 },
    { id: 'u_cat',   n: 'Katapult',            d: 'Låser upp: sten slår ner var 6:e sekund', c: () => 25, max: 1 },
    { id: 'u_mage',  n: 'Eldmagiker',          d: 'Låser upp: eldblixt var 9:e sekund',      c: () => 40, max: 1 }
  ]);

  const DEFAULT_META = Object.freeze({ stones: 0, best: 0, lvls: Object.freeze({}) });
  const MAX_STONES = 2147483647;
  const MAX_BEST_SECONDS = 1000000000;

  function defaultMeta() {
    return { stones: 0, best: 0, lvls: {} };
  }

  function finiteNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  }

  function clampInt(value, min, max) {
    return Math.max(min, Math.min(max, Math.trunc(finiteNumber(value))));
  }

  function clampSeconds(value) {
    return Math.max(0, Math.min(MAX_BEST_SECONDS, finiteNumber(value)));
  }

  function upgradeById(id) {
    return META_UPS.find(u => u.id === id) || RUN_UPS.find(u => u.id === id) || null;
  }

  function metaLevel(meta, id) {
    const upgrade = upgradeById(id);
    const raw = meta && meta.lvls ? meta.lvls[id] : 0;
    return clampInt(raw, 0, upgrade ? upgrade.max : 0);
  }

  function parseMeta(raw) {
    if (typeof raw !== 'string' || raw.length === 0) return defaultMeta();

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      return defaultMeta();
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return defaultMeta();

    const levels = {};
    const storedLevels = parsed.lvls && typeof parsed.lvls === 'object' && !Array.isArray(parsed.lvls)
      ? parsed.lvls
      : {};
    for (const upgrade of META_UPS) {
      levels[upgrade.id] = clampInt(storedLevels[upgrade.id], 0, upgrade.max);
    }

    return {
      stones: clampInt(parsed.stones, 0, MAX_STONES),
      best: clampSeconds(parsed.best),
      lvls: levels
    };
  }

  function serializeMeta(meta) {
    const normalized = parseMeta(JSON.stringify(meta || {}));
    return JSON.stringify(normalized);
  }

  function maxWall(run, meta) {
    return 300 + 130 * (run.lvls.wall || 0) + 150 * metaLevel(meta, 'm_wall');
  }

  function arrowDamage(run, meta) {
    return 4 + 2 * (run.lvls.dmg || 0) + 2 * metaLevel(meta, 'm_dmg');
  }

  function fireInterval(run, meta) {
    const value = 0.95 * Math.pow(0.92, run.lvls.rate || 0) * Math.pow(0.94, metaLevel(meta, 'm_rate'));
    return Math.max(0.22, value);
  }

  function goldMultiplier(run, meta) {
    return (1 + 0.15 * (run.lvls.gold || 0)) * (1 + 0.10 * metaLevel(meta, 'm_gold'));
  }

  function wallRegen(meta) {
    return 1.5 + 0.6 * metaLevel(meta, 'm_regen');
  }

  function waveAt(seconds) {
    return Math.floor(Math.max(0, finiteNumber(seconds)) / 20) + 1;
  }

  function stonesEarned(seconds, bosses) {
    return waveAt(seconds) + 2 * clampInt(bosses, 0, MAX_STONES);
  }

  return Object.freeze({
    DEFAULT_META,
    RUN_UPS,
    META_UPS,
    defaultMeta,
    parseMeta,
    serializeMeta,
    metaLevel,
    maxWall,
    arrowDamage,
    fireInterval,
    goldMultiplier,
    wallRegen,
    waveAt,
    stonesEarned
  });
}));
