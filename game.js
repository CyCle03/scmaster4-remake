// 소울카드마스터4 스타일 오프라인 TCG 엔진 & AI

const MAX_HP = 30;
const MASTER_ATK = 2;
const MAX_HAND = 7;
const MAX_MANA_CAP = 10;

let state = null;
let selectedPlayerDeck = 'pack_orc_beast';
let selectedAiDeck = 'pack_undead';
let currentBattleConfig = null;
let soundEnabled = true;
let audioCtx = null;

// === 플레이어 프로필 (골드 / 보유 카드 / 앨범 / 스토리 / 커스텀 덱) ===
const STORAGE_KEY = 'scm4_remake_profile_v2';
let profile = loadProfile();

function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (typeof p.soul !== 'number') p.soul = 2;
      if (!p.inventory) p.inventory = {};
      if (!p.equipped) p.equipped = { weapon: null, armor: null };
      if (!p.upgrades) p.upgrades = { atkLv: 0, hpLv: 0 };
      return p;
    }
  } catch (_) {}
  const initCol = {};
  STARTER_DECKS.pack_orc_beast.cards.forEach(id => { initCol[id] = (initCol[id] || 0) + 1; });
  return {
    gold: 10000,
    soul: 2,
    collection: initCol,
    album: {},
    clearedStories: [],
    customDeck: [...STARTER_DECKS.pack_orc_beast.cards],
    inventory: {},
    equipped: { weapon: null, armor: null },
    upgrades: { atkLv: 0, hpLv: 0 }
  };
}

function getMasterStats() {
  const wp = profile.equipped?.weapon ? ITEM_DB[profile.equipped.weapon] : null;
  const ar = profile.equipped?.armor ? ITEM_DB[profile.equipped.armor] : null;
  const atk = MASTER_ATK + (profile.upgrades?.atkLv || 0) + (wp ? wp.atk : 0);
  const hp = MAX_HP + ((profile.upgrades?.hpLv || 0) * 3) + (ar ? ar.hp : 0);
  return { atk, hp };
}

function saveProfile() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch (_) {}
  const gEl = document.getElementById('gold-display');
  if (gEl) gEl.textContent = `💰 ${profile.gold.toLocaleString()}`;
  const sEl = document.getElementById('soul-display');
  if (sEl) sEl.textContent = `💎 ${profile.soul}`;
  const cEl = document.getElementById('custom-deck-count');
  if (cEl) cEl.textContent = profile.customDeck.length;
}

// 추출된 인게임 오디오(.ogg) 연동
const BGM_TRACKS = [
  '../scmaster4_extracted/assets/snd/4.ogg',
  '../scmaster4_extracted/assets/snd/5.ogg',
  '../scmaster4_extracted/assets/snd/17.ogg',
  '../scmaster4_extracted/assets/snd/43.ogg',
  '../scmaster4_extracted/assets/snd/50.ogg'
];
const SFX_FILES = {
  summon: '../scmaster4_extracted/assets/snd/6.ogg',
  attack: '../scmaster4_extracted/assets/snd/8.ogg',
  magic:  '../scmaster4_extracted/assets/snd/18.ogg',
  trap:   '../scmaster4_extracted/assets/snd/20.ogg'
};
let bgmIdx = 0;
let bgmEnabled = false;
const bgmAudio = new Audio(BGM_TRACKS[0]);
bgmAudio.loop = true;
bgmAudio.volume = 0.35;

function toggleBgm() {
  bgmEnabled = !bgmEnabled;
  const btn = document.getElementById('bgm-btn');
  if (bgmEnabled) {
    bgmAudio.play().catch(() => {});
    btn.textContent = `🎶${bgmIdx + 1}`;
  } else {
    bgmAudio.pause();
    btn.textContent = '🎵';
  }
}

function nextBgm() {
  bgmIdx = (bgmIdx + 1) % BGM_TRACKS.length;
  bgmAudio.src = BGM_TRACKS[bgmIdx];
  if (bgmEnabled) {
    bgmAudio.play().catch(() => {});
    document.getElementById('bgm-btn').textContent = `🎶${bgmIdx + 1}`;
  }
}

function playSfx(type) {
  if (!soundEnabled) return;
  if (SFX_FILES[type]) {
    try {
      const a = new Audio(SFX_FILES[type]);
      a.volume = 0.45;
      a.play().catch(() => playSynthSfx(type));
      return;
    } catch (_) {}
  }
  playSynthSfx(type);
}

function playSynthSfx(type) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;

    if (type === 'summon') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now); osc.stop(now + 0.18);
    } else if (type === 'attack') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.15);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now); osc.stop(now + 0.16);
    } else if (type === 'magic') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.22);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now); osc.stop(now + 0.24);
    } else if (type === 'trap') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.setValueAtTime(280, now + 0.08);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now); osc.stop(now + 0.22);
    }
  } catch (_) {}
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makePlayer(name, deckCards, isAi, maxHp = MAX_HP, masterAtk = MASTER_ATK) {
  const deckIds = shuffle(deckCards);
  // slots: 0,1,2 = back row (1 is Master); 3,4,5 = front row
  return {
    name,
    isAi,
    hp: maxHp,
    maxHp: maxHp,
    mana: 2,
    maxMana: 2,
    deck: deckIds,
    hand: [],
    graveyard: [],
    traps: [],
    slots: [null, { isMaster: true, atk: masterAtk, canAttack: true, keywords: [] }, null, null, null, null],
  };
}

function getPlayerDeckCards() {
  if (selectedPlayerDeck === 'custom') {
    if (profile.customDeck.length === 20) return profile.customDeck;
    addLog('커스텀 덱이 20장이 아니어서 기본 덱으로 대체합니다.', 'system');
    return STARTER_DECKS.pack_orc_beast.cards;
  }
  return STARTER_DECKS[selectedPlayerDeck].cards;
}

function startFreeBattle() {
  currentBattleConfig = {
    mode: 'free',
    aiName: 'AI 마스터',
    aiDeckKey: selectedAiDeck,
    aiHp: MAX_HP,
    rewardGold: 1500,
    rewardSoul: 0,
    storyId: null
  };
  launchBattle(currentBattleConfig);
}

function startStoryBattle(stageId) {
  const st = STORY_STAGES.find(s => s.id === stageId);
  if (!st) return;
  currentBattleConfig = {
    mode: 'story',
    aiName: st.enemyName,
    aiDeckKey: st.deckKey,
    aiHp: st.hp,
    rewardGold: st.rewardGold,
    rewardSoul: st.rewardSoul || 1,
    quote: st.quote,
    storyId: st.id
  };
  launchBattle(currentBattleConfig);
}

function replayCurrentBattle() {
  if (currentBattleConfig) launchBattle(currentBattleConfig);
}

function launchBattle(cfg) {
  const pCards = getPlayerDeckCards();
  const mStats = getMasterStats();
  const p = makePlayer('플레이어', pCards, false, mStats.hp, mStats.atk);
  const ai = makePlayer(cfg.aiName, STARTER_DECKS[cfg.aiDeckKey].cards, true, cfg.aiHp, MASTER_ATK);
  state = {
    turn: 1,
    active: 'player',
    player: p,
    ai: ai,
    selectedHandIdx: null,
    selectedAttackerSlot: null,
    winner: null,
    logs: [],
  };

  for (let i = 0; i < 4; i++) {
    drawCard(p, true);
    drawCard(ai, true);
  }
  const pDeckName = selectedPlayerDeck === 'custom' ? '내 커스텀 덱' : STARTER_DECKS[selectedPlayerDeck].name;
  addLog(`전투 시작! (${pDeckName} vs ${cfg.aiName})`, 'system');
  if (cfg.quote) {
    addLog(`${cfg.aiName}: "${cfg.quote}"`, 'ai');
    showToast(`💬 ${cfg.aiName}: "${cfg.quote}"`, 3200);
  }
  addLog('=== 1턴: 플레이어의 턴 ===', 'system');
  document.getElementById('ai-name-label').textContent = `🤖 ${cfg.aiName}`;
  document.getElementById('setup-screen').classList.add('hidden');
  document.getElementById('game-screen').classList.remove('hidden');
  document.getElementById('result-modal').classList.add('hidden');
  render();
}

let toastTimer = null;
function showToast(msg, ms = 1800) {
  const el = document.getElementById('battle-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), ms);
}

function addLog(msg, cls = 'system') {
  state.logs.unshift({ msg, cls });
  if (state.logs.length > 60) state.logs.pop();
  const ticker = document.getElementById('battle-ticker');
  if (ticker) ticker.textContent = msg;
}

function toggleLogModal() {
  const m = document.getElementById('log-modal');
  if (m) m.classList.toggle('hidden');
}

function vibrate(ms = 12) {
  try { if (navigator.vibrate) navigator.vibrate(ms); } catch (_) {}
}

function drawCard(who, silent = false) {
  if (who.deck.length === 0) {
    who.hp = Math.max(0, who.hp - 2);
    if (!silent) addLog(`${who.name}의 덱이 고갈되어 탈진 피해 2!`, who.isAi ? 'ai' : 'player');
    checkWinner();
    return;
  }
  const cardId = who.deck.pop();
  if (who.hand.length >= MAX_HAND) {
    who.graveyard.push(cardId);
    if (!silent) addLog(`${who.name}의 패가 가득 차 ${CARD_DB[cardId].name}이(가) 묘지로 갔습니다.`, who.isAi ? 'ai' : 'player');
    return;
  }
  who.hand.push(cardId);
}

function createUnitInstance(cardId) {
  const c = CARD_DB[cardId];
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

function hasFrontRow(who) {
  return Boolean(who.slots[3] || who.slots[4] || who.slots[5]);
}

function getValidAttackTargets(attackerUnit, defender) {
  const targets = [];
  const isRanged = attackerUnit.keywords.includes('원거리');
  const frontExists = hasFrontRow(defender);

  // Check if any Guard unit exists in valid rows
  const frontGuards = [3, 4, 5].filter(i => defender.slots[i] && defender.slots[i].keywords.includes('수호'));

  if (!isRanged && frontExists) {
    if (frontGuards.length > 0) return frontGuards;
    return [3, 4, 5].filter(i => defender.slots[i] !== null);
  }

  // Can target front row, back row creatures, and Master (slot 1)
  for (let i = 0; i < 6; i++) {
    if (i === 1) {
      if (isRanged || !frontExists) targets.push(1);
    } else if (defender.slots[i]) {
      targets.push(i);
    }
  }
  return targets;
}

function summonUnit(who, opp, cardId, slotIdx) {
  const unit = createUnitInstance(cardId);
  who.slots[slotIdx] = unit;
  playSfx('summon');
  addLog(`${who.name}이(가) [${unit.name}]을(를) 소환했습니다.`, who.isAi ? 'ai' : 'player');

  // Check opponent on_summon traps
  const trapIdx = opp.traps.findIndex(t => CARD_DB[t].trigger === 'on_summon');
  if (trapIdx !== -1) {
    const trapId = opp.traps.splice(trapIdx, 1)[0];
    const trap = CARD_DB[trapId];
    opp.graveyard.push(trapId);
    playSfx('trap');
    addLog(`함정 발동! ${opp.name}의 [${trap.name}]!`, opp.isAi ? 'ai' : 'player');
    showToast(`🔮 함정 발동: ${trap.name}!`);
    if (trap.effect === 'trap_damage_summon') {
      unit.hp -= trap.value;
      addLog(`[${unit.name}]에게 ${trap.value} 피해!`, 'system');
      if (unit.hp <= 0) {
        who.slots[slotIdx] = null;
        who.graveyard.push(unit.cardId);
        addLog(`[${unit.name}]이(가) 함정에 의해 파괴되었습니다.`, 'system');
      }
    } else if (trap.effect === 'trap_weaken_summon') {
      unit.atk = Math.max(0, unit.atk - trap.value);
      addLog(`[${unit.name}]의 공격력이 ${trap.value} 감소했습니다.`, 'system');
    }
  }
}

function castMagic(who, opp, cardId, targetSlot = null) {
  const c = CARD_DB[cardId];
  playSfx('magic');
  who.graveyard.push(cardId);
  addLog(`${who.name}이(가) 마법 [${c.name}] 발동!`, who.isAi ? 'ai' : 'player');
  if (c.effect === 'wolfrain_burst' || c.effect === 'freeze_all' || c.effect === 'aoe_enemy' || c.effect === 'revive_two') {
    showToast(`⚡ ${c.name} 발동!`);
  }

  if (c.effect === 'damage_target') {
    if (targetSlot === 1) {
      opp.hp = Math.max(0, opp.hp - c.value);
      addLog(`${opp.name} 마스터에게 ${c.value} 피해!`, 'system');
    } else if (opp.slots[targetSlot]) {
      const u = opp.slots[targetSlot];
      u.hp -= c.value;
      addLog(`[${u.name}]에게 ${c.value} 피해!`, 'system');
      if (u.hp <= 0) {
        opp.slots[targetSlot] = null;
        opp.graveyard.push(u.cardId);
        addLog(`[${u.name}] 처치!`, 'system');
      }
    }
  } else if (c.effect === 'aoe_enemy') {
    for (let i = 0; i < 6; i++) {
      if (i === 1 || !opp.slots[i]) continue;
      opp.slots[i].hp -= c.value;
      if (opp.slots[i].hp <= 0) {
        addLog(`[${opp.slots[i].name}] 처치!`, 'system');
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
        addLog(`[${opp.slots[i].name}] 빙결 후 처치!`, 'system');
        opp.graveyard.push(opp.slots[i].cardId);
        opp.slots[i] = null;
      }
    }
  } else if (c.effect === 'draw_cards') {
    for (let k = 0; k < c.value; k++) drawCard(who);
  } else if (c.effect === 'heal_master') {
    who.hp = Math.min(who.maxHp, who.hp + c.value);
    addLog(`${who.name} 마스터 체력 +${c.value} 회복!`, 'system');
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
      if (CARD_DB[cloneId]?.type === 'creature') {
        who.slots[s] = createUnitInstance(cloneId);
        spawned++;
      } else {
        who.slots[s] = createUnitInstance('wf_gray');
        spawned++;
      }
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
    addLog(`울프스레인 발동! 늑대 ${spawned}체 전개 및 전 아군 강화·즉시 공격 가능!`, 'system');
  } else if (c.effect === 'icebolt_target') {
    if (targetSlot === 1) {
      opp.hp = Math.max(0, opp.hp - c.value);
      addLog(`${opp.name} 마스터에게 냉기 피해 ${c.value}!`, 'system');
    } else if (opp.slots[targetSlot]) {
      const u = opp.slots[targetSlot];
      u.hp -= c.value;
      u.frozenTurns = 1;
      u.canAttack = false;
      addLog(`[${u.name}]에게 ${c.value} 피해 및 빙결!`, 'system');
      if (u.hp <= 0) {
        opp.slots[targetSlot] = null;
        opp.graveyard.push(u.cardId);
        addLog(`[${u.name}] 처치!`, 'system');
      }
    }
  } else if (c.effect === 'revive_one' || c.effect === 'revive_two') {
    const count = c.effect === 'revive_two' ? 2 : 1;
    const deadCreatures = who.graveyard.filter(id => CARD_DB[id].type === 'creature');
    let revived = 0;
    const freeSlots = [3, 4, 5, 0, 2].filter(i => who.slots[i] === null);
    while (revived < count && deadCreatures.length > 0 && freeSlots.length > 0) {
      const rIdx = Math.floor(Math.random() * deadCreatures.length);
      const revId = deadCreatures.splice(rIdx, 1)[0];
      const gIdx = who.graveyard.indexOf(revId);
      if (gIdx !== -1) who.graveyard.splice(gIdx, 1);
      const s = freeSlots.shift();
      who.slots[s] = createUnitInstance(revId);
      addLog(`묘지에서 [${CARD_DB[revId].name}] 부활!`, 'system');
      revived++;
    }
  }
  checkWinner();
}

// 나무위키 기준 속성 상성: 빛 > 어둠 > 물 > 불 > 숲 (> 빛)
const ELEMENT_ADV = { light: 'dark', dark: 'water', water: 'fire', fire: 'forest', forest: 'light' };

function executeAttack(attackerOwner, defenderOwner, atkSlot, defSlot) {
  const atkUnit = attackerOwner.slots[atkSlot];
  if (!atkUnit || !atkUnit.canAttack || (atkUnit.frozenTurns && atkUnit.frozenTurns > 0)) return;
  const atkName = atkUnit.isMaster ? `${attackerOwner.name}(마스터)` : atkUnit.name;

  atkUnit.canAttack = false;

  // Check defender on_attack traps
  const trapIdx = defenderOwner.traps.findIndex(t => CARD_DB[t].trigger === 'on_attack');
  if (trapIdx !== -1) {
    const trapId = defenderOwner.traps.splice(trapIdx, 1)[0];
    const trap = CARD_DB[trapId];
    defenderOwner.graveyard.push(trapId);
    playSfx('trap');
    addLog(`함정 발동! ${defenderOwner.name}의 [${trap.name}]!`, defenderOwner.isAi ? 'ai' : 'player');
    showToast(`🔮 함정 발동: ${trap.name}!`);

    if (trap.effect === 'trap_freeze_attacker') {
      atkUnit.frozenTurns = 1;
      addLog(`[${atkUnit.name}]의 공격이 무효화되고 빙결되었습니다!`, 'system');
      return;
    } else if (trap.effect === 'trap_nullify_heal') {
      defenderOwner.hp = Math.min(defenderOwner.maxHp, defenderOwner.hp + trap.value);
      addLog(`공격 무효화 및 ${defenderOwner.name} 체력 +${trap.value} 회복!`, 'system');
      return;
    } else if (trap.effect === 'trap_reflect') {
      atkUnit.hp -= trap.value;
      addLog(`[${atkUnit.name}]에게 반사 피해 ${trap.value}!`, 'system');
      if (atkUnit.hp <= 0) {
        attackerOwner.slots[atkSlot] = null;
        attackerOwner.graveyard.push(atkUnit.cardId);
        addLog(`[${atkUnit.name}]이(가) 반사 피해로 파괴되었습니다.`, 'system');
        return;
      }
    }
  }

  playSfx('attack');

  if (defSlot === 1) {
    // Direct attack on Master
    defenderOwner.hp = Math.max(0, defenderOwner.hp - atkUnit.atk);
    addLog(`[${atkName}]이(가) ${defenderOwner.name} 마스터에게 ${atkUnit.atk} 직접 피해!`, attackerOwner.isAi ? 'ai' : 'player');
    if (atkUnit.keywords.includes('흡혈')) {
      attackerOwner.hp = Math.min(attackerOwner.maxHp, attackerOwner.hp + atkUnit.atk);
    }
  } else {
    const defUnit = defenderOwner.slots[defSlot];
    if (!defUnit) return;
    const defPrevHp = defUnit.hp;
    const hasAdv = !atkUnit.isMaster && ELEMENT_ADV[atkUnit.element] === defUnit.element;
    const finalDmg = atkUnit.atk + (hasAdv ? 1 : 0);

    defUnit.hp -= finalDmg;
    if (atkUnit.isMaster) {
      attackerOwner.hp = Math.max(0, attackerOwner.hp - defUnit.atk);
    } else {
      atkUnit.hp -= defUnit.atk;
    }
    addLog(`[${atkName}](${finalDmg}${hasAdv ? ' 상성+1' : ''}) ⚔ [${defUnit.name}](${defUnit.atk}) 교전!`, attackerOwner.isAi ? 'ai' : 'player');

    if (atkUnit.keywords.includes('흡혈')) {
      const healAmt = Math.min(finalDmg, defPrevHp);
      attackerOwner.hp = Math.min(attackerOwner.maxHp, attackerOwner.hp + healAmt);
    }
    if (atkUnit.keywords.includes('빙결') && defUnit.hp > 0) {
      defUnit.frozenTurns = 1;
      addLog(`[${defUnit.name}]이(가) 빙결되었습니다!`, 'system');
    }

    if (defUnit.hp <= 0) {
      defenderOwner.slots[defSlot] = null;
      defenderOwner.graveyard.push(defUnit.cardId);
      addLog(`[${defUnit.name}] 파괴!`, 'system');
      // 원작 '소울 봉인': 플레이어 마스터로 마지막 일격 시 50% 확률로 해당 생물 카드 획득
      if (atkUnit.isMaster && !attackerOwner.isAi && CARD_DB[defUnit.cardId] && Math.random() < 0.5) {
        profile.collection[defUnit.cardId] = (profile.collection[defUnit.cardId] || 0) + 1;
        saveProfile();
        addLog(`✨ 소울 봉인 성공! [${defUnit.name}] 카드를 획득했습니다!`, 'player');
        showToast(`✨ 소울 봉인! [${defUnit.name}] 획득!`);
      }
      if (atkUnit.keywords.includes('관통') && finalDmg > defPrevHp) {
        const overflow = finalDmg - defPrevHp;
        defenderOwner.hp = Math.max(0, defenderOwner.hp - overflow);
        addLog(`[관통] 초과 피해 ${overflow}이(가) ${defenderOwner.name} 마스터에게 적중!`, 'system');
      }
    }
    if (!atkUnit.isMaster && atkUnit.hp <= 0) {
      attackerOwner.slots[atkSlot] = null;
      attackerOwner.graveyard.push(atkUnit.cardId);
      addLog(`[${atkName}] 파괴!`, 'system');
    }
  }
  checkWinner();
}

function rollItemDrop(isStory, storyId) {
  const chance = isStory ? 1.0 : 0.65;
  if (Math.random() > chance) return null;
  const stageNum = storyId ? parseInt(storyId.replace('st', ''), 10) || 1 : 2;
  const roll = Math.random();
  let tier = 'N';
  if (roll < 0.08 * stageNum) tier = 'UR';
  else if (roll < 0.22 + 0.06 * stageNum) tier = 'SR';
  else if (roll < 0.55) tier = 'R';
  const pool = Object.values(ITEM_DB).filter(it => it.tier === tier);
  const picked = pool[Math.floor(Math.random() * pool.length)];
  profile.inventory[picked.id] = (profile.inventory[picked.id] || 0) + 1;
  return picked;
}

function checkWinner() {
  if (!state || state.winner) return false;
  if (state.ai.hp <= 0) {
    state.winner = 'player';
    const reward = currentBattleConfig ? currentBattleConfig.rewardGold : 1500;
    const soulReward = currentBattleConfig ? (currentBattleConfig.rewardSoul || 0) : 0;
    profile.gold += reward;
    profile.soul += soulReward;
    const isStory = Boolean(currentBattleConfig && currentBattleConfig.storyId);
    if (isStory && !profile.clearedStories.includes(currentBattleConfig.storyId)) {
      profile.clearedStories.push(currentBattleConfig.storyId);
    }
    const dropped = rollItemDrop(isStory, currentBattleConfig?.storyId);
    saveProfile();
    const soulText = soulReward > 0 ? ` + ${soulReward} 소울` : '';
    const dropText = dropped ? ` · 🎁 아이템 획득: [${dropped.name}] (${dropped.desc})` : '';
    showResult('승리!', `상대 마스터를 쓰러뜨렸습니다! 보상: +${reward.toLocaleString()} G${soulText}${dropText}`);
    return true;
  }
  if (state.player.hp <= 0) {
    state.winner = 'ai';
    profile.gold += 400;
    saveProfile();
    showResult('패배...', '아군 마스터의 체력이 0이 되었습니다. (참가 보상 +400 G)');
    return true;
  }
  return false;
}

function showResult(title, desc) {
  document.getElementById('result-title').textContent = title;
  document.getElementById('result-desc').textContent = desc;
  document.getElementById('result-modal').classList.remove('hidden');
}

function startTurnFor(who) {
  who.maxMana = Math.min(MAX_MANA_CAP, who.maxMana + 1);
  who.mana = who.maxMana;
  for (let i = 0; i < 6; i++) {
    const u = who.slots[i];
    if (!u) continue;
    if (u.isMaster) {
      u.canAttack = true;
      continue;
    }
    u.movedThisTurn = false;
    if (u.keywords.includes('재생') && u.hp < u.maxHp) {
      u.hp = Math.min(u.maxHp, u.hp + 1);
    }
    if (u.frozenTurns > 0) {
      u.frozenTurns--;
      u.canAttack = false;
    } else {
      u.canAttack = true;
    }
  }
  drawCard(who);
}

function endPlayerTurn() {
  if (!state || state.active !== 'player' || state.winner) return;
  state.selectedHandIdx = null;
  state.selectedAttackerSlot = null;
  state.active = 'ai';
  addLog('--- AI 마스터의 턴 ---', 'ai');
  startTurnFor(state.ai);
  render();
  if (!state.winner) setTimeout(runAiTurn, 550);
}

function runAiTurn() {
  if (!state || state.winner) return;
  const ai = state.ai;
  const pl = state.player;

  // 1. Play affordable cards greedily (creatures front-first, traps, magic)
  let acted = true;
  while (acted && !state.winner) {
    acted = false;
    const playableIdx = ai.hand.findIndex(id => CARD_DB[id].cost <= ai.mana);
    if (playableIdx === -1) break;
    const cardId = ai.hand[playableIdx];
    const card = CARD_DB[cardId];

    if (card.type === 'creature') {
      const freeSlot = [3, 4, 5, 0, 2].find(i => ai.slots[i] === null);
      if (freeSlot !== undefined) {
        ai.hand.splice(playableIdx, 1);
        ai.mana -= card.cost;
        summonUnit(ai, pl, cardId, freeSlot);
        acted = true;
      }
    } else if (card.type === 'trap') {
      if (ai.traps.length < 2) {
        ai.hand.splice(playableIdx, 1);
        ai.mana -= card.cost;
        ai.traps.push(cardId);
        addLog('AI가 함정 카드를 세트했습니다.', 'ai');
        acted = true;
      }
    } else if (card.type === 'magic') {
      let target = null;
      if (card.effect === 'damage_target' || card.effect === 'icebolt_target') {
        const enemyCreatures = [3, 4, 5, 0, 2].filter(i => pl.slots[i] !== null);
        target = enemyCreatures.length > 0 ? enemyCreatures[0] : 1;
      }
      ai.hand.splice(playableIdx, 1);
      ai.mana -= card.cost;
      castMagic(ai, pl, cardId, target);
      acted = true;
    }
    if (!acted) break;
  }

  if (checkWinner()) { render(); return; }

  // 2. Attack with ready AI creatures
  for (let i = 0; i < 6; i++) {
    if (state.winner) break;
    const u = ai.slots[i];
    if (!u || u.isMaster || !u.canAttack || u.frozenTurns > 0) continue;
    const targets = getValidAttackTargets(u, pl);
    if (targets.length === 0) continue;
    // Prefer Master if available, otherwise weakest enemy creature
    let chosen = targets.includes(1) ? 1 : targets[0];
    if (chosen !== 1) {
      targets.sort((a, b) => pl.slots[a].hp - pl.slots[b].hp);
      chosen = targets[0];
    }
    executeAttack(ai, pl, i, chosen);
  }

  if (!checkWinner()) {
    state.turn += 1;
    state.active = 'player';
    addLog(`=== ${state.turn}턴: 플레이어의 턴 ===`, 'system');
    startTurnFor(state.player);
  }
  render();
}

// === UI Interactions ===
function onHandCardClick(idx) {
  if (!state || state.active !== 'player' || state.winner) return;
  vibrate(10);
  const cardId = state.player.hand[idx];
  const card = CARD_DB[cardId];
  showInspector(card);

  if (card.cost > state.player.mana) {
    state.selectedHandIdx = null;
    state.selectedAttackerSlot = null;
    render();
    return;
  }

  // If already selected and it's a non-targeted magic or trap, cast immediately!
  if (state.selectedHandIdx === idx) {
    if (card.type === 'trap') {
      if (state.player.traps.length >= 2) {
        addLog('함정 슬롯(최대 2장)이 가득 찼습니다.', 'system');
      } else {
        state.player.hand.splice(idx, 1);
        state.player.mana -= card.cost;
        state.player.traps.push(cardId);
        playSfx('trap');
        addLog(`함정 [${card.name}]을(를) 비공개로 세트했습니다.`, 'player');
      }
      state.selectedHandIdx = null;
      render();
      return;
    }
    if (card.type === 'magic' && card.effect !== 'damage_target' && card.effect !== 'icebolt_target') {
      state.player.hand.splice(idx, 1);
      state.player.mana -= card.cost;
      castMagic(state.player, state.ai, cardId, null);
      state.selectedHandIdx = null;
      render();
      return;
    }
  }

  state.selectedAttackerSlot = null;
  state.selectedHandIdx = (state.selectedHandIdx === idx) ? null : idx;
  render();
}

function onPlayerSlotClick(slotIdx) {
  if (!state || state.active !== 'player' || state.winner) return;

  // Summon creature if hand card selected
  if (state.selectedHandIdx !== null) {
    const cardId = state.player.hand[state.selectedHandIdx];
    const card = CARD_DB[cardId];
    if (card.type === 'creature' && slotIdx !== 1 && state.player.slots[slotIdx] === null) {
      state.player.hand.splice(state.selectedHandIdx, 1);
      state.player.mana -= card.cost;
      state.selectedHandIdx = null;
      summonUnit(state.player, state.ai, cardId, slotIdx);
      render();
      return;
    }
  }

  // Move or swap selected friendly creature
  if (state.selectedAttackerSlot !== null && state.selectedAttackerSlot !== 1 && slotIdx !== 1) {
    const sel = state.player.slots[state.selectedAttackerSlot];
    if (sel && !sel.isMaster && !sel.movedThisTurn && slotIdx !== state.selectedAttackerSlot) {
      const dest = state.player.slots[slotIdx];
      if (!dest || (!dest.isMaster && !dest.movedThisTurn)) {
        state.player.slots[slotIdx] = sel;
        state.player.slots[state.selectedAttackerSlot] = dest || null;
        sel.movedThisTurn = true;
        if (dest) dest.movedThisTurn = true;
        addLog(dest ? `[${sel.name}] ↔ [${dest.name}] 자리 교체!` : `[${sel.name}] 진영 이동!`, 'player');
        state.selectedAttackerSlot = null;
        render();
        return;
      }
    }
  }

  // Select attacker (creature or Master)
  const u = state.player.slots[slotIdx];
  if (u) {
    if (!u.isMaster) showInspector(CARD_DB[u.cardId], u);
    const canSelect = u.isMaster ? u.canAttack : ((u.canAttack && u.frozenTurns === 0) || !u.movedThisTurn);
    if (canSelect) {
      state.selectedHandIdx = null;
      state.selectedAttackerSlot = (state.selectedAttackerSlot === slotIdx) ? null : slotIdx;
      render();
    }
  }
}

function onAiSlotClick(slotIdx) {
  if (!state || state.active !== 'player' || state.winner) return;

  // Targeted magic
  if (state.selectedHandIdx !== null) {
    const cardId = state.player.hand[state.selectedHandIdx];
    const card = CARD_DB[cardId];
    if (card.type === 'magic' && (card.effect === 'damage_target' || card.effect === 'icebolt_target')) {
      if (slotIdx === 1 || state.ai.slots[slotIdx] !== null) {
        state.player.hand.splice(state.selectedHandIdx, 1);
        state.player.mana -= card.cost;
        state.selectedHandIdx = null;
        castMagic(state.player, state.ai, cardId, slotIdx);
        render();
        return;
      }
    }
  }

  // Attack
  if (state.selectedAttackerSlot !== null) {
    const atkUnit = state.player.slots[state.selectedAttackerSlot];
    const valid = getValidAttackTargets(atkUnit, state.ai);
    if (valid.includes(slotIdx)) {
      const atkSlot = state.selectedAttackerSlot;
      state.selectedAttackerSlot = null;
      executeAttack(state.player, state.ai, atkSlot, slotIdx);
      render();
      return;
    }
  }

  const u = state.ai.slots[slotIdx];
  if (u && !u.isMaster) showInspector(CARD_DB[u.cardId], u);
}

function showInspector(card, unit = null) {
  const el = ELEMENTS[card.element];
  const kwText = (card.keywords && card.keywords.length) ? ` [${card.keywords.join(',')}]` : '';
  const stats = card.type === 'creature'
    ? `⚔${unit ? unit.atk : card.atk} ♥${unit ? `${unit.hp}/${unit.maxHp}` : card.hp}`
    : (card.type === 'magic' ? '마법' : '함정');
  document.getElementById('inspector').innerHTML =
    `<strong style="color:${el.color}">${el.icon}${card.name}</strong> (${card.cost}코·${stats}${kwText}) — ${card.desc}`;
}

function renderUnit(u, isPlayer, slotIdx, validTargets) {
  if (u && u.isMaster) {
    const owner = isPlayer ? state.player : state.ai;
    const mClasses = ['unit'];
    if (isPlayer && state.active === 'player' && u.canAttack) mClasses.push('can-attack');
    if (isPlayer && state.selectedAttackerSlot === slotIdx) mClasses.push('selected-attacker');
    return `
      <div class="${mClasses.join(' ')}" style="border-color:#eab308;background:rgba(234,179,8,0.12);">
        <div class="unit-top"><span class="unit-name">👑 ${owner.name}</span></div>
        <div class="unit-kw">마스터 (전열 보호)</div>
        <div class="unit-stats">
          <span class="badge-atk">⚔ ${u.atk}</span>
          <span class="badge-hp">❤️ ${owner.hp}/${owner.maxHp}</span>
        </div>
      </div>`;
  }
  if (!u) return `<div class="slot-hint">${slotIdx < 3 ? '후열' : '전열'}</div>`;
  const el = ELEMENTS[u.element];
  const classes = ['unit'];
  if (isPlayer && state.active === 'player' && u.canAttack && u.frozenTurns === 0) classes.push('can-attack');
  if (isPlayer && state.selectedAttackerSlot === slotIdx) classes.push('selected-attacker');
  if (u.frozenTurns > 0) classes.push('frozen');
  const kw = u.frozenTurns > 0 ? '❄️ 빙결됨' : (u.keywords.join(' ') || el.name);

  return `
    <div class="${classes.join(' ')}">
      <div class="unit-top">
        <span class="unit-name">${el.icon} ${u.name}</span>
      </div>
      <div class="unit-kw">${kw}</div>
      <div class="unit-stats">
        <span class="badge-atk">⚔ ${u.atk}</span>
        <span class="badge-hp">♥ ${u.hp}</span>
      </div>
    </div>`;
}

function render() {
  if (!state) return;
  const p = state.player;
  const ai = state.ai;

  document.getElementById('turn-label').textContent = `${state.turn}턴 · ${state.active === 'player' ? '내 턴' : 'AI 턴'}`;
  const readyAttackers = p.slots.filter(u => u && !u.isMaster && u.canAttack && u.frozenTurns === 0).length;
  const endBtn = document.getElementById('end-turn-btn');
  endBtn.disabled = state.active !== 'player' || !!state.winner;
  endBtn.textContent = (state.active === 'player' && readyAttackers > 0) ? `턴 종료 (공격 가능 ${readyAttackers}) ▶` : '턴 종료 ▶';

  document.getElementById('ai-hp').textContent = `${ai.hp}/${ai.maxHp}`;
  document.getElementById('ai-mana').textContent = `${ai.mana}/${ai.maxMana}`;
  document.getElementById('ai-deck').textContent = `${ai.deck.length}`;
  document.getElementById('ai-hand-count').textContent = `${ai.hand.length}`;
  document.getElementById('ai-traps').innerHTML = [0, 1].map(i =>
    `<span class="trap-pip ${i < ai.traps.length ? 'active' : ''}">${i < ai.traps.length ? '🔮' : '·'}</span>`
  ).join('');

  document.getElementById('p-hp').textContent = `${p.hp}/${p.maxHp}`;
  document.getElementById('p-mana').textContent = `${p.mana}/${p.maxMana}`;
  document.getElementById('p-deck').textContent = `${p.deck.length}`;
  document.getElementById('p-grave').textContent = `${p.graveyard.length}`;
  document.getElementById('p-traps').innerHTML = [0, 1].map(i =>
    `<span class="trap-pip ${i < p.traps.length ? 'active' : ''}">${i < p.traps.length ? `🔮${CARD_DB[p.traps[i]].name.slice(0,3)}` : '함정'}</span>`
  ).join('');

  // Valid targets calculation
  let validAttackTargets = [];
  if (state.selectedAttackerSlot !== null && p.slots[state.selectedAttackerSlot]) {
    validAttackTargets = getValidAttackTargets(p.slots[state.selectedAttackerSlot], ai);
  }
  const selectedHandCard = state.selectedHandIdx !== null ? CARD_DB[p.hand[state.selectedHandIdx]] : null;

  // Render AI Grid (back row 0,1,2 then front row 3,4,5)
  const aiGrid = document.getElementById('ai-grid');
  aiGrid.innerHTML = '';
  [0, 1, 2, 3, 4, 5].forEach(i => {
    const div = document.createElement('div');
    div.className = 'slot' + (i === 1 ? ' master-slot' : '');
    const isSpellTarget = selectedHandCard && selectedHandCard.type === 'magic' && (selectedHandCard.effect === 'damage_target' || selectedHandCard.effect === 'icebolt_target') && (i === 1 || ai.slots[i] !== null);
    if (validAttackTargets.includes(i) || isSpellTarget) div.classList.add('attackable');
    div.innerHTML = renderUnit(ai.slots[i], false, i, validAttackTargets);
    div.onclick = () => onAiSlotClick(i);
    aiGrid.appendChild(div);
  });

  // Render Player Grid (front row 3,4,5 then back row 0,1,2)
  const pGrid = document.getElementById('player-grid');
  pGrid.innerHTML = '';
  const selUnit = state.selectedAttackerSlot !== null ? p.slots[state.selectedAttackerSlot] : null;
  [3, 4, 5, 0, 1, 2].forEach(i => {
    const div = document.createElement('div');
    div.className = 'slot' + (i === 1 ? ' master-slot' : '');
    if (selectedHandCard && selectedHandCard.type === 'creature' && i !== 1 && p.slots[i] === null) {
      div.classList.add('targetable');
    } else if (selUnit && !selUnit.isMaster && !selUnit.movedThisTurn && i !== 1 && i !== state.selectedAttackerSlot) {
      const dest = p.slots[i];
      if (!dest || (!dest.isMaster && !dest.movedThisTurn)) div.classList.add('movable');
    }
    div.innerHTML = renderUnit(p.slots[i], true, i, []);
    div.onclick = () => onPlayerSlotClick(i);
    pGrid.appendChild(div);
  });

  // Render Hand
  const handEl = document.getElementById('hand-cards');
  handEl.innerHTML = '';
  p.hand.forEach((id, idx) => {
    const c = CARD_DB[id];
    const el = ELEMENTS[c.element];
    const playable = state.active === 'player' && c.cost <= p.mana;
    const cardDiv = document.createElement('div');
    cardDiv.className = `hand-card ${state.selectedHandIdx === idx ? 'selected' : ''} ${!playable ? 'unplayable' : ''}`;
    const typeLabel = c.type === 'creature' ? '생물' : (c.type === 'magic' ? '마법' : '함정');
    const actionHint = (state.selectedHandIdx === idx && (c.type === 'trap' || (c.type === 'magic' && c.effect !== 'damage_target' && c.effect !== 'icebolt_target')))
      ? '<div style="color:#fbbf24;font-size:0.72rem;font-weight:700;margin-top:4px;">▶ 한 번 더 클릭해 발동</div>' : '';

    cardDiv.innerHTML = `
      <div>
        <div class="hc-top">
          <span class="hc-cost">${c.cost}</span>
          <span class="hc-type">${el.icon} ${typeLabel}</span>
        </div>
        <div class="hc-name">${c.name}</div>
        <div class="hc-desc">${c.desc}</div>
        ${actionHint}
      </div>
      ${c.type === 'creature' ? `<div class="hc-stats"><span class="badge-atk">⚔ ${c.atk}</span><span class="badge-hp">♥ ${c.hp}</span></div>` : ''}
    `;
    cardDiv.onclick = () => onHandCardClick(idx);
    handEl.appendChild(cardDiv);
  });

  // Render Logs
  const logEl = document.getElementById('log-list');
  logEl.innerHTML = state.logs.map(l => `<div class="log-entry ${l.cls}">${l.msg}</div>`).join('');
}

// === Setup Screen Init ===
function initSetup() {
  const customBtn = document.getElementById('use-custom-btn');
  if (customBtn) {
    customBtn.classList.toggle('primary', selectedPlayerDeck === 'custom');
    customBtn.textContent = selectedPlayerDeck === 'custom' ? '✔ 내 커스텀 덱 선택됨' : '🛠 내 커스텀 덱 선택';
  }
  const pGrid = document.getElementById('player-deck-grid');
  const aiSelect = document.getElementById('ai-deck-select');
  pGrid.innerHTML = '';
  aiSelect.innerHTML = '';

  Object.keys(STARTER_DECKS).forEach(key => {
    const d = STARTER_DECKS[key];
    const el = ELEMENTS[d.elementKey || 'fire'];
    const card = document.createElement('div');
    card.className = `deck-card ${key === selectedPlayerDeck ? 'selected' : ''}`;
    const serverBanner = key === 'pack_firestorm'
      ? '<img class="deck-server-img" src="../scmaster4_extracted/assets/res_pad/server_firestorm.png" alt="Firestorm" onerror="this.style.display=\'none\'">'
      : (key === 'pack_justice'
        ? '<img class="deck-server-img" src="../scmaster4_extracted/assets/res_pad/server_justice.png" alt="Justice" onerror="this.style.display=\'none\'">'
        : '');
    card.innerHTML = `
      ${serverBanner}
      <div class="el-icon">${el.icon}</div>
      <div class="deck-name" style="color:${el.color}">${d.name}</div>
      <div class="deck-desc">${d.desc}</div>
    `;
    card.onclick = () => {
      selectedPlayerDeck = key;
      initSetup();
    };
    pGrid.appendChild(card);

    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = d.name;
    if (key === selectedAiDeck) opt.selected = true;
    aiSelect.appendChild(opt);
  });

  aiSelect.onchange = (e) => { selectedAiDeck = e.target.value; };
}

function backToSetup() {
  document.getElementById('game-screen').classList.add('hidden');
  document.getElementById('result-modal').classList.add('hidden');
  document.getElementById('setup-screen').classList.remove('hidden');
  saveProfile();
  renderAllLobby();
}

function switchLobbyTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
  document.querySelectorAll('.lobby-tab').forEach(el => el.classList.add('hidden'));
  document.getElementById(`tab-${tabName}`).classList.remove('hidden');
  renderAllLobby();
}

function selectCustomDeck() {
  if (profile.customDeck.length !== 20) {
    alert(`내 커스텀 덱이 현재 ${profile.customDeck.length}/20장입니다. '내 덱 편성' 탭에서 20장을 채워주세요!`);
    return;
  }
  selectedPlayerDeck = 'custom';
  initSetup();
}

function renderAllLobby() {
  saveProfile();
  initSetup();
  renderStory();
  renderShop();
  renderAlbum();
  renderEquip();
  renderDeckBuilder();
}

function upgradeMasterStat(kind) {
  const lv = kind === 'atk' ? (profile.upgrades.atkLv || 0) : (profile.upgrades.hpLv || 0);
  const cost = (kind === 'atk' ? 1200 : 1000) * (1 + lv);
  if (profile.gold < cost) return;
  profile.gold -= cost;
  if (kind === 'atk') profile.upgrades.atkLv = lv + 1;
  else profile.upgrades.hpLv = lv + 1;
  playSfx('summon');
  saveProfile();
  renderEquip();
}

function equipItem(itemId) {
  const item = ITEM_DB[itemId];
  if (!item || !(profile.inventory[itemId] > 0)) return;
  profile.equipped[item.slot] = (profile.equipped[item.slot] === itemId) ? null : itemId;
  playSfx('summon');
  saveProfile();
  renderEquip();
}

function sellItem(itemId) {
  const item = ITEM_DB[itemId];
  if (!item || !(profile.inventory[itemId] > 0)) return;
  profile.inventory[itemId] -= 1;
  if (profile.inventory[itemId] <= 0 && profile.equipped[item.slot] === itemId) {
    profile.equipped[item.slot] = null;
  }
  profile.gold += item.sell;
  playSfx('magic');
  saveProfile();
  renderEquip();
}

function renderEquip() {
  const mStats = getMasterStats();
  const atkLv = profile.upgrades.atkLv || 0;
  const hpLv = profile.upgrades.hpLv || 0;
  const atkCost = 1200 * (1 + atkLv);
  const hpCost = 1000 * (1 + hpLv);
  const wpName = profile.equipped.weapon ? ITEM_DB[profile.equipped.weapon].name : '없음';
  const arName = profile.equipped.armor ? ITEM_DB[profile.equipped.armor].name : '없음';

  const panel = document.getElementById('master-upgrade-panel');
  if (panel) {
    panel.innerHTML = `
      <div class="prog-box">
        <div style="font-weight:700;color:#fbbf24;margin-bottom:4px;">👑 내 마스터 현재 능력치</div>
        <div style="font-size:0.86rem;">⚔ 공격력: <strong>${mStats.atk}</strong> · ❤️ 최대 체력: <strong>${mStats.hp}</strong></div>
        <div style="font-size:0.76rem;color:var(--muted);margin-top:4px;">무기: ${wpName} / 방어구: ${arName}</div>
      </div>
      <div class="prog-box" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <div style="font-weight:700;font-size:0.85rem;">⚔ 공격력 훈련 (Lv.${atkLv})</div>
          <div style="font-size:0.75rem;color:var(--muted);">마스터 ATK +1 영구 증가</div>
        </div>
        <button class="primary" ${profile.gold < atkCost ? 'disabled' : ''} onclick="upgradeMasterStat('atk')">${atkCost} G</button>
      </div>
      <div class="prog-box" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <div style="font-weight:700;font-size:0.85rem;">❤️ 체력 훈련 (Lv.${hpLv})</div>
          <div style="font-size:0.75rem;color:var(--muted);">마스터 HP +3 영구 증가</div>
        </div>
        <button class="primary" ${profile.gold < hpCost ? 'disabled' : ''} onclick="upgradeMasterStat('hp')">${hpCost} G</button>
      </div>
    `;
  }

  const grid = document.getElementById('inventory-grid');
  if (!grid) return;
  grid.innerHTML = '';
  Object.values(ITEM_DB).forEach(it => {
    const qty = profile.inventory[it.id] || 0;
    const isEquipped = profile.equipped[it.slot] === it.id;
    const r = RARITY_INFO[it.tier];
    const div = document.createElement('div');
    div.className = `col-card ${qty === 0 ? 'locked' : ''} ${isEquipped ? 'registered' : ''}`;
    div.innerHTML = `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <span class="rarity-badge" style="color:${r.color};border:1px solid ${r.color};">${r.badge}</span>
          <span style="font-size:0.72rem;color:#94a3b8;">보유 ${qty}개</span>
        </div>
        <div style="font-weight:700;margin-bottom:3px;">${it.slot === 'weapon' ? '🗡' : '🛡'} ${it.name}</div>
        <div style="font-size:0.72rem;color:var(--muted);">${it.desc}</div>
      </div>
      ${qty > 0
        ? `<div style="display:flex;gap:4px;">
             <button style="flex:1;padding:4px 6px;font-size:0.74rem;" onclick="equipItem('${it.id}')">${isEquipped ? '해제' : '장착'}</button>
             <button style="padding:4px 6px;font-size:0.74rem;" onclick="sellItem('${it.id}')">+${it.sell}G</button>
           </div>`
        : '<div style="font-size:0.72rem;color:#64748b;">미보유 (전투 파밍)</div>'}
    `;
    grid.appendChild(div);
  });
}

function renderStory() {
  const grid = document.getElementById('story-grid');
  grid.innerHTML = '';
  STORY_STAGES.forEach(st => {
    const cleared = profile.clearedStories.includes(st.id);
    const div = document.createElement('div');
    div.className = `info-card ${cleared ? 'cleared' : ''}`;
    div.innerHTML = `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong style="color:#fbbf24;">${st.title}</strong>
          ${cleared ? '<span style="color:#4ade80;font-size:0.75rem;font-weight:700;">✔ 클리어</span>' : ''}
        </div>
        <div style="font-size:0.8rem;color:#cbd5e1;margin-bottom:6px;">상대: ${st.enemyName} (HP ${st.hp})</div>
        <div style="font-size:0.78rem;color:var(--muted);">${st.desc}</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="color:#fde68a;font-weight:700;font-size:0.82rem;">보상: ${st.rewardGold} G</span>
        <button class="primary" onclick="startStoryBattle('${st.id}')">도전</button>
      </div>
    `;
    grid.appendChild(div);
  });
}

function exchangeCurrency(dir) {
  if (dir === 'gold_to_soul') {
    if (profile.gold < SOUL_EXCHANGE_RATE) return;
    profile.gold -= SOUL_EXCHANGE_RATE;
    profile.soul += 1;
  } else if (dir === 'soul_to_gold') {
    if (profile.soul < 1) return;
    profile.soul -= 1;
    profile.gold += SOUL_EXCHANGE_RATE;
  }
  playSfx('magic');
  saveProfile();
  renderShop();
}

function renderShop() {
  const grid = document.getElementById('shop-grid');
  grid.innerHTML = '';
  Object.entries(SHOP_PACKS).forEach(([key, pack]) => {
    const isSoul = pack.currency === 'soul';
    const canAfford = isSoul ? profile.soul >= pack.cost : profile.gold >= pack.cost;
    const priceLabel = isSoul ? `💎 ${pack.cost} 소울` : `💰 ${pack.cost.toLocaleString()} G`;
    const btnLabel = pack.count === 1 ? '개봉 (1장 확정)' : '구매 (5장)';
    const div = document.createElement('div');
    div.className = 'info-card';
    if (isSoul) div.style.borderColor = '#a855f7';
    div.innerHTML = `
      <div>
        <strong style="color:${isSoul ? '#e9d5ff' : '#38bdf8'};font-size:0.98rem;">🎁 ${pack.name}</strong>
        <p style="font-size:0.78rem;color:var(--muted);margin:6px 0 0;">${pack.desc}</p>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="color:${isSoul ? '#e9d5ff' : '#fde68a'};font-weight:800;">${priceLabel}</span>
        <button class="primary" ${!canAfford ? 'disabled' : ''} onclick="buyPack('${key}')">${btnLabel}</button>
      </div>
    `;
    grid.appendChild(div);
  });
}

function buyPack(packKey) {
  const pack = SHOP_PACKS[packKey];
  if (!pack) return;
  if (pack.currency === 'soul') {
    if (profile.soul < pack.cost) return;
    profile.soul -= pack.cost;
  } else {
    if (profile.gold < pack.cost) return;
    profile.gold -= pack.cost;
  }
  playSfx('magic');

  const nPool = pack.pool.filter(id => CARD_DB[id].rarity === 'N');
  const rPool = pack.pool.filter(id => CARD_DB[id].rarity === 'R');
  const srPool = pack.pool.filter(id => CARD_DB[id].rarity === 'SR');
  const drawCount = pack.count || 5;

  const pulled = [];
  for (let i = 0; i < drawCount; i++) {
    let chosenPool = nPool;
    if (pack.guaranteed === 'SR') {
      chosenPool = srPool;
    } else if (pack.guaranteed === 'R') {
      chosenPool = (Math.random() < 0.25 && srPool.length) ? srPool : rPool;
    } else {
      const roll = Math.random();
      if (roll < 0.14 && srPool.length) chosenPool = srPool;
      else if (roll < 0.45 && rPool.length) chosenPool = rPool;
    }
    if (chosenPool.length === 0) chosenPool = pack.pool;
    const cardId = chosenPool[Math.floor(Math.random() * chosenPool.length)];
    pulled.push(cardId);
    profile.collection[cardId] = (profile.collection[cardId] || 0) + 1;
  }
  saveProfile();

  const area = document.getElementById('pack-open-area');
  const res = document.getElementById('pack-results');
  area.classList.remove('hidden');
  res.innerHTML = pulled.map(id => {
    const c = CARD_DB[id];
    const r = RARITY_INFO[c.rarity];
    const el = ELEMENTS[c.element];
    return `
      <div class="hand-card" style="min-width:145px;border-color:${r.color};">
        <div class="hc-top">
          <span class="hc-cost">${c.cost}</span>
          <span class="rarity-badge" style="color:${r.color};border:1px solid ${r.color};">${r.badge}</span>
        </div>
        <div class="hc-name">${el.icon} ${c.name}</div>
        <div class="hc-desc">${c.desc}</div>
      </div>`;
  }).join('');
  renderAllLobby();
}

function getAlbumStats() {
  const groups = { N: [], R: [], SR: [], UR: [] };
  Object.values(CARD_DB).forEach(c => groups[c.rarity].push(c));
  const regCount = (r) => groups[r].filter(c => profile.album[c.id]).length;
  const allLowerDone = ['N', 'R', 'SR'].every(r => regCount(r) === groups[r].length);
  return { groups, regCount, allLowerDone };
}

function registerCardToAlbum(cardId) {
  if ((profile.collection[cardId] || 0) < 1 || profile.album[cardId]) return;
  profile.album[cardId] = true;
  playSfx('summon');
  saveProfile();
  renderAlbum();
}

function registerAllToAlbum() {
  let added = 0;
  Object.keys(CARD_DB).forEach(id => {
    if ((profile.collection[id] || 0) >= 1 && !profile.album[id]) {
      profile.album[id] = true;
      added++;
    }
  });
  if (added > 0) playSfx('summon');
  saveProfile();
  renderAlbum();
}

function summonUltimate() {
  const { groups, allLowerDone } = getAlbumStats();
  if (!allLowerDone) return;
  const urList = groups.UR;
  const unownedUr = urList.filter(c => !profile.collection[c.id]);
  const pool = unownedUr.length > 0 ? unownedUr : urList;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  profile.collection[picked.id] = (profile.collection[picked.id] || 0) + 1;
  profile.album[picked.id] = true;
  // 하위 등급 앨범을 다음 UR 소환을 위해 초기화
  ['N', 'R', 'SR'].forEach(r => groups[r].forEach(c => { delete profile.album[c.id]; }));
  playSfx('magic');
  saveProfile();
  alert(`🌟 울티메이트 소환 성공! [${picked.name}] 카드를 획득했습니다!`);
  renderAllLobby();
}

function renderAlbum() {
  const { groups, regCount, allLowerDone } = getAlbumStats();
  document.getElementById('summon-ur-btn').disabled = !allLowerDone;

  const progEl = document.getElementById('album-progress');
  progEl.innerHTML = ['N', 'R', 'SR', 'UR'].map(r => {
    const cur = regCount(r);
    const tot = groups[r].length;
    const pct = tot ? Math.round((cur / tot) * 100) : 0;
    const info = RARITY_INFO[r];
    return `
      <div class="prog-box">
        <div style="display:flex;justify-content:space-between;font-size:0.82rem;font-weight:700;">
          <span style="color:${info.color}">${info.name} (${info.badge})</span>
          <span>${cur} / ${tot}</span>
        </div>
        <div class="prog-bar"><div class="prog-fill" style="width:${pct}%;background:${info.color};"></div></div>
      </div>`;
  }).join('');

  const fRarity = document.getElementById('album-filter-rarity')?.value || 'ALL';
  const fElement = document.getElementById('album-filter-element')?.value || 'ALL';
  const grid = document.getElementById('album-grid');
  grid.innerHTML = '';
  Object.values(CARD_DB).forEach(c => {
    if (fRarity !== 'ALL' && c.rarity !== fRarity) return;
    if (fElement !== 'ALL' && c.element !== fElement) return;
    const owned = profile.collection[c.id] || 0;
    const reg = !!profile.album[c.id];
    const r = RARITY_INFO[c.rarity];
    const el = ELEMENTS[c.element];
    const div = document.createElement('div');
    div.className = `col-card ${owned === 0 ? 'locked' : ''} ${reg ? 'registered' : ''}`;
    div.innerHTML = `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <span class="rarity-badge" style="color:${r.color};border:1px solid ${r.color};">${r.badge}</span>
          <span style="font-size:0.72rem;color:#94a3b8;">보유 ${owned}장</span>
        </div>
        <div style="font-weight:700;margin-bottom:3px;">${el.icon} ${c.name}</div>
        <div style="font-size:0.7rem;color:var(--muted);">${c.type === 'creature' ? `ATK ${c.atk} / HP ${c.hp}` : c.type.toUpperCase()} · 코스트 ${c.cost}</div>
      </div>
      ${reg
        ? '<div style="color:#fbbf24;font-weight:700;font-size:0.74rem;">★ 앨범 등록됨</div>'
        : (owned > 0 && c.rarity !== 'UR'
          ? `<button style="padding:4px 8px;font-size:0.74rem;" onclick="registerCardToAlbum('${c.id}')">앨범 등록</button>`
          : `<div style="color:#64748b;font-size:0.72rem;">${c.rarity === 'UR' ? 'UR 소환 전용' : '미보유'}</div>`)}
    `;
    grid.appendChild(div);
  });
}

function addCardToCustomDeck(cardId) {
  const owned = profile.collection[cardId] || 0;
  const inDeck = profile.customDeck.filter(id => id === cardId).length;
  if (profile.customDeck.length >= 20) return;
  if (inDeck >= Math.min(3, owned)) return;
  profile.customDeck.push(cardId);
  saveProfile();
  renderDeckBuilder();
}

function removeCardFromCustomDeck(cardId) {
  const idx = profile.customDeck.indexOf(cardId);
  if (idx !== -1) profile.customDeck.splice(idx, 1);
  saveProfile();
  renderDeckBuilder();
}

function clearCustomDeck() {
  profile.customDeck = [];
  saveProfile();
  renderDeckBuilder();
}

function autoFillCustomDeck() {
  profile.customDeck = [];
  const ownedIds = Object.keys(profile.collection).filter(id => profile.collection[id] > 0 && CARD_DB[id]);
  // 고등급(UR -> SR -> R -> N) 순으로 최대 3장씩 채움
  const order = { UR: 0, SR: 1, R: 2, N: 3 };
  ownedIds.sort((a, b) => order[CARD_DB[a].rarity] - order[CARD_DB[b].rarity]);
  for (const id of ownedIds) {
    const cap = Math.min(3, profile.collection[id]);
    for (let k = 0; k < cap && profile.customDeck.length < 20; k++) {
      profile.customDeck.push(id);
    }
  }
  saveProfile();
  renderDeckBuilder();
}

function renderDeckBuilder() {
  const prev = document.getElementById('custom-deck-preview');
  const counts = {};
  profile.customDeck.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
  prev.innerHTML = profile.customDeck.length === 0
    ? '<span style="color:#64748b;">아직 덱에 카드가 없습니다. 아래 보유 카드를 클릭해 추가하세요.</span>'
    : Object.entries(counts).map(([id, cnt]) =>
        `<button style="margin:2px;padding:3px 8px;font-size:0.75rem;" onclick="removeCardFromCustomDeck('${id}')">${CARD_DB[id].name} ×${cnt} ✕</button>`
      ).join('') + `<div style="margin-top:6px;color:#fbbf24;font-weight:700;">총 ${profile.customDeck.length} / 20장</div>`;

  const grid = document.getElementById('deckbuilder-grid');
  grid.innerHTML = '';
  Object.keys(profile.collection).forEach(id => {
    const owned = profile.collection[id];
    const c = CARD_DB[id];
    if (!owned || !c) return;
    const inDeck = counts[id] || 0;
    const r = RARITY_INFO[c.rarity];
    const el = ELEMENTS[c.element];
    const div = document.createElement('div');
    div.className = 'col-card';
    div.innerHTML = `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <span class="rarity-badge" style="color:${r.color};border:1px solid ${r.color};">${r.badge}</span>
          <span style="font-size:0.72rem;color:#94a3b8;">덱 ${inDeck} / 보유 ${owned}</span>
        </div>
        <div style="font-weight:700;margin-bottom:3px;">${el.icon} ${c.name}</div>
        <div style="font-size:0.7rem;color:var(--muted);">코스트 ${c.cost} · ${c.type === 'creature' ? `${c.atk}/${c.hp}` : c.type}</div>
      </div>
      <button style="padding:4px 8px;font-size:0.74rem;" ${(profile.customDeck.length >= 20 || inDeck >= Math.min(3, owned)) ? 'disabled' : ''} onclick="addCardToCustomDeck('${id}')">+ 덱에 추가</button>
    `;
    grid.appendChild(div);
  });
}

function disenchantAllDuplicates() {
  const dustValues = { N: 200, R: 500, SR: 1200, UR: 3000 };
  let totalGold = 0;
  let totalCards = 0;
  Object.keys(profile.collection).forEach(id => {
    const owned = profile.collection[id] || 0;
    const c = CARD_DB[id];
    if (owned > 3 && c) {
      const excess = owned - 3;
      profile.collection[id] = 3;
      totalCards += excess;
      totalGold += excess * (dustValues[c.rarity] || 10);
    }
  });
  if (totalCards === 0) {
    alert('분해할 4장 이상 초과 보유 카드가 없습니다. (덱 편성용으로 최대 3장까지 자동 보존됩니다)');
    return;
  }
  profile.gold += totalGold;
  playSfx('magic');
  saveProfile();
  alert(`♻ 중복 카드 ${totalCards}장을 분해하여 +${totalGold} G를 획득했습니다!`);
  renderAllLobby();
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  document.getElementById('sfx-btn').textContent = soundEnabled ? '🔊' : '🔇';
}

window.addEventListener('keydown', (e) => {
  if (!state || state.winner) return;
  const gameScreen = document.getElementById('game-screen');
  if (gameScreen.classList.contains('hidden')) return;
  if (e.code === 'Escape') {
    state.selectedHandIdx = null;
    state.selectedAttackerSlot = null;
    render();
  } else if (e.code === 'Space' && state.active === 'player') {
    e.preventDefault();
    endPlayerTurn();
  }
});

window.addEventListener('DOMContentLoaded', renderAllLobby);
