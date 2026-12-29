const test = require('node:test');
const assert = require('node:assert/strict');

const {
  CARD_DB,
  SHOP_PACKS,
  STARTER_DECKS,
  STORY_STAGES,
  ITEM_DB,
} = require('../cards.js');
const {
  MAX_HP,
  MASTER_ATK,
  ELEMENT_ADV,
  makePlayer,
  createUnitInstance,
  hasFrontRow,
  getValidAttackTargets,
  computeElementalDamage,
  computeMasterStats,
  computeAlbumStats,
  disenchantDuplicatesInProfile,
} = require('../engine.js');

test('CARD_DB references in packs, starter decks, and story stages are all valid', () => {
  for (const [packKey, pack] of Object.entries(SHOP_PACKS)) {
    assert.ok(Array.isArray(pack.pool) && pack.pool.length > 0, `${packKey} pool non-empty`);
    for (const cardId of pack.pool) {
      assert.ok(CARD_DB[cardId], `${packKey} references unknown card ${cardId}`);
    }
  }
  for (const [deckKey, deck] of Object.entries(STARTER_DECKS)) {
    assert.equal(deck.cards.length, 20, `${deckKey} should have 20 cards`);
    for (const cardId of deck.cards) {
      assert.ok(CARD_DB[cardId], `${deckKey} references unknown card ${cardId}`);
    }
  }
  for (const stage of STORY_STAGES) {
    assert.ok(STARTER_DECKS[stage.deckKey], `Story ${stage.id} references valid deckKey ${stage.deckKey}`);
  }
});

test('makePlayer places Master in slot 1 with configured HP and ATK', () => {
  const p = makePlayer('Hero', ['f_orc_warrior', 'f_goblin'], false, 35, 4, () => 0.5);
  assert.equal(p.hp, 35);
  assert.equal(p.maxHp, 35);
  assert.equal(p.slots[1].isMaster, true);
  assert.equal(p.slots[1].atk, 4);
  assert.equal(p.deck.length, 2);
});

test('createUnitInstance sets canAttack immediately only for 신속 units', () => {
  const fastCard = Object.values(CARD_DB).find(c => c.type === 'creature' && c.keywords.includes('신속'));
  const normalCard = Object.values(CARD_DB).find(c => c.type === 'creature' && !c.keywords.includes('신속'));
  assert.ok(fastCard && normalCard);

  assert.equal(createUnitInstance(fastCard.id).canAttack, true);
  assert.equal(createUnitInstance(normalCard.id).canAttack, false);
});

test('getValidAttackTargets enforces front row, Guard priority, and Ranged bypass', () => {
  const defender = makePlayer('AI', [], true);
  const normalAttacker = { keywords: [], element: 'fire', atk: 3 };
  const rangedAttacker = { keywords: ['원거리'], element: 'fire', atk: 3 };

  // Empty front row: normal attacker can hit back-row Master (slot 1)
  assert.equal(hasFrontRow(defender), false);
  assert.deepEqual(getValidAttackTargets(normalAttacker, defender), [1]);

  // Front row unit blocks Master for melee, but not for Ranged
  defender.slots[3] = { name: 'Front', keywords: [] };
  defender.slots[0] = { name: 'Back', keywords: [] };
  assert.equal(hasFrontRow(defender), true);
  assert.deepEqual(getValidAttackTargets(normalAttacker, defender), [3]);
  assert.deepEqual(getValidAttackTargets(rangedAttacker, defender), [0, 1, 3]);

  // Guard unit in front row forces melee attackers to target Guard only
  defender.slots[4] = { name: 'Guard', keywords: ['수호'] };
  assert.deepEqual(getValidAttackTargets(normalAttacker, defender), [4]);
});

test('computeElementalDamage applies +1 for elemental advantage and skips Master', () => {
  for (const [atkEl, defEl] of Object.entries(ELEMENT_ADV)) {
    const res = computeElementalDamage({ atk: 3, element: atkEl }, { element: defEl });
    assert.equal(res.hasAdv, true);
    assert.equal(res.damage, 4);
  }
  const neutral = computeElementalDamage({ atk: 3, element: 'fire' }, { element: 'fire' });
  assert.equal(neutral.hasAdv, false);
  assert.equal(neutral.damage, 3);

  const master = computeElementalDamage({ isMaster: true, atk: 5, element: 'light' }, { element: 'dark' });
  assert.equal(master.hasAdv, false);
  assert.equal(master.damage, 5);
});

test('computeMasterStats combines base stats, upgrades, and equipped items', () => {
  const stats = computeMasterStats({
    upgrades: { atkLv: 2, hpLv: 3 },
    equipped: { weapon: 'wp_iron', armor: 'ar_plate' },
  }, ITEM_DB);
  assert.equal(stats.atk, MASTER_ATK + 2 + ITEM_DB.wp_iron.atk);
  assert.equal(stats.hp, MAX_HP + 3 * 3 + ITEM_DB.ar_plate.hp);
});

test('disenchantDuplicatesInProfile preserves up to 3 copies and grants gold', () => {
  const nCard = Object.values(CARD_DB).find(c => c.rarity === 'N');
  const srCard = Object.values(CARD_DB).find(c => c.rarity === 'SR');
  const targetProfile = {
    gold: 100,
    collection: {
      [nCard.id]: 5,  // 2 excess -> 400G
      [srCard.id]: 3, // 0 excess
    },
  };
  const result = disenchantDuplicatesInProfile(targetProfile);
  assert.equal(result.totalCards, 2);
  assert.equal(result.totalGold, 400);
  assert.equal(targetProfile.collection[nCard.id], 3);
  assert.equal(targetProfile.collection[srCard.id], 3);
  assert.equal(targetProfile.gold, 500);
});

test('computeAlbumStats detects completion when all N/R/SR cards are registered', () => {
  const album = {};
  for (const c of Object.values(CARD_DB)) {
    if (c.rarity !== 'UR') album[c.id] = true;
  }
  const stats = computeAlbumStats({ album });
  assert.equal(stats.allLowerDone, true);
});
