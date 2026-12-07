const test = require('node:test');
const assert = require('node:assert/strict');
const logic = require('../game-logic.js');

test('sanitizes missing, malformed, and out-of-range saved progress', () => {
  assert.deepEqual(logic.parseMeta(null), logic.defaultMeta());
  assert.deepEqual(logic.parseMeta('{not json'), logic.defaultMeta());

  const meta = logic.parseMeta(JSON.stringify({
    stones: -10,
    best: 'not a number',
    lvls: { m_wall: 999, m_rate: -4, m_gold: '2', unknown: 100 }
  }));

  assert.equal(meta.stones, 0);
  assert.equal(meta.best, 0);
  assert.equal(meta.lvls.m_wall, 25);
  assert.equal(meta.lvls.m_rate, 0);
  assert.equal(meta.lvls.m_gold, 2);
  assert.equal(meta.lvls.unknown, undefined);
});

test('round-trips only valid progress fields', () => {
  const source = {
    stones: 12,
    best: 42.5,
    lvls: { m_wall: 2, m_dmg: 1, ignored: 99 }
  };
  const restored = logic.parseMeta(logic.serializeMeta(source));

  assert.deepEqual(restored, {
    stones: 12,
    best: 42.5,
    lvls: {
      m_wall: 2,
      m_regen: 0,
      m_dmg: 1,
      m_rate: 0,
      m_gold: 0,
      m_start: 0,
      u_cat: 0,
      u_mage: 0
    }
  });
});

test('calculates permanent and run upgrades together', () => {
  const run = { lvls: { wall: 2, dmg: 3, rate: 2, gold: 1 } };
  const meta = { lvls: { m_wall: 3, m_dmg: 2, m_rate: 1, m_gold: 2, m_regen: 4 } };

  assert.equal(logic.maxWall(run, meta), 1010);
  assert.equal(logic.arrowDamage(run, meta), 14);
  assert.equal(logic.goldMultiplier(run, meta), 1.38);
  assert.equal(logic.wallRegen(meta), 3.9);
  assert.ok(logic.fireInterval(run, meta) < 0.95);
});

test('keeps the minimum automatic fire interval', () => {
  const run = { lvls: { rate: 15 } };
  const meta = { lvls: { m_rate: 20 } };
  assert.equal(logic.fireInterval(run, meta), 0.22);
});

test('calculates waves and stone rewards at boundaries', () => {
  assert.equal(logic.waveAt(0), 1);
  assert.equal(logic.waveAt(19.99), 1);
  assert.equal(logic.waveAt(20), 2);
  assert.equal(logic.stonesEarned(0, 0), 1);
  assert.equal(logic.stonesEarned(150, 2), 12);
});

test('upgrade costs and maximum levels are exposed to the UI', () => {
  const damage = logic.RUN_UPS.find(u => u.id === 'dmg');
  const catapult = logic.META_UPS.find(u => u.id === 'u_cat');

  assert.equal(damage.c(0), 15);
  assert.ok(damage.c(1) > damage.c(0));
  assert.equal(damage.max, 30);
  assert.equal(catapult.c(0), 25);
  assert.equal(catapult.max, 1);
});
