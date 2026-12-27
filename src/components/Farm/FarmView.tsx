import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { findWalkPath, resolveSlideMove } from '../../utils/farmCollision';
import {
  getFarmAudioPrefs,
  playFarmSfx,
  setFarmBgmEnabled,
  setFarmSfxEnabled,
  startFarmBgm,
  stopFarmBgm,
  updateFarmBgm,
} from '../../utils/farmAudio';
import farmMapBg from '../../assets/farm/farm-map-bg.jpg';
import townMapBg from '../../assets/farm/town-map-bg.jpg';
import woodsMapBg from '../../assets/farm/woods-map-bg.jpg';
import minesMapBg from '../../assets/farm/mines-map-bg.jpg';
import { useApp } from '../../context/AppContext';
import {
  ANIMAL_MAP,
  CROP_MAP,
  DECOR_MAP,
  FARM_CROPS,
  FARM_DECORS,
  PLOT_UNLOCK_PRICES,
  PRODUCE_MAP,
  SUPPLY_PRICES,
  addFarmXp,
  getFarmerTitle,
  xpForLevel,
} from '../../data/farmData';
import {
  ArtisanRecipeDef,
  MUSEUM_BUNDLES,
  NightMarketDeal,
  SEASON_MAP,
  SEASON_ORDER,
  SPRINKLER_QUADRANTS,
  SPRINKLER_RECIPE,
  WATERING_CAN_TIERS,
  getSeasonalPrice,
  getWateringTargets,
} from '../../data/farmExpansionData';
import {
  AnimalId,
  CropId,
  DecorId,
  FarmAnimal,
  FarmPlot,
  FarmZoneId,
  ProduceId,
  VocabWord,
  WeatherType,
} from '../../types';
import { FarmDialogueBox } from './FarmDialogueBox';
import { FarmKitchenModal } from './FarmKitchenModal';
import { FarmMuseumModal } from './FarmMuseumModal';
import { FarmOrdersModal } from './FarmOrdersModal';
import { FarmShopModal } from './FarmShopModal';
import { FarmQuizSession, FarmVocabModal } from './FarmVocabModal';
import {
  AnimalSprite,
  CropSprite,
  DecorSprite,
  FARMER_SPRITE_URLS,
  FarmerActionKind,
  FarmerDirection,
  FarmerSprite,
  JunimoSprite,
  NpcId,
  NpcSprite,
  OreRockSprite,
  PestSprite,
  ProduceIcon,
  SlimeSprite,
  SprinklerSprite,
} from './pixelSprites';

type FarmTool = 'hand' | 'seed' | 'water' | 'pest' | 'fertilize' | 'decor';

interface ToastItem {
  id: number;
  text: string;
  color: string;
}

type WorldEffectKind =
  | 'water-splash'
  | 'sparkles'
  | 'hearts'
  | 'dirt'
  | 'ripple'
  | 'shrine-orbs'
  | 'item-arc'
  | 'text';

interface WorldEffect {
  id: number;
  x: number;
  y: number;
  kind: WorldEffectKind;
  produceId?: ProduceId;
  text?: string;
  color?: string;
}

interface ZoneNpcDef {
  id: NpcId;
  name: string;
  role: string;
  greetingLines: string[];
  tips: string[];
  x: number;
  y: number;
}

interface ForageSpotDef {
  id: string;
  produceId: 'mushroom' | 'berry';
  x: number;
  y: number;
  label: string;
}

interface OreNodeDef {
  id: string;
  variant: 'copper' | 'gold' | 'crystal';
  x: number;
  y: number;
  label: string;
}

interface InteractableTarget {
  id: string;
  x: number;
  y: number;
  radius: number;
  label: string;
  run: () => void;
}

interface PortalZone {
  id: string;
  x: number;
  y: number;
  radius: number;
  label: string;
  targetZone: FarmZoneId;
  spawnX: number;
  spawnY: number;
  arrow: string;
}

interface PendingWalkAction {
  x: number;
  y: number;
  faceToX?: number;
  faceToY?: number;
  threshold: number;
  onArrive: () => void;
}

const ZONE_META: Record<
  FarmZoneId,
  { name: string; icon: string; bg: string; clamp: [number, number, number, number] }
> = {
  farm: {
    name: 'Nông trại',
    icon: '🏡',
    bg: farmMapBg,
    clamp: [4, 96, 5, 92],
  },
  town: {
    name: 'Thị trấn',
    icon: '🏘️',
    bg: townMapBg,
    clamp: [11, 89, 34, 94],
  },
  woods: {
    name: 'Rừng & Hồ câu',
    icon: '🌲',
    bg: woodsMapBg,
    clamp: [4, 90, 25, 86],
  },
  mines: {
    name: 'Hang mỏ Pha Lê',
    icon: '⛏️',
    bg: minesMapBg,
    clamp: [4, 90, 21, 88],
  },
};

const TOWN_NPCS: ZoneNpcDef[] = [
  {
    id: 'baker',
    name: 'Cô Lan',
    role: 'Tiệm bánh Bình Minh',
    greetingLines: [
      'Chào cháu! Buổi sáng thơm mùi bánh mì mới ra lò rồi đây.',
      'Cháu giúp cô điền 2 câu tiếng Anh nhé? Cô tặng vàng & hạt giống thơm!',
    ],
    tips: [
      'Mẹo: "a piece of cake" nghĩa là dễ như ăn bánh! Ví dụ: The quiz was a piece of cake!',
      'Mẹo: "fresh out of the oven" chỉ bánh vừa nướng xong, còn dùng để khen ý tưởng mới mẻ.',
      'Mẹo: "bread and butter" nghĩa là nguồn thu nhập chính hoặc kỹ năng nền tảng.',
    ],
    x: 31,
    y: 44,
  },
  {
    id: 'merchant',
    name: 'Anh Minh',
    role: 'Chủ quầy Chợ phiên',
    greetingLines: [
      'Chào người bạn trẻ! Hôm nay nông sản ở chợ đang được giá lắm đấy.',
      'Điền nhanh 2 câu để anh tặng thưởng vàng & hạt giống hiếm nhé!',
    ],
    tips: [
      'Mẹo: "reap what you sow" nghĩa là gieo nhân nào gặt quả nấy — học đều mỗi ngày sẽ giỏi!',
      'Mẹo: "early bird catches the worm" — người dậy sớm/bắt đầu sớm luôn nắm lợi thế.',
      'Mẹo: "make hay while the sun shines" — tận dụng lúc thuận lợi để hành động ngay.',
    ],
    x: 68,
    y: 41,
  },
];

const WOODS_FORAGE_SPOTS: ForageSpotDef[] = [
  { id: 'forage-1', produceId: 'mushroom', x: 24, y: 31, label: 'Nấm rừng đỏ' },
  { id: 'forage-2', produceId: 'berry', x: 24, y: 74, label: 'Quả mọng rừng' },
  { id: 'forage-3', produceId: 'mushroom', x: 39, y: 79, label: 'Nấm rừng đỏ' },
];

const MINE_ORE_NODES: OreNodeDef[] = [
  { id: 'ore-1', variant: 'copper', x: 34, y: 48, label: 'Mỏ Đồng' },
  { id: 'ore-2', variant: 'gold', x: 48, y: 39, label: 'Mỏ Vàng' },
  { id: 'ore-3', variant: 'copper', x: 42, y: 71, label: 'Mỏ Đồng' },
  { id: 'ore-4', variant: 'crystal', x: 57, y: 64, label: 'Mỏ Pha Lê' },
];

const ZONE_PORTALS: Record<FarmZoneId, PortalZone[]> = {
  farm: [
    {
      id: 'farm-to-town',
      x: 50.5,
      y: 6.5,
      radius: 4.5,
      label: 'Lên Thị trấn',
      targetZone: 'town',
      spawnX: 50,
      spawnY: 76,
      arrow: '▲',
    },
    {
      id: 'farm-to-woods',
      x: 94.5,
      y: 37.5,
      radius: 4.5,
      label: 'Sang Rừng & Hồ',
      targetZone: 'woods',
      spawnX: 19,
      spawnY: 51,
      arrow: '▶',
    },
  ],
  town: [
    {
      id: 'town-to-farm',
      x: 50,
      y: 92,
      radius: 4.6,
      label: 'Về Nông trại',
      targetZone: 'farm',
      spawnX: 50.5,
      spawnY: 22,
      arrow: '▼',
    },
  ],
  woods: [
    {
      id: 'woods-to-farm',
      x: 6,
      y: 51,
      radius: 4.5,
      label: 'Về Nông trại',
      targetZone: 'farm',
      spawnX: 83,
      spawnY: 38,
      arrow: '◀',
    },
    {
      id: 'woods-to-mines',
      x: 82,
      y: 28,
      radius: 4.5,
      label: 'Vào Hang Mỏ',
      targetZone: 'mines',
      spawnX: 22,
      spawnY: 78,
      arrow: '⛏️',
    },
  ],
  mines: [
    {
      id: 'mines-to-woods',
      x: 7,
      y: 78,
      radius: 4.5,
      label: 'Ra Rừng',
      targetZone: 'woods',
      spawnX: 66,
      spawnY: 29,
      arrow: '◀',
    },
  ],
};

// Exact organic coordinates on farm-map-bg.jpg (1280x720)
const DECOR_ANCHORS: { id: string; left: string; top: string; label: string }[] = [
  { id: 'slot-0', left: '38%', top: '24%', label: 'Bãi cỏ giữa' },
  { id: 'slot-1', left: '45%', top: '27%', label: 'Cạnh lối đi' },
  { id: 'slot-2', left: '84.5%', top: '14%', label: 'Sân sau nhà' },
  { id: 'slot-3', left: '91%', top: '27%', label: 'Góc phải nhà' },
  { id: 'slot-4', left: '19%', top: '36%', label: 'Sân chuồng bò' },
  { id: 'slot-5', left: '57.5%', top: '29%', label: 'Trước hiên nhà' },
  { id: 'slot-6', left: '29%', top: '89%', label: 'Bờ dưới vườn' },
  { id: 'slot-7', left: '72%', top: '87%', label: 'Cạnh ao cá' },
];

const SPRINKLER_POSITIONS: Array<{ left: string; top: string }> = [
  { left: '21.7%', top: '57.2%' },
  { left: '38.7%', top: '57.2%' },
  { left: '21.7%', top: '73.3%' },
  { left: '38.7%', top: '73.3%' },
];

const FORAGE_RESPAWN_MS = 45_000;
const ORE_RESPAWN_MS = 35_000;
const NPC_COOLDOWN_MS = 60_000;
const RANDOM_TOPIC_ID = 'random';
const FARM_TOPIC_STORAGE_KEY = 'newel_farm_topic_v1';

function shuffleWords(list: VocabWord[]): VocabWord[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getPlotCenter(index: number): { x: number; y: number } {
  const col = index % 4;
  const row = Math.floor(index / 4);
  return {
    x: 13.2 + (col + 0.5) * (34.0 / 4),
    y: 49.2 + (row + 0.5) * (32.2 / 4),
  };
}

function directionToward(fromX: number, fromY: number, toX: number, toY: number): FarmerDirection {
  const dx = toX - fromX;
  const dy = (toY - fromY) * 0.5625;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx < 0 ? 'left' : 'right';
  }
  return dy < 0 ? 'up' : 'down';
}

function pickPastureSpot(): { x: number; y: number } {
  const inLowerRight = Math.random() < 0.35;
  if (inLowerRight) {
    return {
      x: 71 + Math.random() * 15,
      y: 66 + Math.random() * 11,
    };
  }
  return {
    x: 56.5 + Math.random() * 29.5,
    y: 49 + Math.random() * 15,
  };
}

function rollQuality(luckBoost: boolean): { label: string; bonusGold: number } {
  const r = Math.random();
  if (luckBoost) {
    if (r < 0.25) return { label: '💜 Sao Tím', bonusGold: 40 };
    if (r < 0.65) return { label: '🌟 Sao Vàng', bonusGold: 22 };
    return { label: '⭐ Sao Bạc', bonusGold: 10 };
  }
  if (r < 0.08) return { label: '💜 Sao Tím', bonusGold: 35 };
  if (r < 0.28) return { label: '🌟 Sao Vàng', bonusGold: 18 };
  if (r < 0.55) return { label: '⭐ Sao Bạc', bonusGold: 8 };
  return { label: '', bonusGold: 0 };
}

function formatMmSs(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const FarmView: React.FC = () => {
  const {
    state,
    allWords,
    allTopics,
    dueWordsToday,
    bookmarkedWords,
    masteredWordsCount,
    updateFarm,
    setActiveTab,
  } = useApp();
  const farm = state.farm;

  // Ephemeral RPG exploration & animation state (never spams Supabase!)
  const farmShellRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showTouchPad, setShowTouchPad] = useState<boolean>(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
  );
  const [zone, setZone] = useState<FarmZoneId>('farm');
  const [zoneFading, setZoneFading] = useState(false);
  const [playerWalking, setPlayerWalking] = useState(false);
  const [playerFacing, setPlayerFacing] = useState<FarmerDirection>('down');
  const [playerAction, setPlayerAction] = useState<FarmerActionKind | null>(null);
  const [nearbyPrompt, setNearbyPrompt] = useState<string | null>(null);
  const [walkMarker, setWalkMarker] = useState<{ x: number; y: number; key: number } | null>(null);
  const [npcReadyAt, setNpcReadyAt] = useState<Record<string, number>>({});
  const [forageReadyAt, setForageReadyAt] = useState<Record<string, number>>({});
  const [oreReadyAt, setOreReadyAt] = useState<Record<string, number>>({});
  const [worldEffects, setWorldEffects] = useState<WorldEffect[]>([]);
  const [bouncingAnimalId, setBouncingAnimalId] = useState<string | null>(null);
  const [npcSpeech, setNpcSpeech] = useState<{ npcId: NpcId; text: string } | null>(null);
  const [dialogueState, setDialogueState] = useState<{
    npc: ZoneNpcDef;
    lines: string[];
  } | null>(null);
  const tipIndexRef = useRef<Record<string, number>>({});

  // Direct DOM refs for 60fps zero-re-render movement
  const playerPosRef = useRef<{ x: number; y: number }>({ x: 50, y: 41 });
  const petPosRef = useRef<{ x: number; y: number }>({ x: 45, y: 43 });
  const velRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const stageSizeRef = useRef<{ w: number; h: number }>({ w: 960, h: 540 });
  const playerDomRef = useRef<HTMLDivElement | null>(null);
  const petDomRef = useRef<HTMLDivElement | null>(null);
  const dustLayerRef = useRef<HTMLDivElement | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const waypointsRef = useRef<Array<{ x: number; y: number }>>([]);
  const lastProgressRef = useRef<{ x: number; y: number; stuckTime: number }>({
    x: 50,
    y: 41,
    stuckTime: 0,
  });
  const pendingActionRef = useRef<PendingWalkAction | null>(null);
  const portalLockRef = useRef<number>(0);
  const walkingStateRef = useRef(false);
  const facingRef = useRef<FarmerDirection>('down');
  const stepSfxAccumRef = useRef(0.22);
  const dustAccumRef = useRef(0.16);
  const actionTimerRef = useRef<number | null>(null);
  const actionLockUntilRef = useRef(0);
  const fadeTimerRef = useRef<number | null>(null);
  const nearestInteractRef = useRef<InteractableTarget | null>(null);
  const nearestLabelRef = useRef<string | null>(null);
  const mapStageRef = useRef<HTMLDivElement | null>(null);
  const markerKeyRef = useRef(0);
  const fxIdRef = useRef(0);
  const audioUnlockedRef = useRef(false);

  const [tool, setTool] = useState<FarmTool>('hand');
  const [selectedSeed, setSelectedSeed] = useState<CropId>('turnip');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(() => {
    try {
      return window.localStorage.getItem(FARM_TOPIC_STORAGE_KEY) || RANDOM_TOPIC_ID;
    } catch {
      return RANDOM_TOPIC_ID;
    }
  });
  const [selectedDecor, setSelectedDecor] = useState<DecorId | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  const [ordersModal, setOrdersModal] = useState<'orders' | 'barn' | null>(null);
  const [kitchenModal, setKitchenModal] = useState<'kitchen' | 'forge' | null>(null);
  const [museumModal, setMuseumModal] = useState<'museum' | 'night-market' | null>(null);
  const [quizSession, setQuizSession] = useState<FarmQuizSession | null>(null);
  const [sfxEnabled, setSfxEnabled] = useState(() => getFarmAudioPrefs().sfxEnabled);
  const [bgmEnabled, setBgmEnabled] = useState(() => getFarmAudioPrefs().bgmEnabled);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(0);

  // Sync fullscreen state when user exits via Esc or browser UI
  useEffect(() => {
    const onFsChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const fsEl = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
      setIsFullscreen(Boolean(fsEl));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  const toggleFullscreen = useCallback(async () => {
    playFarmSfx('ui-click');
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const currentlyFs = Boolean(doc.fullscreenElement ?? doc.webkitFullscreenElement) || isFullscreen;
    const orientation = screen.orientation as
      | (ScreenOrientation & {
          lock?: (o: string) => Promise<void>;
          unlock?: () => void;
        })
      | undefined;

    if (!currentlyFs) {
      setIsFullscreen(true);
      try {
        const el = farmShellRef.current as
          | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
          | null;
        if (el?.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el?.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        }
      } catch {
        // Fallback CSS fixed fullscreen still stays active!
      }
      if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
        orientation?.lock?.('landscape')?.catch?.(() => {});
      }
    } else {
      setIsFullscreen(false);
      try {
        if (doc.fullscreenElement && doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } catch {
        // Ignore exit errors
      }
      try {
        orientation?.unlock?.();
      } catch {
        // Ignore unlock errors
      }
    }
  }, [isFullscreen]);

  const handleExitFarm = useCallback(() => {
    playFarmSfx('ui-click');
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    if (doc.fullscreenElement && doc.exitFullscreen) {
      doc.exitFullscreen().catch(() => {});
    } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
      doc.webkitExitFullscreen();
    }
    setIsFullscreen(false);
    setActiveTab('dashboard');
  }, [setActiveTab]);

  const [animalCoords, setAnimalCoords] = useState<
    Record<string, { x: number; y: number; flip: boolean }>
  >({});

  const modalOpen = Boolean(
    quizSession || shopOpen || ordersModal || kitchenModal || museumModal || dialogueState
  );

  const hasDog = farm.animals.some((a) => a.type === 'dog');
  const showFollowingPet = farm.petFollowing && hasDog;
  const junimoUnlocked = masteredWordsCount >= 10 || farm.greenhouseUnlocked;
  const showJunimo = junimoUnlocked && farm.junimoActive;

  const activeBuff =
    farm.activeBuff && farm.activeBuff.expiresAt > nowMs ? farm.activeBuff : null;
  const hasDoubleBuff = activeBuff?.type === 'double_yield';
  const hasLuckyBuff = activeBuff?.type === 'lucky_star';

  const coveredPlots = useMemo(() => {
    const s = new Set<number>();
    for (let i = 0; i < Math.min(4, farm.sprinklerCount); i++) {
      for (const idx of SPRINKLER_QUADRANTS[i]) s.add(idx);
    }
    return s;
  }, [farm.sprinklerCount]);

  const applyPlayerDomTransform = useCallback((x: number, y: number) => {
    const el = playerDomRef.current;
    if (!el) return;
    const { w, h } = stageSizeRef.current;
    const px = (x / 100) * w;
    const py = (y / 100) * h;
    el.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -82%)`;
    el.style.zIndex = String(100 + Math.round(y));
  }, []);

  const applyPetDomTransform = useCallback((x: number, y: number, flip: boolean) => {
    const el = petDomRef.current;
    if (!el) return;
    const { w, h } = stageSizeRef.current;
    const px = (x / 100) * w;
    const py = (y / 100) * h;
    el.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -70%) scaleX(${
      flip ? -1 : 1
    })`;
    el.style.zIndex = String(99 + Math.round(y));
  }, []);

  // Preload & decode all 4 zone backgrounds + 8 farmer frames once for 0ms switching!
  useEffect(() => {
    const urls = [farmMapBg, townMapBg, woodsMapBg, minesMapBg, ...FARMER_SPRITE_URLS];
    urls.forEach((src) => {
      const img = new Image();
      img.src = src;
      img.decode?.().catch(() => {});
    });
  }, []);

  // Ensure DOM transforms stay synced on zone change
  useEffect(() => {
    applyPlayerDomTransform(playerPosRef.current.x, playerPosRef.current.y);
    applyPetDomTransform(petPosRef.current.x, petPosRef.current.y, false);
  }, [zone, applyPlayerDomTransform, applyPetDomTransform]);

  // Immediately halt movement & velocity when any modal or dialogue opens
  useEffect(() => {
    if (!modalOpen) return;
    keysRef.current.clear();
    velRef.current = { x: 0, y: 0 };
    waypointsRef.current = [];
    pendingActionRef.current = null;
    if (walkingStateRef.current) {
      walkingStateRef.current = false;
      setPlayerWalking(false);
    }
  }, [modalOpen]);

  // Measure map stage size via ResizeObserver
  useEffect(() => {
    const el = mapStageRef.current;
    if (!el) return;
    const sync = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        stageSizeRef.current = { w: rect.width, h: rect.height };
        applyPlayerDomTransform(playerPosRef.current.x, playerPosRef.current.y);
        applyPetDomTransform(petPosRef.current.x, petPosRef.current.y, false);
      }
    };
    sync();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [applyPlayerDomTransform, applyPetDomTransform]);

  useEffect(() => {
    return () => {
      if (actionTimerRef.current !== null) window.clearTimeout(actionTimerRef.current);
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
    };
  }, []);

  const setFacingSafe = useCallback((dir: FarmerDirection) => {
    if (facingRef.current !== dir) {
      facingRef.current = dir;
      setPlayerFacing(dir);
    }
  }, []);

  const triggerPlayerAction = useCallback((kind: FarmerActionKind | null, durationMs = 520) => {
    if (actionTimerRef.current !== null) {
      window.clearTimeout(actionTimerRef.current);
      actionTimerRef.current = null;
    }
    setPlayerAction(kind);
    if (kind && durationMs > 0) {
      actionLockUntilRef.current = Date.now() + Math.min(durationMs, 480);
      actionTimerRef.current = window.setTimeout(() => {
        setPlayerAction(null);
        actionTimerRef.current = null;
      }, durationMs);
    } else {
      actionLockUntilRef.current = 0;
    }
  }, []);

  // Direct DOM dust puff spawning (0 React re-renders during running!)
  const spawnDustPuff = useCallback((x: number, y: number) => {
    const layer = dustLayerRef.current;
    if (!layer) return;
    const span = document.createElement('span');
    span.className = 'farm-dust-puff absolute w-3.5 h-2 rounded-full bg-[#fef3c7]/80';
    span.style.left = `${x}%`;
    span.style.top = `${y}%`;
    layer.appendChild(span);
    window.setTimeout(() => {
      if (span.parentNode) span.parentNode.removeChild(span);
    }, 440);
  }, []);

  const spawnWorldEffect = useCallback((fx: Omit<WorldEffect, 'id'>, durationMs = 1150) => {
    const id = ++fxIdRef.current;
    setWorldEffects((prev) => [...prev.slice(-14), { ...fx, id }]);
    window.setTimeout(() => {
      setWorldEffects((prev) => prev.filter((item) => item.id !== id));
    }, durationMs);
  }, []);

  const showNpcBubble = useCallback((npcId: NpcId, text: string, ms = 2600) => {
    setNpcSpeech({ npcId, text });
    window.setTimeout(() => {
      setNpcSpeech((prev) => (prev && prev.npcId === npcId && prev.text === text ? null : prev));
    }, ms);
  }, []);

  const walkAndPerform = useCallback(
    (action: PendingWalkAction) => {
      const dist = Math.hypot(
        playerPosRef.current.x - action.x,
        (playerPosRef.current.y - action.y) * 0.65
      );
      if (dist <= action.threshold) {
        waypointsRef.current = [];
        pendingActionRef.current = null;
        if (action.faceToX !== undefined && action.faceToY !== undefined) {
          setFacingSafe(
            directionToward(
              playerPosRef.current.x,
              playerPosRef.current.y,
              action.faceToX,
              action.faceToY
            )
          );
        }
        action.onArrive();
        return;
      }
      pendingActionRef.current = action;
      const path = findWalkPath(
        zone,
        playerPosRef.current.x,
        playerPosRef.current.y,
        action.x,
        action.y
      );
      waypointsRef.current = path;
      lastProgressRef.current = {
        x: playerPosRef.current.x,
        y: playerPosRef.current.y,
        stuckTime: 0,
      };
      const finalDest = path[path.length - 1] ?? { x: action.x, y: action.y };
      const key = ++markerKeyRef.current;
      setWalkMarker({ x: finalDest.x, y: finalDest.y, key });
      window.setTimeout(() => {
        setWalkMarker((prev) => (prev && prev.key === key ? null : prev));
      }, 650);
    },
    [zone, setFacingSafe]
  );

  const pushToast = useCallback(
    (text: string, color = 'bg-[#fae8be] border-[#6b3818] text-[#361d0b]') => {
      const id = ++toastIdRef.current;
      setToasts((prev) => [...prev.slice(-3), { id, text, color }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2500);
    },
    []
  );

  const handleChangeTopic = useCallback(
    (nextId: string) => {
      setSelectedTopicId(nextId);
      try {
        window.localStorage.setItem(FARM_TOPIC_STORAGE_KEY, nextId);
      } catch {
        // Ignore storage errors (private mode / quota)
      }
      playFarmSfx('ui-click');
      if (nextId === RANDOM_TOPIC_ID) {
        pushToast('🎲 Chế độ ôn ngẫu nhiên toàn bộ chủ đề trên cả 4 bản đồ!');
      } else {
        const topic = allTopics.find((t) => t.id === nextId);
        if (topic) {
          pushToast(`📚 Đã chọn chủ đề ôn: ${topic.titleVi}`);
        }
      }
    },
    [allTopics, pushToast]
  );

  const ensureBgmStarted = useCallback(() => {
    audioUnlockedRef.current = true;
    if (bgmEnabled) startFarmBgm(zone, farm.weather);
  }, [bgmEnabled, zone, farm.weather]);

  const bindDpadKey = useCallback(
    (key: 'w' | 'a' | 's' | 'd') => ({
      onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        e.preventDefault();
        ensureBgmStarted();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        waypointsRef.current = [];
        pendingActionRef.current = null;
        keysRef.current.add(key);
      },
      onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        keysRef.current.delete(key);
      },
      onPointerCancel: () => {
        keysRef.current.delete(key);
      },
      onLostPointerCapture: () => {
        keysRef.current.delete(key);
      },
    }),
    [ensureBgmStarted]
  );

  useEffect(() => {
    if (audioUnlockedRef.current && bgmEnabled) {
      updateFarmBgm(zone, farm.weather);
    }
  }, [zone, farm.weather, bgmEnabled]);

  useEffect(() => () => stopFarmBgm(), []);

  const handleToggleBgm = () => {
    const next = !bgmEnabled;
    audioUnlockedRef.current = true;
    setBgmEnabled(next);
    setFarmBgmEnabled(next);
    if (next) {
      startFarmBgm(zone, farm.weather);
      playFarmSfx('ui-click');
    }
  };

  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    audioUnlockedRef.current = true;
    setSfxEnabled(next);
    setFarmSfxEnabled(next);
    if (next) playFarmSfx('ui-click');
  };

  const openShop = useCallback(() => {
    playFarmSfx('ui-click');
    setShopOpen(true);
  }, []);

  const openOrders = useCallback((tab: 'orders' | 'barn') => {
    playFarmSfx('ui-click');
    setOrdersModal(tab);
  }, []);

  const openKitchen = useCallback((tab: 'kitchen' | 'forge') => {
    playFarmSfx('ui-click');
    setKitchenModal(tab);
  }, []);

  const openMuseum = useCallback((tab: 'museum' | 'night-market') => {
    playFarmSfx('ui-click');
    setMuseumModal(tab);
  }, []);

  const travelToZone = useCallback(
    (target: FarmZoneId, spawnX?: number, spawnY?: number, playSound = true) => {
      if (target === zone && spawnX === undefined) return;
      const defaultSpawn: Record<FarmZoneId, [number, number]> = {
        farm: [50, 41],
        town: [50, 76],
        woods: [19, 51],
        mines: [22, 78],
      };
      const [sx, sy] =
        spawnX !== undefined && spawnY !== undefined ? [spawnX, spawnY] : defaultSpawn[target];

      if (playSound) playFarmSfx('portal');
      portalLockRef.current = Date.now() + 700;
      waypointsRef.current = [];
      pendingActionRef.current = null;
      velRef.current = { x: 0, y: 0 };
      keysRef.current.clear();
      if (walkingStateRef.current) {
        walkingStateRef.current = false;
        setPlayerWalking(false);
      }
      setDialogueState(null);
      setNpcSpeech(null);
      setWalkMarker(null);
      setPlayerAction(null);

      playerPosRef.current = { x: sx, y: sy };
      petPosRef.current = { x: Math.max(4, sx - 4), y: Math.min(90, sy + 2) };
      setZone(target);
      setFacingSafe(target === 'town' ? 'up' : target === 'woods' ? 'right' : 'down');
      applyPlayerDomTransform(sx, sy);
      applyPetDomTransform(petPosRef.current.x, petPosRef.current.y, false);
      pushToast(`${ZONE_META[target].icon} Đã đến ${ZONE_META[target].name}`);

      setZoneFading(true);
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = window.setTimeout(() => {
        setZoneFading(false);
        fadeTimerRef.current = null;
      }, 120);
    },
    [zone, pushToast, applyPlayerDomTransform, applyPetDomTransform, setFacingSafe]
  );

  // Timers: clock + passive water refill
  useEffect(() => {
    const tick = window.setInterval(() => setNowMs(Date.now()), 1000);
    const refill = window.setInterval(() => {
      updateFarm((prev) => {
        if (prev.water >= prev.maxWater) return prev;
        return { ...prev, water: Math.min(prev.maxWater, prev.water + 1) };
      });
    }, 90_000);
    return () => {
      window.clearInterval(tick);
      window.clearInterval(refill);
    };
  }, [updateFarm]);

  // Smooth animal roaming inside the fenced green pasture
  useEffect(() => {
    setAnimalCoords((prev) => {
      const next = { ...prev };
      farm.animals.forEach((a) => {
        if (!next[a.id]) {
          next[a.id] = { ...pickPastureSpot(), flip: false };
        }
      });
      return next;
    });

    const move = window.setInterval(() => {
      setAnimalCoords((prev) => {
        const next = { ...prev };
        for (const a of farm.animals) {
          const cur = next[a.id] ?? { ...pickPastureSpot(), flip: false };
          const target = pickPastureSpot();
          next[a.id] = { x: target.x, y: target.y, flip: target.x < cur.x };
        }
        return next;
      });
    }, 3400);
    return () => window.clearInterval(move);
  }, [farm.animals]);

  // Quadrant Sprinklers auto-water their covered plots
  useEffect(() => {
    if (farm.sprinklerCount <= 0) return;
    const needsWater = farm.plots.some((p) => coveredPlots.has(p.index) && p.cropId && !p.watered);
    if (!needsWater) return;
    updateFarm((prev) => ({
      ...prev,
      plots: prev.plots.map((p) =>
        coveredPlots.has(p.index) && p.cropId ? { ...p, watered: true } : p
      ),
    }));
  }, [farm.sprinklerCount, farm.plots, coveredPlots, updateFarm]);

  // Pest spawning (disabled completely when Greenhouse is unlocked!)
  useEffect(() => {
    if (farm.greenhouseUnlocked) return;
    const hasScarecrow = Object.values(farm.placedDecors).includes('scarecrow');
    const pestChance = hasDog ? 0.05 : hasScarecrow ? 0.1 : 0.18;

    const timer = window.setInterval(() => {
      updateFarm((prev) => {
        if (prev.greenhouseUnlocked) return prev;
        const candidates = prev.plots.filter(
          (p) => p.unlocked && p.cropId && p.stage < p.maxStage && !p.hasPest
        );
        if (candidates.length === 0 || Math.random() > pestChance) return prev;
        const target = candidates[Math.floor(Math.random() * candidates.length)];
        return {
          ...prev,
          plots: prev.plots.map((p) => (p.index === target.index ? { ...p, hasPest: true } : p)),
        };
      });
    }, 45_000);
    return () => window.clearInterval(timer);
  }, [farm.greenhouseUnlocked, farm.placedDecors, hasDog, updateFarm]);

  // Junimo Auto-Harvest Spirit (every 22s harvests 1 ripe crop)
  useEffect(() => {
    if (!showJunimo) return;
    const timer = window.setInterval(() => {
      let harvestedName: string | null = null;
      let harvestedPos: { x: number; y: number } | null = null;
      let harvestedId: ProduceId | null = null;
      updateFarm((prev) => {
        const ripe = prev.plots.find((p) => p.unlocked && p.cropId && p.stage >= p.maxStage);
        if (!ripe || !ripe.cropId) return prev;
        const crop = CROP_MAP[ripe.cropId];
        harvestedName = crop.name;
        harvestedId = crop.id;
        harvestedPos = getPlotCenter(ripe.index);
        const lv = addFarmXp(prev, crop.xpReward);
        return {
          ...prev,
          gold: prev.gold + 10,
          level: lv.level,
          xp: lv.xp,
          totalHarvested: prev.totalHarvested + 1,
          produce: { ...prev.produce, [crop.id]: (prev.produce[crop.id] ?? 0) + 1 },
          plots: prev.plots.map((p) =>
            p.index === ripe.index
              ? {
                  ...p,
                  cropId: null,
                  topicId: null,
                  stage: 0,
                  watered: prev.weather === 'rainy' || coveredPlots.has(p.index),
                  hasPest: false,
                  fertilized: false,
                }
              : p
          ),
        };
      });
      if (harvestedName && harvestedPos && harvestedId) {
        const hp = harvestedPos as { x: number; y: number };
        playFarmSfx('harvest');
        spawnWorldEffect({ x: hp.x, y: hp.y, kind: 'item-arc', produceId: harvestedId }, 950);
        spawnWorldEffect({ x: hp.x, y: hp.y, kind: 'sparkles' });
        pushToast(
          `🧚 Tinh linh Junimo vừa gặt giúp 1 ${harvestedName} (+10g)!`,
          'bg-[#dcfce7] border-[#15803d] text-[#14532d]'
        );
      }
    }, 22_000);
    return () => window.clearInterval(timer);
  }, [showJunimo, coveredPlots, updateFarm, spawnWorldEffect, pushToast]);

  // Following Pet Dog buried treasure digger (every 55s while exploring)
  useEffect(() => {
    if (!showFollowingPet) return;
    const timer = window.setInterval(() => {
      playFarmSfx('animal-dog');
      spawnWorldEffect({ x: petPosRef.current.x, y: petPosRef.current.y - 3, kind: 'hearts' });
      const roll = Math.random();
      if (roll < 0.15) {
        updateFarm((prev) => ({
          ...prev,
          produce: { ...prev.produce, ancient_relic: (prev.produce.ancient_relic ?? 0) + 1 },
        }));
        pushToast(
          '🐶 Cún cưng đào được 1 Cổ Vật Thung Lũng!',
          'bg-[#fef08a] border-[#713f12] text-[#451a03]'
        );
      } else if (roll < 0.5) {
        const seedCrop = FARM_CROPS[Math.floor(Math.random() * Math.min(3, FARM_CROPS.length))];
        updateFarm((prev) => ({
          ...prev,
          seeds: { ...prev.seeds, [seedCrop.id]: (prev.seeds[seedCrop.id] ?? 0) + 1 },
        }));
        pushToast(`🐶 Cún cưng tìm thấy 1 hạt ${seedCrop.name}!`);
      } else {
        updateFarm((prev) => ({ ...prev, gold: prev.gold + 20 }));
        pushToast('🐶 Cún cưng đào được +20g!');
      }
    }, 55_000);
    return () => window.clearInterval(timer);
  }, [showFollowingPet, updateFarm, spawnWorldEffect, pushToast]);

  const pickWords = useCallback(
    (count: number, _topicId?: string | null, preferDue = false): VocabWord[] => {
      if (selectedTopicId === RANDOM_TOPIC_ID) {
        return shuffleWords(allWords).slice(0, count);
      }

      const topicWords = allWords.filter((w) => w.topicId === selectedTopicId);
      const pool: VocabWord[] = preferDue
        ? [
            ...shuffleWords(
              [...dueWordsToday, ...bookmarkedWords].filter((w) => w.topicId === selectedTopicId)
            ),
            ...shuffleWords(topicWords),
          ]
        : shuffleWords(topicWords);

      let unique = Array.from(new Map(pool.map((w) => [w.id, w])).values());
      if (unique.length < count) {
        const existingIds = new Set(unique.map((w) => w.id));
        const fallback = shuffleWords(allWords).filter((w) => !existingIds.has(w.id));
        unique = [...unique, ...fallback];
      }
      return unique.slice(0, count);
    },
    [allWords, dueWordsToday, bookmarkedWords, selectedTopicId]
  );

  const readyOrderCount = useMemo(
    () =>
      farm.dailyOrders.filter(
        (o) => !o.completed && o.items.every((it) => (farm.produce[it.produceId] ?? 0) >= it.count)
      ).length,
    [farm.dailyOrders, farm.produce]
  );

  const readyNpcCount = useMemo(
    () => TOWN_NPCS.filter((n) => nowMs >= (npcReadyAt[n.id] ?? 0)).length,
    [nowMs, npcReadyAt]
  );

  const readyForageCount = useMemo(
    () => WOODS_FORAGE_SPOTS.filter((s) => nowMs >= (forageReadyAt[s.id] ?? 0)).length,
    [nowMs, forageReadyAt]
  );

  const readyOreCount = useMemo(
    () => MINE_ORE_NODES.filter((o) => nowMs >= (oreReadyAt[o.id] ?? 0)).length,
    [nowMs, oreReadyAt]
  );

  const grantXpToast = useCallback(
    (leveledUp: boolean, newLevel: number) => {
      if (leveledUp) {
        playFarmSfx('levelup');
        triggerPlayerAction('celebrate', 780);
        spawnWorldEffect({
          x: playerPosRef.current.x,
          y: playerPosRef.current.y - 4,
          kind: 'sparkles',
        });
        pushToast(
          `🎉 Lên cấp Lv.${newLevel} (${getFarmerTitle(newLevel)})!`,
          'bg-[#fde047] border-[#713f12] text-[#451a03]'
        );
      }
    },
    [pushToast, triggerPlayerAction, spawnWorldEffect]
  );

  const handlePlant = (plot: FarmPlot) => {
    const crop = CROP_MAP[selectedSeed];
    const owned = farm.seeds[selectedSeed] ?? 0;
    if (owned <= 0) {
      playFarmSfx('error');
      pushToast(
        `Hết hạt ${crop.name}! Ghé Cửa hàng mua thêm.`,
        'bg-[#fee2e2] border-[#b91c1c] text-[#7f1d1d]'
      );
      setShopOpen(true);
      return;
    }
    const pos = getPlotCenter(plot.index);
    triggerPlayerAction('plant', 450);
    playFarmSfx('plant');
    spawnWorldEffect({ x: pos.x, y: pos.y, kind: 'sparkles' });
    spawnWorldEffect({
      x: pos.x,
      y: pos.y - 3,
      kind: 'text',
      text: `🌱 Gieo ${crop.name}`,
      color: '#dcfce7',
    });
    updateFarm((prev) => ({
      ...prev,
      seeds: { ...prev.seeds, [selectedSeed]: Math.max(0, (prev.seeds[selectedSeed] ?? 0) - 1) },
      plots: prev.plots.map((p) =>
        p.index === plot.index
          ? {
              ...p,
              cropId: selectedSeed,
              topicId: selectedTopicId === RANDOM_TOPIC_ID ? null : selectedTopicId,
              stage: 0,
              maxStage: crop.stages,
              watered: prev.weather === 'rainy' || coveredPlots.has(plot.index),
              hasPest: false,
              fertilized: false,
              plantedAt: new Date().toISOString(),
            }
          : p
      ),
    }));
    pushToast(`🌱 Đã gieo ${crop.name}!`);
  };

  const handleWaterPlot = (plot: FarmPlot) => {
    if (!plot.cropId || plot.stage >= plot.maxStage) return;
    if (farm.water <= 0) {
      playFarmSfx('error');
      pushToast(
        'Hết nước tưới! Bấm vào Ao cá hoặc "Ôn 3 từ (+4 Nước)".',
        'bg-[#dbeafe] border-[#0369a1] text-[#0c4a6e]'
      );
      return;
    }
    const targets = getWateringTargets(plot.index, farm.wateringCanTier);
    const targetSet = new Set(targets);
    const tierInfo = WATERING_CAN_TIERS[farm.wateringCanTier - 1];
    const words = pickWords(2, plot.topicId, false);
    setQuizSession({
      actionLabel: `💧 Tưới nước (${tierInfo.rangeLabel})`,
      subtitle: `Trả lời nhanh để tưới lan tối đa ${targets.length} ô chỉ tốn 1 Nước!`,
      words,
      onComplete: (correct) => {
        setQuizSession(null);
        triggerPlayerAction('water', 650);
        playFarmSfx('water');
        const wateredPositions: number[] = [];
        let didLevel = false;
        let nextLvNum = farm.level;
        const goldBonus = (correct * 5) * (hasDoubleBuff ? 2 : 1);
        updateFarm((prev) => {
          const grow = correct === words.length ? 2 : 1;
          const lv = addFarmXp(prev, (10 + correct * 6) * (hasDoubleBuff ? 2 : 1));
          didLevel = lv.leveledUp;
          nextLvNum = lv.level;
          return {
            ...prev,
            water: Math.max(0, prev.water - 1),
            gold: prev.gold + goldBonus,
            level: lv.level,
            xp: lv.xp,
            plots: prev.plots.map((p) => {
              if (targetSet.has(p.index) && p.unlocked && p.cropId && p.stage < p.maxStage) {
                wateredPositions.push(p.index);
                return {
                  ...p,
                  stage: Math.min(p.maxStage, p.stage + grow),
                  watered: true,
                  lastCareAt: new Date().toISOString(),
                };
              }
              return p;
            }),
          };
        });
        for (const idx of wateredPositions) {
          const cp = getPlotCenter(idx);
          spawnWorldEffect({ x: cp.x, y: cp.y, kind: 'water-splash' });
        }
        const pCenter = getPlotCenter(plot.index);
        spawnWorldEffect({
          x: pCenter.x,
          y: pCenter.y - 4,
          kind: 'text',
          text: `💧 Tưới ${Math.max(1, wateredPositions.length)} ô! +${goldBonus}g`,
          color: '#bae6fd',
        });
        pushToast(
          `💧 Đã tưới ${Math.max(1, wateredPositions.length)} ô! +${goldBonus}g`,
          'bg-[#dbeafe] border-[#0369a1] text-[#0c4a6e]'
        );
        grantXpToast(didLevel, nextLvNum);
      },
    });
  };

  const handleRescuePest = (plot: FarmPlot) => {
    if (!plot.hasPest || !plot.cropId) return;
    const pos = getPlotCenter(plot.index);
    const words = pickWords(2, plot.topicId, true);
    setQuizSession({
      actionLabel: '🐛 Bắt sâu & Cứu cây',
      subtitle: 'Điền chữ cái còn thiếu để đuổi sâu khỏi luống cây!',
      mode: 'pest-spell',
      words,
      onComplete: (correct) => {
        setQuizSession(null);
        triggerPlayerAction('pest', 580);
        playFarmSfx('pest-catch');
        const goldReward = (15 + correct * 6) * (hasDoubleBuff ? 2 : 1);
        spawnWorldEffect({ x: pos.x, y: pos.y, kind: 'sparkles' });
        spawnWorldEffect({
          x: pos.x,
          y: pos.y - 4,
          kind: 'text',
          text: `🕸️ Bắt sâu! +${goldReward}g`,
          color: '#bbf7d0',
        });
        let didLevel = false;
        let nextLvNum = farm.level;
        updateFarm((prev) => {
          const lv = addFarmXp(prev, (16 + correct * 6) * (hasDoubleBuff ? 2 : 1));
          didLevel = lv.leveledUp;
          nextLvNum = lv.level;
          return {
            ...prev,
            gold: prev.gold + goldReward,
            level: lv.level,
            xp: lv.xp,
            plots: prev.plots.map((p) =>
              p.index === plot.index
                ? {
                    ...p,
                    hasPest: false,
                    stage: Math.min(p.maxStage, p.stage + (correct > 0 ? 1 : 0)),
                  }
                : p
            ),
          };
        });
        pushToast(
          `✨ Đã bắt sâu! +${goldReward}g`,
          'bg-[#dcfce7] border-[#15803d] text-[#14532d]'
        );
        grantXpToast(didLevel, nextLvNum);
      },
    });
  };

  const handleHarvestPlot = (plot: FarmPlot) => {
    if (!plot.cropId || plot.stage < plot.maxStage) return;
    const crop = CROP_MAP[plot.cropId];
    const pos = getPlotCenter(plot.index);
    const words = pickWords(1, plot.topicId, false);
    setQuizSession({
      actionLabel: `🌾 Thu hoạch ${crop.name}`,
      subtitle: 'Trả lời đúng để nhân đôi nông sản & nhận thưởng sao!',
      words,
      onComplete: (correct) => {
        setQuizSession(null);
        triggerPlayerAction('harvest', 700);
        playFarmSfx('harvest');
        const q = rollQuality(Boolean(plot.fertilized || hasLuckyBuff));
        const baseQty = correct === words.length ? 2 : 1;
        const qty = baseQty * (hasDoubleBuff ? 2 : 1);
        const goldBonus =
          ((correct === words.length ? 15 : 0) + q.bonusGold) * (hasDoubleBuff ? 2 : 1);
        spawnWorldEffect({ x: pos.x, y: pos.y, kind: 'item-arc', produceId: crop.id }, 950);
        spawnWorldEffect({ x: pos.x, y: pos.y, kind: 'sparkles' });
        spawnWorldEffect({
          x: pos.x,
          y: pos.y - 5,
          kind: 'text',
          text: `+x${qty} ${crop.name}${q.label ? ` ${q.label}` : ''}${goldBonus ? ` +${goldBonus}g` : ''}`,
          color: '#fef08a',
        });
        let didLevel = false;
        let nextLvNum = farm.level;
        updateFarm((prev) => {
          const lv = addFarmXp(prev, crop.xpReward * (hasDoubleBuff ? 2 : 1));
          didLevel = lv.leveledUp;
          nextLvNum = lv.level;
          return {
            ...prev,
            gold: prev.gold + goldBonus,
            level: lv.level,
            xp: lv.xp,
            totalHarvested: prev.totalHarvested + qty,
            produce: {
              ...prev.produce,
              [crop.id]: (prev.produce[crop.id] ?? 0) + qty,
            },
            plots: prev.plots.map((p) =>
              p.index === plot.index
                ? {
                    ...p,
                    cropId: null,
                    topicId: null,
                    stage: 0,
                    watered: prev.weather === 'rainy' || coveredPlots.has(p.index),
                    hasPest: false,
                    fertilized: false,
                  }
                : p
            ),
          };
        });
        pushToast(
          `🌾 Thu hoạch x${qty} ${crop.name}${q.label ? ` (${q.label})` : ''}${
            goldBonus ? ` +${goldBonus}g` : ''
          }!`,
          'bg-[#dcfce7] border-[#15803d] text-[#14532d]'
        );
        grantXpToast(didLevel, nextLvNum);
      },
    });
  };

  const handleFertilizePlot = (plot: FarmPlot) => {
    if (!plot.cropId || plot.stage >= plot.maxStage) return;
    if (farm.fertilizer <= 0) {
      playFarmSfx('error');
      pushToast(
        'Hết phân bón! Mua thêm ở Cửa hàng hoặc hái nấm/quả mọng trong Rừng.',
        'bg-[#fee2e2] border-[#b91c1c] text-[#7f1d1d]'
      );
      return;
    }
    const pos = getPlotCenter(plot.index);
    triggerPlayerAction('fertilize', 580);
    playFarmSfx('fertilize');
    spawnWorldEffect({ x: pos.x, y: pos.y, kind: 'sparkles' });
    spawnWorldEffect({
      x: pos.x,
      y: pos.y - 4,
      kind: 'text',
      text: '✨ Bón phân +1 bậc!',
      color: '#e9d5ff',
    });
    updateFarm((prev) => ({
      ...prev,
      fertilizer: Math.max(0, prev.fertilizer - 1),
      plots: prev.plots.map((p) =>
        p.index === plot.index
          ? { ...p, stage: Math.min(p.maxStage, p.stage + 1), fertilized: true, watered: true }
          : p
      ),
    }));
    pushToast('✨ Đã bón phân! Cây lớn nhanh +1 bậc.');
  };

  const handlePlotClick = (plot: FarmPlot) => {
    const pos = getPlotCenter(plot.index);
    walkAndPerform({
      x: pos.x,
      y: pos.y,
      faceToX: pos.x,
      faceToY: pos.y,
      threshold: 11,
      onArrive: () => {
        if (!plot.unlocked) {
          const price = PLOT_UNLOCK_PRICES[plot.index] ?? 150;
          if (farm.gold < price) {
            playFarmSfx('error');
            pushToast(
              `Cần ${price}g để khai hoang ô đất này!`,
              'bg-[#fee2e2] border-[#b91c1c] text-[#7f1d1d]'
            );
            return;
          }
          triggerPlayerAction('dig', 480);
          playFarmSfx('dig');
          spawnWorldEffect({ x: pos.x, y: pos.y, kind: 'dirt' });
          spawnWorldEffect({
            x: pos.x,
            y: pos.y - 4,
            kind: 'text',
            text: `⛏️ Khai hoang!`,
            color: '#fde68a',
          });
          updateFarm((prev) => ({
            ...prev,
            gold: prev.gold - price,
            plots: prev.plots.map((p) => (p.index === plot.index ? { ...p, unlocked: true } : p)),
          }));
          pushToast(`⛏️ Đã khai hoang ô đất mới! (-${price}g)`);
          return;
        }

        if (tool === 'seed') {
          if (!plot.cropId) handlePlant(plot);
          else pushToast('Ô đất này đang có cây trồng.');
          return;
        }
        if (tool === 'water') {
          handleWaterPlot(plot);
          return;
        }
        if (tool === 'pest') {
          if (plot.hasPest) handleRescuePest(plot);
          else pushToast('Luống cây sạch sâu bệnh rồi!');
          return;
        }
        if (tool === 'fertilize') {
          handleFertilizePlot(plot);
          return;
        }

        if (!plot.cropId) handlePlant(plot);
        else if (plot.stage >= plot.maxStage) handleHarvestPlot(plot);
        else if (plot.hasPest) handleRescuePest(plot);
        else handleWaterPlot(plot);
      },
    });
  };

  const handleAnimalClick = (animal: FarmAnimal) => {
    const def = ANIMAL_MAP[animal.type];
    const coord = animalCoords[animal.id] ?? { x: 68, y: 56, flip: false };
    walkAndPerform({
      x: Math.max(56, coord.x - 5.5),
      y: coord.y + 3,
      faceToX: coord.x,
      faceToY: coord.y,
      threshold: 12,
      onArrive: () => {
        playFarmSfx(`animal-${animal.type}`);
        triggerPlayerAction('pet', 480);
        setBouncingAnimalId(animal.id);
        window.setTimeout(() => {
          setBouncingAnimalId((cur) => (cur === animal.id ? null : cur));
        }, 620);
        spawnWorldEffect({ x: coord.x, y: coord.y - 4, kind: 'hearts' });

        if (!def.produceId) {
          pushToast(`🐶 ${animal.name} đang canh vườn giúp bạn tránh sâu bệnh!`);
          return;
        }
        if (nowMs < animal.readyAt) {
          const sec = Math.max(1, Math.ceil((animal.readyAt - nowMs) / 1000));
          pushToast(`${animal.name} sẽ cho ${def.produceName} sau ${sec} giây nữa.`);
          return;
        }
        const produceId = def.produceId;
        const words = pickWords(1, null, false);
        setQuizSession({
          actionLabel: `🐾 Thu hoạch ${def.produceName}`,
          subtitle: `Ôn nhanh 1 từ cùng ${animal.name} để nhận thêm thưởng!`,
          words,
          onComplete: (correct) => {
            setQuizSession(null);
            triggerPlayerAction('harvest', 680);
            playFarmSfx('harvest');
            const qty = (correct > 0 ? 2 : 1) * (hasDoubleBuff ? 2 : 1);
            spawnWorldEffect({ x: coord.x, y: coord.y, kind: 'item-arc', produceId }, 950);
            spawnWorldEffect({ x: coord.x, y: coord.y - 3, kind: 'hearts' });
            spawnWorldEffect({
              x: coord.x,
              y: coord.y - 6,
              kind: 'text',
              text: `+x${qty} ${def.produceName}`,
              color: '#fef08a',
            });
            let didLevel = false;
            let nextLvNum = farm.level;
            updateFarm((prev) => {
              const lv = addFarmXp(prev, 18 * (hasDoubleBuff ? 2 : 1));
              didLevel = lv.leveledUp;
              nextLvNum = lv.level;
              return {
                ...prev,
                gold: prev.gold + (correct > 0 ? 12 * (hasDoubleBuff ? 2 : 1) : 0),
                level: lv.level,
                xp: lv.xp,
                produce: { ...prev.produce, [produceId]: (prev.produce[produceId] ?? 0) + qty },
                animals: prev.animals.map((a) =>
                  a.id === animal.id
                    ? {
                        ...a,
                        readyAt: Date.now() + def.cooldownSec * 1000,
                        lastFedAt: new Date().toISOString(),
                      }
                    : a
                ),
              };
            });
            pushToast(
              `🎁 Thu hoạch x${qty} ${def.produceName}!`,
              'bg-[#dcfce7] border-[#15803d] text-[#14532d]'
            );
            grantXpToast(didLevel, nextLvNum);
          },
        });
      },
    });
  };

  const handleQuickRefillQuiz = useCallback(() => {
    const standSpot = zone === 'town' ? { x: 50, y: 64.5 } : { x: 57, y: 74 };
    const waterSpot = zone === 'town' ? { x: 50, y: 49 } : { x: 57, y: 82 };
    walkAndPerform({
      x: standSpot.x,
      y: standSpot.y,
      faceToX: waterSpot.x,
      faceToY: waterSpot.y,
      threshold: 13,
      onArrive: () => {
        triggerPlayerAction('water', 520);
        playFarmSfx('water');
        spawnWorldEffect({ x: waterSpot.x, y: waterSpot.y, kind: 'ripple' }, 950);
        spawnWorldEffect({ x: waterSpot.x, y: waterSpot.y, kind: 'water-splash' });
        const words = pickWords(3, null, true);
        setQuizSession({
          actionLabel: '💦 Múc nước & Ôn nhanh 3 từ',
          subtitle: 'Hoàn thành để nhận +4 Nước & +15 Vàng!',
          words,
          onComplete: (correct) => {
            setQuizSession(null);
            triggerPlayerAction('celebrate', 600);
            playFarmSfx('coin');
            const goldReward = (15 + correct * 5) * (hasDoubleBuff ? 2 : 1);
            spawnWorldEffect({
              x: playerPosRef.current.x,
              y: playerPosRef.current.y - 5,
              kind: 'text',
              text: `💧 +4 Nước  +${goldReward}g`,
              color: '#bae6fd',
            });
            let didLevel = false;
            let nextLvNum = farm.level;
            updateFarm((prev) => {
              const lv = addFarmXp(prev, (15 + correct * 5) * (hasDoubleBuff ? 2 : 1));
              didLevel = lv.leveledUp;
              nextLvNum = lv.level;
              return {
                ...prev,
                water: Math.min(prev.maxWater, prev.water + 4),
                gold: prev.gold + goldReward,
                level: lv.level,
                xp: lv.xp,
              };
            });
            pushToast(
              `💧 +4 Nước & +${goldReward}g!`,
              'bg-[#dbeafe] border-[#0369a1] text-[#0c4a6e]'
            );
            grantXpToast(didLevel, nextLvNum);
          },
        });
      },
    });
  }, [zone, walkAndPerform, pickWords, farm.level, hasDoubleBuff, updateFarm, pushToast, grantXpToast, triggerPlayerAction, spawnWorldEffect]);

  const startNpcQuest = useCallback(
    (npc: ZoneNpcDef) => {
      setDialogueState(null);
      const words = pickWords(2, null, true);
      setQuizSession({
        actionLabel: `💬 Nhiệm vụ của ${npc.name}`,
        subtitle: npc.greetingLines[1] ?? npc.greetingLines[0],
        mode: 'fill-sentence',
        words,
        onComplete: (correct) => {
          setQuizSession(null);
          triggerPlayerAction('celebrate', 760);
          playFarmSfx('harvest');
          const unlocked = FARM_CROPS.filter((c) => c.unlockLevel <= Math.max(1, farm.level));
          const giftCrop = unlocked[Math.floor(Math.random() * unlocked.length)] ?? FARM_CROPS[0];
          const goldReward = (20 + correct * 10) * (hasDoubleBuff ? 2 : 1);
          spawnWorldEffect({ x: npc.x, y: npc.y - 4, kind: 'hearts' });
          spawnWorldEffect({ x: npc.x, y: npc.y, kind: 'item-arc', produceId: giftCrop.id }, 950);
          spawnWorldEffect({
            x: npc.x,
            y: npc.y - 7,
            kind: 'text',
            text: `+${goldReward}g & 1 ${giftCrop.name}!`,
            color: '#fef08a',
          });
          showNpcBubble(npc.id, 'Cảm ơn cháu nhiều nhé! ❤️', 3000);
          let didLevel = false;
          let nextLvNum = farm.level;
          updateFarm((prev) => {
            const lv = addFarmXp(prev, (20 + correct * 6) * (hasDoubleBuff ? 2 : 1));
            didLevel = lv.leveledUp;
            nextLvNum = lv.level;
            return {
              ...prev,
              gold: prev.gold + goldReward,
              level: lv.level,
              xp: lv.xp,
              seeds: {
                ...prev.seeds,
                [giftCrop.id]: (prev.seeds[giftCrop.id] ?? 0) + 1,
              },
            };
          });
          setNpcReadyAt((prev) => ({ ...prev, [npc.id]: Date.now() + NPC_COOLDOWN_MS }));
          pushToast(
            `🎁 ${npc.name} tặng +${goldReward}g & 1 hạt ${giftCrop.name}!`,
            'bg-[#dcfce7] border-[#15803d] text-[#14532d]'
          );
          grantXpToast(didLevel, nextLvNum);
        },
      });
    },
    [pickWords, farm.level, hasDoubleBuff, updateFarm, pushToast, grantXpToast, triggerPlayerAction, spawnWorldEffect, showNpcBubble]
  );

  const openNpcDialogue = useCallback(
    (npc: ZoneNpcDef) => {
      walkAndPerform({
        x: npc.x,
        y: npc.y + 6.5,
        faceToX: npc.x,
        faceToY: npc.y,
        threshold: 12,
        onArrive: () => {
          setFacingSafe('up');
          const ready = nowMs >= (npcReadyAt[npc.id] ?? 0);
          const lines = ready
            ? npc.greetingLines
            : [
                `${npc.name} đang nghỉ tay một chút đây. Cháu muốn nghe thêm mẹo học tiếng Anh không?`,
              ];
          setDialogueState({ npc, lines });
          showNpcBubble(npc.id, ready ? 'Chào cháu! 💬' : 'Đang nghỉ... ☕', 2200);
        },
      });
    },
    [walkAndPerform, setFacingSafe, nowMs, npcReadyAt, showNpcBubble]
  );

  const handleNpcAskMore = useCallback(() => {
    setDialogueState((prev) => {
      if (!prev) return null;
      const idx = (tipIndexRef.current[prev.npc.id] ?? 0) % prev.npc.tips.length;
      tipIndexRef.current[prev.npc.id] = idx + 1;
      return {
        npc: prev.npc,
        lines: [prev.npc.tips[idx]],
      };
    });
  }, []);

  const handleFishing = useCallback(() => {
    walkAndPerform({
      x: 60,
      y: 60,
      faceToX: 74,
      faceToY: 59,
      threshold: 13,
      onArrive: () => {
        setFacingSafe('right');
        triggerPlayerAction('fish', 0);
        playFarmSfx('fish-cast');
        spawnWorldEffect({ x: 73, y: 60, kind: 'ripple' }, 1000);
        window.setTimeout(() => spawnWorldEffect({ x: 73, y: 60, kind: 'ripple' }, 1000), 420);

        const words = pickWords(2, null, false);
        setQuizSession({
          actionLabel: '🎣 Câu cá nghe từ',
          subtitle: 'Nghe phát âm để kéo Cá hiếm theo mùa & thời tiết!',
          mode: 'fishing',
          words,
          onComplete: (correct) => {
            setQuizSession(null);
            triggerPlayerAction('celebrate', 740);
            playFarmSfx('fish-catch');

            const isRainOrWinter = farm.weather === 'rainy' || farm.season === 'winter';
            const r = Math.random();
            const rareBoost = farm.fineRodUnlocked ? 0.2 : 0;
            let caughtId: ProduceId = 'fish';
            if (isRainOrWinter && r < 0.45 + rareBoost) {
              caughtId = 'rain_catfish';
            } else if (!isRainOrWinter && r < 0.35 + rareBoost) {
              caughtId = 'koi_gold';
            }

            const q = rollQuality(Boolean(farm.fineRodUnlocked || hasLuckyBuff));
            const qty = (correct === words.length ? 2 : 1) * (hasDoubleBuff ? 2 : 1);
            const goldBonus =
              ((correct === words.length ? 15 : 0) + q.bonusGold) * (hasDoubleBuff ? 2 : 1);
            const caughtName = PRODUCE_MAP[caughtId].name;

            spawnWorldEffect({ x: 72, y: 58, kind: 'ripple' }, 950);
            spawnWorldEffect({ x: 72, y: 58, kind: 'water-splash' });
            spawnWorldEffect({ x: 71, y: 56, kind: 'item-arc', produceId: caughtId }, 950);
            spawnWorldEffect({
              x: 68,
              y: 50,
              kind: 'text',
              text: `🎣 +x${qty} ${caughtName}${q.label ? ` ${q.label}` : ''}`,
              color: '#bae6fd',
            });

            let didLevel = false;
            let nextLvNum = farm.level;
            updateFarm((prev) => {
              const lv = addFarmXp(prev, 24 * (hasDoubleBuff ? 2 : 1));
              didLevel = lv.leveledUp;
              nextLvNum = lv.level;
              return {
                ...prev,
                gold: prev.gold + goldBonus,
                level: lv.level,
                xp: lv.xp,
                produce: {
                  ...prev.produce,
                  [caughtId]: (prev.produce[caughtId] ?? 0) + qty,
                },
              };
            });
            pushToast(
              `🎣 Câu được x${qty} ${caughtName}${goldBonus ? ` (+${goldBonus}g)` : ''}!`,
              'bg-[#dbeafe] border-[#0369a1] text-[#0c4a6e]'
            );
            grantXpToast(didLevel, nextLvNum);
          },
        });
      },
    });
  }, [walkAndPerform, setFacingSafe, triggerPlayerAction, spawnWorldEffect, pickWords, farm.weather, farm.season, farm.fineRodUnlocked, farm.level, hasLuckyBuff, hasDoubleBuff, updateFarm, pushToast, grantXpToast]);

  const handleForage = useCallback(
    (spot: ForageSpotDef) => {
      walkAndPerform({
        x: Math.max(6, spot.x - 4.5),
        y: spot.y + 3,
        faceToX: spot.x,
        faceToY: spot.y,
        threshold: 12,
        onArrive: () => {
          const ready = forageReadyAt[spot.id] ?? 0;
          if (nowMs < ready) {
            playFarmSfx('ui-click');
            const sec = Math.max(1, Math.ceil((ready - nowMs) / 1000));
            pushToast(`${spot.label} đang mọc lại (${sec}s nữa)...`);
            return;
          }
          const words = pickWords(1, null, false);
          setQuizSession({
            actionLabel: `🌿 Hái ${spot.label}`,
            subtitle: 'Ôn 1 từ để thu hoạch & có cơ hội nhặt thêm Phân bón!',
            words,
            onComplete: (correct) => {
              setQuizSession(null);
              triggerPlayerAction('forage', 660);
              playFarmSfx('forage');
              const q = rollQuality(hasLuckyBuff);
              const qty = (correct > 0 ? 2 : 1) * (hasDoubleBuff ? 2 : 1);
              const gotFert = correct > 0 && Math.random() < 0.35;
              spawnWorldEffect(
                { x: spot.x, y: spot.y, kind: 'item-arc', produceId: spot.produceId },
                950
              );
              spawnWorldEffect({ x: spot.x, y: spot.y, kind: 'sparkles' });
              spawnWorldEffect({
                x: spot.x,
                y: spot.y - 5,
                kind: 'text',
                text: `+x${qty} ${spot.label}${gotFert ? ' +1✨' : ''}`,
                color: '#bbf7d0',
              });
              let didLevel = false;
              let nextLvNum = farm.level;
              updateFarm((prev) => {
                const lv = addFarmXp(prev, 16 * (hasDoubleBuff ? 2 : 1));
                didLevel = lv.leveledUp;
                nextLvNum = lv.level;
                return {
                  ...prev,
                  gold: prev.gold + q.bonusGold * (hasDoubleBuff ? 2 : 1),
                  level: lv.level,
                  xp: lv.xp,
                  fertilizer: prev.fertilizer + (gotFert ? 1 : 0),
                  produce: {
                    ...prev.produce,
                    [spot.produceId]: (prev.produce[spot.produceId] ?? 0) + qty,
                  },
                };
              });
              setForageReadyAt((prev) => ({
                ...prev,
                [spot.id]: Date.now() + FORAGE_RESPAWN_MS,
              }));
              pushToast(
                `🌿 Nhặt được x${qty} ${spot.label}${gotFert ? ' & +1 Phân bón!' : '!'}`,
                'bg-[#dcfce7] border-[#15803d] text-[#14532d]'
              );
              grantXpToast(didLevel, nextLvNum);
            },
          });
        },
      });
    },
    [walkAndPerform, forageReadyAt, nowMs, pickWords, farm.level, hasLuckyBuff, hasDoubleBuff, updateFarm, pushToast, grantXpToast, triggerPlayerAction, spawnWorldEffect]
  );

  const handleMineOre = useCallback(
    (node: OreNodeDef) => {
      walkAndPerform({
        x: Math.max(12, node.x - 4),
        y: node.y + 3,
        faceToX: node.x,
        faceToY: node.y,
        threshold: 12,
        onArrive: () => {
          const ready = oreReadyAt[node.id] ?? 0;
          if (nowMs < ready) {
            playFarmSfx('ui-click');
            const sec = Math.max(1, Math.ceil((ready - nowMs) / 1000));
            pushToast(`${node.label} đang hồi khoáng (${sec}s)...`);
            return;
          }
          triggerPlayerAction('mine', 550);
          playFarmSfx('pickaxe');
          const words = pickWords(1, null, false);
          setQuizSession({
            actionLabel: `⛏️ Khai thác ${node.label}`,
            subtitle: 'Trả lời đúng để đập vỡ đá & nhận quặng/pha lê quý!',
            words,
            onComplete: (correct) => {
              setQuizSession(null);
              triggerPlayerAction('mine', 580);
              playFarmSfx('pickaxe');
              let dropId: ProduceId =
                node.variant === 'crystal'
                  ? 'crystal_gem'
                  : node.variant === 'gold'
                  ? 'gold_ore'
                  : 'copper_ore';
              if (correct > 0 && Math.random() < 0.18) {
                dropId = 'ancient_relic';
              }
              const qty = (correct > 0 ? 2 : 1) * (hasDoubleBuff ? 2 : 1);
              spawnWorldEffect({ x: node.x, y: node.y, kind: 'dirt' });
              spawnWorldEffect({ x: node.x, y: node.y, kind: 'item-arc', produceId: dropId }, 950);
              spawnWorldEffect({
                x: node.x,
                y: node.y - 5,
                kind: 'text',
                text: `⛏️ +x${qty} ${PRODUCE_MAP[dropId].name}`,
                color: '#7dd3fc',
              });
              let didLevel = false;
              let nextLvNum = farm.level;
              updateFarm((prev) => {
                const lv = addFarmXp(prev, 22 * (hasDoubleBuff ? 2 : 1));
                didLevel = lv.leveledUp;
                nextLvNum = lv.level;
                return {
                  ...prev,
                  level: lv.level,
                  xp: lv.xp,
                  produce: {
                    ...prev.produce,
                    [dropId]: (prev.produce[dropId] ?? 0) + qty,
                  },
                };
              });
              setOreReadyAt((prev) => ({ ...prev, [node.id]: Date.now() + ORE_RESPAWN_MS }));
              pushToast(
                `⛏️ Đào được x${qty} ${PRODUCE_MAP[dropId].name}!`,
                'bg-[#e0e7ff] border-[#4338ca] text-[#1e1b4b]'
              );
              grantXpToast(didLevel, nextLvNum);
            },
          });
        },
      });
    },
    [walkAndPerform, oreReadyAt, nowMs, pickWords, farm.level, hasDoubleBuff, updateFarm, pushToast, grantXpToast, triggerPlayerAction, spawnWorldEffect]
  );

  const handleSlimeBattle = useCallback(() => {
    walkAndPerform({
      x: 68,
      y: 57,
      faceToX: 77,
      faceToY: 56,
      threshold: 14,
      onArrive: () => {
        setFacingSafe('right');
        const words = pickWords(3, null, true);
        setQuizSession({
          actionLabel: `⚔️ Boss Slime Pha Lê · Tầng ${farm.mineFloor}`,
          subtitle: 'Đánh bại Slime để nhận Khoáng sản hiếm & lên tầng mới!',
          mode: 'mine-battle',
          words,
          onComplete: (correct) => {
            setQuizSession(null);
            triggerPlayerAction('celebrate', 760);
            playFarmSfx(correct >= 2 ? 'levelup' : 'slime-hit');
            const rewardGold = (45 + farm.mineFloor * 10) * (hasDoubleBuff ? 2 : 1);
            const bonusRelic = correct === words.length && Math.random() < 0.35;
            const dropGem: ProduceId = bonusRelic ? 'ancient_relic' : 'crystal_gem';
            spawnWorldEffect({ x: 77, y: 56, kind: 'sparkles' });
            spawnWorldEffect({ x: 77, y: 56, kind: 'item-arc', produceId: dropGem }, 950);
            spawnWorldEffect({
              x: 76,
              y: 48,
              kind: 'text',
              text: `⚔️ +${rewardGold}g +${PRODUCE_MAP[dropGem].name}!`,
              color: '#fef08a',
            });
            let didLevel = false;
            let nextLvNum = farm.level;
            updateFarm((prev) => {
              const lv = addFarmXp(prev, 45 * (hasDoubleBuff ? 2 : 1));
              didLevel = lv.leveledUp;
              nextLvNum = lv.level;
              return {
                ...prev,
                gold: prev.gold + rewardGold,
                level: lv.level,
                xp: lv.xp,
                mineFloor: correct >= 2 ? prev.mineFloor + 1 : prev.mineFloor,
                produce: {
                  ...prev.produce,
                  gold_ore: (prev.produce.gold_ore ?? 0) + (correct >= 2 ? 2 : 1),
                  [dropGem]: (prev.produce[dropGem] ?? 0) + 1,
                },
              };
            });
            pushToast(
              `⚔️ Thắng Slime tầng ${farm.mineFloor}! +${rewardGold}g & ${PRODUCE_MAP[dropGem].name}!`,
              'bg-[#e0e7ff] border-[#4338ca] text-[#1e1b4b]'
            );
            grantXpToast(didLevel, nextLvNum);
          },
        });
      },
    });
  }, [walkAndPerform, setFacingSafe, pickWords, farm.mineFloor, farm.level, hasDoubleBuff, triggerPlayerAction, spawnWorldEffect, updateFarm, pushToast, grantXpToast]);

  const toggleWeatherAmbiance = useCallback(() => {
    playFarmSfx('ui-click');
    const order: WeatherType[] = ['sunny', 'sunset', 'rainy'];
    const next = order[(order.indexOf(farm.weather) + 1) % order.length];
    updateFarm((prev) => ({
      ...prev,
      weather: next,
      plots:
        next === 'rainy' ? prev.plots.map((p) => (p.cropId ? { ...p, watered: true } : p)) : prev.plots,
    }));
  }, [farm.weather, updateFarm]);

  const cycleSeason = useCallback(() => {
    playFarmSfx('ui-click');
    const next = SEASON_ORDER[(SEASON_ORDER.indexOf(farm.season) + 1) % SEASON_ORDER.length];
    updateFarm((prev) => ({ ...prev, season: next }));
    const meta = SEASON_MAP[next];
    pushToast(`${meta.icon} ${meta.label}: ${meta.description}`);
  }, [farm.season, updateFarm, pushToast]);

  const handleShrineInteract = useCallback(() => {
    walkAndPerform({
      x: 50,
      y: 31.5,
      faceToX: 50,
      faceToY: 18,
      threshold: 13,
      onArrive: () => {
        setFacingSafe('up');
        triggerPlayerAction('pray', 820);
        playFarmSfx('shrine');
        spawnWorldEffect({ x: 50, y: 20, kind: 'shrine-orbs' }, 1100);
        if (farm.weather === 'rainy') {
          toggleWeatherAmbiance();
          pushToast('☀️ Đã gọi thời tiết mới từ Đền cổ!');
          return;
        }
        const words = pickWords(3, null, true);
        setQuizSession({
          actionLabel: '🗿 Đền Thời Tiết Cổ Đại',
          subtitle: 'Ôn 3 từ để cầu mưa miễn phí tưới ẩm toàn bộ Nông trại!',
          words,
          onComplete: (correct) => {
            setQuizSession(null);
            triggerPlayerAction('celebrate', 720);
            playFarmSfx('water');
            spawnWorldEffect({ x: 50, y: 19, kind: 'shrine-orbs' }, 1150);
            let didLevel = false;
            let nextLvNum = farm.level;
            updateFarm((prev) => {
              const lv = addFarmXp(prev, 20 + correct * 5);
              didLevel = lv.leveledUp;
              nextLvNum = lv.level;
              return {
                ...prev,
                weather: correct >= 2 ? 'rainy' : prev.weather,
                gold: prev.gold + correct * 6,
                level: lv.level,
                xp: lv.xp,
                plots:
                  correct >= 2
                    ? prev.plots.map((p) => (p.cropId ? { ...p, watered: true } : p))
                    : prev.plots,
              };
            });
            pushToast(
              correct >= 2
                ? '🌧️ Đền cổ ban mưa! Toàn bộ vườn đã ẩm.'
                : `✨ Nhận +${correct * 6}g (cần ≥2 câu đúng để gọi mưa).`,
              'bg-[#dbeafe] border-[#0369a1] text-[#0c4a6e]'
            );
            grantXpToast(didLevel, nextLvNum);
          },
        });
      },
    });
  }, [walkAndPerform, setFacingSafe, triggerPlayerAction, spawnWorldEffect, farm.weather, farm.level, toggleWeatherAmbiance, pickWords, updateFarm, pushToast, grantXpToast]);

  // Kitchen & Forge Handlers
  const handleCookRecipe = (recipe: ArtisanRecipeDef) => {
    setKitchenModal(null);
    const words = pickWords(2, null, false);
    setQuizSession({
      actionLabel: `🍳 Nấu ${recipe.name}`,
      subtitle: 'Hoàn thành thử thách Collocation để nấu món thơm ngon!',
      mode: 'collocation',
      words,
      onComplete: (correct) => {
        setQuizSession(null);
        playFarmSfx('cook');
        triggerPlayerAction('celebrate', 650);
        const qty = correct === words.length ? 2 : 1;
        let didLevel = false;
        let nextLvNum = farm.level;
        updateFarm((prev) => {
          const nextProduce = { ...prev.produce };
          for (const it of recipe.ingredients) {
            nextProduce[it.produceId] = Math.max(0, (nextProduce[it.produceId] ?? 0) - it.count);
          }
          nextProduce[recipe.id] = (nextProduce[recipe.id] ?? 0) + qty;
          const lv = addFarmXp(prev, recipe.xpReward);
          didLevel = lv.leveledUp;
          nextLvNum = lv.level;
          return { ...prev, produce: nextProduce, level: lv.level, xp: lv.xp };
        });
        pushToast(
          `🍳 Nấu thành công x${qty} ${recipe.name}!`,
          'bg-[#fef08a] border-[#713f12] text-[#451a03]'
        );
        grantXpToast(didLevel, nextLvNum);
      },
    });
  };

  const handleConsumeDish = (recipe: ArtisanRecipeDef) => {
    const owned = farm.produce[recipe.id] ?? 0;
    if (owned <= 0) return;
    playFarmSfx('magic-buff');
    const buffDurationMs = farm.claimedBundles.includes('bundle-artisan')
      ? 10 * 60_000
      : 5 * 60_000;
    updateFarm((prev) => {
      const nextProduce = {
        ...prev.produce,
        [recipe.id]: Math.max(0, (prev.produce[recipe.id] ?? 0) - 1),
      };
      return {
        ...prev,
        produce: nextProduce,
        water: recipe.instantWater
          ? Math.min(prev.maxWater, prev.water + recipe.instantWater)
          : prev.water,
        activeBuff: recipe.buffType
          ? { type: recipe.buffType, expiresAt: Date.now() + buffDurationMs }
          : prev.activeBuff,
      };
    });
    spawnWorldEffect({
      x: playerPosRef.current.x,
      y: playerPosRef.current.y - 4,
      kind: 'sparkles',
    });
    pushToast(
      `✨ Đã thưởng thức ${recipe.name}!${
        recipe.buffType === 'double_yield'
          ? ' Bật Buff X2 Vàng & Nông sản!'
          : recipe.buffType === 'lucky_star'
          ? ' Bật Buff Sao Tím May Mắn!'
          : ` Hồi +${recipe.instantWater} Nước!`
      }`,
      'bg-[#fae8ff] border-[#9333ea] text-[#4a044e]'
    );
  };

  const handleUpgradeWateringCan = () => {
    const nextTier = WATERING_CAN_TIERS.find((t) => t.tier === farm.wateringCanTier + 1);
    if (!nextTier) return;
    playFarmSfx('levelup');
    updateFarm((prev) => {
      const nextProduce = { ...prev.produce };
      for (const it of nextTier.items) {
        nextProduce[it.produceId] = Math.max(0, (nextProduce[it.produceId] ?? 0) - it.count);
      }
      return {
        ...prev,
        gold: prev.gold - nextTier.gold,
        produce: nextProduce,
        wateringCanTier: nextTier.tier,
      };
    });
    pushToast(
      `⚒️ Đã nâng cấp lên ${nextTier.name} (${nextTier.rangeLabel})!`,
      'bg-[#dbeafe] border-[#0369a1] text-[#0c4a6e]'
    );
  };

  const handleCraftSprinkler = () => {
    if (farm.sprinklerCount >= SPRINKLER_RECIPE.maxCount) return;
    playFarmSfx('coin');
    updateFarm((prev) => ({
      ...prev,
      gold: prev.gold - SPRINKLER_RECIPE.gold,
      produce: {
        ...prev.produce,
        copper_ore: Math.max(0, (prev.produce.copper_ore ?? 0) - SPRINKLER_RECIPE.copperOre),
      },
      sprinklerCount: Math.min(SPRINKLER_RECIPE.maxCount, prev.sprinklerCount + 1),
    }));
    pushToast('💦 Đã lắp thêm 1 Vòi phun Sprinkler tự động!');
  };

  const handleToggleJunimo = () => {
    playFarmSfx('ui-click');
    updateFarm((prev) => ({ ...prev, junimoActive: !prev.junimoActive }));
  };

  const handleTogglePetFollow = () => {
    playFarmSfx('animal-dog');
    updateFarm((prev) => ({ ...prev, petFollowing: !prev.petFollowing }));
  };

  // Museum & Night Market Handlers
  const handleDonateItem = (produceId: ProduceId) => {
    if ((farm.produce[produceId] ?? 0) <= 0 || farm.donatedItems.includes(produceId)) return;
    playFarmSfx('coin');
    updateFarm((prev) => ({
      ...prev,
      produce: { ...prev.produce, [produceId]: Math.max(0, (prev.produce[produceId] ?? 0) - 1) },
      donatedItems: Array.from(new Set([...prev.donatedItems, produceId])),
    }));
    pushToast(`🏛️ Đã hiến tặng ${PRODUCE_MAP[produceId].name} cho Bảo tàng!`);
  };

  const handleClaimBundle = (bundleId: string) => {
    const bundle = MUSEUM_BUNDLES.find((b) => b.id === bundleId);
    if (!bundle || farm.claimedBundles.includes(bundleId)) return;
    playFarmSfx('levelup');
    triggerPlayerAction('celebrate', 780);
    let didLevel = false;
    let nextLvNum = farm.level;
    updateFarm((prev) => {
      const lv = addFarmXp(prev, bundle.rewardXp);
      didLevel = lv.leveledUp;
      nextLvNum = lv.level;
      return {
        ...prev,
        gold: prev.gold + bundle.rewardGold,
        level: lv.level,
        xp: lv.xp,
        maxWater: bundle.perkKind === 'max_water' ? prev.maxWater + 5 : prev.maxWater,
        water: bundle.perkKind === 'max_water' ? prev.water + 5 : prev.water,
        fertilizer: bundle.perkKind === 'buff_duration' ? prev.fertilizer + 3 : prev.fertilizer,
        fineRodUnlocked: bundle.perkKind === 'fine_rod' ? true : prev.fineRodUnlocked,
        greenhouseUnlocked: bundle.perkKind === 'greenhouse' ? true : prev.greenhouseUnlocked,
        claimedBundles: Array.from(new Set([...prev.claimedBundles, bundleId])),
      };
    });
    pushToast(
      `🎁 Hoàn thành ${bundle.title}! +${bundle.rewardGold}g · ${bundle.perkLabel}!`,
      'bg-[#fef08a] border-[#713f12] text-[#451a03]'
    );
    grantXpToast(didLevel, nextLvNum);
  };

  const handleBuyNightDeal = (deal: NightMarketDeal) => {
    if (farm.gold < deal.price) {
      playFarmSfx('error');
      return;
    }
    playFarmSfx('magic-buff');
    updateFarm((prev) => {
      if (deal.kind === 'starfruit_seed') {
        return {
          ...prev,
          gold: prev.gold - deal.price,
          seeds: { ...prev.seeds, starfruit: (prev.seeds.starfruit ?? 0) + 2 },
        };
      }
      if (deal.kind === 'fertilizer_pack') {
        return {
          ...prev,
          gold: prev.gold - deal.price,
          fertilizer: prev.fertilizer + 3,
        };
      }
      const pId = deal.produceId!;
      return {
        ...prev,
        gold: prev.gold - deal.price,
        produce: { ...prev.produce, [pId]: (prev.produce[pId] ?? 0) + 1 },
      };
    });
    pushToast(`🌙 Đã mua ${deal.label} tại Chợ Đêm!`);
  };

  const handleSummonNightMarket = () => {
    playFarmSfx('shrine');
    updateFarm((prev) => ({ ...prev, weather: 'sunset' }));
    pushToast('🌅 Trời đã chuyển Hoàng hôn — Thương nhân Chợ Đêm đã xuất hiện!');
  };

  // Dynamic proximity interactables list for the current zone
  const interactables = useMemo<InteractableTarget[]>(() => {
    const list: InteractableTarget[] = ZONE_PORTALS[zone].map((p) => ({
      id: p.id,
      x: p.x,
      y: p.y,
      radius: p.radius + 4,
      label: `[E] ${p.label}`,
      run: () => travelToZone(p.targetZone, p.spawnX, p.spawnY),
    }));

    if (zone === 'farm') {
      list.push(
        { id: 'farm-shop', x: 23, y: 24, radius: 13, label: '[E] Cửa hàng', run: openShop },
        {
          id: 'farm-kitchen',
          x: 62,
          y: 26,
          radius: 11,
          label: '[E] Xưởng Bếp',
          run: () => openKitchen('kitchen'),
        },
        { id: 'farm-home', x: 73, y: 24, radius: 12, label: '[E] Đổi thời tiết', run: toggleWeatherAmbiance },
        { id: 'farm-bin', x: 86, y: 28, radius: 10, label: '[E] Đơn hàng', run: () => openOrders('orders') },
        { id: 'farm-pond', x: 57, y: 80, radius: 13, label: '[E] Múc nước (+4)', run: handleQuickRefillQuiz }
      );
    } else if (zone === 'town') {
      list.push(
        { id: 'town-shop', x: 26, y: 29, radius: 15, label: '[E] Cửa hàng', run: openShop },
        { id: 'town-market', x: 69, y: 31, radius: 13, label: '[E] Quầy Chợ', run: openShop },
        { id: 'town-board', x: 86, y: 40, radius: 13, label: '[E] Bảng Đơn hàng', run: () => openOrders('orders') },
        { id: 'town-fountain', x: 50, y: 49, radius: 13, label: '[E] Múc nước (+4)', run: handleQuickRefillQuiz }
      );
      if (farm.weather === 'sunset') {
        list.push({
          id: 'town-traveler',
          x: 22,
          y: 66,
          radius: 13,
          label: '[E] Chợ Đêm Bí Ẩn',
          run: () => openMuseum('night-market'),
        });
      }
      TOWN_NPCS.forEach((npc) => {
        list.push({
          id: `npc-${npc.id}`,
          x: npc.x,
          y: npc.y,
          radius: 13,
          label: `[E] Nói chuyện ${npc.name}`,
          run: () => openNpcDialogue(npc),
        });
      });
    } else if (zone === 'woods') {
      list.push(
        { id: 'woods-pier', x: 57, y: 61, radius: 15, label: '[E] Câu cá', run: handleFishing },
        { id: 'woods-shrine', x: 50, y: 25, radius: 14, label: '[E] Đền Thời Tiết', run: handleShrineInteract }
      );
      WOODS_FORAGE_SPOTS.forEach((spot) => {
        if (nowMs >= (forageReadyAt[spot.id] ?? 0)) {
          list.push({
            id: spot.id,
            x: spot.x,
            y: spot.y,
            radius: 11,
            label: `[E] Hái ${spot.label}`,
            run: () => handleForage(spot),
          });
        }
      });
    } else {
      list.push(
        {
          id: 'mines-forge',
          x: 23,
          y: 28,
          radius: 14,
          label: '[E] Lò Rèn & Nâng cấp',
          run: () => openKitchen('forge'),
        },
        {
          id: 'mines-slime',
          x: 77,
          y: 56,
          radius: 15,
          label: `[E] Đánh Slime (Tầng ${farm.mineFloor})`,
          run: handleSlimeBattle,
        }
      );
      MINE_ORE_NODES.forEach((node) => {
        if (nowMs >= (oreReadyAt[node.id] ?? 0)) {
          list.push({
            id: node.id,
            x: node.x,
            y: node.y,
            radius: 11,
            label: `[E] Đào ${node.label}`,
            run: () => handleMineOre(node),
          });
        }
      });
    }
    return list;
  }, [
    zone,
    nowMs,
    forageReadyAt,
    oreReadyAt,
    farm.weather,
    farm.mineFloor,
    travelToZone,
    openShop,
    openOrders,
    openKitchen,
    openMuseum,
    toggleWeatherAmbiance,
    handleQuickRefillQuiz,
    openNpcDialogue,
    handleFishing,
    handleShrineInteract,
    handleForage,
    handleMineOre,
    handleSlimeBattle,
  ]);

  const interactablesRef = useRef<InteractableTarget[]>(interactables);
  interactablesRef.current = interactables;

  // Keyboard movement + E/Space interact + 1..6 hotbar shortcuts
  useEffect(() => {
    const moveKeys = new Set([
      'w',
      'a',
      's',
      'd',
      'arrowup',
      'arrowdown',
      'arrowleft',
      'arrowright',
    ]);
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || modalOpen) return;

      ensureBgmStarted();
      const k = e.key.toLowerCase();
      if (moveKeys.has(k)) {
        e.preventDefault();
        keysRef.current.add(k);
        waypointsRef.current = [];
        pendingActionRef.current = null;
        return;
      }
      if (k === 'e' || e.code === 'Space') {
        if (nearestInteractRef.current) {
          e.preventDefault();
          nearestInteractRef.current.run();
        }
        return;
      }
      const map: Record<string, FarmTool> = {
        '1': 'hand',
        '2': 'seed',
        '3': 'water',
        '4': 'pest',
        '5': 'fertilize',
        '6': 'decor',
      };
      if (map[e.key]) {
        playFarmSfx('ui-click');
        setTool(map[e.key]);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    const onBlur = () => keysRef.current.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [modalOpen, ensureBgmStarted]);

  // Smooth GPU-accelerated 60fps movement loop with collisions, A* waypoints & Following Pet!
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const step = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (!modalOpen) {
        const keys = keysRef.current;
        const locked = Date.now() < actionLockUntilRef.current;
        let ix = 0;
        let iy = 0;
        if (!locked) {
          if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
          if (keys.has('d') || keys.has('arrowright')) ix += 1;
          if (keys.has('w') || keys.has('arrowup')) iy -= 1;
          if (keys.has('s') || keys.has('arrowdown')) iy += 1;
        }

        const speedX = 24;
        const speedY = 39;
        let targetVx = 0;
        let targetVy = 0;
        let arrivingNow: PendingWalkAction | null = null;

        if (ix !== 0 || iy !== 0) {
          const len = Math.hypot(ix, iy);
          targetVx = (ix / len) * speedX;
          targetVy = (iy / len) * speedY;
        } else if (!locked && waypointsRef.current.length > 0) {
          const wp = waypointsRef.current[0];
          const dx = wp.x - playerPosRef.current.x;
          const dy = wp.y - playerPosRef.current.y;
          const distVisual = Math.hypot(dx, dy * 0.5625);
          const isFinal = waypointsRef.current.length === 1;
          if (distVisual < (isFinal ? 1.45 : 1.9)) {
            waypointsRef.current.shift();
            if (waypointsRef.current.length === 0 && pendingActionRef.current) {
              arrivingNow = pendingActionRef.current;
              pendingActionRef.current = null;
            }
          } else {
            const boost = pendingActionRef.current ? 1.42 : 1.1;
            const nx = dx / distVisual;
            const ny = (dy * 0.5625) / distVisual;
            targetVx = nx * speedX * boost;
            targetVy = (ny / 0.5625) * speedX * boost;
          }
        }

        const accel = targetVx !== 0 || targetVy !== 0 ? 20 : 26;
        const blend = 1 - Math.exp(-accel * dt);
        velRef.current.x += (targetVx - velRef.current.x) * blend;
        velRef.current.y += (targetVy - velRef.current.y) * blend;

        const vMag = Math.hypot(velRef.current.x, velRef.current.y * 0.5625);
        const isMoving = vMag > 0.9;

        if (isMoving) {
          const desiredX = playerPosRef.current.x + velRef.current.x * dt;
          const desiredY = playerPosRef.current.y + velRef.current.y * dt;
          const resolved = resolveSlideMove(
            zone,
            playerPosRef.current.x,
            playerPosRef.current.y,
            desiredX,
            desiredY
          );
          const movedDist = Math.hypot(
            resolved.x - playerPosRef.current.x,
            (resolved.y - playerPosRef.current.y) * 0.5625
          );
          playerPosRef.current.x = resolved.x;
          playerPosRef.current.y = resolved.y;

          if (resolved.blockedX) velRef.current.x = 0;
          if (resolved.blockedY) velRef.current.y = 0;

          if (waypointsRef.current.length > 0 && ix === 0 && iy === 0) {
            const prog = Math.hypot(
              resolved.x - lastProgressRef.current.x,
              (resolved.y - lastProgressRef.current.y) * 0.5625
            );
            if (prog > 0.08) {
              lastProgressRef.current = { x: resolved.x, y: resolved.y, stuckTime: 0 };
            } else {
              lastProgressRef.current.stuckTime += dt;
              if (lastProgressRef.current.stuckTime > 0.35) {
                waypointsRef.current = [];
                if (pendingActionRef.current) {
                  arrivingNow = pendingActionRef.current;
                  pendingActionRef.current = null;
                }
              }
            }
          }

          if (movedDist > 0.02) {
            const vx = velRef.current.x;
            const vy = velRef.current.y * 0.5625;
            if (Math.abs(vx) > Math.abs(vy) * 1.1) {
              setFacingSafe(vx < 0 ? 'left' : 'right');
            } else if (Math.abs(vy) > Math.abs(vx) * 1.05) {
              setFacingSafe(vy < 0 ? 'up' : 'down');
            }
          }
        } else {
          velRef.current.x = 0;
          velRef.current.y = 0;
        }

        const [minX, maxX, minY, maxY] = ZONE_META[zone].clamp;
        playerPosRef.current.x = Math.max(minX, Math.min(maxX, playerPosRef.current.x));
        playerPosRef.current.y = Math.max(minY, Math.min(maxY, playerPosRef.current.y));

        applyPlayerDomTransform(playerPosRef.current.x, playerPosRef.current.y);

        // Loyal Following Pet Dog smooth lerp (0 React re-renders!)
        if (petDomRef.current) {
          const offsetX = facingRef.current === 'left' ? 4.8 : -4.8;
          const ptx = playerPosRef.current.x + offsetX;
          const pty = playerPosRef.current.y + 1.8;
          const pdx = ptx - petPosRef.current.x;
          const pdy = pty - petPosRef.current.y;
          if (Math.hypot(pdx, pdy) > 1.2) {
            const pf = 1 - Math.exp(-5.2 * dt);
            petPosRef.current.x += pdx * pf;
            petPosRef.current.y += pdy * pf;
          }
          applyPetDomTransform(petPosRef.current.x, petPosRef.current.y, pdx < -0.2);
        }

        const actualMoving = Math.hypot(velRef.current.x, velRef.current.y * 0.5625) > 0.9;
        if (actualMoving !== walkingStateRef.current) {
          walkingStateRef.current = actualMoving;
          setPlayerWalking(actualMoving);
        }

        if (actualMoving) {
          stepSfxAccumRef.current += dt;
          if (stepSfxAccumRef.current >= 0.27) {
            stepSfxAccumRef.current = 0;
            playFarmSfx(zone === 'town' || zone === 'mines' ? 'step-stone' : 'step-grass');
          }
          dustAccumRef.current += dt;
          if (dustAccumRef.current >= 0.22) {
            dustAccumRef.current = 0;
            spawnDustPuff(playerPosRef.current.x, playerPosRef.current.y + 0.5);
          }
        } else {
          stepSfxAccumRef.current = 0.22;
          dustAccumRef.current = 0.16;
        }

        if (arrivingNow) {
          if (arrivingNow.faceToX !== undefined && arrivingNow.faceToY !== undefined) {
            setFacingSafe(
              directionToward(
                playerPosRef.current.x,
                playerPosRef.current.y,
                arrivingNow.faceToX,
                arrivingNow.faceToY
              )
            );
          }
          arrivingNow.onArrive();
        }

        if (actualMoving && Date.now() > portalLockRef.current && !pendingActionRef.current) {
          for (const portal of ZONE_PORTALS[zone]) {
            const d = Math.hypot(
              playerPosRef.current.x - portal.x,
              (playerPosRef.current.y - portal.y) * 0.65
            );
            if (d < portal.radius) {
              travelToZone(portal.targetZone, portal.spawnX, portal.spawnY);
              break;
            }
          }
        }

        let best: InteractableTarget | null = null;
        let bestD = Infinity;
        for (const it of interactablesRef.current) {
          const d = Math.hypot(
            playerPosRef.current.x - it.x,
            (playerPosRef.current.y - it.y) * 0.72
          );
          if (d <= it.radius && d < bestD) {
            best = it;
            bestD = d;
          }
        }
        nearestInteractRef.current = best;
        const label = best ? best.label : null;
        if (label !== nearestLabelRef.current) {
          nearestLabelRef.current = label;
          setNearbyPrompt(label);
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [zone, modalOpen, travelToZone, applyPlayerDomTransform, applyPetDomTransform, setFacingSafe, spawnDustPuff]);

  useEffect(() => {
    if (!quizSession && playerAction === 'fish') {
      setPlayerAction(null);
    }
  }, [quizSession, playerAction]);

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget && !(e.target as HTMLElement).dataset.walkable) return;
    if (!mapStageRef.current || dialogueState) return;
    const rect = mapStageRef.current.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    pendingActionRef.current = null;
    const path = findWalkPath(zone, playerPosRef.current.x, playerPosRef.current.y, rawX, rawY);
    waypointsRef.current = path;
    lastProgressRef.current = { x: playerPosRef.current.x, y: playerPosRef.current.y, stuckTime: 0 };
    const finalDest = path[path.length - 1] ?? { x: rawX, y: rawY };
    const key = ++markerKeyRef.current;
    setWalkMarker({ x: finalDest.x, y: finalDest.y, key });
    window.setTimeout(() => {
      setWalkMarker((prev) => (prev && prev.key === key ? null : prev));
    }, 650);
  };

  const handleDecorSlotClick = (slotId: string) => {
    const current = farm.placedDecors[slotId];
    if (tool === 'decor' && selectedDecor) {
      const owned = farm.ownedDecors[selectedDecor] ?? 0;
      if (owned <= 0) {
        playFarmSfx('error');
        pushToast('Bạn không còn món này trong kho!');
        return;
      }
      triggerPlayerAction('plant', 420);
      playFarmSfx('plant');
      updateFarm((prev) => {
        const nextOwned = { ...prev.ownedDecors };
        if (current) nextOwned[current] = (nextOwned[current] ?? 0) + 1;
        nextOwned[selectedDecor] = Math.max(0, (nextOwned[selectedDecor] ?? 0) - 1);
        return {
          ...prev,
          ownedDecors: nextOwned,
          placedDecors: { ...prev.placedDecors, [slotId]: selectedDecor },
        };
      });
      pushToast(`🏡 Đã đặt ${DECOR_MAP[selectedDecor].name}!`);
      return;
    }

    if (current) {
      if (tool === 'decor') {
        updateFarm((prev) => {
          const nextPlaced = { ...prev.placedDecors };
          delete nextPlaced[slotId];
          return {
            ...prev,
            ownedDecors: { ...prev.ownedDecors, [current]: (prev.ownedDecors[current] ?? 0) + 1 },
            placedDecors: nextPlaced,
          };
        });
        pushToast(`Đã cất ${DECOR_MAP[current].name} vào kho.`);
      } else {
        pushToast(`✨ ${DECOR_MAP[current].name} (chọn [6] Trang trí để đổi)`);
      }
    } else {
      setTool('decor');
      playFarmSfx('ui-click');
      pushToast('Chọn đồ trang trí bên dưới rồi bấm vào ô sáng để đặt!');
    }
  };

  const handleBuySeed = (cropId: CropId) => {
    const def = CROP_MAP[cropId];
    if (farm.gold < def.seedPrice) {
      playFarmSfx('error');
      return;
    }
    playFarmSfx('coin');
    updateFarm((prev) => ({
      ...prev,
      gold: prev.gold - def.seedPrice,
      seeds: { ...prev.seeds, [cropId]: (prev.seeds[cropId] ?? 0) + 1 },
    }));
    setSelectedSeed(cropId);
    pushToast(`🌱 Đã mua 1 hạt ${def.name}`);
  };

  const handleBuyAnimal = (animalId: AnimalId) => {
    const def = ANIMAL_MAP[animalId];
    if (farm.gold < def.price || farm.animals.length >= 8) {
      playFarmSfx('error');
      return;
    }
    playFarmSfx('coin');
    const newAnimal: FarmAnimal = {
      id: `animal-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: animalId,
      name:
        animalId === 'chicken'
          ? 'Gà Bông'
          : animalId === 'cow'
          ? 'Bò Sữa'
          : animalId === 'sheep'
          ? 'Cừu Mây'
          : 'Cún Vàng',
      readyAt: Date.now() + (def.cooldownSec || 45) * 1000,
      hungry: false,
    };
    updateFarm((prev) => ({
      ...prev,
      gold: prev.gold - def.price,
      animals: [...prev.animals, newAnimal],
    }));
    pushToast(`🎉 Đã đón ${def.name} về đồng cỏ!`);
  };

  const handleBuyDecor = (decorId: DecorId) => {
    const def = DECOR_MAP[decorId];
    if (farm.gold < def.price) {
      playFarmSfx('error');
      return;
    }
    playFarmSfx('coin');
    updateFarm((prev) => ({
      ...prev,
      gold: prev.gold - def.price,
      ownedDecors: { ...prev.ownedDecors, [decorId]: (prev.ownedDecors[decorId] ?? 0) + 1 },
    }));
    setSelectedDecor(decorId);
    pushToast(`🏡 Đã mua ${def.name}! Chọn [6] Trang trí để đặt.`);
  };

  const handleBuySupply = (supply: 'water' | 'fertilizer' | 'rain') => {
    if (supply === 'water') {
      if (farm.gold < SUPPLY_PRICES.waterRefill) {
        playFarmSfx('error');
        return;
      }
      playFarmSfx('water');
      updateFarm((prev) => ({
        ...prev,
        gold: prev.gold - SUPPLY_PRICES.waterRefill,
        water: Math.min(prev.maxWater, prev.water + 5),
      }));
      pushToast('💧 Đã nạp thêm +5 Nước!');
    } else if (supply === 'fertilizer') {
      if (farm.gold < SUPPLY_PRICES.fertilizer) {
        playFarmSfx('error');
        return;
      }
      playFarmSfx('coin');
      updateFarm((prev) => ({
        ...prev,
        gold: prev.gold - SUPPLY_PRICES.fertilizer,
        fertilizer: prev.fertilizer + 1,
      }));
      pushToast('✨ +1 Phân bón!');
    } else {
      if (farm.gold < SUPPLY_PRICES.rainTotem) {
        playFarmSfx('error');
        return;
      }
      playFarmSfx('water');
      updateFarm((prev) => ({
        ...prev,
        gold: prev.gold - SUPPLY_PRICES.rainTotem,
        weather: 'rainy',
        plots: prev.plots.map((p) => (p.cropId ? { ...p, watered: true } : p)),
      }));
      pushToast(
        '🌧️ Mưa đã rơi! Toàn bộ cây được tưới ẩm.',
        'bg-[#dbeafe] border-[#0369a1] text-[#0c4a6e]'
      );
    }
  };

  const handleFulfillOrder = (orderId: string) => {
    const order = farm.dailyOrders.find((o) => o.id === orderId);
    if (!order || order.completed) return;
    playFarmSfx('levelup');
    triggerPlayerAction('celebrate', 740);
    const goldGain = order.rewardGold * (hasDoubleBuff ? 2 : 1);
    let didLevel = false;
    let nextLvNum = farm.level;
    updateFarm((prev) => {
      const nextProduce = { ...prev.produce };
      for (const it of order.items) {
        nextProduce[it.produceId] = Math.max(0, (nextProduce[it.produceId] ?? 0) - it.count);
      }
      const lv = addFarmXp(prev, order.rewardXp * (hasDoubleBuff ? 2 : 1));
      didLevel = lv.leveledUp;
      nextLvNum = lv.level;
      return {
        ...prev,
        gold: prev.gold + goldGain,
        level: lv.level,
        xp: lv.xp,
        fertilizer: prev.fertilizer + (order.rewardFertilizer ?? 0),
        produce: nextProduce,
        dailyOrders: prev.dailyOrders.map((o) =>
          o.id === orderId ? { ...o, completed: true } : o
        ),
      };
    });
    pushToast(
      `🚚 Giao đơn thành công! +${goldGain}g`,
      'bg-[#dcfce7] border-[#15803d] text-[#14532d]'
    );
    grantXpToast(didLevel, nextLvNum);
  };

  const handleSellProduce = (produceId: ProduceId, qty: number) => {
    const def = PRODUCE_MAP[produceId];
    const unitPrice = getSeasonalPrice(produceId, def.sellPrice, farm.season, farm.greenhouseUnlocked);
    const earned = unitPrice * qty * (hasDoubleBuff ? 2 : 1);
    playFarmSfx('coin');
    updateFarm((prev) => ({
      ...prev,
      gold: prev.gold + earned,
      produce: {
        ...prev.produce,
        [produceId]: Math.max(0, (prev.produce[produceId] ?? 0) - qty),
      },
    }));
    pushToast(`🪙 Đã bán x${qty} ${def.name} (+${earned}g)!`);
  };

  const xpNeed = xpForLevel(farm.level);
  const xpPct = Math.min(100, Math.round((farm.xp / xpNeed) * 100));
  const ownedDecorList = FARM_DECORS.filter((d) => (farm.ownedDecors[d.id] ?? 0) > 0);
  const topicOptions = allTopics.filter((t) => !t.isCustom);
  const seasonMeta = SEASON_MAP[farm.season];
  const isOutdoor = zone !== 'mines';

  return (
    <div
      ref={farmShellRef}
      style={
        isFullscreen
          ? {
              paddingTop: 'max(6px, env(safe-area-inset-top))',
              paddingBottom: 'max(6px, env(safe-area-inset-bottom))',
              paddingLeft: 'max(6px, env(safe-area-inset-left))',
              paddingRight: 'max(6px, env(safe-area-inset-right))',
            }
          : undefined
      }
      className={
        isFullscreen
          ? 'farm-game-shell fixed inset-0 z-[120] h-[100dvh] w-screen bg-[#1a0f07] flex flex-col gap-1.5 overflow-hidden'
          : 'farm-game-shell fixed inset-0 z-40 h-[100dvh] w-screen bg-[#1a0f07] p-1.5 flex flex-col gap-1.5 overflow-hidden lg:static lg:z-auto lg:w-full lg:bg-transparent lg:p-0 lg:h-[calc(100dvh-16px)]'
      }
      onPointerDown={ensureBgmStarted}
    >
      {/* Slim Single-Row Stardew Valley Wooden Top HUD (never wraps on mobile!) */}
      <div className="shrink-0 sdv-wood-panel rounded-xl px-2 py-1 text-[#fef3c7]">
        <div className="flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap">
          {/* Left: Exit + Compact Level + 4 Zone Tabs */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleExitFarm}
              title="Quay lại NewEL"
              className={`${
                isFullscreen ? 'inline-flex' : 'inline-flex lg:hidden'
              } h-7 px-2 rounded-md bg-[#3f200b] hover:bg-[#562c0f] border border-[#facc15]/45 text-[#fde68a] items-center gap-1 text-[11px] font-bold cursor-pointer shrink-0`}
            >
              <span>←</span>
              <span className="hidden sm:inline">Thoát</span>
            </button>
            <div
              title={`${getFarmerTitle(farm.level)} · ${farm.xp}/${xpNeed} XP`}
              className="h-7 px-1.5 rounded bg-[#47250e] border border-[#facc15] inline-flex items-center gap-1.5 shrink-0"
            >
              <span className="text-[11px] font-bold font-mono text-[#fef08a] leading-none">
                LV{farm.level}
              </span>
              <div className="w-9 h-1.5 rounded-sm bg-[#2d1607] border border-[#b67332]/50 overflow-hidden">
                <div
                  className="h-full bg-[#4ade80] transition-all duration-300"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>

            {(
              [
                {
                  id: 'farm',
                  label: 'Nông trại',
                  shortLabel: 'Trại',
                  icon: '🏡',
                  badge: farm.plots.filter((p) => p.cropId && p.stage >= p.maxStage).length,
                },
                {
                  id: 'town',
                  label: 'Thị trấn',
                  shortLabel: 'Thị trấn',
                  icon: '🏘️',
                  badge: readyNpcCount,
                },
                {
                  id: 'woods',
                  label: 'Rừng',
                  shortLabel: 'Rừng',
                  icon: '🌲',
                  badge: readyForageCount,
                },
                {
                  id: 'mines',
                  label: `Mỏ T${farm.mineFloor}`,
                  shortLabel: `Mỏ T${farm.mineFloor}`,
                  icon: '⛏️',
                  badge: readyOreCount,
                },
              ] as const
            ).map((z) => {
              const active = zone === z.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => travelToZone(z.id)}
                  className={`h-7 px-2 rounded-md inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer transition-all ${
                    active
                      ? 'sdv-slot-active text-[#361d0b]'
                      : 'bg-[#562c0f] hover:bg-[#3f200b] text-[#fef3c7] border border-[#facc15]/30'
                  }`}
                >
                  <span>{z.icon}</span>
                  {z.id === 'farm' ? (
                    <>
                      <span className="hidden xl:inline">{z.label}</span>
                      <span className="xl:hidden">{z.shortLabel}</span>
                    </>
                  ) : (
                    <span>{z.label}</span>
                  )}
                  {z.badge > 0 && (
                    <span className="px-1 rounded-full bg-[#22c55e] text-[#052e16] text-[10px] font-mono leading-tight">
                      {z.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Middle: Resources, Season, Weather & Audio */}
          <div className="flex items-center gap-1 text-[11px] font-mono font-bold shrink-0">
            <span className="h-7 px-1.5 inline-flex items-center rounded bg-[#3f200b] border border-[#facc15]/70 text-[#fde047]">
              🪙{farm.gold}g
            </span>
            <span className="h-7 px-1.5 inline-flex items-center rounded bg-[#3f200b] border border-[#38bdf8]/70 text-[#7dd3fc]">
              💧{farm.water}/{farm.maxWater}
            </span>
            <span className="h-7 px-1.5 inline-flex items-center rounded bg-[#3f200b] border border-[#c084fc]/70 text-[#e9d5ff]">
              ✨{farm.fertilizer}
            </span>
            {activeBuff && (
              <span className="h-7 px-1.5 inline-flex items-center rounded bg-[#7e22ce] border border-[#f0abfc] text-[#fae8ff] animate-pulse">
                {activeBuff.type === 'double_yield' ? '⚡ X2' : '🍀 Sao Tím'} ·{' '}
                {formatMmSs(activeBuff.expiresAt - nowMs)}
              </span>
            )}
            <button
              type="button"
              onClick={cycleSeason}
              title={seasonMeta.description}
              className="h-7 px-1.5 rounded bg-[#562c0f] hover:bg-[#3f200b] border border-[#fef3c7]/35 cursor-pointer"
            >
              {seasonMeta.icon} {seasonMeta.label.replace('Mùa ', '')}
            </button>
            <button
              type="button"
              onClick={toggleWeatherAmbiance}
              className="h-7 px-1.5 rounded bg-[#562c0f] hover:bg-[#3f200b] border border-[#fef3c7]/35 cursor-pointer"
            >
              {farm.weather === 'rainy'
                ? '🌧️ Mưa'
                : farm.weather === 'sunset'
                ? '🌅 Chiều'
                : '☀️ Nắng'}
            </button>
            <button
              type="button"
              onClick={handleToggleBgm}
              aria-label="Nhạc nền"
              className={`h-7 px-1.5 rounded border cursor-pointer transition-colors ${
                bgmEnabled
                  ? 'bg-[#15803d] hover:bg-[#166534] border-[#86efac] text-[#dcfce7]'
                  : 'bg-[#3f200b] hover:bg-[#562c0f] border-[#fef3c7]/25 text-[#fef3c7]/55'
              }`}
            >
              {bgmEnabled ? '🎵' : '🔇'}
            </button>
            <button
              type="button"
              onClick={handleToggleSfx}
              aria-label="Hiệu ứng âm thanh"
              className={`h-7 px-1.5 rounded border cursor-pointer transition-colors ${
                sfxEnabled
                  ? 'bg-[#b45309] hover:bg-[#92400e] border-[#fde047] text-[#fef3c7]'
                  : 'bg-[#3f200b] hover:bg-[#562c0f] border-[#fef3c7]/25 text-[#fef3c7]/55'
              }`}
            >
              {sfxEnabled ? '🔊' : '🔈'}
            </button>
          </div>

          {/* Right: Modals + Touchpad & Fullscreen toggles */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={openShop}
              className="h-7 px-1.5 rounded-md bg-[#facc15] hover:bg-[#eab308] text-[#451a03] border border-[#713f12] text-[11px] font-bold cursor-pointer"
            >
              🏪 Shop
            </button>
            <button
              type="button"
              onClick={() => openKitchen('kitchen')}
              title="Xưởng Bếp & Lò Rèn"
              className="h-7 px-1.5 rounded-md bg-[#fda4af] hover:bg-[#fb7185] text-[#4c0519] border border-[#881337] text-[11px] font-bold cursor-pointer"
            >
              🍳 Bếp
            </button>
            <button
              type="button"
              onClick={() => openMuseum('museum')}
              className="h-7 px-1.5 rounded-md bg-[#c4b5fd] hover:bg-[#a78bfa] text-[#2e1065] border border-[#4c1d95] text-[11px] font-bold cursor-pointer"
            >
              🏛️ Bảo tàng
            </button>
            <button
              type="button"
              onClick={() => openOrders('orders')}
              className="h-7 px-1.5 rounded-md bg-[#fb923c] hover:bg-[#f97316] text-[#431407] border border-[#7c2d12] text-[11px] font-bold cursor-pointer"
            >
              🚚 Đơn
              {readyOrderCount > 0 && (
                <span className="ml-1 px-1 rounded-full bg-[#dc2626] text-white text-[10px] font-mono">
                  {readyOrderCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => openOrders('barn')}
              className="h-7 px-1.5 rounded-md bg-[#fae8be] hover:bg-[#fde68a] text-[#361d0b] border border-[#6b3818] text-[11px] font-bold cursor-pointer"
            >
              🎒 Kho
            </button>
            <button
              type="button"
              onClick={() => setShowTouchPad((v) => !v)}
              title="Bật/tắt phím di chuyển cảm ứng"
              aria-label="Bật/tắt phím di chuyển cảm ứng"
              className={`h-7 px-1.5 rounded-md border text-[11px] font-bold cursor-pointer transition-colors ${
                showTouchPad
                  ? 'bg-[#b45309] border-[#fde047] text-[#fef3c7]'
                  : 'bg-[#3f200b] hover:bg-[#562c0f] border-[#fef3c7]/30 text-[#fef3c7]/75'
              }`}
            >
              🕹️
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Thu nhỏ màn hình' : 'Toàn màn hình'}
              aria-label={isFullscreen ? 'Thu nhỏ màn hình' : 'Toàn màn hình'}
              className={`h-7 px-2 rounded-md border text-[11px] font-bold cursor-pointer transition-colors ${
                isFullscreen
                  ? 'bg-[#dc2626] hover:bg-[#b91c1c] border-[#fecaca] text-white'
                  : 'bg-[#22c55e] hover:bg-[#16a34a] border-[#bbf7d0] text-[#052e16]'
              }`}
            >
              {isFullscreen ? '✕' : '⛶'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace: Mobile Portrait (Stack) / Landscape & Desktop (Map Left + Dock Right) */}
      <div className="flex-1 min-h-0 flex flex-col landscape:flex-row lg:flex-row items-stretch gap-1.5 lg:gap-2">
        <div className="shrink-0 landscape:flex-1 lg:flex-1 min-w-0 min-h-0 flex items-center justify-center">
          {/* Playable 4-Zone Top-Down Stardew Valley RPG Canvas (strict stacking isolation!) */}
          <div
            className="sdv-wood-frame relative isolate w-full rounded-xl overflow-hidden bg-[#2b4d1b] select-none"
            style={{ maxWidth: 'min(100%, calc((100dvh - 76px) * 16 / 9))' }}
          >
            <div
              ref={mapStageRef}
              onClick={handleStageClick}
              data-walkable="true"
              className="relative w-full aspect-[16/9] cursor-pointer"
            >
            {/* All 4 zone backgrounds stay pre-mounted for 0ms instant switching! */}
            {(['farm', 'town', 'woods', 'mines'] as FarmZoneId[]).map((zId) => (
              <img
                key={zId}
                src={ZONE_META[zId].bg}
                alt={ZONE_META[zId].name}
                draggable={false}
                decoding="sync"
                data-walkable={zone === zId ? 'true' : undefined}
                className={`absolute inset-0 w-full h-full object-cover pixel-art ${
                  zone === zId ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              />
            ))}

            {/* Floating Action Toasts */}
            <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-[255] flex flex-col items-center gap-1.5">
              {toasts.map((t) => (
                <div
                  key={t.id}
                  className={`farm-pop px-3.5 py-1.5 rounded-md border-2 text-xs font-bold shadow-lg whitespace-nowrap ${t.color}`}
                >
                  {t.text}
                </div>
              ))}
            </div>

            {/* Seasonal Atmosphere Tint & Particles (outdoor zones) */}
            {isOutdoor && (
              <div
                className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${seasonMeta.tintClass} z-[8]`}
              />
            )}
            {isOutdoor && farm.season !== 'summer' && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden z-[228]">
                {[8, 22, 37, 51, 64, 77, 89, 15].map((leftPct, i) => (
                  <span
                    key={i}
                    style={
                      {
                        left: `${leftPct}%`,
                        top: `${-(i * 9) % 20}%`,
                        '--fall-dur': `${6 + (i % 4) * 1.4}s`,
                        animationDelay: `${i * 0.7}s`,
                      } as React.CSSProperties
                    }
                    className={
                      farm.season === 'spring'
                        ? 'farm-petal-fall absolute w-2.5 h-2 rounded-full bg-[#fbcfe8] border border-[#f472b6]/60'
                        : farm.season === 'autumn'
                        ? 'farm-petal-fall absolute w-2.5 h-2 rounded-sm bg-[#fb923c] border border-[#9a3412]/50'
                        : 'farm-snow-fall absolute w-2 h-2 rounded-full bg-white shadow-[0_0_4px_#fff]'
                    }
                  />
                ))}
              </div>
            )}

            {/* Weather Overlay */}
            {isOutdoor && farm.weather === 'rainy' && (
              <>
                <div className="pointer-events-none absolute inset-0 bg-[#1e3a5f]/35 z-10" />
                <div className="pointer-events-none absolute inset-0 farm-rain opacity-65 z-[230]" />
              </>
            )}
            {isOutdoor && farm.weather === 'sunset' && (
              <>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#7c2d12]/35 via-[#f97316]/18 to-[#431407]/22 z-10" />
                <div className="pointer-events-none absolute inset-0 z-[230]">
                  {[
                    ['22%', '30%', '0s'],
                    ['42%', '56%', '1.1s'],
                    ['66%', '42%', '2.2s'],
                    ['78%', '64%', '0.6s'],
                    ['58%', '82%', '1.7s'],
                    ['32%', '74%', '2.8s'],
                  ].map(([l, t, delay], idx) => (
                    <span
                      key={idx}
                      style={{ left: l, top: t, animationDelay: delay }}
                      className="farm-firefly absolute w-2 h-2 rounded-full bg-[#fef08a] shadow-[0_0_8px_#fde047]"
                    />
                  ))}
                </div>
              </>
            )}

            {/* Direct DOM Footstep Dust Layer (0 React re-renders!) */}
            <div ref={dustLayerRef} className="pointer-events-none absolute inset-0 z-[95]" />

            {/* Click-to-Walk Target Ripple */}
            {walkMarker && (
              <span
                key={walkMarker.key}
                style={{ left: `${walkMarker.x}%`, top: `${walkMarker.y}%` }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-[96] w-7 h-4 rounded-full border-2 border-[#fde047] bg-[#fef08a]/30 animate-ping"
              />
            )}

            {/* Glowing Zone Travel Portals */}
            {ZONE_PORTALS[zone].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  travelToZone(p.targetZone, p.spawnX, p.spawnY);
                }}
                style={{ left: `${Math.min(90, Math.max(10, p.x))}%`, top: `${p.y}%` }}
                className="farm-portal-pulse absolute z-[220] px-2.5 py-1 rounded-full bg-[#47250e]/90 border-2 border-[#fde047] text-[#fef08a] text-[10px] sm:text-xs font-bold whitespace-nowrap cursor-pointer hover:bg-[#713f12]"
                title={`Đi tới ${p.label}`}
              >
                {p.arrow} {p.label}
              </button>
            ))}

            {/* ================= ZONE 1: FARM ================= */}
            {zone === 'farm' && (
              <>
                <button
                  type="button"
                  onClick={openShop}
                  style={{ left: '14%', top: '9%', width: '19%', height: '23%' }}
                  className="group absolute z-20 rounded-xl cursor-pointer transition-all hover:bg-[#facc15]/15 hover:ring-2 hover:ring-[#fde047]"
                  title="Cửa hàng"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#47250e]/95 border border-[#facc15] text-[10px] font-bold text-[#fef3c7] whitespace-nowrap shadow">
                    🏪 Cửa hàng
                  </span>
                </button>

                {/* Kitchen Shed Hotspot */}
                <button
                  type="button"
                  onClick={() => openKitchen('kitchen')}
                  style={{ left: '58.5%', top: '18%', width: '7.5%', height: '16%' }}
                  className="group absolute z-25 rounded-lg cursor-pointer transition-all hover:bg-[#fb7185]/20 hover:ring-2 hover:ring-[#fda4af]"
                  title="Xưởng Bếp & Lò Rèn"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-4 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-[#881337]/95 border border-[#fda4af] text-[9px] font-bold text-white whitespace-nowrap shadow">
                    🍳 Bếp
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleWeatherAmbiance}
                  style={{ left: '66%', top: '10%', width: '14.5%', height: '25%' }}
                  className="group absolute z-20 rounded-xl cursor-pointer transition-all hover:bg-[#fde68a]/15 hover:ring-2 hover:ring-[#fde047]"
                  title="Nhà gỗ — bấm để đổi Nắng / Hoàng hôn / Mưa"
                >
                  <div className="farm-smoke pointer-events-none absolute top-[6%] right-[13%] w-3 h-3 rounded-sm bg-white/75" />
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#47250e]/95 border border-[#facc15] text-[10px] font-bold text-[#fef3c7] whitespace-nowrap shadow">
                    🏠 Đổi thời tiết
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => openOrders('orders')}
                  style={{ left: '83.5%', top: '22%', width: '6.5%', height: '10%' }}
                  className="group absolute z-20 rounded-lg cursor-pointer transition-all hover:bg-[#fb923c]/20 hover:ring-2 hover:ring-[#fde047]"
                  title="Thùng giao hàng"
                >
                  {readyOrderCount > 0 && (
                    <span className="farm-float absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-[#dc2626] border border-white text-[9px] font-bold text-white whitespace-nowrap shadow">
                      Giao ({readyOrderCount})!
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleQuickRefillQuiz}
                  style={{ left: '49.5%', top: '76%', width: '16%', height: '20%' }}
                  className="group absolute z-20 rounded-full cursor-pointer transition-all hover:bg-[#38bdf8]/15 hover:ring-2 hover:ring-[#7dd3fc]"
                  title="Ao cá — múc +4 Nước"
                />

                {DECOR_ANCHORS.map((anchor) => {
                  const placed = farm.placedDecors[anchor.id];
                  const showPlaceholder = tool === 'decor' && !placed;
                  return (
                    <button
                      key={anchor.id}
                      type="button"
                      onClick={() => handleDecorSlotClick(anchor.id)}
                      style={{ left: anchor.left, top: anchor.top }}
                      title={placed ? DECOR_MAP[placed].name : `${anchor.label}`}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center cursor-pointer transition-all ${
                        placed
                          ? 'hover:scale-105'
                          : showPlaceholder
                          ? 'w-12 h-12 rounded-lg bg-[#fef08a]/35 border-2 border-dashed border-[#fde047] animate-pulse'
                          : 'w-10 h-10 opacity-0 hover:opacity-100 rounded-lg border-2 border-dashed border-[#fde047]/80 bg-[#fef08a]/20'
                      }`}
                    >
                      {placed ? (
                        <div className="relative">
                          {placed === 'lantern' && farm.weather === 'sunset' && (
                            <div className="pointer-events-none absolute inset-0 -m-3 rounded-full bg-[#fde047]/35 blur-md" />
                          )}
                          <DecorSprite
                            decorId={placed}
                            className={
                              placed === 'windmill' || placed === 'apple_tree' || placed === 'gazebo'
                                ? 'w-16 h-16 lg:w-20 lg:h-20'
                                : 'w-11 h-11 lg:w-14 lg:h-14'
                            }
                          />
                        </div>
                      ) : (
                        <span className="text-[11px] font-bold text-[#451a03] bg-[#fef08a] px-1 rounded">
                          +
                        </span>
                      )}
                    </button>
                  );
                })}

                {/* Greenhouse unlocked badge */}
                {farm.greenhouseUnlocked && (
                  <div
                    style={{ left: '13.2%', top: '44%' }}
                    className="pointer-events-none absolute z-30 px-2 py-0.5 rounded-full bg-[#14532d]/90 border border-[#86efac] text-[#dcfce7] text-[9px] font-bold shadow"
                  >
                    🌿 Nhà Kính Pha Lê (Miễn sâu · +15% giá)
                  </div>
                )}

                {/* 4x4 Crop Field */}
                <div
                  style={{ left: '13.2%', top: '49.2%', width: '34.0%', height: '32.2%' }}
                  className="absolute z-20 grid grid-cols-4 grid-rows-4 gap-[3px] sm:gap-1"
                >
                  {farm.plots.map((plot) => {
                    const isRipe = Boolean(plot.cropId && plot.stage >= plot.maxStage);
                    const crop = plot.cropId ? CROP_MAP[plot.cropId] : null;
                    const unlockPrice = PLOT_UNLOCK_PRICES[plot.index] ?? 150;

                    if (!plot.unlocked) {
                      return (
                        <button
                          key={plot.index}
                          type="button"
                          onClick={() => handlePlotClick(plot)}
                          title={`Khai hoang (${unlockPrice}g)`}
                          className="sdv-soil-locked relative rounded-[4px] flex flex-col items-center justify-center cursor-pointer transition-colors"
                        >
                          <span className="text-[9px] sm:text-[10px] font-mono font-bold text-[#fef3c7] bg-[#47250e]/80 px-1 rounded leading-tight">
                            🔒{unlockPrice}g
                          </span>
                        </button>
                      );
                    }

                    return (
                      <button
                        key={plot.index}
                        type="button"
                        onClick={() => handlePlotClick(plot)}
                        title={
                          crop
                            ? `${crop.name} (${plot.stage}/${plot.maxStage})${plot.hasPest ? ' — Có sâu!' : ''}`
                            : 'Ô đất trống'
                        }
                        className={`relative rounded-[4px] flex items-center justify-center cursor-pointer transition-transform active:scale-95 ${
                          plot.watered || coveredPlots.has(plot.index)
                            ? 'sdv-soil-wet'
                            : 'sdv-soil-dry'
                        } ${isRipe ? 'ring-2 ring-[#fde047] z-10' : ''}`}
                      >
                        {crop && (
                          <>
                            <div className={isRipe ? 'farm-float -mt-2' : ''}>
                              <CropSprite
                                cropId={crop.id}
                                stage={plot.stage}
                                className="w-[84%] h-[84%] max-w-[54px] max-h-[54px]"
                              />
                            </div>
                            {isRipe && (
                              <span className="absolute -top-2 -right-1 px-1 rounded bg-[#facc15] border border-[#713f12] text-[8px] font-bold text-[#451a03] shadow">
                                Thu!
                              </span>
                            )}
                            {plot.hasPest && (
                              <div className="absolute -top-1.5 -left-1.5 farm-float">
                                <PestSprite className="w-5 h-5" />
                              </div>
                            )}
                            {!isRipe && !plot.hasPest && (
                              <span className="absolute bottom-0 right-0.5 text-[8px] font-mono font-bold text-[#fef3c7] drop-shadow-[0_1px_1px_#000]">
                                {plot.stage}/{plot.maxStage}
                                {!plot.watered && !coveredPlots.has(plot.index) ? '💧' : ''}
                              </span>
                            )}
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Quadrant Sprinklers */}
                {SPRINKLER_POSITIONS.slice(0, farm.sprinklerCount).map((sp, i) => (
                  <div
                    key={i}
                    style={{ left: sp.left, top: sp.top }}
                    title="Vòi phun Sprinkler tự động tưới 4 ô"
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-30"
                  >
                    <SprinklerSprite className="w-6 h-6 sm:w-7 sm:h-7" />
                  </div>
                ))}

                {/* Junimo Auto-Harvest Spirit */}
                {showJunimo && (
                  <div
                    style={{ left: '30.5%', top: '48%' }}
                    title="Tinh linh Junimo (Tự gặt hộ mỗi 22s)"
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-[150] farm-float flex flex-col items-center"
                  >
                    <JunimoSprite className="w-8 h-8 sm:w-10 sm:h-10" />
                  </div>
                )}

                {farm.animals.map((animal) => {
                  const def = ANIMAL_MAP[animal.type];
                  const coord = animalCoords[animal.id] ?? { x: 68, y: 56, flip: false };
                  const isReady = Boolean(def.produceId && nowMs >= animal.readyAt);
                  const isBouncing = bouncingAnimalId === animal.id;
                  return (
                    <button
                      key={animal.id}
                      type="button"
                      onClick={() => handleAnimalClick(animal)}
                      style={{
                        left: `${coord.x}%`,
                        top: `${coord.y}%`,
                        zIndex: 100 + Math.round(coord.y),
                        transition: 'left 3.2s linear, top 3.2s linear',
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer flex flex-col items-center group"
                      title={`${animal.name} (${def.name})`}
                    >
                      {isReady && def.produceId && (
                        <div className="farm-float mb-0.5 p-0.5 rounded bg-[#fff8e1] border-2 border-[#47250e] shadow-md">
                          <ProduceIcon produceId={def.produceId} className="w-4 h-4 sm:w-5 sm:h-5" />
                        </div>
                      )}
                      <div className={isBouncing ? 'farm-action-hop' : ''}>
                        <div
                          style={{ transform: coord.flip ? 'scaleX(-1)' : 'scaleX(1)' }}
                          className="transition-transform group-hover:scale-110"
                        >
                          <AnimalSprite type={animal.type} className="w-9 h-9 sm:w-12 sm:h-12" />
                        </div>
                      </div>
                      <div className="w-7 h-1.5 -mt-1 rounded-full bg-black/25 blur-[1px]" />
                    </button>
                  );
                })}
              </>
            )}

            {/* ================= ZONE 2: TOWN ================= */}
            {zone === 'town' && (
              <>
                <button
                  type="button"
                  onClick={openShop}
                  style={{ left: '12.5%', top: '0%', width: '27.5%', height: '34%' }}
                  className="group absolute z-20 rounded-xl cursor-pointer transition-all hover:bg-[#facc15]/15 hover:ring-2 hover:ring-[#fde047]"
                  title="Tiệm Tạp Hóa"
                >
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#47250e]/95 border border-[#facc15] text-[10px] font-bold text-[#fef3c7] whitespace-nowrap shadow">
                    🏪 Tiệm Tạp Hóa
                  </span>
                </button>

                <button
                  type="button"
                  onClick={openShop}
                  style={{ left: '58.5%', top: '8%', width: '21%', height: '29%' }}
                  className="group absolute z-20 rounded-xl cursor-pointer transition-all hover:bg-[#fb923c]/15 hover:ring-2 hover:ring-[#fde047]"
                  title="Quầy Chợ"
                />

                <button
                  type="button"
                  onClick={() => openOrders('orders')}
                  style={{ left: '81.5%', top: '28%', width: '10.5%', height: '16%' }}
                  className="group absolute z-20 rounded-lg cursor-pointer transition-all hover:bg-[#fde047]/20 hover:ring-2 hover:ring-[#fde047]"
                  title="Bảng Đơn Hàng"
                >
                  <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#47250e]/95 border border-[#facc15] text-[10px] font-bold text-[#fef3c7] whitespace-nowrap shadow">
                    📋 Đơn hàng
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleQuickRefillQuiz}
                  style={{ left: '41%', top: '36%', width: '18%', height: '27%' }}
                  className="group absolute z-20 rounded-full cursor-pointer transition-all hover:bg-[#38bdf8]/15 hover:ring-2 hover:ring-[#7dd3fc]"
                  title="Đài phun nước — múc +4 Nước"
                />

                {/* Traveling Night Market Merchant (visible during sunset!) */}
                {farm.weather === 'sunset' && (
                  <button
                    type="button"
                    onClick={() => openMuseum('night-market')}
                    style={{ left: '22%', top: '66%', zIndex: 166 }}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer flex flex-col items-center"
                    title="Thương Nhân Chợ Đêm Bí Ẩn"
                  >
                    <span className="farm-float mb-0.5 px-2 py-0.5 rounded-full bg-[#4c1d95] border-2 border-[#fde047] text-[#fef08a] text-[10px] font-bold whitespace-nowrap shadow">
                      🌙 Chợ Đêm!
                    </span>
                    <div className="farm-npc-idle transition-transform group-hover:scale-110">
                      <NpcSprite npcId="traveler" className="w-12 h-12 sm:w-14 sm:h-14" />
                    </div>
                  </button>
                )}

                {TOWN_NPCS.map((npc) => {
                  const ready = nowMs >= (npcReadyAt[npc.id] ?? 0);
                  const secLeft = Math.max(
                    1,
                    Math.ceil(((npcReadyAt[npc.id] ?? 0) - nowMs) / 1000)
                  );
                  const isTalking = dialogueState?.npc.id === npc.id;
                  const bubbleText = npcSpeech?.npcId === npc.id ? npcSpeech.text : null;
                  return (
                    <button
                      key={npc.id}
                      type="button"
                      onClick={() => openNpcDialogue(npc)}
                      style={{
                        left: `${npc.x}%`,
                        top: `${npc.y}%`,
                        zIndex: 100 + Math.round(npc.y),
                      }}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer flex flex-col items-center"
                      title={`${npc.name} (${npc.role})`}
                    >
                      {bubbleText ? (
                        <span className="farm-pop mb-1 px-2 py-0.5 rounded-lg bg-[#fff9ea] border-2 border-[#6b3818] text-[#361d0b] text-[10px] font-bold whitespace-nowrap shadow-md">
                          {bubbleText}
                        </span>
                      ) : (
                        <span
                          className={`mb-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold border-2 shadow ${
                            ready
                              ? 'farm-float bg-[#fde047] border-[#713f12] text-[#451a03]'
                              : 'bg-[#fae8be]/90 border-[#6b3818] text-[#5c3e1f]'
                          }`}
                        >
                          {ready ? '! Nhiệm vụ' : `💬 ${secLeft}s`}
                        </span>
                      )}
                      <div
                        className={
                          isTalking
                            ? 'farm-npc-talk-hop'
                            : 'farm-npc-idle transition-transform group-hover:scale-110'
                        }
                      >
                        <NpcSprite npcId={npc.id} className="w-11 h-11 sm:w-14 sm:h-14" />
                      </div>
                      <div className="w-8 h-1.5 -mt-1 rounded-full bg-black/30 blur-[1px]" />
                      <span className="mt-0.5 px-1.5 py-0.2 rounded bg-[#47250e]/85 text-[#fef3c7] text-[9px] font-bold whitespace-nowrap">
                        {npc.name}
                      </span>
                    </button>
                  );
                })}
              </>
            )}

            {/* ================= ZONE 3: WOODS ================= */}
            {zone === 'woods' && (
              <>
                <button
                  type="button"
                  onClick={handleShrineInteract}
                  style={{ left: '44%', top: '10%', width: '12%', height: '22%' }}
                  className="group absolute z-20 rounded-xl cursor-pointer transition-all hover:bg-[#38bdf8]/15 hover:ring-2 hover:ring-[#7dd3fc]"
                  title="Đền Thời Tiết"
                >
                  <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#1e3a5f]/95 border border-[#7dd3fc] text-[10px] font-bold text-[#e0f2fe] whitespace-nowrap shadow">
                    🗿 Đền Thời Tiết
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleFishing}
                  style={{ left: '45.5%', top: '52%', width: '25%', height: '19%' }}
                  className="group absolute z-20 rounded-xl cursor-pointer transition-all hover:bg-[#38bdf8]/20 hover:ring-2 hover:ring-[#7dd3fc]"
                  title="Bến câu cá nghe từ"
                >
                  <span className="farm-float absolute -top-4 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#0284c7] border-2 border-[#e0f2fe] text-[10px] font-bold text-white whitespace-nowrap shadow-md">
                    🎣 Câu cá {farm.fineRodUnlocked ? '(Tinh xảo)' : ''}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleFishing}
                  style={{ left: '70%', top: '38%', width: '20%', height: '42%' }}
                  className="absolute z-15 rounded-full cursor-pointer hover:bg-[#38bdf8]/10 transition-colors"
                  title="Hồ câu"
                />

                {WOODS_FORAGE_SPOTS.map((spot) => {
                  const ready = nowMs >= (forageReadyAt[spot.id] ?? 0);
                  const secLeft = Math.max(
                    1,
                    Math.ceil(((forageReadyAt[spot.id] ?? 0) - nowMs) / 1000)
                  );
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => handleForage(spot)}
                      style={{
                        left: `${spot.x}%`,
                        top: `${spot.y}%`,
                        zIndex: 100 + Math.round(spot.y),
                      }}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer flex flex-col items-center"
                    >
                      {ready ? (
                        <>
                          <div className="farm-float transition-transform group-hover:scale-115">
                            <ProduceIcon
                              produceId={spot.produceId}
                              className="w-10 h-10 sm:w-12 sm:h-12"
                            />
                          </div>
                          <span className="mt-0.5 px-1.5 rounded bg-[#14532d]/90 border border-[#86efac] text-[#dcfce7] text-[9px] font-bold whitespace-nowrap">
                            Hái!
                          </span>
                        </>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-[#361d0b]/75 border border-[#a3e635]/40 text-[#fef3c7] text-[9px] font-mono">
                          🌱 {secLeft}s
                        </span>
                      )}
                    </button>
                  );
                })}
              </>
            )}

            {/* ================= ZONE 4: CRYSTAL MINES ================= */}
            {zone === 'mines' && (
              <>
                <button
                  type="button"
                  onClick={() => openKitchen('forge')}
                  style={{ left: '13.5%', top: '14%', width: '18.5%', height: '21%' }}
                  className="group absolute z-20 rounded-xl cursor-pointer transition-all hover:bg-[#f97316]/20 hover:ring-2 hover:ring-[#fde047]"
                  title="Lò Rèn & Nâng cấp Bình tưới / Sprinkler"
                >
                  <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#431407]/95 border border-[#fdba74] text-[10px] font-bold text-[#ffedd5] whitespace-nowrap shadow">
                    🔥 Lò Rèn
                  </span>
                </button>

                {MINE_ORE_NODES.map((node) => {
                  const ready = nowMs >= (oreReadyAt[node.id] ?? 0);
                  const secLeft = Math.max(
                    1,
                    Math.ceil(((oreReadyAt[node.id] ?? 0) - nowMs) / 1000)
                  );
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => handleMineOre(node)}
                      style={{
                        left: `${node.x}%`,
                        top: `${node.y}%`,
                        zIndex: 100 + Math.round(node.y),
                      }}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer flex flex-col items-center"
                    >
                      {ready ? (
                        <>
                          <div className="transition-transform group-hover:scale-110">
                            <OreRockSprite
                              variant={node.variant}
                              className="w-11 h-11 sm:w-14 sm:h-14"
                            />
                          </div>
                          <span className="mt-0.5 px-1.5 rounded bg-[#1e1b4b]/90 border border-[#7dd3fc] text-[#e0f2fe] text-[9px] font-bold whitespace-nowrap">
                            ⛏️ {node.label}
                          </span>
                        </>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-[#1e1b24]/80 border border-[#94a3b8]/40 text-[#e2e8f0] text-[9px] font-mono">
                          💎 {secLeft}s
                        </span>
                      )}
                    </button>
                  );
                })}

                {/* Crystal Slime Boss in the Rune Circle */}
                <button
                  type="button"
                  onClick={handleSlimeBattle}
                  style={{ left: '77%', top: '56%', zIndex: 156 }}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer flex flex-col items-center"
                  title="Đánh Boss Slime Pha Lê!"
                >
                  <span className="farm-float mb-1 px-2 py-0.5 rounded-full bg-[#0c4a6e] border-2 border-[#67e8f9] text-[#ecfeff] text-[10px] font-bold whitespace-nowrap shadow">
                    ⚔️ Boss Tầng {farm.mineFloor}
                  </span>
                  <div className="farm-slime-bounce transition-transform group-hover:scale-110">
                    <SlimeSprite className="w-14 h-14 sm:w-16 sm:h-16" />
                  </div>
                </button>
              </>
            )}

            {/* In-World Action Particles & Reward Arcs */}
            {worldEffects.map((fx) => (
              <div
                key={fx.id}
                style={{ left: `${fx.x}%`, top: `${fx.y}%` }}
                className="pointer-events-none absolute z-[220]"
              >
                {fx.kind === 'item-arc' && fx.produceId && (
                  <div className="farm-item-arc">
                    <ProduceIcon produceId={fx.produceId} className="w-9 h-9 sm:w-11 sm:h-11" />
                  </div>
                )}

                {fx.kind === 'text' && fx.text && (
                  <div
                    style={{ color: fx.color ?? '#fef08a' }}
                    className="farm-float-reward text-xs sm:text-sm font-bold whitespace-nowrap drop-shadow-[0_2px_2px_rgba(0,0,0,0.95)]"
                  >
                    {fx.text}
                  </div>
                )}

                {fx.kind === 'water-splash' && (
                  <div className="relative w-0 h-0">
                    {[-12, -4, 4, 12, 0].map((dx, i) => (
                      <span
                        key={i}
                        style={
                          {
                            '--dx': `${dx}px`,
                            animationDelay: `${i * 0.06}s`,
                          } as React.CSSProperties
                        }
                        className="farm-water-drop absolute w-2 h-2 rounded-full bg-[#38bdf8] border border-white/80"
                      />
                    ))}
                  </div>
                )}

                {fx.kind === 'sparkles' && (
                  <div className="relative w-0 h-0">
                    {[
                      [-18, -14, -30, -28, '#fef08a'],
                      [18, -16, 30, -32, '#86efac'],
                      [0, -22, 0, -40, '#fde047'],
                      [-10, -8, -22, -24, '#ffffff'],
                      [12, -8, 22, -22, '#e9d5ff'],
                    ].map(([dx, dy, dx2, dy2, c], i) => (
                      <span
                        key={i}
                        style={
                          {
                            '--dx': `${dx}px`,
                            '--dy': `${dy}px`,
                            '--dx2': `${dx2}px`,
                            '--dy2': `${dy2}px`,
                            backgroundColor: String(c),
                            animationDelay: `${i * 0.04}s`,
                          } as React.CSSProperties
                        }
                        className="farm-sparkle-pop absolute w-2 h-2 rotate-45 shadow"
                      />
                    ))}
                  </div>
                )}

                {fx.kind === 'dirt' && (
                  <div className="relative w-0 h-0">
                    {[
                      [-14, -10, -22, -2, '#92400e'],
                      [14, -12, 24, -4, '#78350f'],
                      [-6, -16, -10, -20, '#b45309'],
                      [8, -14, 14, -22, '#a16207'],
                    ].map(([dx, dy, dx2, dy2, c], i) => (
                      <span
                        key={i}
                        style={
                          {
                            '--dx': `${dx}px`,
                            '--dy': `${dy}px`,
                            '--dx2': `${dx2}px`,
                            '--dy2': `${dy2}px`,
                            backgroundColor: String(c),
                          } as React.CSSProperties
                        }
                        className="farm-sparkle-pop absolute w-2 h-2 rounded-sm"
                      />
                    ))}
                  </div>
                )}

                {fx.kind === 'hearts' && (
                  <div className="relative w-0 h-0">
                    <span className="farm-heart-rise absolute text-base">❤️</span>
                    <span
                      style={{ animationDelay: '0.18s', left: '12px' }}
                      className="farm-heart-rise absolute text-xs"
                    >
                      💖
                    </span>
                  </div>
                )}

                {fx.kind === 'ripple' && (
                  <span className="farm-ripple absolute w-12 h-6 rounded-full border-2 border-[#e0f2fe]" />
                )}

                {fx.kind === 'shrine-orbs' && (
                  <div className="relative w-0 h-0">
                    {[
                      ['-18px', '-26px', '#7dd3fc'],
                      ['18px', '28px', '#fde047'],
                      ['0px', '4px', '#bae6fd'],
                      ['-8px', '-14px', '#fef08a'],
                    ].map(([dx, dx2, c], i) => (
                      <span
                        key={i}
                        style={
                          {
                            '--dx': dx,
                            '--dx2': dx2,
                            backgroundColor: c,
                            animationDelay: `${i * 0.1}s`,
                          } as React.CSSProperties
                        }
                        className="farm-shrine-orb absolute w-2.5 h-2.5 rounded-full shadow-[0_0_10px_#7dd3fc]"
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Loyal Following Pet Dog (direct GPU transform across all 4 maps!) */}
            {showFollowingPet && (
              <div
                ref={petDomRef}
                style={{ left: 0, top: 0, willChange: 'transform', zIndex: 140 }}
                className="pointer-events-none absolute flex flex-col items-center"
              >
                <AnimalSprite type="dog" className="w-8 h-8 sm:w-10 sm:h-10" />
                <div className="w-6 h-1.5 -mt-1 rounded-full bg-black/30 blur-[1px]" />
              </div>
            )}

            {/* GPU-accelerated 4-Direction Controllable Farmer Character */}
            <div
              ref={playerDomRef}
              style={{
                left: 0,
                top: 0,
                willChange: 'transform',
                zIndex: 100 + Math.round(playerPosRef.current.y),
              }}
              className="pointer-events-none absolute flex flex-col items-center"
            >
              {nearbyPrompt && !dialogueState && (
                <div className="mb-1 px-2 py-0.5 rounded-full bg-[#47250e]/95 border border-[#fde047] text-[#fef08a] text-[10px] font-bold whitespace-nowrap shadow-md">
                  {nearbyPrompt}
                </div>
              )}
              <FarmerSprite
                facing={playerFacing}
                walking={playerWalking}
                action={playerAction}
                className="w-11 h-11 sm:w-14 sm:h-14"
              />
              <div className="w-8 h-2 -mt-1 rounded-full bg-black/35 blur-[1px]" />
            </div>

            {/* Authentic Stardew Valley RPG Dialogue Box Overlay */}
            {dialogueState && (
              <FarmDialogueBox
                npc={dialogueState.npc}
                lines={dialogueState.lines}
                questReady={nowMs >= (npcReadyAt[dialogueState.npc.id] ?? 0)}
                cooldownSec={Math.max(
                  1,
                  Math.ceil(((npcReadyAt[dialogueState.npc.id] ?? 0) - nowMs) / 1000)
                )}
                onAcceptQuest={() => startNpcQuest(dialogueState.npc)}
                onAskMore={handleNpcAskMore}
                onClose={() => setDialogueState(null)}
              />
            )}

            {/* Quick Non-Blocking Zone Transition Flash */}
            <div
              className={`pointer-events-none absolute inset-0 bg-[#1c1108] z-[255] transition-opacity duration-150 ${
                zoneFading ? 'opacity-55' : 'opacity-0'
              }`}
            />
          </div>

          {/* On-Screen Touch Gamepad (D-Pad + Interact Button for mobile/touch) */}
          {showTouchPad && !modalOpen && !dialogueState && (
            <>
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-2.5 left-2.5 z-[250] grid grid-cols-3 grid-rows-3 gap-1 w-[108px] h-[108px] touch-none select-none opacity-85"
              >
                <span />
                <button
                  type="button"
                  aria-label="Đi lên"
                  {...bindDpadKey('w')}
                  className="rounded-lg bg-[#2d1607]/80 active:bg-[#b45309] border border-[#facc15]/60 text-[#fef08a] text-sm font-bold flex items-center justify-center touch-none select-none cursor-pointer shadow"
                >
                  ▲
                </button>
                <span />
                <button
                  type="button"
                  aria-label="Đi trái"
                  {...bindDpadKey('a')}
                  className="rounded-lg bg-[#2d1607]/80 active:bg-[#b45309] border border-[#facc15]/60 text-[#fef08a] text-sm font-bold flex items-center justify-center touch-none select-none cursor-pointer shadow"
                >
                  ◀
                </button>
                <span className="rounded-full bg-[#2d1607]/45 border border-[#facc15]/25" />
                <button
                  type="button"
                  aria-label="Đi phải"
                  {...bindDpadKey('d')}
                  className="rounded-lg bg-[#2d1607]/80 active:bg-[#b45309] border border-[#facc15]/60 text-[#fef08a] text-sm font-bold flex items-center justify-center touch-none select-none cursor-pointer shadow"
                >
                  ▶
                </button>
                <span />
                <button
                  type="button"
                  aria-label="Đi xuống"
                  {...bindDpadKey('s')}
                  className="rounded-lg bg-[#2d1607]/80 active:bg-[#b45309] border border-[#facc15]/60 text-[#fef08a] text-sm font-bold flex items-center justify-center touch-none select-none cursor-pointer shadow"
                >
                  ▼
                </button>
                <span />
              </div>

              <button
                type="button"
                aria-label="Tương tác"
                onClick={(e) => {
                  e.stopPropagation();
                  ensureBgmStarted();
                  nearestInteractRef.current?.run();
                }}
                className={`absolute bottom-3.5 right-3.5 z-[250] h-14 min-w-[56px] px-2.5 rounded-full flex flex-col items-center justify-center touch-none select-none cursor-pointer shadow-lg transition-all ${
                  nearbyPrompt
                    ? 'bg-[#eab308]/95 border-2 border-[#fef9c3] text-[#451a03] scale-105'
                    : 'bg-[#2d1607]/75 border-2 border-[#facc15]/45 text-[#fde68a]/85'
                }`}
              >
                <span className="text-lg leading-none">✋</span>
                <span className="text-[9px] font-bold leading-tight mt-0.5 max-w-[68px] truncate">
                  {nearbyPrompt ? nearbyPrompt.replace(/^\[E\]\s*/i, '') : 'Dùng'}
                </span>
              </button>
            </>
          )}

          {/* Sleek Bottom Control Hint Pill (hidden when touch pad is visible) */}
          {!dialogueState && !showTouchPad && (
            <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-[240] hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-[#2d1607]/85 border border-[#facc15]/40 text-[10px] font-mono text-[#fef3c7]/95 whitespace-nowrap shadow">
              <span>
                Di chuyển: <b>WASD / Mũi tên</b> hoặc <b>bấm lên đất</b>
              </span>
              <span className="opacity-50">•</span>
              <span>
                Tương tác: <b>Click / Phím E</b>
              </span>
            </div>
          )}
        </div>
        </div>

        {/* Right Vertical Wooden Control Panel (3-col in mobile portrait, 2-col in landscape & desktop) */}
        <aside className="w-full flex-1 min-h-0 landscape:flex-none landscape:w-[184px] md:landscape:w-[208px] lg:flex-none lg:w-[228px] xl:w-[244px] shrink-0 sdv-wood-panel rounded-xl p-2 lg:p-2.5 flex flex-col gap-2 overflow-y-auto text-[#fef3c7]">
          {/* Rotate/Fullscreen tip on mobile portrait only */}
          <div className="landscape:hidden lg:hidden rounded-lg bg-[#3f200b]/85 border border-[#facc15]/40 px-2.5 py-1.5 text-[11px] text-[#fde68a] text-center shrink-0">
            📱 Xoay ngang hoặc bấm <b>⛶ Toàn màn hình</b> để chơi rộng nhất!
          </div>

          {/* Block 1: Topic Selector & Quick Water Refill */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-[#fde68a]">
              📚 Chủ đề ôn (Toàn map)
            </label>
            <select
              value={selectedTopicId}
              onChange={(e) => handleChangeTopic(e.target.value)}
              aria-label="Chủ đề ôn từ vựng toàn bản đồ"
              className="w-full h-8 px-2 rounded-md bg-[#3f200b] border border-[#facc15]/60 text-[#fef3c7] text-xs outline-none cursor-pointer"
            >
              <option value={RANDOM_TOPIC_ID}>🎲 Ngẫu nhiên (Toàn map)</option>
              {topicOptions.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.titleVi}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleQuickRefillQuiz}
              className="w-full h-8 rounded-md bg-[#38bdf8] hover:bg-[#0ea5e9] text-[#082f49] border border-[#0369a1] text-xs font-bold cursor-pointer"
            >
              💦 Ôn 3 từ (+4 Nước)
            </button>
          </div>

          {/* Block 2: Zone-Specific Controls */}
          <div className="pt-2 border-t border-[#47250e]/60 flex flex-col gap-2.5">
            {zone === 'farm' ? (
              <>
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-[#fde68a]">🧰 Công cụ (1–6)</div>
                  <div className="grid grid-cols-3 landscape:grid-cols-2 lg:grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'hand', key: '1', label: 'Tay', tip: 'Tay tự động (1)', icon: '✋' },
                        { id: 'seed', key: '2', label: 'Gieo', tip: 'Gieo hạt (2)', icon: '🌱' },
                        {
                          id: 'water',
                          key: '3',
                          label: 'Tưới',
                          tip: `Tưới (${WATERING_CAN_TIERS[farm.wateringCanTier - 1].rangeLabel}) (3)`,
                          icon: '💧',
                        },
                        { id: 'pest', key: '4', label: 'Sâu', tip: 'Bắt sâu (4)', icon: '🐛' },
                        { id: 'fertilize', key: '5', label: 'Phân', tip: 'Bón phân (5)', icon: '✨' },
                        { id: 'decor', key: '6', label: 'Đồ', tip: 'Trang trí (6)', icon: '🏡' },
                      ] as const
                    ).map((t) => {
                      const active = tool === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          title={t.tip}
                          onClick={() => {
                            playFarmSfx('ui-click');
                            setTool(t.id);
                          }}
                          className={`relative h-9 px-2 rounded-md inline-flex items-center gap-1.5 cursor-pointer transition-all text-xs font-bold text-[#361d0b] ${
                            active
                              ? 'sdv-slot-active'
                              : 'sdv-slot opacity-90 hover:opacity-100'
                          }`}
                        >
                          <span className="text-[9px] font-mono opacity-65">{t.key}</span>
                          <span className="text-sm leading-none">{t.icon}</span>
                          <span className="truncate">{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#47250e]/60 space-y-1.5">
                  {(tool === 'seed' || tool === 'hand') && (
                    <>
                      <div className="text-[11px] font-bold text-[#fde68a]">🌱 Hạt giống</div>
                      <div className="grid grid-cols-3 landscape:grid-cols-2 lg:grid-cols-2 gap-1.5">
                        {FARM_CROPS.map((c) => {
                          const count = farm.seeds[c.id] ?? 0;
                          const active = selectedSeed === c.id;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              title={c.name}
                              onClick={() => {
                                playFarmSfx('ui-click');
                                setSelectedSeed(c.id);
                              }}
                              className={`h-8 px-2 rounded-md inline-flex items-center justify-between gap-1 text-xs font-bold text-[#361d0b] cursor-pointer ${
                                active ? 'sdv-slot-active' : 'sdv-slot opacity-85 hover:opacity-100'
                              }`}
                            >
                              <ProduceIcon produceId={c.id} className="w-5 h-5 shrink-0" />
                              <span className="font-mono">x{count}</span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {(tool === 'water' || tool === 'pest' || tool === 'fertilize') && (
                    <div className="rounded-lg bg-[#3f200b]/80 border border-[#facc15]/30 p-2 text-[11px] text-[#fde68a] leading-relaxed">
                      {tool === 'water'
                        ? `💧 Bấm vào ô cây để tưới lan (${WATERING_CAN_TIERS[farm.wateringCanTier - 1].rangeLabel}) chỉ tốn 1 Nước.`
                        : tool === 'pest'
                          ? '🐛 Bấm vào ô cây có sâu để bắt sâu & ôn từ nhanh.'
                          : '✨ Bấm vào ô cây để bón phân giúp cây lớn nhanh hơn.'}
                    </div>
                  )}

                  {tool === 'decor' && (
                    <>
                      <div className="text-[11px] font-bold text-[#fde68a]">🏡 Đồ trang trí</div>
                      {ownedDecorList.length === 0 ? (
                        <div className="rounded-lg bg-[#3f200b]/80 border border-[#facc15]/30 p-2 text-[11px] text-[#fde68a] leading-relaxed">
                          Chưa có đồ — ghé <b>Shop → Trang trí</b> để mua thêm!
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-1.5">
                          {ownedDecorList.map((d) => {
                            const qty = farm.ownedDecors[d.id] ?? 0;
                            const active = selectedDecor === d.id;
                            return (
                              <button
                                key={d.id}
                                type="button"
                                title={d.name}
                                onClick={() => {
                                  playFarmSfx('ui-click');
                                  setSelectedDecor(d.id);
                                }}
                                className={`h-8 px-2 rounded-md inline-flex items-center justify-between gap-1 text-[11px] font-bold text-[#361d0b] cursor-pointer ${
                                  active ? 'sdv-slot-active' : 'sdv-slot opacity-90 hover:opacity-100'
                                }`}
                              >
                                <DecorSprite decorId={d.id} className="w-5 h-5 shrink-0" />
                                <span className="font-mono">x{qty}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </>
            ) : zone === 'town' ? (
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-[#fde047]">🏘️ Thị trấn</div>
                <div className="rounded-lg bg-[#3f200b]/80 border border-[#facc15]/30 p-2 text-[11px] text-[#fef3c7] leading-relaxed">
                  Nói chuyện <b>Cô Lan / Anh Minh</b> để điền câu nhận thưởng · Đổi sang <b>Chiều</b> để gặp <b>Chợ Đêm</b>!
                </div>
                <button
                  type="button"
                  onClick={() => openMuseum('night-market')}
                  className="w-full h-8 rounded-md bg-[#7c3aed] hover:bg-[#6d28d9] border border-[#ddd6fe] text-white text-xs font-bold cursor-pointer"
                >
                  🌙 Mở Chợ Đêm
                </button>
              </div>
            ) : zone === 'woods' ? (
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-[#7dd3fc]">🌲 Kho Rừng &amp; Hồ</div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                  <div className="h-8 px-2 rounded-md bg-[#3f200b]/80 border border-[#facc15]/25 inline-flex items-center justify-between">
                    <ProduceIcon produceId="fish" className="w-4 h-4" />
                    <span>x{farm.produce.fish ?? 0}</span>
                  </div>
                  <div className="h-8 px-2 rounded-md bg-[#3f200b]/80 border border-[#facc15]/25 inline-flex items-center justify-between">
                    <ProduceIcon produceId="koi_gold" className="w-4 h-4" />
                    <span>x{farm.produce.koi_gold ?? 0}</span>
                  </div>
                  <div className="h-8 px-2 rounded-md bg-[#3f200b]/80 border border-[#facc15]/25 inline-flex items-center justify-between col-span-2">
                    <span className="inline-flex items-center gap-1 font-sans">
                      <ProduceIcon produceId="rain_catfish" className="w-4 h-4" />
                      Cá trê mưa
                    </span>
                    <span>x{farm.produce.rain_catfish ?? 0}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => travelToZone('mines')}
                  className="w-full h-8 rounded-md sdv-slot-active text-[#361d0b] text-xs font-bold cursor-pointer"
                >
                  ⛏️ Vào Hang Mỏ
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-[#c4b5fd]">
                  ⛏️ Hang mỏ Tầng {farm.mineFloor}
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                  <div className="h-8 px-2 rounded-md bg-[#3f200b]/80 border border-[#facc15]/25 inline-flex items-center justify-between">
                    <ProduceIcon produceId="copper_ore" className="w-4 h-4" />
                    <span>x{farm.produce.copper_ore ?? 0}</span>
                  </div>
                  <div className="h-8 px-2 rounded-md bg-[#3f200b]/80 border border-[#facc15]/25 inline-flex items-center justify-between">
                    <ProduceIcon produceId="gold_ore" className="w-4 h-4" />
                    <span>x{farm.produce.gold_ore ?? 0}</span>
                  </div>
                  <div className="h-8 px-2 rounded-md bg-[#3f200b]/80 border border-[#facc15]/25 inline-flex items-center justify-between">
                    <ProduceIcon produceId="crystal_gem" className="w-4 h-4" />
                    <span>x{farm.produce.crystal_gem ?? 0}</span>
                  </div>
                  <div className="h-8 px-2 rounded-md bg-[#3f200b]/80 border border-[#facc15]/25 inline-flex items-center justify-between">
                    <ProduceIcon produceId="ancient_relic" className="w-4 h-4" />
                    <span>x{farm.produce.ancient_relic ?? 0}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openKitchen('forge')}
                  className="w-full h-8 rounded-md sdv-slot-active text-[#361d0b] text-xs font-bold cursor-pointer"
                >
                  🔥 Mở Lò Rèn
                </button>
              </div>
            )}
          </div>

          {/* Block 3: Compact Keybind Footer */}
          <div className="mt-auto pt-2 border-t border-[#47250e]/60 text-[10px] text-[#fde68a]/80 leading-relaxed">
            <div><b>WASD / Click đất:</b> Di chuyển</div>
            <div><b>Phím E:</b> Tương tác · <b>1–6:</b> Đổi công cụ</div>
          </div>
        </aside>
      </div>

      {/* Modals */}
      {quizSession && (
        <FarmVocabModal session={quizSession} onClose={() => setQuizSession(null)} />
      )}
      {shopOpen && (
        <FarmShopModal
          farm={farm}
          onClose={() => setShopOpen(false)}
          onBuySeed={handleBuySeed}
          onBuyAnimal={handleBuyAnimal}
          onBuyDecor={handleBuyDecor}
          onBuySupply={handleBuySupply}
        />
      )}
      {ordersModal && (
        <FarmOrdersModal
          farm={farm}
          initialTab={ordersModal}
          onClose={() => setOrdersModal(null)}
          onFulfillOrder={handleFulfillOrder}
          onSellProduce={handleSellProduce}
        />
      )}
      {kitchenModal && (
        <FarmKitchenModal
          farm={farm}
          initialTab={kitchenModal}
          masteredWordsCount={masteredWordsCount}
          onClose={() => setKitchenModal(null)}
          onCookRecipe={handleCookRecipe}
          onConsumeDish={handleConsumeDish}
          onUpgradeWateringCan={handleUpgradeWateringCan}
          onCraftSprinkler={handleCraftSprinkler}
          onToggleJunimo={handleToggleJunimo}
          onTogglePetFollow={handleTogglePetFollow}
        />
      )}
      {museumModal && (
        <FarmMuseumModal
          farm={farm}
          initialTab={museumModal}
          onClose={() => setMuseumModal(null)}
          onDonateItem={handleDonateItem}
          onClaimBundle={handleClaimBundle}
          onBuyNightDeal={handleBuyNightDeal}
          onSummonNightMarket={handleSummonNightMarket}
        />
      )}
    </div>
  );
};
