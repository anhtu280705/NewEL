import { FarmBuffType, ProduceId, SeasonType } from '../types';

export interface SeasonMeta {
  id: SeasonType;
  label: string;
  icon: string;
  bonusPct: number;
  bonusItems: ProduceId[];
  description: string;
  tintClass: string;
}

export const SEASONS: SeasonMeta[] = [
  {
    id: 'spring',
    label: 'Mùa Xuân',
    icon: '🌸',
    bonusPct: 20,
    bonusItems: ['turnip', 'strawberry', 'flower_tea'],
    description: 'Hoa anh đào bay nhẹ · Củ cải, Dâu tây & Trà thảo mộc +20% giá!',
    tintClass: 'from-[#fbcfe8]/15 via-transparent to-[#fef9c3]/10',
  },
  {
    id: 'summer',
    label: 'Mùa Hạ',
    icon: '☀️',
    bonusPct: 20,
    bonusItems: ['corn', 'starfruit', 'koi_gold'],
    description: 'Nắng vàng rực rỡ · Bắp, Khế sao & Cá Koi vàng +20% giá!',
    tintClass: 'from-[#fef08a]/16 via-transparent to-[#fed7aa]/10',
  },
  {
    id: 'autumn',
    label: 'Mùa Thu',
    icon: '🍂',
    bonusPct: 25,
    bonusItems: ['carrot', 'pumpkin', 'mushroom', 'berry'],
    description: 'Lá thu rơi ấm áp · Cà rốt, Bí ngô, Nấm & Quả mọng +25% giá!',
    tintClass: 'from-[#fdba74]/22 via-transparent to-[#fca5a5]/12',
  },
  {
    id: 'winter',
    label: 'Mùa Đông',
    icon: '❄️',
    bonusPct: 30,
    bonusItems: ['rain_catfish', 'herb_fish_soup', 'crystal_gem', 'gold_ore'],
    description: 'Tuyết rơi lung linh · Cá trê mưa, Súp cá, Pha lê & Vàng +30% giá!',
    tintClass: 'from-[#bae6fd]/20 via-transparent to-[#e0e7ff]/18',
  },
];

export const SEASON_MAP: Record<SeasonType, SeasonMeta> = SEASONS.reduce(
  (acc, s) => ({ ...acc, [s.id]: s }),
  {} as Record<SeasonType, SeasonMeta>
);

export const SEASON_ORDER: SeasonType[] = ['spring', 'summer', 'autumn', 'winter'];

export function pickInitialSeason(dateStr: string): SeasonType {
  const parts = dateStr.split('-').map((n) => parseInt(n, 10));
  const month = parts.length >= 2 && Number.isFinite(parts[1]) ? parts[1] : 1;
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}

export function getSeasonalBonusPct(
  id: ProduceId,
  season: SeasonType,
  greenhouse: boolean
): number {
  const meta = SEASON_MAP[season];
  if (meta.bonusItems.includes(id)) return meta.bonusPct;
  const isCrop =
    id === 'turnip' ||
    id === 'carrot' ||
    id === 'strawberry' ||
    id === 'corn' ||
    id === 'pumpkin' ||
    id === 'starfruit';
  if (greenhouse && isCrop) return 15;
  return 0;
}

export function getSeasonalPrice(
  id: ProduceId,
  base: number,
  season: SeasonType,
  greenhouse: boolean
): number {
  const pct = getSeasonalBonusPct(id, season, greenhouse);
  return Math.round(base * (1 + pct / 100));
}

export interface ArtisanRecipeDef {
  id: ProduceId;
  name: string;
  ingredients: { produceId: ProduceId; count: number }[];
  xpReward: number;
  buffType?: FarmBuffType;
  instantWater?: number;
  desc: string;
}

export const ARTISAN_RECIPES: ArtisanRecipeDef[] = [
  {
    id: 'cheese',
    name: 'Phô mai Ủ Vàng',
    ingredients: [{ produceId: 'milk', count: 2 }],
    xpReward: 32,
    desc: 'Ủ thơm béo, giá bán cao gấp rưỡi sữa tươi.',
  },
  {
    id: 'flower_tea',
    name: 'Trà Thảo Mộc Rừng',
    ingredients: [
      { produceId: 'berry', count: 2 },
      { produceId: 'carrot', count: 1 },
    ],
    xpReward: 28,
    instantWater: 8,
    desc: 'Uống vào hồi ngay +8 Nước tưới & +25 XP!',
  },
  {
    id: 'herb_fish_soup',
    name: 'Súp Cá Thảo Mộc',
    ingredients: [
      { produceId: 'fish', count: 1 },
      { produceId: 'mushroom', count: 1 },
    ],
    xpReward: 38,
    buffType: 'lucky_star',
    instantWater: 6,
    desc: 'Hồi +6 Nước & bật Buff Sao Tím May Mắn (5 phút)!',
  },
  {
    id: 'strawberry_cake',
    name: 'Bánh Kem Dâu Tây',
    ingredients: [
      { produceId: 'strawberry', count: 1 },
      { produceId: 'egg', count: 1 },
      { produceId: 'milk', count: 1 },
    ],
    xpReward: 48,
    buffType: 'double_yield',
    desc: 'Bật Buff X2 Vàng & Nông sản thu hoạch (5 phút)!',
  },
  {
    id: 'star_jam',
    name: 'Mứt Khế Sao Hoàng Gia',
    ingredients: [
      { produceId: 'starfruit', count: 1 },
      { produceId: 'berry', count: 2 },
    ],
    xpReward: 75,
    desc: 'Đặc sản hoàng gia đắt giá bậc nhất thung lũng!',
  },
];

export interface WateringCanTierDef {
  tier: 1 | 2 | 3;
  name: string;
  rangeLabel: string;
  gold: number;
  items: { produceId: ProduceId; count: number }[];
  description: string;
}

export const WATERING_CAN_TIERS: WateringCanTierDef[] = [
  {
    tier: 1,
    name: 'Bình tưới Gỗ',
    rangeLabel: '1 ô',
    gold: 0,
    items: [],
    description: 'Tưới 1 ô đất mỗi lần làm quiz.',
  },
  {
    tier: 2,
    name: 'Bình tưới Đồng',
    rangeLabel: 'Lan 2×2 ô',
    gold: 240,
    items: [{ produceId: 'copper_ore', count: 3 }],
    description: 'Tưới lan tối đa 4 ô cùng lúc chỉ tốn 1 Nước & 1 quiz!',
  },
  {
    tier: 3,
    name: 'Bình tưới Vàng Pha Lê',
    rangeLabel: 'Lan 3×3 ô',
    gold: 580,
    items: [
      { produceId: 'gold_ore', count: 3 },
      { produceId: 'crystal_gem', count: 1 },
    ],
    description: 'Tưới rộng tới 9 ô liền kề chỉ với 1 Nước & 1 quiz!',
  },
];

export const SPRINKLER_RECIPE = {
  gold: 220,
  copperOre: 2,
  maxCount: 4,
};

export const SPRINKLER_QUADRANTS: number[][] = [
  [0, 1, 4, 5],
  [2, 3, 6, 7],
  [8, 9, 12, 13],
  [10, 11, 14, 15],
];

export function getWateringTargets(index: number, tier: 1 | 2 | 3): number[] {
  const row = Math.floor(index / 4);
  const col = index % 4;
  if (tier <= 1) return [index];
  if (tier === 2) {
    const startR = Math.min(2, row);
    const startC = Math.min(2, col);
    return [
      startR * 4 + startC,
      startR * 4 + (startC + 1),
      (startR + 1) * 4 + startC,
      (startR + 1) * 4 + (startC + 1),
    ];
  }
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < 4 && nc >= 0 && nc < 4) {
        out.push(nr * 4 + nc);
      }
    }
  }
  return out;
}

export interface MuseumBundleDef {
  id: string;
  title: string;
  icon: string;
  items: ProduceId[];
  rewardGold: number;
  rewardXp: number;
  perkLabel: string;
  perkKind: 'max_water' | 'fine_rod' | 'buff_duration' | 'greenhouse';
}

export const MUSEUM_BUNDLES: MuseumBundleDef[] = [
  {
    id: 'bundle-harvest',
    title: 'Gói Mùa Gặt',
    icon: '🌾',
    items: ['turnip', 'carrot', 'strawberry', 'corn'],
    rewardGold: 300,
    rewardXp: 60,
    perkLabel: '+5 Dung tích Bình tưới vĩnh viễn',
    perkKind: 'max_water',
  },
  {
    id: 'bundle-aquarium',
    title: 'Gói Thủy Cung',
    icon: '🎣',
    items: ['fish', 'koi_gold', 'rain_catfish'],
    rewardGold: 450,
    rewardXp: 80,
    perkLabel: 'Mở khóa Cần Câu Tinh Xảo (tăng cá hiếm & sao)',
    perkKind: 'fine_rod',
  },
  {
    id: 'bundle-artisan',
    title: 'Gói Nghệ Nhân Bếp',
    icon: '🍳',
    items: ['cheese', 'herb_fish_soup', 'strawberry_cake'],
    rewardGold: 550,
    rewardXp: 100,
    perkLabel: '+3 Phân bón & Thời gian Buff X2 (10 phút!)',
    perkKind: 'buff_duration',
  },
  {
    id: 'bundle-treasure',
    title: 'Gói Kho Báu Hang Mỏ',
    icon: '💎',
    items: ['copper_ore', 'gold_ore', 'crystal_gem', 'ancient_relic'],
    rewardGold: 800,
    rewardXp: 150,
    perkLabel: 'Mở khóa 🌿 Nhà Kính Pha Lê (miễn sâu bệnh +15% giá)',
    perkKind: 'greenhouse',
  },
];

export interface NightMarketDeal {
  id: string;
  label: string;
  price: number;
  kind: 'starfruit_seed' | 'ancient_relic' | 'crystal_gem' | 'strawberry_cake' | 'fertilizer_pack';
  desc: string;
  produceId?: ProduceId;
}

export const NIGHT_MARKET_DEALS: NightMarketDeal[] = [
  {
    id: 'nm-starfruit-seed',
    label: 'Gói 2 hạt Khế Sao',
    price: 185,
    kind: 'starfruit_seed',
    desc: 'Mua sớm không cần đợi Lv.5!',
    produceId: 'starfruit',
  },
  {
    id: 'nm-crystal',
    label: 'Pha Lê Lam Hiếm',
    price: 210,
    kind: 'crystal_gem',
    desc: 'Dùng nâng cấp Bình tưới Vàng & Bảo tàng.',
    produceId: 'crystal_gem',
  },
  {
    id: 'nm-relic',
    label: 'Cổ Vật Thung Lũng',
    price: 320,
    kind: 'ancient_relic',
    desc: 'Báu vật hiếm để hoàn thành Gói Hang Mỏ!',
    produceId: 'ancient_relic',
  },
  {
    id: 'nm-cake',
    label: 'Bánh Kem Dâu Tây (Buff X2)',
    price: 240,
    kind: 'strawberry_cake',
    desc: 'Ăn ngay để nhân đôi vàng & nông sản!',
    produceId: 'strawberry_cake',
  },
  {
    id: 'nm-fert',
    label: 'Túi 3 Phân bón Cao cấp',
    price: 85,
    kind: 'fertilizer_pack',
    desc: 'Giảm giá đặc biệt chỉ có tại Chợ Đêm.',
  },
];
