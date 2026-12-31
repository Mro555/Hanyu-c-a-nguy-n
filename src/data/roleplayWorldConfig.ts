import {
  NpcExpression,
  RoleplayLevel,
  RoleplayScenario,
} from '../types/roleplayGame';

export interface SceneNpcPlacement {
  npcId: string;
  /** Horizontal position across the 2D scene stage (0..100%) */
  xPct: number;
  facing: 'left' | 'right';
}

export interface SceneWorldNode {
  locationId: string;
  defaultPlayerX: number;
  prevLocationId: string;
  nextLocationId: string;
  npcs: SceneNpcPlacement[];
}

export interface AmbientNpcGreeting {
  lineZh: string;
  pinyin: string;
  lineVi: string;
  expression: NpcExpression;
}

export const PLAYER_MIN_X = 6;
export const PLAYER_MAX_X = 94;
export const INTERACTION_RADIUS_PCT = 14;
export const EDGE_PORTAL_LEFT_X = 9;
export const EDGE_PORTAL_RIGHT_X = 91;

/**
 * 10 interconnected 2D side-scrolling scenes inspired by "A Space for the Unbound".
 * Every single location hosts characteristic NPCs so walking around the entire town feels alive.
 */
export const ROLEPLAY_WORLD_SCENES: Record<string, SceneWorldNode> = {
  o_bep: {
    locationId: 'o_bep',
    defaultPlayerX: 20,
    prevLocationId: 'phong_khach',
    nextLocationId: 'o_nha',
    npcs: [{ npcId: 'me', xPct: 68, facing: 'left' }],
  },
  phong_khach: {
    locationId: 'phong_khach',
    defaultPlayerX: 18,
    prevLocationId: 'o_nha',
    nextLocationId: 'o_bep',
    npcs: [
      { npcId: 'anh', xPct: 44, facing: 'left' },
      { npcId: 'bo', xPct: 74, facing: 'left' },
    ],
  },
  o_nha: {
    locationId: 'o_nha',
    defaultPlayerX: 18,
    prevLocationId: 'o_bep',
    nextLocationId: 'cong_vien',
    npcs: [
      { npcId: 'me', xPct: 42, facing: 'left' },
      { npcId: 'bo', xPct: 64, facing: 'left' },
      { npcId: 'hang_xom', xPct: 83, facing: 'left' },
    ],
  },
  cong_vien: {
    locationId: 'cong_vien',
    defaultPlayerX: 16,
    prevLocationId: 'o_nha',
    nextLocationId: 'o_truong',
    npcs: [
      { npcId: 'ban_gai', xPct: 44, facing: 'left' },
      { npcId: 'hang_xom', xPct: 68, facing: 'left' },
      { npcId: 'tai_xe_xanh_sm', xPct: 86, facing: 'left' },
    ],
  },
  o_truong: {
    locationId: 'o_truong',
    defaultPlayerX: 16,
    prevLocationId: 'cong_vien',
    nextLocationId: 'quan_mi_cay',
    npcs: [
      { npcId: 'em_gai', xPct: 46, facing: 'left' },
      { npcId: 'co_ban_sach', xPct: 76, facing: 'left' },
    ],
  },
  quan_mi_cay: {
    locationId: 'quan_mi_cay',
    defaultPlayerX: 16,
    prevLocationId: 'o_truong',
    nextLocationId: 'o_cho',
    npcs: [
      { npcId: 'em_gai', xPct: 42, facing: 'left' },
      { npcId: 'ban_gai', xPct: 64, facing: 'left' },
      { npcId: 'anh', xPct: 83, facing: 'left' },
    ],
  },
  o_cho: {
    locationId: 'o_cho',
    defaultPlayerX: 15,
    prevLocationId: 'quan_mi_cay',
    nextLocationId: 'tren_xe',
    npcs: [
      { npcId: 'co_ban_thit', xPct: 40, facing: 'left' },
      { npcId: 'hang_xom', xPct: 63, facing: 'left' },
      { npcId: 'co_ban_rau', xPct: 84, facing: 'left' },
    ],
  },
  tren_xe: {
    locationId: 'tren_xe',
    defaultPlayerX: 14,
    prevLocationId: 'o_cho',
    nextLocationId: 'quan_an',
    npcs: [
      { npcId: 'anh', xPct: 30, facing: 'left' },
      { npcId: 'bo', xPct: 45, facing: 'left' },
      { npcId: 'tai_xe_taxi', xPct: 60, facing: 'left' },
      { npcId: 'tai_xe_grab', xPct: 74, facing: 'left' },
      { npcId: 'tai_xe_maxim', xPct: 88, facing: 'left' },
    ],
  },
  quan_an: {
    locationId: 'quan_an',
    defaultPlayerX: 16,
    prevLocationId: 'tren_xe',
    nextLocationId: 'khu_vui_choi',
    npcs: [
      { npcId: 'anh', xPct: 42, facing: 'left' },
      { npcId: 'ban_gai', xPct: 64, facing: 'left' },
      { npcId: 'chu_ban_o_to', xPct: 84, facing: 'left' },
    ],
  },
  khu_vui_choi: {
    locationId: 'khu_vui_choi',
    defaultPlayerX: 16,
    prevLocationId: 'quan_an',
    nextLocationId: 'phong_khach',
    npcs: [
      { npcId: 'anh', xPct: 35, facing: 'left' },
      { npcId: 'em_gai', xPct: 58, facing: 'left' },
      { npcId: 'ban_gai', xPct: 81, facing: 'left' },
    ],
  },
};

/**
 * Characterful Chinese ambient greetings for all 14 NPCs when no full scenario is attached
 * yet for the current location/level combination.
 */
export const AMBIENT_GREETINGS: Record<string, AmbientNpcGreeting> = {
  bo: {
    lineZh: '忙了一天了吧？坐下来喝杯热茶，跟爸爸聊聊天。',
    pinyin: 'Máng le yì tiān le ba? Zuò xialái hē bēi rèchá, gēn bàba liáoliaotiān.',
    lineVi: 'Bận cả ngày rồi đúng không? Ngồi xuống uống tách trà nóng, trò chuyện với bố nào.',
    expression: 'happy',
  },
  me: {
    lineZh: '今天学习辛苦啦！锅里温着汤，饿了就跟妈妈说哦。',
    pinyin: 'Jīntiān xuéxí xīnkǔ la! Guō lǐ wēnzhe tāng, è le jiù gēn māma shuō o.',
    lineVi: 'Hôm nay học hành vất vả rồi! Trong nồi có canh ấm, đói thì bảo mẹ ngay nhé.',
    expression: 'love',
  },
  anh: {
    lineZh: '嘿！晚上有空吗？咱们去吃碗热乎乎的麻辣烫吧！',
    pinyin: 'Hēi! Wǎnshang yǒukòng ma? Zánmen qù chī wǎn rèhūhū de málàtàng ba!',
    lineVi: 'Này! Tối có rảnh không? Anh em mình đi làm bát mì cay nóng hổi nhé!',
    expression: 'happy',
  },
  em_gai: {
    lineZh: '哥！你看那边的摩天轮，待会儿陪我去玩好不好？',
    pinyin: 'Gē! Nǐ kàn nàbiān de mótiānlún, dāihuìr péi wǒ qù wán hǎo bu hǎo?',
    lineVi: 'Anh ơi! Nhìn vòng đu quay đằng kia kìa, lát đi chơi cùng em nhé?',
    expression: 'surprised',
  },
  ban_gai: {
    lineZh: '今天的晚霞真美呀，能和你一起散步太开心了。',
    pinyin: 'Jīntiān de wǎnxiá zhēn měi ya, néng hé nǐ yìqǐ sànbù tài kāixīn le.',
    lineVi: 'Hoàng hôn hôm nay đẹp quá, được đi dạo cùng anh thật vui.',
    expression: 'love',
  },
  hang_xom: {
    lineZh: '哟，小原回来啦！今天天气真不错，刚去哪儿来着？',
    pinyin: 'Yō, Xiǎo Yuán huílai la! Jīntiān tiānqì zhēn búcuò, gāng qù nǎr láizhe?',
    lineVi: 'Ồ, Nguyên về đấy à! Thời tiết hôm nay đẹp quá, cháu vừa đi đâu về thế?',
    expression: 'happy',
  },
  tai_xe_taxi: {
    lineZh: '上车吧小伙子！系好安全带，咱们今天去哪儿？',
    pinyin: 'Shàngchē ba xiǎohuǒzi! Jì hǎo ānquándài, zánmen jīntiān qù nǎr?',
    lineVi: 'Lên xe đi chàng trai! Thắt dây an toàn nhé, hôm nay mình đi đâu nào?',
    expression: 'happy',
  },
  co_ban_thit: {
    lineZh: '小伙子来买肉呀？今天的排骨特别新鲜，阿姨给你挑最好的！',
    pinyin: 'Xiǎohuǒzi lái mǎi ròu ya? Jīntiān de páigǔ tèbié xīnxiān, āyí gěi nǐ tiāo zuì hǎo de!',
    lineVi: 'Cháu trai đi mua thịt à? Sườn hôm nay tươi lắm, cô chọn miếng ngon nhất cho nhé!',
    expression: 'happy',
  },
  tai_xe_grab: {
    lineZh: '你好！我是你的Grab司机，定位准确，马上出发！',
    pinyin: 'Nǐ hǎo! Wǒ shì nǐ de Grab sījī, dìngwèi zhǔnquè, mǎshàng chūfā!',
    lineVi: 'Xin chào! Tôi là tài xế Grab của bạn, đúng điểm đón rồi, xuất phát ngay nhé!',
    expression: 'happy',
  },
  tai_xe_maxim: {
    lineZh: '上车吧朋友，前面不堵车，十分钟就能到目的地！',
    pinyin: 'Shàngchē ba péngyou, qiánmiàn bù dǔchē, shí fēnzhōng jiù néng dào mùdìdì!',
    lineVi: 'Lên xe nào bạn ơi, phía trước không tắc đường, 10 phút là tới nơi!',
    expression: 'neutral',
  },
  tai_xe_xanh_sm: {
    lineZh: '欢迎乘坐Xanh SM纯电动车，安静又环保，请坐稳！',
    pinyin: 'Huānyíng chéngzuò Xanh SM chúndiàndòngchē, ānjìng yòu huánbǎo, qǐng zuòwěn!',
    lineVi: 'Chào mừng quý khách lên xe điện Xanh SM, êm ái và xanh sạch, mời ngồi vững!',
    expression: 'happy',
  },
  co_ban_rau: {
    lineZh: '刚摘的青菜和西红柿，还带着露水呢，来称两斤吧！',
    pinyin: 'Gāng zhāi de qīngcài hé xīhóngshì, hái dàizhe lùshuǐ ne, lái chēng liǎng jīn ba!',
    lineVi: 'Rau xanh và cà chua mới hái còn đọng sương đây, lấy hai cân nhé cháu!',
    expression: 'happy',
  },
  co_ban_sach: {
    lineZh: '欢迎光临书店！新HSK教材和中文小说都在左边书架哦。',
    pinyin: 'Huānyíng guānglín shūdiàn! Xīn HSK jiàocái hé Zhōngwén xiǎoshuō dōu zài zuǒbiān shūjià o.',
    lineVi: 'Chào mừng đến hiệu sách! Giáo trình HSK mới và truyện tiếng Trung đều ở kệ bên trái nhé.',
    expression: 'happy',
  },
  chu_ban_o_to: {
    lineZh: '你好！对哪款车型感兴趣？今天可以免费预约试驾。',
    pinyin: 'Nǐ hǎo! Duì nǎ kuǎn chēxíng gǎn xìngqù? Jīntiān kěyǐ miǎnfèi yùyuē shìjià.',
    lineVi: 'Xin chào! Bạn quan tâm mẫu xe nào? Hôm nay có thể đặt lịch lái thử miễn phí đấy.',
    expression: 'happy',
  },
};

export function clampPlayerX(x: number): number {
  if (!Number.isFinite(x)) return 20;
  return Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, x));
}

export function getSceneWorldNode(locationId: string): SceneWorldNode {
  return ROLEPLAY_WORLD_SCENES[locationId] ?? ROLEPLAY_WORLD_SCENES.o_bep;
}

export function findNearestNpcInRange(
  playerX: number,
  placements: readonly SceneNpcPlacement[],
  radiusPct: number = INTERACTION_RADIUS_PCT
): SceneNpcPlacement | null {
  let closest: SceneNpcPlacement | null = null;
  let bestDist = Infinity;
  for (const p of placements) {
    const dist = Math.abs(playerX - p.xPct);
    if (dist <= radiusPct && dist < bestDist) {
      bestDist = dist;
      closest = p;
    }
  }
  return closest;
}

export function getScenariosForNpcAtLocation(
  scenarios: readonly RoleplayScenario[],
  npcId: string,
  locationId: string,
  level: RoleplayLevel
): RoleplayScenario[] {
  const exact = scenarios.filter(
    (s) => s.npcId === npcId && s.locationId === locationId && s.level === level
  );
  if (exact.length > 0) return exact;
  return [];
}

export function getInitialLocationForLevel(level: RoleplayLevel): string {
  return level === 'HSK4' ? 'phong_khach' : 'o_bep';
}

export function countPlayableScenariosAtLocation(
  scenarios: readonly RoleplayScenario[],
  locationId: string,
  level: RoleplayLevel
): number {
  return scenarios.filter(
    (s) => s.locationId === locationId && s.level === level
  ).length;
}

/**
 * Returns the effective NPC placements for a 2D scene: starts from the static
 * scene cast and guarantees any NPC who owns a scenario at this location/level
 * is always rendered inside the scene with balanced horizontal spacing.
 */
export function getEffectiveSceneNpcs(
  locationId: string,
  scenarios: readonly RoleplayScenario[],
  level: RoleplayLevel
): SceneNpcPlacement[] {
  const node = getSceneWorldNode(locationId);
  const existingIds = new Set(node.npcs.map((p) => p.npcId));
  const extraNpcIds: string[] = [];

  for (const sc of scenarios) {
    if (
      sc.locationId === locationId &&
      sc.level === level &&
      !existingIds.has(sc.npcId)
    ) {
      existingIds.add(sc.npcId);
      extraNpcIds.push(sc.npcId);
    }
  }

  if (extraNpcIds.length === 0) {
    return node.npcs;
  }

  const combinedIds = [
    ...extraNpcIds,
    ...node.npcs.map((p) => p.npcId),
  ];
  const minX = 28;
  const maxX = 88;
  const step =
    combinedIds.length > 1 ? (maxX - minX) / (combinedIds.length - 1) : 0;

  return combinedIds.map((npcId, idx) => ({
    npcId,
    xPct: Math.round(minX + step * idx),
    facing: 'left' as const,
  }));
}
