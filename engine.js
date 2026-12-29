// 순수 게임 규칙 & 프로필 계산 엔진 (브라우저 classic script + Node CommonJS 공용)

const MAX_HP = 30;
const MASTER_ATK = 2;
const MAX_HAND = 7;
const MAX_MANA_CAP = 10;

// 나무위키 기준 속성 상성: 빛 > 어둠 > 물 > 불 > 숲 (> 빛)
const ELEMENT_ADV = { light: 'dark', dark: 'water', water: 'fire', fire: 'forest', forest: 'light' };

const _cardData = (typeof module !== 'undefined' && module.exports && typeof CARD_DB === 'undefined')
  ? require('./cards.js')
  : null;

function _resolveCardDb(cardDb) {
  return cardDb || (typeof CARD_DB !== 'undefined' ? CARD_DB : _cardData.CARD_DB);
}

function _resolveItemDb(itemDb) {
  return itemDb || (typeof ITEM_DB !== 'undefined' ? ITEM_DB : _cardData.ITEM_DB);
}

/** Fisher-Yates shuffle returning a new array. */
function shuffle(arr, rng = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Create initial battle player state with Master in back-center slot 1. */
function makePlayer(name, deckCards, isAi, maxHp = MAX_HP, masterAtk = MASTER_ATK, rng = Math.random) {
  const deckIds = shuffle(deckCards, rng);
  // slots: 0,1,2 = back row (1 is Master); 3,4,5 = front row
  return {
    name,
    isAi,
    hp: maxHp,
    maxHp,
    mana: 2,
    maxMana: 2,
    deck: deckIds,
    hand: [],
    graveyard: [],
    traps: [],
    slots: [null, { isMaster: true, atk: masterAtk, canAttack: true, keywords: [] }, null, null, null, null],
  };
}

/** Instantiate a battlefield creature from CARD_DB. */
function createUnitInstance(cardId, cardDb) {
  const db = _resolveCardDb(cardDb);
  const c = db[cardId];
  if (!c) throw new Error(`Unknown cardId: ${cardId}`);
  return {
    cardId,
    name: c.name,
    element: c.element,
    atk: c.atk,
    hp: c.hp,
    maxHp: c.hp,
    keywords: [...c.keywords],
    canAttack: c.keywords.includes('신속'),
    movedThisTurn: false,
    frozenTurns: 0,
  };
}

/** Return true if any front-row slot (3, 4, 5) is occupied. */
function hasFrontRow(who) {
  return Boolean(who.slots[3] || who.slots[4] || who.slots[5]);
}

/** Compute valid defender slot indices for an attacking unit. */
function getValidAttackTargets(attackerUnit, defender) {
  const targets = [];
  const isRanged = attackerUnit.keywords.includes('원거리');
  const frontExists = hasFrontRow(defender);

  const frontGuards = [3, 4, 5].filter(
    i => defender.slots[i] && defender.slots[i].keywords.includes('수호')
  );

  if (!isRanged && frontExists) {
    if (frontGuards.length > 0) return frontGuards;
    return [3, 4, 5].filter(i => defender.slots[i] !== null);
  }

  for (let i = 0; i < 6; i++) {
    if (i === 1) {
      if (isRanged || !frontExists) targets.push(1);
    } else if (defender.slots[i]) {
      targets.push(i);
    }
  }
  return targets;
}

/** Compute elemental advantage bonus (+1) and final attack damage. */
function computeElementalDamage(attackerUnit, defenderUnit) {
  const hasAdv = !attackerUnit.isMaster && ELEMENT_ADV[attackerUnit.element] === defenderUnit.element;
  return {
    hasAdv,
    damage: attackerUnit.atk + (hasAdv ? 1 : 0),
  };
}

/** Compute Master attack and max HP from profile upgrades and equipped items. */
function computeMasterStats(targetProfile, itemDb) {
  const db = _resolveItemDb(itemDb);
  const wp = targetProfile.equipped?.weapon ? db[targetProfile.equipped.weapon] : null;
  const ar = targetProfile.equipped?.armor ? db[targetProfile.equipped.armor] : null;
  const atk = MASTER_ATK + (targetProfile.upgrades?.atkLv || 0) + (wp ? wp.atk : 0);
  const hp = MAX_HP + ((targetProfile.upgrades?.hpLv || 0) * 3) + (ar ? ar.hp : 0);
  return { atk, hp };
}

/** Group cards by rarity and compute album registration progress. */
function computeAlbumStats(targetProfile, cardDb) {
  const db = _resolveCardDb(cardDb);
  const groups = { N: [], R: [], SR: [], UR: [] };
  Object.values(db).forEach(c => groups[c.rarity].push(c));
  const regCount = (r) => groups[r].filter(c => targetProfile.album[c.id]).length;
  const allLowerDone = ['N', 'R', 'SR'].every(r => regCount(r) === groups[r].length);
  return { groups, regCount, allLowerDone };
}

/** Disenchant cards owned in excess of 3 copies, mutating targetProfile in place. */
function disenchantDuplicatesInProfile(targetProfile, cardDb) {
  const db = _resolveCardDb(cardDb);
  const dustValues = { N: 200, R: 500, SR: 1200, UR: 3000 };
  let totalGold = 0;
  let totalCards = 0;
  Object.keys(targetProfile.collection).forEach(id => {
    const owned = targetProfile.collection[id] || 0;
    const c = db[id];
    if (owned > 3 && c) {
      const excess = owned - 3;
      targetProfile.collection[id] = 3;
      totalCards += excess;
      totalGold += excess * (dustValues[c.rarity] || 10);
    }
  });
  if (totalCards > 0) {
    targetProfile.gold += totalGold;
  }
  return { totalCards, totalGold };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    MAX_HP,
    MASTER_ATK,
    MAX_HAND,
    MAX_MANA_CAP,
    ELEMENT_ADV,
    shuffle,
    makePlayer,
    createUnitInstance,
    hasFrontRow,
    getValidAttackTargets,
    computeElementalDamage,
    computeMasterStats,
    computeAlbumStats,
    disenchantDuplicatesInProfile,
  };
}
