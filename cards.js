// 소울카드마스터4 스타일 오프라인 TCG 카드 데이터베이스
// 등급(rarity): N(노말), R(레어), SR(슈퍼레어), UR(울티메이트 - 앨범 완성 보상 전용)

const ELEMENTS = {
  fire:   { name: '불',   color: '#ef4444', bg: 'rgba(239,68,68,0.16)',  icon: '🔥' },
  water:  { name: '물',   color: '#3b82f6', bg: 'rgba(59,130,246,0.16)', icon: '💧' },
  forest: { name: '숲',   color: '#22c55e', bg: 'rgba(34,197,94,0.16)',  icon: '🌿' },
  light:  { name: '빛',   color: '#eab308', bg: 'rgba(234,179,8,0.16)',  icon: '✨' },
  dark:   { name: '어둠', color: '#a855f7', bg: 'rgba(168,85,247,0.16)', icon: '🌑' },
};

const RARITY_INFO = {
  N:  { name: '노말',       color: '#94a3b8', badge: 'N' },
  R:  { name: '레어',       color: '#38bdf8', badge: 'R' },
  SR: { name: '슈퍼레어',   color: '#c084fc', badge: 'SR' },
  UR: { name: '울티메이트', color: '#fbbf24', badge: 'UR' },
};

const CARD_DB = {
  // === 불 (Fire) ===
  f_imp:       { id: 'f_imp',       rarity: 'N',  name: '화염 임프',       type: 'creature', element: 'fire', cost: 1, atk: 2, hp: 2, keywords: ['신속'], desc: '[신속] 소환한 턴에 바로 공격할 수 있습니다.' },
  f_hound:     { id: 'f_hound',     rarity: 'N',  name: '지옥 사냥개',     type: 'creature', element: 'fire', cost: 2, atk: 3, hp: 2, keywords: [], desc: '높은 공격력을 가진 화염의 야수입니다.' },
  f_orc_grunt: { id: 'f_orc_grunt', rarity: 'N',  name: '오크 전사',       type: 'creature', element: 'fire', cost: 2, atk: 3, hp: 3, keywords: [], desc: '전쟁의 함성 팩의 기본 어그로 전사입니다.' },
  f_orc_bersk: { id: 'f_orc_bersk', rarity: 'R',  name: '오크 버서커',     type: 'creature', element: 'fire', cost: 3, atk: 5, hp: 2, keywords: ['신속'], desc: '[신속] 높은 공격력으로 돌진하는 광전사입니다.' },
  f_orc_shaman:{ id: 'f_orc_shaman',rarity: 'R',  name: '오크 주술사',     type: 'creature', element: 'fire', cost: 3, atk: 2, hp: 4, keywords: ['원거리'], desc: '[원거리] 후열에서 불의 주술로 적을 태웁니다.' },
  f_orc_gen:   { id: 'f_orc_gen',   rarity: 'SR', name: '오크 대장군',     type: 'creature', element: 'fire', cost: 5, atk: 6, hp: 6, keywords: ['관통'], desc: '[관통] 불 세트를 두르고 오크 군단을 지휘하는 대장군입니다.' },
  f_goblin:    { id: 'f_goblin',    rarity: 'N',  name: '고블린',          type: 'creature', element: 'fire', cost: 1, atk: 2, hp: 1, keywords: ['신속'], desc: '[신속] 값싸고 빠른 고블린 정찰병입니다.' },
  f_goblin_inv:{ id: 'f_goblin_inv',rarity: 'R',  name: '고블린 발명가',   type: 'creature', element: 'fire', cost: 2, atk: 2, hp: 3, keywords: ['원거리'], desc: '[원거리] 폭탄 장치로 원거리를 포격합니다.' },
  f_goblin_jug:{ id: 'f_goblin_jug',rarity: 'SR', name: '고블린 저거넛',   type: 'creature', element: 'fire', cost: 5, atk: 6, hp: 5, keywords: ['관통'], desc: '[관통] 거대한 공성 병기를 모는 고블린 정예입니다.' },
  f_goblin_l:  { id: 'f_goblin_l',  rarity: 'R',  name: '고블린 로드',     type: 'creature', element: 'fire', cost: 3, atk: 4, hp: 3, keywords: ['신속'], desc: '[신속] 고블린 무리를 지휘하는 군주입니다.' },
  f_salamander:{ id: 'f_salamander',rarity: 'R',  name: '샐러맨더',        type: 'creature', element: 'fire', cost: 3, atk: 4, hp: 3, keywords: ['관통'], desc: '[관통] 적 앞열을 처치하고 남은 피해는 뒤쪽 대상에 입힙니다.' },
  f_orc_chief: { id: 'f_orc_chief', rarity: 'R',  name: '오크 대족장',     type: 'creature', element: 'fire', cost: 4, atk: 5, hp: 4, keywords: ['신속'], desc: '[신속] 오크 부족을 이끌고 즉각 돌격합니다.' },
  f_ifrit:     { id: 'f_ifrit',     rarity: 'SR', name: '이프리트',        type: 'creature', element: 'fire', cost: 5, atk: 6, hp: 5, keywords: ['신속'], desc: '[신속] 타오르는 화염의 정령왕입니다.' },
  f_ares:      { id: 'f_ares',      rarity: 'SR', name: '전쟁신 아레스',   type: 'creature', element: 'fire', cost: 6, atk: 7, hp: 6, keywords: ['신속', '관통'], desc: '[신속][관통] 전장을 휩쓰는 올림포스의 전쟁신입니다.' },
  f_dragon:    { id: 'f_dragon',    rarity: 'SR', name: '레드 드래곤',     type: 'creature', element: 'fire', cost: 7, atk: 8, hp: 7, keywords: ['관통'], desc: '[관통] 전장을 불태우는 최상급 화염룡입니다.' },
  f_fireball:  { id: 'f_fireball',  rarity: 'N',  name: '파이어 볼',       type: 'magic',    element: 'fire', cost: 2, effect: 'damage_target', value: 4, desc: '적 생물 1체 또는 상대 마스터에게 4 피해를 입힙니다.' },
  f_inferno:   { id: 'f_inferno',   rarity: 'R',  name: '인페르노',        type: 'magic',    element: 'fire', cost: 5, effect: 'aoe_enemy', value: 3, desc: '모든 적 생물에게 3 피해를 입힙니다.' },
  f_land_fire: { id: 'f_land_fire', rarity: 'R',  name: '화염의 대지',     type: 'magic',    element: 'fire', cost: 3, effect: 'buff_element', targetElement: 'fire', atk: 2, hp: 0, desc: '필드의 모든 아군 불 속성 생물의 공격력 +2.' },
  f_trap_mine: { id: 'f_trap_mine', rarity: 'N',  name: '폭염 함정',       type: 'trap',     element: 'fire', cost: 2, trigger: 'on_summon', effect: 'trap_damage_summon', value: 3, desc: '[함정] 상대가 생물을 소환할 때 그 생물에게 3 피해.' },

  // === 물 (Water) ===
  w_slime:     { id: 'w_slime',     rarity: 'N',  name: '아쿠아 슬라임',   type: 'creature', element: 'water', cost: 1, atk: 1, hp: 3, keywords: [], desc: '끈질긴 생명력을 가진 물의 정령입니다.' },
  w_merfolk:   { id: 'w_merfolk',   rarity: 'N',  name: '인어 창병',       type: 'creature', element: 'water', cost: 2, atk: 2, hp: 4, keywords: [], desc: '안정적인 공수 밸런스를 갖춘 전사입니다.' },
  w_mer_cmd:   { id: 'w_mer_cmd',   rarity: 'R',  name: '인어 사령관',     type: 'creature', element: 'water', cost: 4, atk: 4, hp: 5, keywords: ['원거리'], desc: '[원거리] 해양 군단을 통솔하는 지휘관입니다.' },
  w_frost:     { id: 'w_frost',     rarity: 'R',  name: '서리 마도사',     type: 'creature', element: 'water', cost: 3, atk: 3, hp: 3, keywords: ['빙결'], desc: '[빙결] 공격한 적 생물을 1턴간 얼려 공격하지 못하게 합니다.' },
  ic_golem:    { id: 'ic_golem',    rarity: 'R',  name: '아이스 골렘',     type: 'creature', element: 'water', cost: 3, atk: 2, hp: 6, keywords: ['수호'], desc: '[수호] 단단한 얼음으로 이루어진 수호자입니다.' },
  w_kraken:    { id: 'w_kraken',    rarity: 'SR', name: '크라켄',          type: 'creature', element: 'water', cost: 5, atk: 4, hp: 7, keywords: ['빙결'], desc: '[빙결] 심해의 거대 괴수입니다.' },
  ic_dragon:   { id: 'ic_dragon',   rarity: 'SR', name: '아이스 드래곤',   type: 'creature', element: 'water', cost: 6, atk: 5, hp: 8, keywords: ['빙결', '관통'], desc: '[빙결][관통] 전장을 얼려버리는 냉기의 용입니다.' },
  w_poseidon:  { id: 'w_poseidon',  rarity: 'SR', name: '포세이돈',        type: 'creature', element: 'water', cost: 7, atk: 6, hp: 9, keywords: ['빙결', '원거리'], desc: '[빙결][원거리] 바다를 지배하는 올림포스의 해신입니다.' },
  w_draw:      { id: 'w_draw',      rarity: 'N',  name: '지혜의 샘',       type: 'magic',    element: 'water', cost: 2, effect: 'draw_cards', value: 2, desc: '덱에서 카드를 2장 뽑습니다.' },
  ic_bolt:     { id: 'ic_bolt',     rarity: 'N',  name: '아이스 볼트',     type: 'magic',    element: 'water', cost: 2, effect: 'icebolt_target', value: 3, desc: '적 생물 1체에게 3 피해를 입히고 1턴간 빙결시킵니다.' },
  w_blizzard:  { id: 'w_blizzard',  rarity: 'SR', name: '블리자드',        type: 'magic',    element: 'water', cost: 4, effect: 'freeze_all', value: 2, desc: '모든 적 생물에게 2 피해를 입히고 1턴간 빙결시킵니다.' },
  w_land_water:{ id: 'w_land_water',rarity: 'R',  name: '심해의 성소',     type: 'magic',    element: 'water', cost: 3, effect: 'buff_element', targetElement: 'water', atk: 1, hp: 2, desc: '필드의 모든 아군 물 속성 생물 ATK +1 / HP +2.' },
  w_trap_ice:  { id: 'w_trap_ice',  rarity: 'N',  name: '빙결의 덫',       type: 'trap',     element: 'water', cost: 2, trigger: 'on_attack', effect: 'trap_freeze_attacker', value: 0, desc: '[함정] 상대 생물이 공격할 때 공격을 무효화하고 1턴간 빙결.' },

  // === 숲 (Forest) ===
  g_elf:       { id: 'g_elf',       rarity: 'N',  name: '숲의 궁수',       type: 'creature', element: 'forest', cost: 1, atk: 2, hp: 2, keywords: ['원거리'], desc: '[원거리] 앞열을 무시하고 뒷열이나 마스터를 공격할 수 있습니다.' },
  wf_gray:     { id: 'wf_gray',     rarity: 'N',  name: '회색 늑대',       type: 'creature', element: 'forest', cost: 1, atk: 2, hp: 2, keywords: [], desc: '무리를 지어 사냥하는 기본 늑대입니다.' },
  wf_ice:      { id: 'wf_ice',      rarity: 'N',  name: '얼음 늑대',       type: 'creature', element: 'water',  cost: 2, atk: 2, hp: 3, keywords: ['빙결'], desc: '[빙결] 물린 적을 얼려버리는 설원의 늑대입니다.' },
  wf_red:      { id: 'wf_red',      rarity: 'N',  name: '붉은 늑대',       type: 'creature', element: 'fire',   cost: 2, atk: 3, hp: 2, keywords: ['신속'], desc: '[신속] 빠르게 적진으로 뛰어드는 붉은 늑대입니다.' },
  g_wolf:      { id: 'g_wolf',      rarity: 'N',  name: '광포한 늑대',     type: 'creature', element: 'forest', cost: 2, atk: 3, hp: 2, keywords: ['신속'], desc: '[신속] 빠른 기동력으로 빈틈을 노리는 야수입니다.' },
  dn_raptor:   { id: 'dn_raptor',   rarity: 'N',  name: '벨로시랩터',      type: 'creature', element: 'forest', cost: 2, atk: 3, hp: 2, keywords: ['신속'], desc: '[신속] 무리를 지어 빠르게 덮치는 육식 공룡입니다.' },
  dn_ptera:    { id: 'dn_ptera',    rarity: 'R',  name: '프테라노돈',      type: 'creature', element: 'fire',   cost: 3, atk: 3, hp: 3, keywords: ['원거리'], desc: '[원거리] 하늘에서 적 후열과 마스터를 급습하는 익룡입니다.' },
  g_treant:    { id: 'g_treant',    rarity: 'N',  name: '고대 트렌트',     type: 'creature', element: 'forest', cost: 3, atk: 2, hp: 6, keywords: ['수호'], desc: '[수호] 튼튼한 체력으로 아군을 지키는 거목입니다.' },
  dn_tricera:  { id: 'dn_tricera',  rarity: 'R',  name: '트리케라톱스',    type: 'creature', element: 'forest', cost: 4, atk: 3, hp: 7, keywords: ['수호'], desc: '[수호] 거대한 뿔과 방패 머리로 전열을 지키는 초식 공룡입니다.' },
  wf_prince:   { id: 'wf_prince',   rarity: 'R',  name: '회색 늑대 왕자',  type: 'creature', element: 'forest', cost: 4, atk: 4, hp: 4, keywords: ['신속'], desc: '[신속] 늑대 무리를 이끄는 젊은 우두머리입니다.' },
  g_bear:      { id: 'g_bear',      rarity: 'N',  name: '그리즐리',        type: 'creature', element: 'forest', cost: 4, atk: 4, hp: 5, keywords: ['재생'], desc: '[재생] 매 턴 시작 시 체력을 1 회복합니다.' },
  wf_theo:     { id: 'wf_theo',     rarity: 'SR', name: '테오 울프',       type: 'creature', element: 'forest', cost: 5, atk: 5, hp: 5, keywords: ['신속', '관통'], desc: '[신속][관통] 전설적인 늑대 전사입니다.' },
  g_unicorn:   { id: 'g_unicorn',   rarity: 'R',  name: '유니콘',          type: 'creature', element: 'forest', cost: 5, atk: 5, hp: 5, keywords: ['신속', '재생'], desc: '[신속][재생] 숲을 달리는 신성한 짐승입니다.' },
  g_ancient:   { id: 'g_ancient',   rarity: 'SR', name: '에이션트 엔트',   type: 'creature', element: 'forest', cost: 6, atk: 5, hp: 9, keywords: ['수호', '재생'], desc: '[수호][재생] 숲의 수호신입니다.' },
  dn_tyrano:   { id: 'dn_tyrano',   rarity: 'SR', name: '티라노사우루스',  type: 'creature', element: 'fire',   cost: 6, atk: 8, hp: 6, keywords: ['관통'], desc: '[관통] 전장을 찢어발기는 최강의 육식 공룡입니다.' },
  g_blessing:  { id: 'g_blessing',  rarity: 'N',  name: '자연의 축복',     type: 'magic',    element: 'forest', cost: 2, effect: 'buff_all_allies', atk: 1, hp: 2, desc: '필드의 모든 아군 생물에게 ATK +1 / HP +2를 부여합니다.' },
  g_land_forest:{ id:'g_land_forest',rarity:'R',  name: '생명의 숲',       type: 'magic',    element: 'forest', cost: 3, effect: 'buff_element', targetElement: 'forest', atk: 2, hp: 2, desc: '필드의 모든 아군 숲 속성 생물 ATK +2 / HP +2.' },
  wf_wolfrain: { id: 'wf_wolfrain', rarity: 'SR', name: '울프스레인',      type: 'magic',    element: 'forest', cost: 4, effect: 'wolfrain_burst', atk: 2, hp: 1, desc: '패의 늑대를 복제해 빈 칸에 전개하고 모든 아군에게 ATK +2 / HP +1 및 [신속]을 부여합니다!' },
  g_trap_vine: { id: 'g_trap_vine', rarity: 'N',  name: '가시 덩굴',       type: 'trap',     element: 'forest', cost: 2, trigger: 'on_attack', effect: 'trap_reflect', value: 3, desc: '[함정] 상대가 공격할 때 공격자에게 3 반사 피해를 입힙니다.' },

  // === 빛 (Light) ===
  l_cleric:    { id: 'l_cleric',    rarity: 'N',  name: '빛의 사제',       type: 'creature', element: 'light', cost: 2, atk: 2, hp: 3, keywords: ['재생'], desc: '[재생] 신성한 빛으로 상처를 치유합니다.' },
  l_priestess: { id: 'l_priestess', rarity: 'N',  name: '프리스티스',      type: 'creature', element: 'light', cost: 2, atk: 1, hp: 4, keywords: ['재생'], desc: '[재생] 아군 진영을 안정적으로 지탱하는 성직자입니다.' },
  l_paladin:   { id: 'l_paladin',   rarity: 'N',  name: '성기사',          type: 'creature', element: 'light', cost: 3, atk: 3, hp: 5, keywords: ['수호'], desc: '[수호] 빛의 방패로 아군을 지킵니다.' },
  e_sphinx:    { id: 'e_sphinx',    rarity: 'R',  name: '스핑크스',        type: 'creature', element: 'light', cost: 3, atk: 3, hp: 5, keywords: ['수호'], desc: '[수호] 피라미드의 관문을 지키는 신수입니다.' },
  l_apollon:   { id: 'l_apollon',   rarity: 'R',  name: '태양신 아폴론',   type: 'creature', element: 'light', cost: 4, atk: 4, hp: 4, keywords: ['원거리'], desc: '[원거리] 태양의 화살로 원거리를 타격합니다.' },
  l_angel:     { id: 'l_angel',     rarity: 'R',  name: '치유의 천사',     type: 'creature', element: 'light', cost: 4, atk: 4, hp: 5, keywords: ['원거리'], desc: '[원거리] 전장을 날아다니며 적을 심판합니다.' },
  l_valkyrie:  { id: 'l_valkyrie',  rarity: 'SR', name: '발키리',          type: 'creature', element: 'light', cost: 5, atk: 5, hp: 5, keywords: ['신속', '수호'], desc: '[신속][수호] 전장의 여신입니다.' },
  l_luminous:  { id: 'l_luminous',  rarity: 'SR', name: '루미너스',        type: 'creature', element: 'light', cost: 5, atk: 4, hp: 6, keywords: ['수호', '재생'], desc: '[수호][재생] 빛의 결계로 마스터를 수호합니다.' },
  e_isis:      { id: 'e_isis',      rarity: 'SR', name: '이시스',          type: 'creature', element: 'light', cost: 5, atk: 4, hp: 6, keywords: ['재생', '원거리'], desc: '[재생][원거리] 부활과 치유의 이집트 여신입니다.' },
  l_gabriel:   { id: 'l_gabriel',   rarity: 'SR', name: '대천사 가브리엘', type: 'creature', element: 'light', cost: 6, atk: 5, hp: 7, keywords: ['수호', '재생'], desc: '[수호][재생] 빛의 군단을 이끄는 대천사입니다.' },
  l_major_heal:{ id: 'l_major_heal',rarity: 'N',  name: '메이저 힐',       type: 'magic',    element: 'light', cost: 3, effect: 'heal_master', value: 8, desc: '아군 마스터의 체력을 8 회복합니다.' },
  l_peace:     { id: 'l_peace',     rarity: 'R',  name: '평화의 서약',     type: 'magic',    element: 'light', cost: 3, effect: 'freeze_all', value: 0, desc: '모든 적 생물의 다음 턴 공격을 봉인합니다.' },
  l_judgment:  { id: 'l_judgment',  rarity: 'R',  name: '천상의 심판',     type: 'magic',    element: 'light', cost: 4, effect: 'damage_target', value: 6, desc: '적 생물 1체 또는 상대 마스터에게 6 피해를 입힙니다.' },
  l_blackhole: { id: 'l_blackhole', rarity: 'SR', name: '블랙홀',          type: 'magic',    element: 'light', cost: 5, effect: 'aoe_enemy', value: 4, desc: '빛 속성의 시공 마법으로 모든 적 생물에게 4 피해를 입힙니다.' },
  l_land_light:{ id: 'l_land_light',rarity: 'R',  name: '빛의 성역',       type: 'magic',    element: 'light', cost: 3, effect: 'buff_element', targetElement: 'light', atk: 1, hp: 3, desc: '필드의 모든 아군 빛 속성 생물 ATK +1 / HP +3.' },
  l_trap_shield:{id:'l_trap_shield',rarity: 'N',  name: '신의 가호',       type: 'trap',     element: 'light', cost: 2, trigger: 'on_attack', effect: 'trap_nullify_heal', value: 3, desc: '[함정] 상대의 공격을 무효화하고 아군 마스터 체력을 3 회복.' },

  // === 어둠 (Dark) ===
  d_bat:       { id: 'd_bat',       rarity: 'N',  name: '흡혈 박쥐',       type: 'creature', element: 'dark', cost: 1, atk: 2, hp: 2, keywords: ['흡혈'], desc: '[흡혈] 입힌 피해만큼 아군 마스터의 체력을 회복합니다.' },
  d_skeleton:  { id: 'd_skeleton',  rarity: 'N',  name: '스켈레톤 나이트', type: 'creature', element: 'dark', cost: 2, atk: 3, hp: 2, keywords: [], desc: '어둠의 마력으로 되살아난 해골 기사입니다.' },
  wf_black:    { id: 'wf_black',    rarity: 'R',  name: '검은 늑대',       type: 'creature', element: 'dark', cost: 3, atk: 4, hp: 3, keywords: ['관통'], desc: '[관통] 어둠 속에서 방어를 뚫고 물어뜯는 늑대입니다.' },
  d_kerberos:  { id: 'd_kerberos',  rarity: 'R',  name: '케르베로스',      type: 'creature', element: 'dark', cost: 4, atk: 5, hp: 4, keywords: ['신속'], desc: '[신속] 지옥문을 지키는 삼두견입니다.' },
  d_vampire:   { id: 'd_vampire',   rarity: 'R',  name: '뱀파이어 로드',   type: 'creature', element: 'dark', cost: 4, atk: 4, hp: 4, keywords: ['흡혈'], desc: '[흡혈] 생명을 흡수하는 밤의 귀족입니다.' },
  d_succubus:  { id: 'd_succubus',  rarity: 'SR', name: '서큐버스 그라우세라', type: 'creature', element: 'dark', cost: 5, atk: 5, hp: 5, keywords: ['원거리', '흡혈'], desc: '[원거리][흡혈] 상대를 매혹해 생명력을 빼앗습니다.' },
  d_deathknight:{id: 'd_deathknight',rarity:'SR', name: '데스 나이트',     type: 'creature', element: 'dark', cost: 5, atk: 6, hp: 4, keywords: ['관통'], desc: '[관통] 어둠의 창으로 전열을 꿰뚫는 언데드 기사입니다.' },
  d_dragon_bone:{id:'d_dragon_bone',rarity:'SR',  name: '본 드래곤',       type: 'creature', element: 'dark', cost: 6, atk: 6, hp: 6, keywords: ['관통'], desc: '[관통] 죽음에서 되살아난 뼈의 드래곤입니다.' },
  d_balrog:    { id: 'd_balrog',    rarity: 'SR', name: '발록',            type: 'creature', element: 'dark', cost: 6, atk: 7, hp: 5, keywords: ['관통'], desc: '[관통] 심연에서 올라온 파괴의 악마입니다.' },
  d_lich:      { id: 'd_lich',      rarity: 'SR', name: '리치 킹',         type: 'creature', element: 'dark', cost: 7, atk: 6, hp: 7, keywords: ['원거리', '흡혈'], desc: '[원거리][흡혈] 죽음의 마법을 다루는 언데드 왕입니다.' },
  e_tombraid:  { id: 'e_tombraid',  rarity: 'N',  name: '툼 레이드',       type: 'magic',    element: 'dark', cost: 2, effect: 'draw_cards', value: 2, desc: '고대 무덤을 발굴해 카드를 2장 뽑습니다.' },
  d_raise_dead:{ id: 'd_raise_dead',rarity: 'R',  name: '레이즈 데드',     type: 'magic',    element: 'dark', cost: 3, effect: 'revive_one', value: 0, desc: '아군 묘지에서 무작위 생물 1체를 필드에 부활시킵니다.' },
  d_undead_leg:{ id: 'd_undead_leg',rarity: 'SR', name: '언데드 군단',     type: 'magic',    element: 'dark', cost: 5, effect: 'revive_two', value: 0, desc: '아군 묘지에서 최대 2체의 생물을 필드에 부활시킵니다.' },
  d_land_dark: { id: 'd_land_dark', rarity: 'R',  name: '저주받은 땅',     type: 'magic',    element: 'dark', cost: 3, effect: 'buff_element', targetElement: 'dark', atk: 2, hp: 1, desc: '필드의 모든 아군 어둠 속성 생물 ATK +2 / HP +1.' },
  d_trap_curse:{ id: 'd_trap_curse',rarity: 'N',  name: '죽음의 저주',     type: 'trap',     element: 'dark', cost: 2, trigger: 'on_summon', effect: 'trap_weaken_summon', value: 2, desc: '[함정] 상대가 소환한 생물의 공격력을 2 감소시킵니다.' },

  // === UR (울티메이트 등급 — 앨범 하위 등급(N/R/SR) 완성 시 랜덤 해금!) ===
  ur_zeus:       { id: 'ur_zeus',       rarity: 'UR', name: '신왕 제우스',     type: 'creature', element: 'light',  cost: 7, atk: 8, hp: 9, keywords: ['신속', '원거리', '관통'], desc: '[신속][원거리][관통] 올림포스를 지배하는 최강 뇌신입니다.' },
  ur_osiris:     { id: 'ur_osiris',     rarity: 'UR', name: '명계신 오시리스', type: 'creature', element: 'dark',   cost: 7, atk: 8, hp: 9, keywords: ['관통', '흡혈', '재생'], desc: '[관통][흡혈][재생] 부활과 심판을 관장하는 이집트 최고신입니다.' },
  ur_dragon_gold:{ id: 'ur_dragon_gold',rarity: 'UR', name: '골드 드래곤',     type: 'creature', element: 'fire',   cost: 7, atk: 9, hp: 8, keywords: ['신속', '관통'], desc: '[신속][관통] 황금빛 화염으로 전장을 멸망시키는 전설의 용입니다.' },
  ur_michael:    { id: 'ur_michael',    rarity: 'UR', name: '대천사 미카엘',   type: 'creature', element: 'light',  cost: 7, atk: 7, hp: 9, keywords: ['신속', '수호', '관통'], desc: '[신속][수호][관통] 천계를 수호하는 최강의 대천사입니다.' },
  ur_tyrano_king:{ id: 'ur_tyrano_king',rarity: 'UR', name: '패왕 티라노',     type: 'creature', element: 'forest', cost: 6, atk: 9, hp: 7, keywords: ['신속', '관통'], desc: '[신속][관통] 고대 밀림의 절대 포식자입니다.' },
};

// 상점 카드팩 (골드 구매: 5장) & 소울 상자 (원작: 1소울 = 5,000골드, 레어 상자 1소울 / 슈퍼레어 상자 5소울)
const SOUL_EXCHANGE_RATE = 5000;

const SHOP_PACKS = {
  pack_war: {
    name: '전쟁의 함성 팩',
    currency: 'gold',
    cost: 2000,
    desc: '오크·고블린·늑대·공룡 등 어그로/비트다운 중심 카드 5장 획득',
    pool: ['f_imp','f_hound','f_orc_grunt','f_orc_bersk','f_orc_shaman','f_orc_gen','f_goblin','f_goblin_inv','f_goblin_l','f_goblin_jug','f_orc_chief','wf_gray','wf_red','g_wolf','dn_raptor','dn_ptera','dn_tricera','wf_prince','wf_theo','dn_tyrano','wf_wolfrain','f_fireball','g_blessing','f_trap_mine','g_trap_vine']
  },
  pack_element: {
    name: '빙결·자연 팩',
    currency: 'gold',
    cost: 2200,
    desc: '블리자드, 아이스 드래곤, 숲의 궁수, 고대 트렌트 등 제어/수호 카드 5장 획득',
    pool: ['w_slime','w_merfolk','w_mer_cmd','w_frost','ic_golem','w_kraken','ic_dragon','w_draw','ic_bolt','w_blizzard','w_trap_ice','g_elf','wf_ice','g_treant','g_bear','g_unicorn','g_ancient','g_land_forest']
  },
  pack_undead: {
    name: '망자의 부활 팩',
    currency: 'gold',
    cost: 2500,
    desc: '데스 나이트, 서큐버스, 본 드래곤, 레이즈 데드 등 어둠/묘지 소생 카드 5장 획득',
    pool: ['d_bat','d_skeleton','wf_black','d_kerberos','d_vampire','d_succubus','d_deathknight','d_dragon_bone','d_balrog','d_lich','e_tombraid','d_raise_dead','d_undead_leg','d_land_dark','d_trap_curse']
  },
  pack_myth: {
    name: '신화·드래곤 팩',
    currency: 'gold',
    cost: 3000,
    desc: '그리스·이집트 신화(이시스, 포세이돈, 아레스, 발키리)와 드래곤 중심 5장 획득',
    pool: ['l_cleric','l_priestess','l_paladin','e_sphinx','l_apollon','l_angel','l_valkyrie','l_luminous','e_isis','l_gabriel','w_poseidon','f_ares','f_dragon','ic_dragon','l_major_heal','l_peace','l_judgment','l_blackhole','l_trap_shield']
  },
  box_rare: {
    name: '레어 상자 (Rare Box)',
    currency: 'soul',
    cost: 1,
    guaranteed: 'R',
    count: 1,
    desc: '1 소울 소모 · 레어(R) 이상 카드 1장 확정 획득! (SR 등장 확률 상승)',
    pool: Object.keys(CARD_DB).filter(id => CARD_DB[id].rarity === 'R' || CARD_DB[id].rarity === 'SR')
  },
  box_superrare: {
    name: '슈퍼레어 상자 (SR Box)',
    currency: 'soul',
    cost: 5,
    guaranteed: 'SR',
    count: 1,
    desc: '5 소울 소모 · 슈퍼레어(SR) 등급 카드 1장 100% 확정 획득!',
    pool: Object.keys(CARD_DB).filter(id => CARD_DB[id].rarity === 'SR')
  }
};

// 기본 덱 및 스토리 상대 덱
const STARTER_DECKS = {
  pack_orc_beast: {
    name: '[불 세트] 오크 군단 덱',
    elementKey: 'fire',
    desc: '불 중심 · 오크 전사·버서커·주술사·대족장·대장군으로 밀어붙이는 화력 비트 덱',
    cards: ['f_orc_grunt','f_orc_grunt','f_orc_grunt','f_orc_bersk','f_orc_bersk','f_orc_bersk','f_orc_shaman','f_orc_shaman','f_orc_chief','f_orc_chief','f_orc_gen','f_orc_gen','f_hound','f_hound','f_fireball','f_fireball','f_land_fire','f_land_fire','f_trap_mine','f_trap_mine']
  },
  pack_goblin: {
    name: '[전쟁의 함성] 고블린·폭발 덱',
    elementKey: 'fire',
    desc: '불 중심 · 저마나 고블린과 발명가, 고블린 로드, 저거넛으로 빠르게 뚫는 어그로 덱',
    cards: ['f_goblin','f_goblin','f_goblin','f_goblin_inv','f_goblin_inv','f_goblin_inv','f_goblin_l','f_goblin_l','f_goblin_l','f_goblin_jug','f_goblin_jug','f_imp','f_imp','f_fireball','f_fireball','f_inferno','f_inferno','f_land_fire','f_trap_mine','f_trap_mine']
  },
  pack_egypt: {
    name: '[이집트 신화 팩] 스핑크스·이시스 덱',
    elementKey: 'light',
    desc: '빛+어둠 혼합 · 스핑크스로 버티고 이시스와 툼 레이드, 부활 마법으로 압도하는 덱',
    cards: ['l_priestess','l_priestess','e_sphinx','e_sphinx','e_sphinx','e_isis','e_isis','d_skeleton','d_skeleton','e_tombraid','e_tombraid','e_tombraid','d_raise_dead','d_raise_dead','l_major_heal','l_peace','l_trap_shield','d_trap_curse','d_vampire','d_vampire']
  },
  pack_wolfrain: {
    name: '[늑대 군단 팩] 울프·울프스레인 한 방 덱',
    elementKey: 'forest',
    desc: '혼합 속성 · 늑대들을 전개한 뒤 울프스레인으로 한 방 피니시를 노리는 덱',
    cards: ['wf_gray','wf_gray','wf_gray','wf_ice','wf_ice','wf_red','wf_red','wf_red','wf_black','wf_black','wf_prince','wf_prince','wf_theo','wf_theo','wf_wolfrain','wf_wolfrain','wf_wolfrain','g_blessing','g_trap_vine','f_trap_mine']
  },
  pack_dino: {
    name: '[쥬라기 팩] 공룡 군단 덱',
    elementKey: 'fire',
    desc: '불+숲 혼합 · 트리케라톱스([수호]) 뒤에서 프테라노돈과 티라노사우루스가 몰아치는 덱',
    cards: ['dn_raptor','dn_raptor','dn_raptor','dn_ptera','dn_ptera','dn_ptera','dn_tricera','dn_tricera','dn_tricera','dn_tyrano','dn_tyrano','g_elf','g_elf','g_blessing','g_blessing','f_fireball','f_fireball','f_land_fire','g_trap_vine','f_trap_mine']
  },
  pack_blizzard: {
    name: '[빙결의 대지 팩] 블리자드·아이스 드래곤 덱',
    elementKey: 'water',
    desc: '물 중심 · 아이스 볼트, 블리자드, 아이스 드래곤으로 적을 완전히 얼리는 덱',
    cards: ['w_slime','w_slime','wf_ice','wf_ice','wf_ice','ic_golem','ic_golem','ic_golem','w_frost','w_frost','ic_dragon','ic_dragon','ic_bolt','ic_bolt','ic_bolt','w_blizzard','w_blizzard','w_draw','w_trap_ice','w_trap_ice']
  },
  pack_undead: {
    name: '[망자의 부활 팩] 언데드 군단 덱',
    elementKey: 'dark',
    desc: '어둠 중심 · 데스 나이트, 본 드래곤과 레이즈 데드·언데드 군단으로 폭딜하는 덱',
    cards: ['d_bat','d_bat','d_skeleton','d_skeleton','d_kerberos','d_vampire','d_vampire','d_deathknight','d_deathknight','d_dragon_bone','d_lich','d_raise_dead','d_raise_dead','d_raise_dead','d_undead_leg','d_undead_leg','d_land_dark','d_trap_curse','d_trap_curse','e_tombraid']
  },
  pack_justice: {
    name: '[성역의 빛 팩] 천계·올림포스 덱',
    elementKey: 'light',
    desc: '빛 중심 · 발키리, 루미너스, 가브리엘, 평화의 서약으로 버티며 승리하는 덱',
    cards: ['l_priestess','l_priestess','l_paladin','l_paladin','l_apollon','l_angel','l_valkyrie','l_valkyrie','l_luminous','l_luminous','l_gabriel','l_peace','l_peace','l_major_heal','l_major_heal','l_judgment','l_judgment','l_land_light','l_trap_shield','l_trap_shield']
  }
};

// 스토리 모드 스테이지
const STORY_STAGES = [
  { id: 'st1', title: '1장. 고블린과 오크의 숲', enemyName: '오크 대족장', deckKey: 'pack_orc_beast', hp: 22, rewardGold: 2000, rewardSoul: 1, quote: '크하하! 이 숲을 지나가려면 내 도끼부터 뚫어봐라!', desc: '초원 경계선을 침범한 오크·고블린 약탈단을 저지하세요.' },
  { id: 'st2', title: '2장. 얼어붙은 설원',     enemyName: '서리 여왕',   deckKey: 'pack_blizzard',  hp: 25, rewardGold: 2500, rewardSoul: 1, quote: '차가운 블리자드 앞에서 움직일 수 있을까?', desc: '빙결 마법과 아이스 드래곤이 버티는 혹한의 땅입니다.' },
  { id: 'st3', title: '3장. 늑대들의 계곡',     enemyName: '테오 울프',   deckKey: 'pack_wolfrain',  hp: 28, rewardGold: 3000, rewardSoul: 1, quote: '울프스레인이 울려 퍼질 때, 승부는 단 한 턴에 끝난다!', desc: '울프스레인 한 방을 노리는 늑대 군단과의 결전!' },
  { id: 'st4', title: '4장. 잃어버린 공룡 밀림', enemyName: '쥬라기 수호자',deckKey: 'pack_dino',      hp: 30, rewardGold: 3500, rewardSoul: 2, quote: '원시의 포효를 견딜 수 있다면 덤벼라!', desc: '티라노사우루스와 트리케라톱스가 지키는 원시 밀림입니다.' },
  { id: 'st5', title: '5장. 고대 피라미드와 묘지',enemyName: '리치 킹',    deckKey: 'pack_undead',    hp: 32, rewardGold: 4200, rewardSoul: 2, quote: '쓰러뜨려도 소용없다. 언데드 군단은 몇 번이고 되살아난다!', desc: '끝없이 부활하는 언데드 군단을 돌파하세요.' },
  { id: 'st6', title: '최종장. 신들의 성역',     enemyName: '발키리 사령관',deckKey: 'pack_justice',   hp: 35, rewardGold: 5500, rewardSoul: 3, quote: '진정한 소울카드마스터의 자격을 증명해 보이거라!', desc: '신화의 영웅들이 기다리는 최종 관문입니다!' }
];

// 파밍 가능한 마스터 장비 아이템 데이터베이스 (무기: 공격력, 방어구: 체력)
const ITEM_DB = {
  wp_wood:    { id: 'wp_wood',    name: '수련용 목검',     slot: 'weapon', tier: 'N',  atk: 1, hp: 0,  sell: 20,  desc: '마스터 공격력 +1' },
  wp_iron:    { id: 'wp_iron',    name: '기사의 철검',     slot: 'weapon', tier: 'R',  atk: 2, hp: 0,  sell: 45,  desc: '마스터 공격력 +2' },
  wp_flame:   { id: 'wp_flame',   name: '화염의 건틀릿',   slot: 'weapon', tier: 'SR', atk: 3, hp: 0,  sell: 90,  desc: '마스터 공격력 +3' },
  wp_zeus:    { id: 'wp_zeus',    name: '제우스의 번개창', slot: 'weapon', tier: 'UR', atk: 5, hp: 0,  sell: 180, desc: '마스터 공격력 +5' },
  ar_leather: { id: 'ar_leather', name: '가죽 갑옷',       slot: 'armor',  tier: 'N',  atk: 0, hp: 4,  sell: 20,  desc: '마스터 최대 체력 +4' },
  ar_plate:   { id: 'ar_plate',   name: '성기사 판금갑옷', slot: 'armor',  tier: 'R',  atk: 0, hp: 8,  sell: 45,  desc: '마스터 최대 체력 +8' },
  ar_chalice: { id: 'ar_chalice', name: '천사의 성배',     slot: 'armor',  tier: 'SR', atk: 0, hp: 12, sell: 90,  desc: '마스터 최대 체력 +12' },
  ar_osiris:  { id: 'ar_osiris',  name: '오시리스의 심장', slot: 'armor',  tier: 'UR', atk: 0, hp: 18, sell: 180, desc: '마스터 최대 체력 +18' },
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    ELEMENTS,
    RARITY_INFO,
    CARD_DB,
    SOUL_EXCHANGE_RATE,
    SHOP_PACKS,
    STARTER_DECKS,
    STORY_STAGES,
    ITEM_DB,
  };
}
