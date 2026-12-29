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

/** Draw one card, applying fatigue damage on empty deck or milling on full hand. */
function drawCardInBattle(who, silent = false, hooks = {}, cardDb) {
  const db = _resolveCardDb(cardDb);
  const { onLog = () => {}, onCheckWinner = () => {} } = hooks;
  if (who.deck.length === 0) {
    who.hp = Math.max(0, who.hp - 2);
    if (!silent) onLog(`${who.name}의 덱이 고갈되어 탈진 피해 2!`, who.isAi ? 'ai' : 'player');
    onCheckWinner();
    return;
  }
  const cardId = who.deck.pop();
  if (who.hand.length >= MAX_HAND) {
    who.graveyard.push(cardId);
    if (!silent) onLog(`${who.name}의 패가 가득 차 ${db[cardId].name}이(가) 묘지로 갔습니다.`, who.isAi ? 'ai' : 'player');
    return;
  }
  who.hand.push(cardId);
}

/** Summon a creature into slotIdx and trigger any opponent on_summon trap. */
function summonUnitInBattle(who, opp, cardId, slotIdx, hooks = {}, cardDb) {
  const db = _resolveCardDb(cardDb);
  const { onLog = () => {}, onSfx = () => {}, onToast = () => {} } = hooks;
  const unit = createUnitInstance(cardId, db);
  who.slots[slotIdx] = unit;
  onSfx('summon');
  onLog(`${who.name}이(가) [${unit.name}]을(를) 소환했습니다.`, who.isAi ? 'ai' : 'player');

  const trapIdx = opp.traps.findIndex(t => db[t].trigger === 'on_summon');
  if (trapIdx !== -1) {
    const trapId = opp.traps.splice(trapIdx, 1)[0];
    const trap = db[trapId];
    opp.graveyard.push(trapId);
    onSfx('trap');
    onLog(`함정 발동! ${opp.name}의 [${trap.name}]!`, opp.isAi ? 'ai' : 'player');
    onToast(`🔮 함정 발동: ${trap.name}!`);
    if (trap.effect === 'trap_damage_summon') {
      unit.hp -= trap.value;
      onLog(`[${unit.name}]에게 ${trap.value} 피해!`, 'system');
      if (unit.hp <= 0) {
        who.slots[slotIdx] = null;
        who.graveyard.push(unit.cardId);
        onLog(`[${unit.name}]이(가) 함정에 의해 파괴되었습니다.`, 'system');
      }
    } else if (trap.effect === 'trap_weaken_summon') {
      unit.atk = Math.max(0, unit.atk - trap.value);
      onLog(`[${unit.name}]의 공격력이 ${trap.value} 감소했습니다.`, 'system');
    }
  }
}

/** Resolve a magic card effect against who/opp. */
function castMagicInBattle(who, opp, cardId, targetSlot = null, hooks = {}, cardDb) {
  const db = _resolveCardDb(cardDb);
  const { onLog = () => {}, onSfx = () => {}, onToast = () => {}, onCheckWinner = () => {}, rng = Math.random } = hooks;
  const c = db[cardId];
  onSfx('magic');
  who.graveyard.push(cardId);
  onLog(`${who.name}이(가) 마법 [${c.name}] 발동!`, who.isAi ? 'ai' : 'player');
  if (c.effect === 'wolfrain_burst' || c.effect === 'freeze_all' || c.effect === 'aoe_enemy' || c.effect === 'revive_two') {
    onToast(`⚡ ${c.name} 발동!`);
  }

  if (c.effect === 'damage_target') {
    if (targetSlot === 1) {
      opp.hp = Math.max(0, opp.hp - c.value);
      onLog(`${opp.name} 마스터에게 ${c.value} 피해!`, 'system');
    } else if (opp.slots[targetSlot]) {
      const u = opp.slots[targetSlot];
      u.hp -= c.value;
      onLog(`[${u.name}]에게 ${c.value} 피해!`, 'system');
      if (u.hp <= 0) {
        opp.slots[targetSlot] = null;
        opp.graveyard.push(u.cardId);
        onLog(`[${u.name}] 처치!`, 'system');
      }
    }
  } else if (c.effect === 'aoe_enemy') {
    for (let i = 0; i < 6; i++) {
      if (i === 1 || !opp.slots[i]) continue;
      opp.slots[i].hp -= c.value;
      if (opp.slots[i].hp <= 0) {
        onLog(`[${opp.slots[i].name}] 처치!`, 'system');
        opp.graveyard.push(opp.slots[i].cardId);
        opp.slots[i] = null;
      }
    }
  } else if (c.effect === 'freeze_all') {
    for (let i = 0; i < 6; i++) {
      if (i === 1 || !opp.slots[i]) continue;
      opp.slots[i].hp -= c.value;
      opp.slots[i].frozenTurns = 1;
      opp.slots[i].canAttack = false;
      if (opp.slots[i].hp <= 0) {
        onLog(`[${opp.slots[i].name}] 빙결 후 처치!`, 'system');
        opp.graveyard.push(opp.slots[i].cardId);
        opp.slots[i] = null;
      }
    }
  } else if (c.effect === 'draw_cards') {
    for (let k = 0; k < c.value; k++) drawCardInBattle(who, false, hooks, db);
  } else if (c.effect === 'heal_master') {
    who.hp = Math.min(who.maxHp, who.hp + c.value);
    onLog(`${who.name} 마스터 체력 +${c.value} 회복!`, 'system');
  } else if (c.effect === 'buff_all_allies' || c.effect === 'buff_element') {
    for (let i = 0; i < 6; i++) {
      const u = who.slots[i];
      if (!u || u.isMaster) continue;
      if (c.effect === 'buff_element' && u.element !== c.targetElement) continue;
      u.atk += c.atk;
      u.hp += c.hp;
      u.maxHp += c.hp;
    }
  } else if (c.effect === 'wolfrain_burst') {
    const wolfInHand = who.hand.filter(id => id.startsWith('wf_') || id === 'g_wolf');
    const freeSlots = [3, 4, 5, 0, 2].filter(i => who.slots[i] === null);
    let spawned = 0;
    while (freeSlots.length > 0 && spawned < 3) {
      const s = freeSlots.shift();
      const cloneId = wolfInHand.length > 0 ? wolfInHand[spawned % wolfInHand.length] : 'wf_gray';
      if (db[cloneId]?.type === 'creature') {
        who.slots[s] = createUnitInstance(cloneId, db);
      } else {
        who.slots[s] = createUnitInstance('wf_gray', db);
      }
      spawned++;
    }
    for (let i = 0; i < 6; i++) {
      const u = who.slots[i];
      if (!u || u.isMaster) continue;
      u.atk += c.atk;
      u.hp += c.hp;
      u.maxHp += c.hp;
      if (!u.keywords.includes('신속')) u.keywords.push('신속');
      if (u.frozenTurns === 0) u.canAttack = true;
    }
    onLog(`울프스레인 발동! 늑대 ${spawned}체 전개 및 전 아군 강화·즉시 공격 가능!`, 'system');
  } else if (c.effect === 'icebolt_target') {
    if (targetSlot === 1) {
      opp.hp = Math.max(0, opp.hp - c.value);
      onLog(`${opp.name} 마스터에게 냉기 피해 ${c.value}!`, 'system');
    } else if (opp.slots[targetSlot]) {
      const u = opp.slots[targetSlot];
      u.hp -= c.value;
      u.frozenTurns = 1;
      u.canAttack = false;
      onLog(`[${u.name}]에게 ${c.value} 피해 및 빙결!`, 'system');
      if (u.hp <= 0) {
        opp.slots[targetSlot] = null;
        opp.graveyard.push(u.cardId);
        onLog(`[${u.name}] 처치!`, 'system');
      }
    }
  } else if (c.effect === 'revive_one' || c.effect === 'revive_two') {
    const count = c.effect === 'revive_two' ? 2 : 1;
    const deadCreatures = who.graveyard.filter(id => db[id].type === 'creature');
    let revived = 0;
    const freeSlots = [3, 4, 5, 0, 2].filter(i => who.slots[i] === null);
    while (revived < count && deadCreatures.length > 0 && freeSlots.length > 0) {
      const rIdx = Math.floor(rng() * deadCreatures.length);
      const revId = deadCreatures.splice(rIdx, 1)[0];
      const gIdx = who.graveyard.indexOf(revId);
      if (gIdx !== -1) who.graveyard.splice(gIdx, 1);
      const s = freeSlots.shift();
      who.slots[s] = createUnitInstance(revId, db);
      onLog(`묘지에서 [${db[revId].name}] 부활!`, 'system');
      revived++;
    }
  }
  onCheckWinner();
}

/** Resolve an attack from attackerOwner.slots[atkSlot] to defenderOwner.slots[defSlot]. */
function executeAttackInBattle(attackerOwner, defenderOwner, atkSlot, defSlot, hooks = {}, cardDb) {
  const db = _resolveCardDb(cardDb);
  const {
    onLog = () => {},
    onSfx = () => {},
    onToast = () => {},
    onSoulSeal = () => {},
    onCheckWinner = () => {},
    rng = Math.random,
  } = hooks;

  const atkUnit = attackerOwner.slots[atkSlot];
  if (!atkUnit || !atkUnit.canAttack || (atkUnit.frozenTurns && atkUnit.frozenTurns > 0)) return;
  const atkName = atkUnit.isMaster ? `${attackerOwner.name}(마스터)` : atkUnit.name;

  atkUnit.canAttack = false;

  const trapIdx = defenderOwner.traps.findIndex(t => db[t].trigger === 'on_attack');
  if (trapIdx !== -1) {
    const trapId = defenderOwner.traps.splice(trapIdx, 1)[0];
    const trap = db[trapId];
    defenderOwner.graveyard.push(trapId);
    onSfx('trap');
    onLog(`함정 발동! ${defenderOwner.name}의 [${trap.name}]!`, defenderOwner.isAi ? 'ai' : 'player');
    onToast(`🔮 함정 발동: ${trap.name}!`);

    if (trap.effect === 'trap_freeze_attacker') {
      atkUnit.frozenTurns = 1;
      onLog(`[${atkUnit.name}]의 공격이 무효화되고 빙결되었습니다!`, 'system');
      return;
    } else if (trap.effect === 'trap_nullify_heal') {
      defenderOwner.hp = Math.min(defenderOwner.maxHp, defenderOwner.hp + trap.value);
      onLog(`공격 무효화 및 ${defenderOwner.name} 체력 +${trap.value} 회복!`, 'system');
      return;
    } else if (trap.effect === 'trap_reflect') {
      atkUnit.hp -= trap.value;
      onLog(`[${atkUnit.name}]에게 반사 피해 ${trap.value}!`, 'system');
      if (atkUnit.hp <= 0) {
        attackerOwner.slots[atkSlot] = null;
        attackerOwner.graveyard.push(atkUnit.cardId);
        onLog(`[${atkUnit.name}]이(가) 반사 피해로 파괴되었습니다.`, 'system');
        return;
      }
    }
  }

  onSfx('attack');

  if (defSlot === 1) {
    defenderOwner.hp = Math.max(0, defenderOwner.hp - atkUnit.atk);
    onLog(`[${atkName}]이(가) ${defenderOwner.name} 마스터에게 ${atkUnit.atk} 직접 피해!`, attackerOwner.isAi ? 'ai' : 'player');
    if (atkUnit.keywords.includes('흡혈')) {
      attackerOwner.hp = Math.min(attackerOwner.maxHp, attackerOwner.hp + atkUnit.atk);
    }
  } else {
    const defUnit = defenderOwner.slots[defSlot];
    if (!defUnit) return;
    const defPrevHp = defUnit.hp;
    const { hasAdv, damage: finalDmg } = computeElementalDamage(atkUnit, defUnit);

    defUnit.hp -= finalDmg;
    if (atkUnit.isMaster) {
      attackerOwner.hp = Math.max(0, attackerOwner.hp - defUnit.atk);
    } else {
      atkUnit.hp -= defUnit.atk;
    }
    onLog(`[${atkName}](${finalDmg}${hasAdv ? ' 상성+1' : ''}) ⚔ [${defUnit.name}](${defUnit.atk}) 교전!`, attackerOwner.isAi ? 'ai' : 'player');

    if (atkUnit.keywords.includes('흡혈')) {
      const healAmt = Math.min(finalDmg, defPrevHp);
      attackerOwner.hp = Math.min(attackerOwner.maxHp, attackerOwner.hp + healAmt);
    }
    if (atkUnit.keywords.includes('빙결') && defUnit.hp > 0) {
      defUnit.frozenTurns = 1;
      onLog(`[${defUnit.name}]이(가) 빙결되었습니다!`, 'system');
    }

    if (defUnit.hp <= 0) {
      defenderOwner.slots[defSlot] = null;
      defenderOwner.graveyard.push(defUnit.cardId);
      onLog(`[${defUnit.name}] 파괴!`, 'system');
      if (atkUnit.isMaster && !attackerOwner.isAi && db[defUnit.cardId] && rng() < 0.5) {
        onSoulSeal(defUnit);
      }
      if (atkUnit.keywords.includes('관통') && finalDmg > defPrevHp) {
        const overflow = finalDmg - defPrevHp;
        defenderOwner.hp = Math.max(0, defenderOwner.hp - overflow);
        onLog(`[관통] 초과 피해 ${overflow}이(가) ${defenderOwner.name} 마스터에게 적중!`, 'system');
      }
    }
    if (!atkUnit.isMaster && atkUnit.hp <= 0) {
      attackerOwner.slots[atkSlot] = null;
      attackerOwner.graveyard.push(atkUnit.cardId);
      onLog(`[${atkName}] 파괴!`, 'system');
    }
  }
  onCheckWinner();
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
    drawCardInBattle,
    summonUnitInBattle,
    castMagicInBattle,
    executeAttackInBattle,
  };
}
