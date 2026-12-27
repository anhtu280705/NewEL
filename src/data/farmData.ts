import {
  AnimalId,
  CropId,
  DecorId,
  FarmAnimal,
  FarmBuffType,
  FarmOrder,
  FarmPlot,
  FarmState,
  ProduceId,
  SeasonType,
  WeatherType,
} from '../types';
import { getTodayStr } from '../utils/date';
import { pickInitialSeason } from './farmExpansionData';

export interface CropDef {
  id: CropId;
  name: string;
  nameEn: string;
  seedPrice: number;
  sellPrice: number;
  stages: number;
  xpReward: number;
  unlockLevel: number;
  color: string;
  description: string;
}

export interface AnimalDef {
  id: AnimalId;
  name: string;
  price: number;
  unlockLevel: number;
  produceId: ProduceId | null;
  produceName: string;
  sellPrice: number;
  cooldownSec: number;
  description: string;
}

export interface DecorDef {
  id: DecorId;
  name: string;
  price: number;
  unlockLevel: number;
  description: string;
}

export interface ProduceDef {
  id: ProduceId;
  name: string;
  sellPrice: number;
}

export const FARM_CROPS: CropDef[] = [
  {
    id: 'turnip',
    name: 'Củ cải trắng',
    nameEn: 'Turnip',
    seedPrice: 12,
    sellPrice: 32,
    stages: 3,
    xpReward: 18,
    unlockLevel: 1,
    color: '#c084fc',
    description: 'Nhanh chín, dễ trồng cho người mới bắt đầu.',
  },
  {
    id: 'carrot',
    name: 'Cà rốt giòn',
    nameEn: 'Carrot',
    seedPrice: 20,
    sellPrice: 52,
    stages: 3,
    xpReward: 24,
    unlockLevel: 1,
    color: '#fb923c',
    description: 'Lợi nhuận ổn định, rất hay xuất hiện trong Đơn hàng.',
  },
  {
    id: 'strawberry',
    name: 'Dâu tây đỏ',
    nameEn: 'Strawberry',
    seedPrice: 35,
    sellPrice: 88,
    stages: 3,
    xpReward: 34,
    unlockLevel: 2,
    color: '#f43f5e',
    description: 'Ngọt lịm, được dân làng đặt mua nhiều nhất.',
  },
  {
    id: 'corn',
    name: 'Bắp vàng',
    nameEn: 'Corn',
    seedPrice: 48,
    sellPrice: 118,
    stages: 3,
    xpReward: 42,
    unlockLevel: 3,
    color: '#facc15',
    description: 'Nông sản giá trị cao, hợp để cày cấp nhanh.',
  },
  {
    id: 'pumpkin',
    name: 'Bí ngô mùa thu',
    nameEn: 'Pumpkin',
    seedPrice: 70,
    sellPrice: 175,
    stages: 3,
    xpReward: 58,
    unlockLevel: 4,
    color: '#ea580c',
    description: 'Củ to khổng lồ, thưởng vàng & XP rất hời.',
  },
  {
    id: 'starfruit',
    name: 'Khế sao vàng',
    nameEn: 'Starfruit',
    seedPrice: 110,
    sellPrice: 275,
    stages: 3,
    xpReward: 85,
    unlockLevel: 5,
    color: '#eab308',
    description: 'Đặc sản huyền thoại kiểu Stardew Valley!',
  },
];

export const CROP_MAP: Record<CropId, CropDef> = FARM_CROPS.reduce(
  (acc, c) => ({ ...acc, [c.id]: c }),
  {} as Record<CropId, CropDef>
);

export const FARM_ANIMALS: AnimalDef[] = [
  {
    id: 'chicken',
    name: 'Gà mái vàng',
    price: 110,
    unlockLevel: 1,
    produceId: 'egg',
    produceName: 'Trứng gà tươi',
    sellPrice: 28,
    cooldownSec: 45,
    description: 'Đẻ trứng đều đặn, tự đi lại mổ thóc trên bãi cỏ.',
  },
  {
    id: 'cow',
    name: 'Bò sữa đốm',
    price: 220,
    unlockLevel: 2,
    produceId: 'milk',
    produceName: 'Sữa tươi béo',
    sellPrice: 55,
    cooldownSec: 65,
    description: 'Cho bình sữa thơm ngon mỗi khi đến giờ thu hoạch.',
  },
  {
    id: 'sheep',
    name: 'Cừu bông trắng',
    price: 300,
    unlockLevel: 3,
    produceId: 'wool',
    produceName: 'Len cừu mịn',
    sellPrice: 78,
    cooldownSec: 80,
    description: 'Bộ lông mềm mại, giá bán cao trong đơn hàng.',
  },
  {
    id: 'dog',
    name: 'Chó canh vườn',
    price: 180,
    unlockLevel: 1,
    produceId: null,
    produceName: 'Chống sâu bệnh',
    sellPrice: 0,
    cooldownSec: 0,
    description: 'Bảo vệ vườn! Giảm mạnh tỷ lệ sâu bệnh xuất hiện trên cây.',
  },
];

export const ANIMAL_MAP: Record<AnimalId, AnimalDef> = FARM_ANIMALS.reduce(
  (acc, a) => ({ ...acc, [a.id]: a }),
  {} as Record<AnimalId, AnimalDef>
);

export const FARM_DECORS: DecorDef[] = [
  {
    id: 'sunflower',
    name: 'Khóm hướng dương',
    price: 45,
    unlockLevel: 1,
    description: 'Rực rỡ sắc vàng, mang không khí mùa hè.',
  },
  {
    id: 'fence',
    name: 'Hàng rào gỗ thông',
    price: 35,
    unlockLevel: 1,
    description: 'Tạo viền ấm áp đậm chất nông trại 16-bit.',
  },
  {
    id: 'lantern',
    name: 'Đèn lồng gỗ',
    price: 65,
    unlockLevel: 1,
    description: 'Tỏa ánh sáng vàng ấm khi trời chuyển hoàng hôn.',
  },
  {
    id: 'scarecrow',
    name: 'Bù nhìn rơm',
    price: 95,
    unlockLevel: 2,
    description: 'Trang trí đẹp mắt & giúp giảm nguy cơ sâu bệnh!',
  },
  {
    id: 'pond',
    name: 'Ao cá Koi',
    price: 150,
    unlockLevel: 2,
    description: 'Ao nước xanh lấp lánh có cá Koi bơi nhẹ nhàng.',
  },
  {
    id: 'apple_tree',
    name: 'Cây táo chín đỏ',
    price: 140,
    unlockLevel: 3,
    description: 'Tán cây rợp bóng mát với quả đỏ mọng.',
  },
  {
    id: 'windmill',
    name: 'Cối xay gió',
    price: 260,
    unlockLevel: 3,
    description: 'Cánh quạt gỗ quay liên tục giữa đồng quê.',
  },
  {
    id: 'gazebo',
    name: 'Chòi nghỉ gỗ',
    price: 320,
    unlockLevel: 4,
    description: 'Góc nghỉ trưa ngắm hoàng hôn thật bình yên.',
  },
];

export const DECOR_MAP: Record<DecorId, DecorDef> = FARM_DECORS.reduce(
  (acc, d) => ({ ...acc, [d.id]: d }),
  {} as Record<DecorId, DecorDef>
);

export const PRODUCE_MAP: Record<ProduceId, ProduceDef> = {
  turnip: { id: 'turnip', name: 'Củ cải trắng', sellPrice: 32 },
  carrot: { id: 'carrot', name: 'Cà rốt giòn', sellPrice: 52 },
  strawberry: { id: 'strawberry', name: 'Dâu tây đỏ', sellPrice: 88 },
  corn: { id: 'corn', name: 'Bắp vàng', sellPrice: 118 },
  pumpkin: { id: 'pumpkin', name: 'Bí ngô mùa thu', sellPrice: 175 },
  starfruit: { id: 'starfruit', name: 'Khế sao vàng', sellPrice: 275 },
  egg: { id: 'egg', name: 'Trứng gà tươi', sellPrice: 28 },
  milk: { id: 'milk', name: 'Sữa tươi béo', sellPrice: 55 },
  wool: { id: 'wool', name: 'Len cừu mịn', sellPrice: 78 },
  fish: { id: 'fish', name: 'Cá vàng sông', sellPrice: 68 },
  mushroom: { id: 'mushroom', name: 'Nấm rừng đỏ', sellPrice: 42 },
  berry: { id: 'berry', name: 'Quả mọng rừng', sellPrice: 36 },
  koi_gold: { id: 'koi_gold', name: 'Cá Koi Hoàng Kim', sellPrice: 135 },
  rain_catfish: { id: 'rain_catfish', name: 'Cá Trê Mưa Quý', sellPrice: 195 },
  copper_ore: { id: 'copper_ore', name: 'Quặng Đồng thô', sellPrice: 38 },
  gold_ore: { id: 'gold_ore', name: 'Quặng Vàng ròng', sellPrice: 95 },
  crystal_gem: { id: 'crystal_gem', name: 'Pha Lê Lam', sellPrice: 185 },
  ancient_relic: { id: 'ancient_relic', name: 'Cổ Vật Thung Lũng', sellPrice: 260 },
  cheese: { id: 'cheese', name: 'Phô mai Ủ Vàng', sellPrice: 165 },
  flower_tea: { id: 'flower_tea', name: 'Trà Thảo Mộc Rừng', sellPrice: 145 },
  herb_fish_soup: { id: 'herb_fish_soup', name: 'Súp Cá Thảo Mộc', sellPrice: 210 },
  strawberry_cake: { id: 'strawberry_cake', name: 'Bánh Kem Dâu Tây', sellPrice: 295 },
  star_jam: { id: 'star_jam', name: 'Mứt Khế Sao Hoàng Gia', sellPrice: 490 },
};

export const DECOR_SLOTS = [
  'slot-0',
  'slot-1',
  'slot-2',
  'slot-3',
  'slot-4',
  'slot-5',
  'slot-6',
  'slot-7',
] as const;

export const PLOT_UNLOCK_PRICES: Record<number, number> = {
  6: 80,
  7: 110,
  8: 140,
  9: 180,
  10: 220,
  11: 260,
  12: 310,
  13: 360,
  14: 410,
  15: 460,
};

export const SUPPLY_PRICES = {
  waterRefill: 20, // +5 water
  fertilizer: 35, // +1 fertilizer
  rainTotem: 75, // change weather to rainy & auto-water all crops
};

export const TOTAL_PLOTS = 16;

export function xpForLevel(level: number): number {
  return 80 + (level - 1) * 55;
}

export function getFarmerTitle(level: number): string {
  if (level >= 10) return 'Huyền thoại Thung lũng';
  if (level >= 7) return 'Bậc thầy Nông trại';
  if (level >= 5) return 'Điền chủ Giàu có';
  if (level >= 3) return 'Nông dân Chăm chỉ';
  return 'Tập sự Nông trại';
}

export function addFarmXp(farm: FarmState, amount: number): {
  level: number;
  xp: number;
  leveledUp: boolean;
} {
  let lv = farm.level || 1;
  let xp = (farm.xp || 0) + amount;
  let leveledUp = false;
  while (xp >= xpForLevel(lv)) {
    xp -= xpForLevel(lv);
    lv += 1;
    leveledUp = true;
  }
  return { level: lv, xp, leveledUp };
}

function hashStr(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function pickDailyWeather(dateStr: string): WeatherType {
  const h = hashStr(`weather-${dateStr}`) % 10;
  if (h < 2) return 'rainy';
  if (h < 4) return 'sunset';
  return 'sunny';
}

const ORDER_CUSTOMERS = [
  { name: 'Bác Ba', title: 'Bếp ăn thị trấn' },
  { name: 'Cô Lan', title: 'Tiệm bánh Bình Minh' },
  { name: 'Anh Minh', title: 'Chợ phiên cuối tuần' },
  { name: 'Bé Na', title: 'Quán sinh tố Xanh' },
  { name: 'Chú Tư', title: 'Nhà hàng Mùa Gặt' },
];

export function generateDailyOrders(dateStr: string, level: number): FarmOrder[] {
  const seed = hashStr(`orders-${dateStr}`);
  const unlockedCrops = FARM_CROPS.filter((c) => c.unlockLevel <= Math.max(1, level)).map(
    (c) => c.id
  );
  const pool: ProduceId[] = [
    ...unlockedCrops,
    'egg',
    ...(level >= 2 ? (['milk', 'fish', 'mushroom', 'berry'] as ProduceId[]) : []),
    ...(level >= 3 ? (['wool'] as ProduceId[]) : []),
  ];

  const orders: FarmOrder[] = [];
  for (let i = 0; i < 3; i++) {
    const cust = ORDER_CUSTOMERS[(seed + i * 2) % ORDER_CUSTOMERS.length];
    const p1 = pool[(seed + i * 3) % pool.length];
    const c1 = 1 + ((seed + i) % 2);
    const items = [{ produceId: p1, count: c1 }];
    if (i >= 1 && pool.length > 1) {
      const p2 = pool[(seed + i * 3 + 2) % pool.length];
      if (p2 !== p1) {
        items.push({ produceId: p2, count: 1 });
      }
    }
    const baseGold = items.reduce(
      (sum, it) => sum + (PRODUCE_MAP[it.produceId]?.sellPrice ?? 30) * it.count,
      0
    );
    orders.push({
      id: `order-${dateStr}-${i}`,
      title: cust.title,
      customer: cust.name,
      items,
      rewardGold: Math.round(baseGold * 1.45) + 20,
      rewardXp: 28 + i * 12,
      rewardFertilizer: i === 2 ? 1 : undefined,
      completed: false,
    });
  }
  return orders;
}

export function createEmptyPlots(): FarmPlot[] {
  return Array.from({ length: TOTAL_PLOTS }, (_, index) => ({
    index,
    unlocked: index < 6,
    cropId: null,
    topicId: null,
    stage: 0,
    maxStage: 3,
    watered: false,
    hasPest: false,
    fertilized: false,
  }));
}

export function buildDefaultFarmState(): FarmState {
  const today = getTodayStr();
  const plots = createEmptyPlots();
  // Pre-plant 2 cheerful starter crops so the farm immediately looks alive!
  plots[0] = {
    index: 0,
    unlocked: true,
    cropId: 'turnip',
    topicId: 'daily',
    stage: 3,
    maxStage: 3,
    watered: true,
    hasPest: false,
    fertilized: false,
    plantedAt: new Date().toISOString(),
  };
  plots[1] = {
    index: 1,
    unlocked: true,
    cropId: 'carrot',
    topicId: 'food-shop',
    stage: 1,
    maxStage: 3,
    watered: false,
    hasPest: false,
    fertilized: false,
    plantedAt: new Date().toISOString(),
  };

  const starterChicken: FarmAnimal = {
    id: 'animal-starter-chicken',
    type: 'chicken',
    name: 'Bé Chíp',
    readyAt: Date.now() + 25_000,
    hungry: false,
  };

  const weather = pickDailyWeather(today);
  if (weather === 'rainy') {
    for (const p of plots) {
      if (p.cropId) p.watered = true;
    }
  }

  return {
    gold: 120,
    xp: 0,
    level: 1,
    water: 10,
    maxWater: 15,
    fertilizer: 2,
    seeds: {
      turnip: 3,
      carrot: 2,
    },
    produce: {},
    ownedDecors: {
      sunflower: 1,
    },
    placedDecors: {
      'slot-0': 'windmill',
      'slot-2': 'sunflower',
    },
    plots,
    animals: [starterChicken],
    weather,
    weatherDate: today,
    dailyOrdersDate: today,
    dailyOrders: generateDailyOrders(today, 1),
    totalHarvested: 0,
    season: pickInitialSeason(today),
    wateringCanTier: 1,
    sprinklerCount: 0,
    junimoActive: true,
    petFollowing: true,
    donatedItems: [],
    claimedBundles: [],
    greenhouseUnlocked: false,
    fineRodUnlocked: false,
    activeBuff: null,
    mineFloor: 1,
    updatedAt: new Date().toISOString(),
  };
}

export function normalizeFarmState(raw: unknown): FarmState {
  const base = buildDefaultFarmState();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<FarmState>;
  const today = getTodayStr();
  const level = typeof r.level === 'number' && r.level >= 1 ? Math.floor(r.level) : base.level;
  const weather: WeatherType =
    r.weather === 'sunny' || r.weather === 'rainy' || r.weather === 'sunset'
      ? r.weather
      : base.weather;

  const plots = createEmptyPlots().map((empty, idx) => {
    const incoming = Array.isArray(r.plots) ? r.plots[idx] : undefined;
    if (!incoming || typeof incoming !== 'object') return empty;
    return {
      ...empty,
      ...incoming,
      index: idx,
      unlocked: Boolean(incoming.unlocked) || idx < 6,
      stage: typeof incoming.stage === 'number' ? Math.max(0, incoming.stage) : 0,
      maxStage: typeof incoming.maxStage === 'number' && incoming.maxStage > 0 ? incoming.maxStage : 3,
      watered: Boolean(incoming.watered),
      hasPest: Boolean(incoming.hasPest),
      fertilized: Boolean(incoming.fertilized),
    };
  });

  const ordersValid =
    r.dailyOrdersDate === today && Array.isArray(r.dailyOrders) && r.dailyOrders.length > 0;

  return {
    gold: typeof r.gold === 'number' && r.gold >= 0 ? Math.floor(r.gold) : base.gold,
    xp: typeof r.xp === 'number' && r.xp >= 0 ? Math.floor(r.xp) : base.xp,
    level,
    water: typeof r.water === 'number' && r.water >= 0 ? Math.floor(r.water) : base.water,
    maxWater: typeof r.maxWater === 'number' && r.maxWater >= 10 ? Math.floor(r.maxWater) : base.maxWater,
    fertilizer: typeof r.fertilizer === 'number' && r.fertilizer >= 0 ? Math.floor(r.fertilizer) : base.fertilizer,
    seeds: r.seeds && typeof r.seeds === 'object' ? { ...r.seeds } : {},
    produce: r.produce && typeof r.produce === 'object' ? { ...r.produce } : {},
    ownedDecors: r.ownedDecors && typeof r.ownedDecors === 'object' ? { ...r.ownedDecors } : {},
    placedDecors: r.placedDecors && typeof r.placedDecors === 'object' ? { ...r.placedDecors } : {},
    plots,
    animals: Array.isArray(r.animals) ? r.animals : base.animals,
    weather: r.weatherDate === today ? weather : pickDailyWeather(today),
    weatherDate: today,
    dailyOrdersDate: today,
    dailyOrders: ordersValid ? r.dailyOrders! : generateDailyOrders(today, level),
    totalHarvested: typeof r.totalHarvested === 'number' ? Math.max(0, Math.floor(r.totalHarvested)) : 0,
    season:
      r.season === 'spring' || r.season === 'summer' || r.season === 'autumn' || r.season === 'winter'
        ? r.season
        : (pickInitialSeason(today) as SeasonType),
    wateringCanTier:
      r.wateringCanTier === 2 || r.wateringCanTier === 3 ? r.wateringCanTier : 1,
    sprinklerCount:
      typeof r.sprinklerCount === 'number' ? Math.max(0, Math.min(4, Math.floor(r.sprinklerCount))) : 0,
    junimoActive: typeof r.junimoActive === 'boolean' ? r.junimoActive : true,
    petFollowing: typeof r.petFollowing === 'boolean' ? r.petFollowing : true,
    donatedItems: Array.isArray(r.donatedItems) ? (Array.from(new Set(r.donatedItems)) as ProduceId[]) : [],
    claimedBundles: Array.isArray(r.claimedBundles) ? Array.from(new Set(r.claimedBundles)) : [],
    greenhouseUnlocked: Boolean(r.greenhouseUnlocked),
    fineRodUnlocked: Boolean(r.fineRodUnlocked),
    activeBuff:
      r.activeBuff &&
      typeof r.activeBuff === 'object' &&
      (r.activeBuff.type === 'double_yield' || r.activeBuff.type === 'lucky_star') &&
      typeof r.activeBuff.expiresAt === 'number'
        ? { type: r.activeBuff.type as FarmBuffType, expiresAt: r.activeBuff.expiresAt }
        : null,
    mineFloor: typeof r.mineFloor === 'number' && r.mineFloor >= 1 ? Math.floor(r.mineFloor) : 1,
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : base.updatedAt,
  };
}
