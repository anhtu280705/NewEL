import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  findWalkPath,
  resolveSlideMove,
} from '../../utils/farmCollision';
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
  NpcId,
  NpcSprite,
  PestSprite,
  ProduceIcon,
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
    clamp: [4, 68, 25, 86],
  },
};

const TOWN_NPCS: ZoneNpcDef[] = [
  {
    id: 'baker',
    name: 'Cô Lan',
    role: 'Tiệm bánh Bình Minh',
    greetingLines: [
      'Chào cháu! Buổi sáng thơm mùi bánh mì mới ra lò rồi đây.',
      'Cháu giúp cô ôn 2 từ tiếng Anh nhé? Cô tặng vàng & hạt giống thơm!',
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
      'Trả lời nhanh 2 từ để anh tặng thưởng vàng & hạt giống hiếm nhé!',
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

const ZONE_PORTALS: Record<FarmZoneId, PortalZone[]> = {
  farm: [
    {
      id: 'farm-to-town',
      x: 50.2,
      y: 7.5,
      radius: 7.5,
      label: 'Lên Thị trấn',
      targetZone: 'town',
      spawnX: 50,
      spawnY: 78,
      arrow: '▲',
    },
    {
      id: 'farm-to-woods',
      x: 94.5,
      y: 37,
      radius: 7.2,
      label: 'Sang Rừng & Hồ',
      targetZone: 'woods',
      spawnX: 14,
      spawnY: 50,
      arrow: '▶',
    },
  ],
  town: [
    {
      id: 'town-to-farm',
      x: 50,
      y: 92,
      radius: 8,
      label: 'Về Nông trại',
      targetZone: 'farm',
      spawnX: 50.2,
      spawnY: 16,
      arrow: '▼',
    },
  ],
  woods: [
    {
      id: 'woods-to-farm',
      x: 6.5,
      y: 50,
      radius: 7.5,
      label: 'Về Nông trại',
      targetZone: 'farm',
      spawnX: 84,
      spawnY: 37,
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

const FORAGE_RESPAWN_MS = 45_000;
const NPC_COOLDOWN_MS = 60_000;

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

export const FarmView: React.FC = () => {
  const { state, allWords, allTopics, dueWordsToday, bookmarkedWords, updateFarm } = useApp();
  const farm = state.farm;

  // Ephemeral RPG exploration & animation state (kept strictly local — never spams Supabase!)
  const [zone, setZone] = useState<FarmZoneId>('farm');
  const [zoneFading, setZoneFading] = useState(false);
  const [playerWalking, setPlayerWalking] = useState(false);
  const [playerFacing, setPlayerFacing] = useState<FarmerDirection>('down');
  const [playerAction, setPlayerAction] = useState<FarmerActionKind | null>(null);
  const [nearbyPrompt, setNearbyPrompt] = useState<string | null>(null);
  const [walkMarker, setWalkMarker] = useState<{ x: number; y: number; key: number } | null>(null);
  const [npcReadyAt, setNpcReadyAt] = useState<Record<string, number>>({});
  const [forageReadyAt, setForageReadyAt] = useState<Record<string, number>>({});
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
  const velRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const stageSizeRef = useRef<{ w: number; h: number }>({ w: 960, h: 540 });
  const playerDomRef = useRef<HTMLDivElement | null>(null);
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
  const [selectedTopicId, setSelectedTopicId] = useState<string>('daily');
  const [selectedDecor, setSelectedDecor] = useState<DecorId | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  const [ordersModal, setOrdersModal] = useState<'orders' | 'barn' | null>(null);
  const [quizSession, setQuizSession] = useState<FarmQuizSession | null>(null);
  const [sfxEnabled, setSfxEnabled] = useState(() => getFarmAudioPrefs().sfxEnabled);
  const [bgmEnabled, setBgmEnabled] = useState(() => getFarmAudioPrefs().bgmEnabled);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(0);

  const [animalCoords, setAnimalCoords] = useState<
    Record<string, { x: number; y: number; flip: boolean }>
  >({});

  const modalOpen = Boolean(quizSession || shopOpen || ordersModal || dialogueState);

  const applyPlayerDomTransform = useCallback((x: number, y: number) => {
    const el = playerDomRef.current;
    if (!el) return;
    const { w, h } = stageSizeRef.current;
    const px = (x / 100) * w;
    const py = (y / 100) * h;
    el.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -82%)`;
    el.style.zIndex = String(100 + Math.round(y));
  }, []);

  // Preload & decode all 3 zone backgrounds + 8 farmer frames once for 0ms switching!
  useEffect(() => {
    const urls = [farmMapBg, townMapBg, woodsMapBg, ...FARMER_SPRITE_URLS];
    urls.forEach((src) => {
      const img = new Image();
      img.src = src;
      img.decode?.().catch(() => {});
    });
  }, []);

  // Ensure Farmer DOM transform stays synced on zone change
  useEffect(() => {
    applyPlayerDomTransform(playerPosRef.current.x, playerPosRef.current.y);
  }, [zone, applyPlayerDomTransform]);

  // Immediately halt Farmer movement & velocity when any modal or dialogue opens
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

  // Measure map stage size via ResizeObserver for pixel-accurate translate3d movement
  useEffect(() => {
    const el = mapStageRef.current;
    if (!el) return;
    const sync = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        stageSizeRef.current = { w: rect.width, h: rect.height };
        applyPlayerDomTransform(playerPosRef.current.x, playerPosRef.current.y);
      }
    };
    sync();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [applyPlayerDomTransform]);

  // Clean up action & fade timers on unmount
  useEffect(() => {
    return () => {
      if (actionTimerRef.current !== null) {
        window.clearTimeout(actionTimerRef.current);
      }
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
      }
    };
  }, []);

  const setFacingSafe = useCallback((dir: FarmerDirection) => {
    if (facingRef.current !== dir) {
      facingRef.current = dir;
      setPlayerFacing(dir);
    }
  }, []);

  const triggerPlayerAction = useCallback(
    (kind: FarmerActionKind | null, durationMs = 520) => {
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
    },
    []
  );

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

  const spawnWorldEffect = useCallback(
    (fx: Omit<WorldEffect, 'id'>, durationMs = 1150) => {
      const id = ++fxIdRef.current;
      setWorldEffects((prev) => [...prev.slice(-14), { ...fx, id }]);
      window.setTimeout(() => {
        setWorldEffects((prev) => prev.filter((item) => item.id !== id));
      }, durationMs);
    },
    []
  );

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
      }, 2400);
    },
    []
  );

  const ensureBgmStarted = useCallback(() => {
    audioUnlockedRef.current = true;
    if (bgmEnabled) {
      startFarmBgm(zone, farm.weather);
    }
  }, [bgmEnabled, zone, farm.weather]);

  useEffect(() => {
    if (audioUnlockedRef.current && bgmEnabled) {
      updateFarmBgm(zone, farm.weather);
    }
  }, [zone, farm.weather, bgmEnabled]);

  useEffect(() => {
    return () => {
      stopFarmBgm();
    };
  }, []);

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
    if (next) {
      playFarmSfx('ui-click');
    }
  };

  const openShop = useCallback(() => {
    playFarmSfx('ui-click');
    setShopOpen(true);
  }, []);

  const openOrders = useCallback((tab: 'orders' | 'barn') => {
    playFarmSfx('ui-click');
    setOrdersModal(tab);
  }, []);

  const travelToZone = useCallback(
    (target: FarmZoneId, spawnX?: number, spawnY?: number, playSound = true) => {
      if (target === zone && spawnX === undefined) return;
      const defaultSpawn: Record<FarmZoneId, [number, number]> = {
        farm: [50, 41],
        town: [50, 78],
        woods: [14, 50],
      };
      const [sx, sy] =
        spawnX !== undefined && spawnY !== undefined ? [spawnX, spawnY] : defaultSpawn[target];

      if (playSound) playFarmSfx('portal');
      portalLockRef.current = Date.now() + 450;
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

      // Instant zero-delay zone switch with non-blocking quick fade flash
      playerPosRef.current = { x: sx, y: sy };
      setZone(target);
      setFacingSafe(target === 'town' ? 'up' : target === 'woods' ? 'right' : 'down');
      applyPlayerDomTransform(sx, sy);
      pushToast(`${ZONE_META[target].icon} Đã đến ${ZONE_META[target].name}`);

      setZoneFading(true);
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = window.setTimeout(() => {
        setZoneFading(false);
        fadeTimerRef.current = null;
      }, 120);
    },
    [zone, pushToast, applyPlayerDomTransform, setFacingSafe]
  );

  // Animal timers & gentle passive water refill (+1 every 90s)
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

  // Smooth animal roaming inside the fenced L-shaped green meadow
  useEffect(() => {
    setAnimalCoords((prev) => {
      const next = { ...prev };
      farm.animals.forEach((a) => {
        if (!next[a.id]) {
          const spot = pickPastureSpot();
          next[a.id] = { ...spot, flip: false };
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

  // Subtle pest spawning (reduced by Guard Dog or Scarecrow)
  useEffect(() => {
    const hasDog = farm.animals.some((a) => a.type === 'dog');
    const hasScarecrow = Object.values(farm.placedDecors).includes('scarecrow');
    const pestChance = hasDog ? 0.05 : hasScarecrow ? 0.1 : 0.18;

    const timer = window.setInterval(() => {
      updateFarm((prev) => {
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
  }, [farm.animals, farm.placedDecors, updateFarm]);

  const pickWords = useCallback(
    (count: number, topicId?: string | null, preferDue = false): VocabWord[] => {
      let pool: VocabWord[] = [];
      if (preferDue) pool = [...dueWordsToday, ...bookmarkedWords];
      if (pool.length < count && topicId) {
        pool = [...pool, ...allWords.filter((w) => w.topicId === topicId)];
      }
      if (pool.length < count) pool = [...pool, ...allWords];
      const unique = Array.from(new Map(pool.map((w) => [w.id, w])).values());
      return unique.sort(() => Math.random() - 0.5).slice(0, count);
    },
    [allWords, dueWordsToday, bookmarkedWords]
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
    spawnWorldEffect({ x: pos.x, y: pos.y - 3, kind: 'text', text: `🌱 Gieo ${crop.name}`, color: '#dcfce7' });
    updateFarm((prev) => ({
      ...prev,
      seeds: { ...prev.seeds, [selectedSeed]: Math.max(0, (prev.seeds[selectedSeed] ?? 0) - 1) },
      plots: prev.plots.map((p) =>
        p.index === plot.index
          ? {
              ...p,
              cropId: selectedSeed,
              topicId: selectedTopicId,
              stage: 0,
              maxStage: crop.stages,
              watered: prev.weather === 'rainy',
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
    const pos = getPlotCenter(plot.index);
    const words = pickWords(2, plot.topicId, false);
    setQuizSession({
      actionLabel: '💧 Tưới nước & Ôn từ',
      subtitle: `Trả lời nhanh để cây ${CROP_MAP[plot.cropId].name} lớn lên!`,
      words,
      onComplete: (correct) => {
        setQuizSession(null);
        triggerPlayerAction('water', 650);
        playFarmSfx('water');
        spawnWorldEffect({ x: pos.x, y: pos.y, kind: 'water-splash' });
        spawnWorldEffect({
          x: pos.x,
          y: pos.y - 4,
          kind: 'text',
          text: `💧 +Tưới! +${correct * 5}g`,
          color: '#bae6fd',
        });
        let didLevel = false;
        let nextLvNum = farm.level;
        updateFarm((prev) => {
          const grow = correct === words.length ? 2 : 1;
          const lv = addFarmXp(prev, 10 + correct * 6);
          didLevel = lv.leveledUp;
          nextLvNum = lv.level;
          return {
            ...prev,
            water: Math.max(0, prev.water - 1),
            gold: prev.gold + correct * 5,
            level: lv.level,
            xp: lv.xp,
            plots: prev.plots.map((p) =>
              p.index === plot.index && p.cropId
                ? {
                    ...p,
                    stage: Math.min(p.maxStage, p.stage + grow),
                    watered: true,
                    lastCareAt: new Date().toISOString(),
                  }
                : p
            ),
          };
        });
        pushToast(`💧 Cây lớn lên! +${correct * 5}g`, 'bg-[#dbeafe] border-[#0369a1] text-[#0c4a6e]');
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
      subtitle: 'Ôn lại từ hay quên để đuổi sâu khỏi luống cây!',
      words,
      onComplete: (correct) => {
        setQuizSession(null);
        triggerPlayerAction('pest', 580);
        playFarmSfx('pest-catch');
        spawnWorldEffect({ x: pos.x, y: pos.y, kind: 'sparkles' });
        spawnWorldEffect({
          x: pos.x,
          y: pos.y - 4,
          kind: 'text',
          text: `🕸️ Bắt sâu! +${15 + correct * 6}g`,
          color: '#bbf7d0',
        });
        let didLevel = false;
        let nextLvNum = farm.level;
        updateFarm((prev) => {
          const lv = addFarmXp(prev, 16 + correct * 6);
          didLevel = lv.leveledUp;
          nextLvNum = lv.level;
          return {
            ...prev,
            gold: prev.gold + 15 + correct * 6,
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
          `✨ Đã bắt sâu! +${15 + correct * 6}g`,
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
      subtitle: 'Trả lời đúng để nhân đôi nông sản & nhận thưởng vàng!',
      words,
      onComplete: (correct) => {
        setQuizSession(null);
        triggerPlayerAction('harvest', 700);
        playFarmSfx('harvest');
        const qty = correct === words.length ? 2 : 1;
        const goldBonus = correct === words.length ? 15 : 0;
        spawnWorldEffect({ x: pos.x, y: pos.y, kind: 'item-arc', produceId: crop.id }, 950);
        spawnWorldEffect({ x: pos.x, y: pos.y, kind: 'sparkles' });
        spawnWorldEffect({
          x: pos.x,
          y: pos.y - 5,
          kind: 'text',
          text: `+x${qty} ${crop.name}${goldBonus ? ` +${goldBonus}g` : ''}`,
          color: '#fef08a',
        });
        let didLevel = false;
        let nextLvNum = farm.level;
        updateFarm((prev) => {
          const lv = addFarmXp(prev, crop.xpReward);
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
                    watered: prev.weather === 'rainy',
                    hasPest: false,
                    fertilized: false,
                  }
                : p
            ),
          };
        });
        pushToast(
          `🌾 Thu hoạch x${qty} ${crop.name}${goldBonus ? ` (+${goldBonus}g)` : ''}!`,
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
      x: Math.max(54, coord.x - 5.5),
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
            const qty = correct > 0 ? 2 : 1;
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
              const lv = addFarmXp(prev, 18);
              didLevel = lv.leveledUp;
              nextLvNum = lv.level;
              return {
                ...prev,
                gold: prev.gold + (correct > 0 ? 12 : 0),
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
            spawnWorldEffect({
              x: playerPosRef.current.x,
              y: playerPosRef.current.y - 5,
              kind: 'text',
              text: `💧 +4 Nước  +${15 + correct * 5}g`,
              color: '#bae6fd',
            });
            let didLevel = false;
            let nextLvNum = farm.level;
            updateFarm((prev) => {
              const lv = addFarmXp(prev, 15 + correct * 5);
              didLevel = lv.leveledUp;
              nextLvNum = lv.level;
              return {
                ...prev,
                water: Math.min(prev.maxWater, prev.water + 4),
                gold: prev.gold + 15 + correct * 5,
                level: lv.level,
                xp: lv.xp,
              };
            });
            pushToast(
              `💧 +4 Nước & +${15 + correct * 5}g!`,
              'bg-[#dbeafe] border-[#0369a1] text-[#0c4a6e]'
            );
            grantXpToast(didLevel, nextLvNum);
          },
        });
      },
    });
  }, [zone, walkAndPerform, pickWords, farm.level, updateFarm, pushToast, grantXpToast, triggerPlayerAction, spawnWorldEffect]);

  const startNpcQuest = useCallback(
    (npc: ZoneNpcDef) => {
      setDialogueState(null);
      const words = pickWords(2, null, true);
      setQuizSession({
        actionLabel: `💬 Nhiệm vụ của ${npc.name}`,
        subtitle: npc.greetingLines[1] ?? npc.greetingLines[0],
        words,
        onComplete: (correct) => {
          setQuizSession(null);
          triggerPlayerAction('celebrate', 760);
          playFarmSfx('harvest');
          const unlocked = FARM_CROPS.filter((c) => c.unlockLevel <= Math.max(1, farm.level));
          const giftCrop = unlocked[Math.floor(Math.random() * unlocked.length)] ?? FARM_CROPS[0];
          const goldReward = 20 + correct * 10;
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
            const lv = addFarmXp(prev, 20 + correct * 6);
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
    [pickWords, farm.level, updateFarm, pushToast, grantXpToast, triggerPlayerAction, spawnWorldEffect, showNpcBubble]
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
        triggerPlayerAction('fish', 0); // Hold animated fishing rod while quiz is active!
        playFarmSfx('fish-cast');
        spawnWorldEffect({ x: 71, y: 61, kind: 'ripple' }, 1000);
        window.setTimeout(() => {
          spawnWorldEffect({ x: 71, y: 61, kind: 'ripple' }, 1000);
        }, 420);

        const words = pickWords(2, null, false);
        setQuizSession({
          actionLabel: '🎣 Câu cá tại Hồ Rừng',
          subtitle: 'Trả lời đúng để kéo lên 2 con Cá vàng sông (+15g thưởng)!',
          words,
          onComplete: (correct) => {
            setQuizSession(null);
            triggerPlayerAction('celebrate', 740);
            playFarmSfx('fish-catch');
            const qty = correct === words.length ? 2 : 1;
            const goldBonus = correct === words.length ? 15 : 0;
            spawnWorldEffect({ x: 72, y: 58, kind: 'ripple' }, 950);
            spawnWorldEffect({ x: 72, y: 58, kind: 'water-splash' });
            spawnWorldEffect({ x: 71, y: 56, kind: 'item-arc', produceId: 'fish' }, 950);
            spawnWorldEffect({
              x: 68,
              y: 50,
              kind: 'text',
              text: `🎣 +x${qty} Cá vàng${goldBonus ? ` +${goldBonus}g` : ''}!`,
              color: '#bae6fd',
            });
            let didLevel = false;
            let nextLvNum = farm.level;
            updateFarm((prev) => {
              const lv = addFarmXp(prev, 24);
              didLevel = lv.leveledUp;
              nextLvNum = lv.level;
              return {
                ...prev,
                gold: prev.gold + goldBonus,
                level: lv.level,
                xp: lv.xp,
                produce: {
                  ...prev.produce,
                  fish: (prev.produce.fish ?? 0) + qty,
                },
              };
            });
            pushToast(
              `🎣 Câu được x${qty} Cá vàng sông${goldBonus ? ` (+${goldBonus}g)` : ''}!`,
              'bg-[#dbeafe] border-[#0369a1] text-[#0c4a6e]'
            );
            grantXpToast(didLevel, nextLvNum);
          },
        });
      },
    });
  }, [walkAndPerform, setFacingSafe, triggerPlayerAction, spawnWorldEffect, pickWords, farm.level, updateFarm, pushToast, grantXpToast]);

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
              const qty = correct > 0 ? 2 : 1;
              const gotFert = correct > 0 && Math.random() < 0.35;
              spawnWorldEffect({ x: spot.x, y: spot.y, kind: 'item-arc', produceId: spot.produceId }, 950);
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
                const lv = addFarmXp(prev, 16);
                didLevel = lv.leveledUp;
                nextLvNum = lv.level;
                return {
                  ...prev,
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
    [walkAndPerform, forageReadyAt, nowMs, pickWords, farm.level, updateFarm, pushToast, grantXpToast, triggerPlayerAction, spawnWorldEffect]
  );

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

  // Dynamic proximity interactables list for the current zone
  const interactables = useMemo<InteractableTarget[]>(() => {
    const list: InteractableTarget[] = ZONE_PORTALS[zone].map((p) => ({
      id: p.id,
      x: p.x,
      y: p.y,
      radius: p.radius + 5,
      label: `[E] ${p.label}`,
      run: () => travelToZone(p.targetZone, p.spawnX, p.spawnY),
    }));

    if (zone === 'farm') {
      list.push(
        { id: 'farm-shop', x: 23, y: 24, radius: 13, label: '[E] Cửa hàng', run: openShop },
        { id: 'farm-home', x: 70, y: 24, radius: 13, label: '[E] Đổi thời tiết', run: toggleWeatherAmbiance },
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
    } else {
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
    }
    return list;
  }, [
    zone,
    nowMs,
    forageReadyAt,
    travelToZone,
    openShop,
    openOrders,
    toggleWeatherAmbiance,
    handleQuickRefillQuiz,
    openNpcDialogue,
    handleFishing,
    handleShrineInteract,
    handleForage,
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

  // Smooth GPU-accelerated 60fps movement loop with velocity easing, 4-dir stride & dust puffs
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

        const speedX = 24; // % width per sec
        const speedY = 39; // % height per sec (matches 16:9 visually)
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

        // Crisp Stardew acceleration & snappy friction deceleration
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

          // Stuck waypoint guard so Farmer never marches in place against a corner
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

        const actualMoving =
          Math.hypot(velRef.current.x, velRef.current.y * 0.5625) > 0.9;

        if (actualMoving !== walkingStateRef.current) {
          walkingStateRef.current = actualMoving;
          setPlayerWalking(actualMoving);
        }

        if (actualMoving) {
          stepSfxAccumRef.current += dt;
          if (stepSfxAccumRef.current >= 0.27) {
            stepSfxAccumRef.current = 0;
            playFarmSfx(zone === 'town' ? 'step-stone' : 'step-grass');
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

        // Check auto-portal transition when player walks onto portal glow
        if (Date.now() > portalLockRef.current && !pendingActionRef.current) {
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

        // Nearest interactable prompt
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
  }, [zone, modalOpen, travelToZone, applyPlayerDomTransform, setFacingSafe, spawnDustPuff]);

  // Clear stuck fishing rod pose if quiz is dismissed via X button
  useEffect(() => {
    if (!quizSession && playerAction === 'fish') {
      setPlayerAction(null);
    }
  }, [quizSession, playerAction]);

  // Click empty ground on map to walk there via smart A* gate pathfinding!
  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget && !(e.target as HTMLElement).dataset.walkable) return;
    if (!mapStageRef.current || dialogueState) return;
    const rect = mapStageRef.current.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    pendingActionRef.current = null;
    const path = findWalkPath(
      zone,
      playerPosRef.current.x,
      playerPosRef.current.y,
      rawX,
      rawY
    );
    waypointsRef.current = path;
    lastProgressRef.current = {
      x: playerPosRef.current.x,
      y: playerPosRef.current.y,
      stuckTime: 0,
    };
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
    let didLevel = false;
    let nextLvNum = farm.level;
    updateFarm((prev) => {
      const nextProduce = { ...prev.produce };
      for (const it of order.items) {
        nextProduce[it.produceId] = Math.max(0, (nextProduce[it.produceId] ?? 0) - it.count);
      }
      const lv = addFarmXp(prev, order.rewardXp);
      didLevel = lv.leveledUp;
      nextLvNum = lv.level;
      return {
        ...prev,
        gold: prev.gold + order.rewardGold,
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
      `🚚 Giao đơn thành công! +${order.rewardGold}g`,
      'bg-[#dcfce7] border-[#15803d] text-[#14532d]'
    );
    grantXpToast(didLevel, nextLvNum);
  };

  const handleSellProduce = (produceId: ProduceId, qty: number) => {
    const def = PRODUCE_MAP[produceId];
    const earned = def.sellPrice * qty;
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

  return (
    <div className="space-y-3" onPointerDown={ensureBgmStarted}>
      {/* Compact Stardew Valley Wooden Top HUD */}
      <div className="sdv-wood-panel rounded-xl px-3.5 py-2.5 text-[#fef3c7] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-lg bg-[#47250e] border-2 border-[#facc15] flex flex-col items-center justify-center leading-none shrink-0">
              <span className="text-[8px] font-mono text-[#fde68a]">LV</span>
              <span className="text-base font-bold font-mono text-[#fef08a]">{farm.level}</span>
            </div>
            <div>
              <div className="text-xs sm:text-sm font-bold leading-tight">
                {getFarmerTitle(farm.level)}
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <div className="w-24 sm:w-32 h-2 rounded-sm bg-[#2d1607] border border-[#b67332]/50 overflow-hidden">
                  <div
                    className="h-full bg-[#4ade80] transition-all duration-300"
                    style={{ width: `${xpPct}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono text-[#fde68a]">
                  {farm.xp}/{xpNeed} XP
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono font-bold">
            <span className="px-2 py-1 rounded bg-[#3f200b] border border-[#facc15]/70 text-[#fde047]">
              🪙 {farm.gold}g
            </span>
            <span className="px-2 py-1 rounded bg-[#3f200b] border border-[#38bdf8]/70 text-[#7dd3fc]">
              💧 {farm.water}/{farm.maxWater}
            </span>
            <span className="px-2 py-1 rounded bg-[#3f200b] border border-[#c084fc]/70 text-[#e9d5ff]">
              ✨ {farm.fertilizer}
            </span>
            <button
              type="button"
              onClick={toggleWeatherAmbiance}
              className="px-2 py-1 rounded bg-[#562c0f] hover:bg-[#3f200b] border border-[#fef3c7]/35 cursor-pointer"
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
              title={bgmEnabled ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              className={`px-2 py-1 rounded border cursor-pointer transition-colors ${
                bgmEnabled
                  ? 'bg-[#15803d] hover:bg-[#166534] border-[#86efac] text-[#dcfce7]'
                  : 'bg-[#3f200b] hover:bg-[#562c0f] border-[#fef3c7]/25 text-[#fef3c7]/55'
              }`}
            >
              {bgmEnabled ? '🎵 Nhạc' : '🎵 Tắt'}
            </button>
            <button
              type="button"
              onClick={handleToggleSfx}
              aria-label="Hiệu ứng âm thanh"
              title={sfxEnabled ? 'Tắt hiệu ứng SFX' : 'Bật hiệu ứng SFX'}
              className={`px-2 py-1 rounded border cursor-pointer transition-colors ${
                sfxEnabled
                  ? 'bg-[#b45309] hover:bg-[#92400e] border-[#fde047] text-[#fef3c7]'
                  : 'bg-[#3f200b] hover:bg-[#562c0f] border-[#fef3c7]/25 text-[#fef3c7]/55'
              }`}
            >
              {sfxEnabled ? '🔊 SFX' : '🔇 SFX'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={openShop}
              className="h-8 px-2.5 rounded-md bg-[#facc15] hover:bg-[#eab308] text-[#451a03] border-2 border-[#713f12] text-xs font-bold cursor-pointer"
            >
              🏪 Cửa hàng
            </button>
            <button
              type="button"
              onClick={() => openOrders('orders')}
              className="h-8 px-2.5 rounded-md bg-[#fb923c] hover:bg-[#f97316] text-[#431407] border-2 border-[#7c2d12] text-xs font-bold cursor-pointer"
            >
              🚚 Đơn hàng
              {readyOrderCount > 0 && (
                <span className="ml-1 px-1.5 rounded-full bg-[#dc2626] text-white text-[10px] font-mono">
                  {readyOrderCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => openOrders('barn')}
              className="h-8 px-2.5 rounded-md bg-[#fae8be] hover:bg-[#fde68a] text-[#361d0b] border-2 border-[#6b3818] text-xs font-bold cursor-pointer"
            >
              🎒 Kho
            </button>
            <button
              type="button"
              onClick={handleQuickRefillQuiz}
              className="h-8 px-2.5 rounded-md bg-[#38bdf8] hover:bg-[#0ea5e9] text-[#082f49] border-2 border-[#0369a1] text-xs font-bold cursor-pointer"
            >
              💦 +4 Nước
            </button>
          </div>
        </div>

        {/* Multi-Zone World Map Quick-Travel Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#47250e]/60">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                {
                  id: 'farm',
                  label: 'Nông trại',
                  icon: '🏡',
                  badge: farm.plots.filter((p) => p.cropId && p.stage >= p.maxStage).length,
                },
                { id: 'town', label: 'Thị trấn', icon: '🏘️', badge: readyNpcCount },
                { id: 'woods', label: 'Rừng & Hồ câu', icon: '🌲', badge: readyForageCount },
              ] as const
            ).map((z) => {
              const active = zone === z.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => travelToZone(z.id)}
                  className={`h-8 px-3 rounded-md inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer transition-all ${
                    active
                      ? 'sdv-slot-active text-[#361d0b]'
                      : 'bg-[#562c0f] hover:bg-[#3f200b] text-[#fef3c7] border border-[#facc15]/30'
                  }`}
                >
                  <span>{z.icon}</span>
                  <span>{z.label}</span>
                  {z.badge > 0 && (
                    <span className="px-1.5 rounded-full bg-[#22c55e] text-[#052e16] text-[10px] font-mono leading-tight">
                      {z.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <span className="text-[11px] font-mono text-[#fde68a]/90">
            📍 {ZONE_META[zone].icon} {ZONE_META[zone].name}
          </span>
        </div>
      </div>

      {/* Playable 3-Zone Top-Down Stardew Valley RPG Canvas (strict stacking isolation!) */}
      <div className="sdv-wood-frame relative isolate rounded-xl overflow-hidden bg-[#2b4d1b] select-none">
        <div className="overflow-x-auto">
          <div
            ref={mapStageRef}
            onClick={handleStageClick}
            data-walkable="true"
            className="relative w-full min-w-[680px] aspect-[16/9] cursor-pointer"
          >
            {/* All 3 zone backgrounds stay pre-mounted for 0ms instant switching! */}
            {(['farm', 'town', 'woods'] as FarmZoneId[]).map((zId) => (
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

            {/* Atmospheric Weather Overlay */}
            {farm.weather === 'rainy' && (
              <>
                <div className="pointer-events-none absolute inset-0 bg-[#1e3a5f]/35 z-10" />
                <div className="pointer-events-none absolute inset-0 farm-rain opacity-65 z-[230]" />
              </>
            )}
            {farm.weather === 'sunset' && (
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
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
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
                  title="Cửa hàng (Hạt giống, Vật nuôi, Trang trí)"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#47250e]/95 border border-[#facc15] text-[10px] font-bold text-[#fef3c7] whitespace-nowrap shadow">
                    🏪 Cửa hàng
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleWeatherAmbiance}
                  style={{ left: '59%', top: '10%', width: '21.5%', height: '25%' }}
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
                  title="Thùng giao hàng — mở Đơn hàng hôm nay"
                >
                  {readyOrderCount > 0 && (
                    <span className="farm-float absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-[#dc2626] border border-white text-[9px] font-bold text-white whitespace-nowrap shadow">
                      Giao ({readyOrderCount})!
                    </span>
                  )}
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute -bottom-5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#47250e]/95 border border-[#facc15] text-[10px] font-bold text-[#fef3c7] whitespace-nowrap shadow">
                    🚚 Đơn hàng
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleQuickRefillQuiz}
                  style={{ left: '49.5%', top: '76%', width: '16%', height: '20%' }}
                  className="group absolute z-20 rounded-full cursor-pointer transition-all hover:bg-[#38bdf8]/15 hover:ring-2 hover:ring-[#7dd3fc]"
                  title="Ao cá — bấm để ôn 3 từ và múc +4 Nước!"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#0c4a6e]/95 border border-[#7dd3fc] text-[10px] font-bold text-[#e0f2fe] whitespace-nowrap shadow">
                    💧 Múc nước (+4)
                  </span>
                </button>

                {DECOR_ANCHORS.map((anchor) => {
                  const placed = farm.placedDecors[anchor.id];
                  const showPlaceholder = tool === 'decor' && !placed;
                  return (
                    <button
                      key={anchor.id}
                      type="button"
                      onClick={() => handleDecorSlotClick(anchor.id)}
                      style={{ left: anchor.left, top: anchor.top }}
                      title={
                        placed ? DECOR_MAP[placed].name : `${anchor.label} — bấm để đặt trang trí`
                      }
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
                          title={`Khai hoang ô đất (${unlockPrice}g)`}
                          className="sdv-soil-locked relative rounded-[4px] flex flex-col items-center justify-center cursor-pointer transition-colors group"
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
                            : 'Ô đất trống — bấm để gieo hạt'
                        }
                        className={`relative rounded-[4px] flex items-center justify-center cursor-pointer transition-transform active:scale-95 ${
                          plot.watered ? 'sdv-soil-wet' : 'sdv-soil-dry'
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
                                {!plot.watered ? '💧' : ''}
                              </span>
                            )}
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>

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
                  title="Tiệm Tạp Hóa — mua hạt giống, vật nuôi & trang trí"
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
                  title="Quầy Chợ phiên — mua hạt giống & vật tư"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#47250e]/95 border border-[#facc15] text-[10px] font-bold text-[#fef3c7] whitespace-nowrap shadow">
                    🧺 Quầy Chợ
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => openOrders('orders')}
                  style={{ left: '81.5%', top: '28%', width: '10.5%', height: '16%' }}
                  className="group absolute z-20 rounded-lg cursor-pointer transition-all hover:bg-[#fde047]/20 hover:ring-2 hover:ring-[#fde047]"
                  title="Bảng Đơn Hàng Thị Trấn"
                >
                  {readyOrderCount > 0 && (
                    <span className="farm-float absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-[#dc2626] border border-white text-[9px] font-bold text-white whitespace-nowrap shadow">
                      Giao ({readyOrderCount})!
                    </span>
                  )}
                  <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#47250e]/95 border border-[#facc15] text-[10px] font-bold text-[#fef3c7] whitespace-nowrap shadow">
                    📋 Đơn hàng
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleQuickRefillQuiz}
                  style={{ left: '41%', top: '36%', width: '18%', height: '27%' }}
                  className="group absolute z-20 rounded-full cursor-pointer transition-all hover:bg-[#38bdf8]/15 hover:ring-2 hover:ring-[#7dd3fc]"
                  title="Đài phun nước — ôn 3 từ để lấy +4 Nước!"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#0c4a6e]/95 border border-[#7dd3fc] text-[10px] font-bold text-[#e0f2fe] whitespace-nowrap shadow">
                    💧 Lấy nước (+4)
                  </span>
                </button>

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
                  title="Đền Thời Tiết Cổ Đại — ôn 3 từ để cầu mưa miễn phí!"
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
                  title="Bến câu cá — ôn 2 từ để câu Cá vàng sông!"
                >
                  <span className="farm-float absolute -top-4 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#0284c7] border-2 border-[#e0f2fe] text-[10px] font-bold text-white whitespace-nowrap shadow-md">
                    🎣 Câu cá từ vựng
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleFishing}
                  style={{ left: '70%', top: '38%', width: '20%', height: '42%' }}
                  className="absolute z-15 rounded-full cursor-pointer hover:bg-[#38bdf8]/10 transition-colors"
                  title="Hồ câu — bấm để câu cá!"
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
                      title={ready ? `Hái ${spot.label}` : `${spot.label} (${secLeft}s)`}
                    >
                      {ready ? (
                        <>
                          <div className="farm-float transition-transform group-hover:scale-115">
                            <ProduceIcon
                              produceId={spot.produceId}
                              className="w-10 h-10 sm:w-12 sm:h-12"
                            />
                          </div>
                          <div className="w-7 h-1.5 -mt-1 rounded-full bg-black/30 blur-[1px]" />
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
        </div>

        {/* Sleek Bottom Control Hint Pill */}
        {!dialogueState && (
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-[240] hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-[#2d1607]/85 border border-[#facc15]/40 text-[10px] font-mono text-[#fef3c7]/95 whitespace-nowrap shadow">
            <span>
              Di chuyển: <b>WASD / Phím mũi tên</b> hoặc <b>bấm lên đất</b>
            </span>
            <span className="opacity-50">•</span>
            <span>
              Tương tác: <b>Click / Phím E</b>
            </span>
          </div>
        )}
      </div>

      {/* Bottom Stardew Valley Wooden Hotbar */}
      <div className="sdv-wood-panel rounded-xl p-2.5 space-y-2">
        {zone === 'farm' ? (
          <>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {(
                [
                  { id: 'hand', key: '1', label: 'Tay tự động', icon: '✋' },
                  { id: 'seed', key: '2', label: 'Gieo hạt', icon: '🌱' },
                  { id: 'water', key: '3', label: 'Tưới nước', icon: '💧' },
                  { id: 'pest', key: '4', label: 'Bắt sâu', icon: '🐛' },
                  { id: 'fertilize', key: '5', label: 'Bón phân', icon: '✨' },
                  { id: 'decor', key: '6', label: 'Trang trí', icon: '🏡' },
                ] as const
              ).map((t) => {
                const active = tool === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      playFarmSfx('ui-click');
                      setTool(t.id);
                    }}
                    className={`relative h-12 rounded-lg flex flex-col items-center justify-center cursor-pointer transition-all text-[#361d0b] ${
                      active
                        ? 'sdv-slot-active -translate-y-0.5'
                        : 'sdv-slot opacity-90 hover:opacity-100'
                    }`}
                  >
                    <span className="absolute top-0.5 left-1.5 text-[9px] font-mono font-bold opacity-70">
                      {t.key}
                    </span>
                    <span className="text-base leading-none">{t.icon}</span>
                    <span className="text-[10px] font-bold mt-0.5 truncate max-w-full px-1">
                      {t.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {(tool === 'seed' || tool === 'hand') && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#47250e]/60">
                <div className="flex flex-wrap items-center gap-1.5">
                  {FARM_CROPS.map((c) => {
                    const count = farm.seeds[c.id] ?? 0;
                    const active = selectedSeed === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          playFarmSfx('ui-click');
                          setSelectedSeed(c.id);
                        }}
                        className={`h-8 px-2 rounded-md inline-flex items-center gap-1 text-xs font-bold text-[#361d0b] cursor-pointer ${
                          active ? 'sdv-slot-active' : 'sdv-slot opacity-85 hover:opacity-100'
                        }`}
                      >
                        <ProduceIcon produceId={c.id} className="w-5 h-5" />
                        <span className="font-mono">x{count}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 text-xs text-[#fde68a] font-semibold">
                  <span className="hidden sm:inline">Chủ đề ôn:</span>
                  <select
                    value={selectedTopicId}
                    onChange={(e) => setSelectedTopicId(e.target.value)}
                    className="h-8 px-2 rounded-md bg-[#3f200b] border border-[#facc15]/60 text-[#fef3c7] text-xs outline-none"
                  >
                    {topicOptions.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.titleVi}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {tool === 'decor' && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#47250e]/60">
                {ownedDecorList.length === 0 ? (
                  <span className="text-xs text-[#fde68a]">
                    Kho đồ trang trí đang trống — ghé <b>Cửa hàng → Trang trí</b> để mua thêm!
                  </span>
                ) : (
                  ownedDecorList.map((d) => {
                    const qty = farm.ownedDecors[d.id] ?? 0;
                    const active = selectedDecor === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          playFarmSfx('ui-click');
                          setSelectedDecor(d.id);
                        }}
                        className={`h-9 px-2.5 rounded-md inline-flex items-center gap-1.5 text-xs font-bold text-[#361d0b] cursor-pointer ${
                          active ? 'sdv-slot-active' : 'sdv-slot opacity-90 hover:opacity-100'
                        }`}
                      >
                        <DecorSprite decorId={d.id} className="w-6 h-6" />
                        <span>{d.name}</span>
                        <span className="font-mono opacity-80">x{qty}</span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </>
        ) : zone === 'town' ? (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#fef3c7]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[#fde047]">🏘️ Quảng trường Thị trấn:</span>
              <span>
                Trò chuyện <b>Cô Lan</b> &amp; <b>Anh Minh</b> để nghe mẹo tiếng Anh &amp; nhận nhiệm vụ tặng vàng + hạt giống!
              </span>
            </div>
            <button
              type="button"
              onClick={() => travelToZone('farm')}
              className="h-8 px-3 rounded-md sdv-slot-active text-[#361d0b] text-xs font-bold cursor-pointer"
            >
              🏡 Về Nông trại
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#fef3c7]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[#7dd3fc]">🌲 Rừng &amp; Hồ câu:</span>
              <span className="inline-flex items-center gap-1">
                <ProduceIcon produceId="fish" className="w-5 h-5" /> x{farm.produce.fish ?? 0}
              </span>
              <span className="inline-flex items-center gap-1">
                <ProduceIcon produceId="mushroom" className="w-5 h-5" /> x
                {farm.produce.mushroom ?? 0}
              </span>
              <span className="inline-flex items-center gap-1">
                <ProduceIcon produceId="berry" className="w-5 h-5" /> x{farm.produce.berry ?? 0}
              </span>
              <span className="opacity-80 hidden md:inline">
                • Câu cá ở Bến gỗ, hái nấm/quả mọng, cầu mưa tại Đền cổ!
              </span>
            </div>
            <button
              type="button"
              onClick={() => travelToZone('farm')}
              className="h-8 px-3 rounded-md sdv-slot-active text-[#361d0b] text-xs font-bold cursor-pointer"
            >
              🏡 Về Nông trại
            </button>
          </div>
        )}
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
    </div>
  );
};
