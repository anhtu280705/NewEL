import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ANIMAL_MAP,
  CROP_MAP,
  DECOR_MAP,
  DECOR_SLOTS,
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
  ProduceId,
  VocabWord,
  WeatherType,
} from '../../types';
import { FarmOrdersModal } from './FarmOrdersModal';
import { FarmShopModal } from './FarmShopModal';
import { FarmQuizSession, FarmVocabModal } from './FarmVocabModal';
import {
  AnimalSprite,
  CropSprite,
  DecorSprite,
  FarmhouseSprite,
  PestSprite,
  ProduceIcon,
  TruckSprite,
} from './pixelSprites';

type FarmTool = 'hand' | 'seed' | 'water' | 'pest' | 'fertilize' | 'decor';

interface ToastItem {
  id: number;
  text: string;
  color: string;
}

function playFarmSfx(type: 'coin' | 'water' | 'plant' | 'harvest' | 'levelup', muted: boolean) {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.08, now);

    if (type === 'coin') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(988, now);
      osc.frequency.setValueAtTime(1319, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === 'water') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (type === 'plant') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(390, now + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'harvest') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523, now);
      osc.frequency.setValueAtTime(659, now + 0.07);
      osc.frequency.setValueAtTime(784, now + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else {
      osc.type = 'square';
      osc.frequency.setValueAtTime(523, now);
      osc.frequency.setValueAtTime(659, now + 0.08);
      osc.frequency.setValueAtTime(784, now + 0.16);
      osc.frequency.setValueAtTime(1047, now + 0.24);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    }
    window.setTimeout(() => void ctx.close().catch(() => {}), 550);
  } catch {
    // Ignore audio errors
  }
}

export const FarmView: React.FC = () => {
  const { state, allWords, allTopics, dueWordsToday, bookmarkedWords, updateFarm } = useApp();
  const farm = state.farm;

  const [tool, setTool] = useState<FarmTool>('hand');
  const [selectedSeed, setSelectedSeed] = useState<CropId>('turnip');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('daily');
  const [selectedDecor, setSelectedDecor] = useState<DecorId | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  const [ordersModal, setOrdersModal] = useState<'orders' | 'barn' | null>(null);
  const [quizSession, setQuizSession] = useState<FarmQuizSession | null>(null);
  const [muted, setMuted] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(0);

  // Live pasture animal wander positions (percentage inside pasture box)
  const [animalCoords, setAnimalCoords] = useState<
    Record<string, { x: number; y: number; flip: boolean }>
  >({});

  const pushToast = useCallback((text: string, color = 'bg-[#fef3c7] border-[#b45309] text-[#451a03]') => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev.slice(-3), { id, text, color }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2400);
  }, []);

  // Refresh clock for animal timers + gentle passive water refill (+1 every 90s)
  useEffect(() => {
    const tick = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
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

  // Animate animals wandering inside the meadow
  useEffect(() => {
    const initCoords = () => {
      setAnimalCoords((prev) => {
        const next = { ...prev };
        farm.animals.forEach((a, idx) => {
          if (!next[a.id]) {
            next[a.id] = {
              x: 12 + ((idx * 23) % 72),
              y: 22 + ((idx * 29) % 52),
              flip: false,
            };
          }
        });
        return next;
      });
    };
    initCoords();

    const move = window.setInterval(() => {
      setAnimalCoords((prev) => {
        const next = { ...prev };
        for (const a of farm.animals) {
          const cur = next[a.id] ?? { x: 40, y: 40, flip: false };
          const dx = (Math.random() - 0.5) * 26;
          const dy = (Math.random() - 0.5) * 20;
          const nx = Math.max(8, Math.min(86, cur.x + dx));
          const ny = Math.max(16, Math.min(76, cur.y + dy));
          next[a.id] = { x: nx, y: ny, flip: dx < 0 };
        }
        return next;
      });
    }, 2800);
    return () => window.clearInterval(move);
  }, [farm.animals]);

  // Subtle pest spawning (lower chance if player owns a Guard Dog or Scarecrow!)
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
        const plots = prev.plots.map((p) =>
          p.index === target.index ? { ...p, hasPest: true } : p
        );
        return { ...prev, plots };
      });
    }, 45_000);
    return () => window.clearInterval(timer);
  }, [farm.animals, farm.placedDecors, updateFarm]);

  // Keyboard shortcuts 1..6 for hotbar tools
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || quizSession || shopOpen || ordersModal) {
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
      if (map[e.key]) setTool(map[e.key]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quizSession, shopOpen, ordersModal]);

  const pickWords = useCallback(
    (count: number, topicId?: string | null, preferDue = false): VocabWord[] => {
      let pool: VocabWord[] = [];
      if (preferDue) {
        pool = [...dueWordsToday, ...bookmarkedWords];
      }
      if (pool.length < count && topicId) {
        const topicWords = allWords.filter((w) => w.topicId === topicId);
        pool = [...pool, ...topicWords];
      }
      if (pool.length < count) {
        pool = [...pool, ...allWords];
      }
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

  const grantXpToast = useCallback(
    (leveledUp: boolean, newLevel: number) => {
      if (leveledUp) {
        playFarmSfx('levelup', muted);
        pushToast(
          `🎉 Lên cấp Lv.${newLevel} (${getFarmerTitle(newLevel)})!`,
          'bg-[#fde047] border-[#a16207] text-[#451a03]'
        );
      }
    },
    [muted, pushToast]
  );

  const handlePlant = (plot: FarmPlot) => {
    const crop = CROP_MAP[selectedSeed];
    const owned = farm.seeds[selectedSeed] ?? 0;
    if (owned <= 0) {
      pushToast(`Hết hạt ${crop.name}! Hãy mua thêm ở Cửa hàng.`, 'bg-[#fee2e2] border-[#dc2626] text-[#7f1d1d]');
      setShopOpen(true);
      return;
    }
    playFarmSfx('plant', muted);
    updateFarm((prev) => {
      const plots = prev.plots.map((p) =>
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
      );
      return {
        ...prev,
        seeds: { ...prev.seeds, [selectedSeed]: Math.max(0, (prev.seeds[selectedSeed] ?? 0) - 1) },
        plots,
      };
    });
    pushToast(`🌱 Đã gieo ${crop.name}!`);
  };

  const handleWaterPlot = (plot: FarmPlot) => {
    if (!plot.cropId || plot.stage >= plot.maxStage) return;
    if (farm.water <= 0) {
      pushToast('Hết nước tưới! Bấm "Ôn 3 từ (+4 Nước)" hoặc mua Bình nước.', 'bg-[#dbeafe] border-[#0284c7] text-[#0c4a6e]');
      return;
    }
    const words = pickWords(2, plot.topicId, false);
    setQuizSession({
      actionLabel: '💧 Tưới nước & Ôn từ',
      subtitle: `Trả lời nhanh để cây ${CROP_MAP[plot.cropId].name} lớn lên!`,
      words,
      onComplete: (correct) => {
        setQuizSession(null);
        playFarmSfx('water', muted);
        let didLevel = false;
        let nextLvNum = farm.level;
        updateFarm((prev) => {
          const grow = correct === words.length ? 2 : 1;
          const xpGain = 10 + correct * 6;
          const lv = addFarmXp(prev, xpGain);
          didLevel = lv.leveledUp;
          nextLvNum = lv.level;
          const plots = prev.plots.map((p) =>
            p.index === plot.index && p.cropId
              ? {
                  ...p,
                  stage: Math.min(p.maxStage, p.stage + grow),
                  watered: true,
                  lastCareAt: new Date().toISOString(),
                }
              : p
          );
          return {
            ...prev,
            water: Math.max(0, prev.water - 1),
            gold: prev.gold + correct * 5,
            level: lv.level,
            xp: lv.xp,
            plots,
          };
        });
        pushToast(`💧 Cây lớn lên! +${correct * 5}g`, 'bg-[#dbeafe] border-[#0284c7] text-[#0c4a6e]');
        grantXpToast(didLevel, nextLvNum);
      },
    });
  };

  const handleRescuePest = (plot: FarmPlot) => {
    if (!plot.hasPest || !plot.cropId) return;
    const words = pickWords(2, plot.topicId, true);
    setQuizSession({
      actionLabel: '🐛 Bắt sâu & Cứu cây',
      subtitle: 'Ôn lại từ hay quên để đuổi sâu khỏi luống cây!',
      words,
      onComplete: (correct) => {
        setQuizSession(null);
        playFarmSfx('harvest', muted);
        let didLevel = false;
        let nextLvNum = farm.level;
        updateFarm((prev) => {
          const xpGain = 16 + correct * 6;
          const lv = addFarmXp(prev, xpGain);
          didLevel = lv.leveledUp;
          nextLvNum = lv.level;
          const plots = prev.plots.map((p) =>
            p.index === plot.index ? { ...p, hasPest: false, stage: Math.min(p.maxStage, p.stage + (correct > 0 ? 1 : 0)) } : p
          );
          return {
            ...prev,
            gold: prev.gold + 15 + correct * 6,
            level: lv.level,
            xp: lv.xp,
            plots,
          };
        });
        pushToast(`✨ Đã bắt sâu! +${15 + correct * 6}g`, 'bg-[#dcfce7] border-[#16a34a] text-[#14532d]');
        grantXpToast(didLevel, nextLvNum);
      },
    });
  };

  const handleHarvestPlot = (plot: FarmPlot) => {
    if (!plot.cropId || plot.stage < plot.maxStage) return;
    const crop = CROP_MAP[plot.cropId];
    const words = pickWords(1, plot.topicId, false);
    setQuizSession({
      actionLabel: `🌾 Thu hoạch ${crop.name}`,
      subtitle: 'Trả lời đúng để nhận thêm thưởng vàng & nhân đôi nông sản!',
      words,
      onComplete: (correct) => {
        setQuizSession(null);
        playFarmSfx('harvest', muted);
        const qty = correct === words.length ? 2 : 1;
        const goldBonus = correct === words.length ? 15 : 0;
        let didLevel = false;
        let nextLvNum = farm.level;
        updateFarm((prev) => {
          const lv = addFarmXp(prev, crop.xpReward);
          didLevel = lv.leveledUp;
          nextLvNum = lv.level;
          const plots = prev.plots.map((p) =>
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
          );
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
            plots,
          };
        });
        pushToast(
          `🌾 Thu hoạch x${qty} ${crop.name}${goldBonus ? ` (+${goldBonus}g)` : ''}!`,
          'bg-[#dcfce7] border-[#16a34a] text-[#14532d]'
        );
        grantXpToast(didLevel, nextLvNum);
      },
    });
  };

  const handleFertilizePlot = (plot: FarmPlot) => {
    if (!plot.cropId || plot.stage >= plot.maxStage) return;
    if (farm.fertilizer <= 0) {
      pushToast('Hết phân bón! Mua thêm ở Cửa hàng hoặc hoàn thành bài Đọc hiểu.', 'bg-[#fee2e2] border-[#dc2626] text-[#7f1d1d]');
      return;
    }
    playFarmSfx('plant', muted);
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
    if (!plot.unlocked) {
      const price = PLOT_UNLOCK_PRICES[plot.index] ?? 150;
      if (farm.gold < price) {
        pushToast(`Cần ${price}g để mở rộng ô đất này!`, 'bg-[#fee2e2] border-[#dc2626] text-[#7f1d1d]');
        return;
      }
      playFarmSfx('coin', muted);
      updateFarm((prev) => ({
        ...prev,
        gold: prev.gold - price,
        plots: prev.plots.map((p) => (p.index === plot.index ? { ...p, unlocked: true } : p)),
      }));
      pushToast(`🔨 Đã mở rộng ô đất mới! (-${price}g)`, 'bg-[#fef3c7] border-[#b45309] text-[#451a03]');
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
      else pushToast('Luống cây này sạch sâu bệnh rồi!');
      return;
    }
    if (tool === 'fertilize') {
      handleFertilizePlot(plot);
      return;
    }

    // Smart contextual Hand tool
    if (!plot.cropId) {
      handlePlant(plot);
    } else if (plot.stage >= plot.maxStage) {
      handleHarvestPlot(plot);
    } else if (plot.hasPest) {
      handleRescuePest(plot);
    } else {
      handleWaterPlot(plot);
    }
  };

  const handleAnimalClick = (animal: FarmAnimal) => {
    const def = ANIMAL_MAP[animal.type];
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
      subtitle: `Ôn nhanh 1 từ cùng ${animal.name} để nhận thêm Vàng & XP!`,
      words,
      onComplete: (correct) => {
        setQuizSession(null);
        playFarmSfx('harvest', muted);
        const qty = correct > 0 ? 2 : 1;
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
            produce: {
              ...prev.produce,
              [produceId]: (prev.produce[produceId] ?? 0) + qty,
            },
            animals: prev.animals.map((a) =>
              a.id === animal.id
                ? { ...a, readyAt: Date.now() + def.cooldownSec * 1000, lastFedAt: new Date().toISOString() }
                : a
            ),
          };
        });
        pushToast(`🎁 Thu hoạch x${qty} ${def.produceName}!`, 'bg-[#dcfce7] border-[#16a34a] text-[#14532d]');
        grantXpToast(didLevel, nextLvNum);
      },
    });
  };

  const handleQuickRefillQuiz = () => {
    const words = pickWords(3, null, true);
    setQuizSession({
      actionLabel: '💦 Ôn nhanh lấy Nước tưới',
      subtitle: 'Hoàn thành 3 từ vựng để nhận +4 Nước & +15 Vàng!',
      words,
      onComplete: (correct) => {
        setQuizSession(null);
        playFarmSfx('coin', muted);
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
        pushToast(`💧 +4 Nước & +${15 + correct * 5}g!`, 'bg-[#dbeafe] border-[#0284c7] text-[#0c4a6e]');
        grantXpToast(didLevel, nextLvNum);
      },
    });
  };

  const handleDecorSlotClick = (slotId: string) => {
    const current = farm.placedDecors[slotId];
    if (tool === 'decor' && selectedDecor) {
      const owned = farm.ownedDecors[selectedDecor] ?? 0;
      if (owned <= 0) {
        pushToast('Bạn không còn món này trong kho!');
        return;
      }
      playFarmSfx('plant', muted);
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
      // Return to inventory on click in decor mode
      if (tool === 'decor') {
        updateFarm((prev) => {
          const nextPlaced = { ...prev.placedDecors };
          delete nextPlaced[slotId];
          return {
            ...prev,
            ownedDecors: {
              ...prev.ownedDecors,
              [current]: (prev.ownedDecors[current] ?? 0) + 1,
            },
            placedDecors: nextPlaced,
          };
        });
        pushToast(`Đã cất ${DECOR_MAP[current].name} vào kho.`);
      } else {
        pushToast(`✨ ${DECOR_MAP[current].name} (chọn công cụ Trang trí [6] để đổi vị trí)`);
      }
    } else {
      setTool('decor');
      pushToast('Chọn đồ trang trí bên dưới rồi bấm vào ô này để đặt!');
    }
  };

  const handleBuySeed = (cropId: CropId) => {
    const def = CROP_MAP[cropId];
    if (farm.gold < def.seedPrice) return;
    playFarmSfx('coin', muted);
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
    if (farm.gold < def.price || farm.animals.length >= 8) return;
    playFarmSfx('coin', muted);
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
    pushToast(`🎉 Đã đón ${def.name} về nông trại!`);
  };

  const handleBuyDecor = (decorId: DecorId) => {
    const def = DECOR_MAP[decorId];
    if (farm.gold < def.price) return;
    playFarmSfx('coin', muted);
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
      if (farm.gold < SUPPLY_PRICES.waterRefill) return;
      playFarmSfx('water', muted);
      updateFarm((prev) => ({
        ...prev,
        gold: prev.gold - SUPPLY_PRICES.waterRefill,
        water: Math.min(prev.maxWater, prev.water + 5),
      }));
      pushToast('💧 Đã nạp thêm +5 Nước!');
    } else if (supply === 'fertilizer') {
      if (farm.gold < SUPPLY_PRICES.fertilizer) return;
      playFarmSfx('coin', muted);
      updateFarm((prev) => ({
        ...prev,
        gold: prev.gold - SUPPLY_PRICES.fertilizer,
        fertilizer: prev.fertilizer + 1,
      }));
      pushToast('✨ +1 Phân bón!');
    } else {
      if (farm.gold < SUPPLY_PRICES.rainTotem) return;
      playFarmSfx('water', muted);
      updateFarm((prev) => ({
        ...prev,
        gold: prev.gold - SUPPLY_PRICES.rainTotem,
        weather: 'rainy',
        plots: prev.plots.map((p) => (p.cropId ? { ...p, watered: true } : p)),
      }));
      pushToast('🌧️ Mưa đã rơi! Toàn bộ cây được tưới ẩm.', 'bg-[#dbeafe] border-[#0284c7] text-[#0c4a6e]');
    }
  };

  const handleFulfillOrder = (orderId: string) => {
    const order = farm.dailyOrders.find((o) => o.id === orderId);
    if (!order || order.completed) return;
    playFarmSfx('levelup', muted);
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
        dailyOrders: prev.dailyOrders.map((o) => (o.id === orderId ? { ...o, completed: true } : o)),
      };
    });
    pushToast(`🚚 Giao đơn thành công! +${order.rewardGold}g`, 'bg-[#dcfce7] border-[#16a34a] text-[#14532d]');
    grantXpToast(didLevel, nextLvNum);
  };

  const handleSellProduce = (produceId: ProduceId, qty: number) => {
    const def = PRODUCE_MAP[produceId];
    const earned = def.sellPrice * qty;
    playFarmSfx('coin', muted);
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

  const toggleWeatherAmbiance = () => {
    const order: WeatherType[] = ['sunny', 'sunset', 'rainy'];
    const next = order[(order.indexOf(farm.weather) + 1) % order.length];
    updateFarm((prev) => ({
      ...prev,
      weather: next,
      plots: next === 'rainy' ? prev.plots.map((p) => (p.cropId ? { ...p, watered: true } : p)) : prev.plots,
    }));
  };

  const xpNeed = xpForLevel(farm.level);
  const xpPct = Math.min(100, Math.round((farm.xp / xpNeed) * 100));

  const skyClass =
    farm.weather === 'rainy'
      ? 'from-[#334155] via-[#475569] to-[#64748b]'
      : farm.weather === 'sunset'
      ? 'from-[#7c2d12] via-[#ea580c] to-[#fdba74]'
      : 'from-[#0284c7] via-[#38bdf8] to-[#bae6fd]';

  const ownedDecorList = FARM_DECORS.filter((d) => (farm.ownedDecors[d.id] ?? 0) > 0);
  const topicOptions = allTopics.filter((t) => !t.isCustom);

  return (
    <div className="space-y-4">
      {/* Top Pixel Wooden HUD */}
      <div className="rounded-xl border-[3px] border-[#4a2e19] bg-[#7c4d25] text-[#fef3c7] p-3 sm:p-4 shadow-[0_6px_0_#3b2314]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Farmer Badge */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-[#5c3618] border-2 border-[#facc15] flex flex-col items-center justify-center leading-none shrink-0">
              <span className="text-[9px] text-[#fde68a] font-mono">LV</span>
              <span className="text-lg font-bold font-mono text-[#fef08a]">{farm.level}</span>
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">{getFarmerTitle(farm.level)}</div>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-28 sm:w-36 h-2.5 rounded-sm bg-[#3b2314] border border-[#2b1d14] overflow-hidden">
                  <div
                    className="h-full bg-[#4ade80] transition-all duration-300"
                    style={{ width: `${xpPct}%` }}
                  />
                </div>
                <span className="text-[11px] font-mono text-[#fde68a]">
                  {farm.xp}/{xpNeed} XP
                </span>
              </div>
            </div>
          </div>

          {/* Resource Counters */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-semibold">
            <span className="px-2.5 py-1.5 rounded-md bg-[#4a2e19] border border-[#facc15]/60 text-[#fde047]">
              🪙 {farm.gold}g
            </span>
            <span className="px-2.5 py-1.5 rounded-md bg-[#4a2e19] border border-[#38bdf8]/60 text-[#7dd3fc]">
              💧 {farm.water}/{farm.maxWater}
            </span>
            <span className="px-2.5 py-1.5 rounded-md bg-[#4a2e19] border border-[#c084fc]/60 text-[#e9d5ff]">
              ✨ {farm.fertilizer}
            </span>
            <button
              type="button"
              onClick={toggleWeatherAmbiance}
              title="Đổi thời tiết"
              className="px-2.5 py-1.5 rounded-md bg-[#5c3618] hover:bg-[#4a2e19] border border-[#fef3c7]/30 cursor-pointer"
            >
              {farm.weather === 'rainy' ? '🌧️ Mưa' : farm.weather === 'sunset' ? '🌅 Chiều' : '☀️ Nắng'}
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label="Âm thanh"
              className="p-1.5 rounded-md bg-[#5c3618] hover:bg-[#4a2e19] border border-[#fef3c7]/30 cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Action Shortcuts */}
        <div className="flex flex-wrap items-center gap-2 mt-3 pt-2.5 border-t border-[#5c3618]">
          <button
            type="button"
            onClick={() => setShopOpen(true)}
            className="h-8 px-3 rounded-md bg-[#facc15] hover:bg-[#eab308] text-[#451a03] border-2 border-[#713f12] text-xs font-bold cursor-pointer"
          >
            🏪 Cửa hàng
          </button>
          <button
            type="button"
            onClick={() => setOrdersModal('orders')}
            className="relative h-8 px-3 rounded-md bg-[#fb923c] hover:bg-[#f97316] text-[#431407] border-2 border-[#7c2d12] text-xs font-bold cursor-pointer"
          >
            🚚 Đơn hàng
            {readyOrderCount > 0 && (
              <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-[#ef4444] text-white text-[10px] font-mono">
                {readyOrderCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setOrdersModal('barn')}
            className="h-8 px-3 rounded-md bg-[#fef3c7] hover:bg-[#fde68a] text-[#451a03] border-2 border-[#78350f] text-xs font-bold cursor-pointer"
          >
            🎒 Kho bán đồ
          </button>
          <button
            type="button"
            onClick={handleQuickRefillQuiz}
            className="h-8 px-3 rounded-md bg-[#38bdf8] hover:bg-[#0ea5e9] text-[#082f49] border-2 border-[#0369a1] text-xs font-bold cursor-pointer ml-auto"
          >
            💦 Ôn 3 từ (+4 Nước)
          </button>
        </div>
      </div>

      {/* Main 16-bit Pixel Farm Stage */}
      <div className="relative rounded-xl overflow-hidden border-[4px] border-[#4a2e19] shadow-[0_10px_28px_rgba(0,0,0,0.35)] select-none">
        {/* Floating Toasts */}
        <div className="pointer-events-none fixed sm:absolute top-3 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-1.5">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`farm-pop px-3.5 py-1.5 rounded-md border-2 text-xs font-bold shadow-md whitespace-nowrap ${t.color}`}
            >
              {t.text}
            </div>
          ))}
        </div>

        {/* Sky Backdrop */}
        <div className={`relative h-32 sm:h-40 bg-gradient-to-b ${skyClass} overflow-hidden`}>
          {/* Sun / Clouds */}
          {farm.weather === 'sunny' && (
            <div className="absolute top-4 right-8 w-12 h-12 rounded-sm bg-[#fde047] border-4 border-[#fef08a] shadow-[0_0_24px_#fde047]" />
          )}
          {farm.weather === 'sunset' && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full bg-[#fed7aa] opacity-90 shadow-[0_0_32px_#fb923c]" />
          )}
          <div className="farm-cloud absolute top-5 left-10 w-20 h-6 bg-white/80 rounded-sm" />
          <div className="farm-cloud absolute top-9 left-1/3 w-16 h-5 bg-white/70 rounded-sm" style={{ animationDelay: '-6s' }} />

          {/* Rain Overlay */}
          {farm.weather === 'rainy' && (
            <div className="pointer-events-none absolute inset-0 farm-rain opacity-60" />
          )}

          {/* Horizon grass hills */}
          <div className="absolute bottom-0 inset-x-0 h-10 bg-[#15803d] border-t-4 border-[#166534]" />

          {/* Farmhouse + Shop Stall + Truck */}
          <div className="absolute bottom-2 inset-x-4 sm:inset-x-8 flex items-end justify-between gap-2">
            <button
              type="button"
              onClick={() => toggleWeatherAmbiance()}
              title="Bấm để đổi nắng / hoàng hôn / mưa"
              className="relative group cursor-pointer transition-transform hover:-translate-y-0.5"
            >
              <div className="farm-smoke absolute -top-2 right-5 w-3 h-3 rounded-sm bg-white/70" />
              <FarmhouseSprite className="w-24 h-20 sm:w-32 sm:h-24 drop-shadow-[0_4px_0_rgba(0,0,0,0.3)]" />
            </button>

            <button
              type="button"
              onClick={() => setOrdersModal('orders')}
              title="Xe giao hàng — mở Đơn hàng hôm nay"
              className="relative group cursor-pointer transition-transform hover:-translate-y-0.5 flex flex-col items-center"
            >
              {readyOrderCount > 0 && (
                <span className="farm-float mb-0.5 px-1.5 py-0.5 rounded bg-[#ef4444] text-white text-[10px] font-bold border border-white">
                  Giao!
                </span>
              )}
              <TruckSprite className="w-16 h-11 sm:w-22 sm:h-14 drop-shadow-[0_3px_0_rgba(0,0,0,0.3)]" />
            </button>
          </div>
        </div>

        {/* Lush Meadow Ground */}
        <div
          className={`relative p-3 sm:p-5 space-y-4 ${
            farm.weather === 'sunset'
              ? 'bg-[#4d7c0f]'
              : farm.weather === 'rainy'
              ? 'bg-[#1f6f3b]'
              : 'bg-[#46a34a]'
          }`}
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.12) 2px, transparent 2px), radial-gradient(rgba(0,0,0,0.08) 2px, transparent 2px)',
            backgroundSize: '28px 28px',
            backgroundPosition: '0 0, 14px 14px',
          }}
        >
          {/* Rain overlay across meadow */}
          {farm.weather === 'rainy' && (
            <div className="pointer-events-none absolute inset-0 farm-rain opacity-30" />
          )}

          {/* Top 4 Decor Slots */}
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {DECOR_SLOTS.slice(0, 4).map((slotId) => {
              const placed = farm.placedDecors[slotId];
              return (
                <button
                  key={slotId}
                  type="button"
                  onClick={() => handleDecorSlotClick(slotId)}
                  className={`h-14 sm:h-16 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer ${
                    placed
                      ? 'bg-[#358238]/60 border-[#245926]/80 hover:border-[#fde047]'
                      : tool === 'decor'
                      ? 'bg-[#fef3c7]/30 border-dashed border-[#fde047] hover:bg-[#fef3c7]/50'
                      : 'bg-transparent border-dashed border-white/25 hover:border-white/50'
                  }`}
                >
                  {placed ? (
                    <DecorSprite decorId={placed} className="w-12 h-12 sm:w-14 sm:h-14" />
                  ) : (
                    <span className="text-[10px] font-mono text-white/60">
                      {tool === 'decor' ? '+ Đặt đồ' : ''}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Middle Section: 4x4 Tilled Field + Live Animal Pasture */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Crop Field (4x4 = 16 Plots) */}
            <div className="lg:col-span-7 rounded-xl border-[4px] border-[#5c3618] bg-[#8f5b2e] p-2.5 sm:p-3 shadow-[inset_0_4px_0_rgba(0,0,0,0.2)]">
              <div className="grid grid-cols-4 gap-2">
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
                        className="aspect-square rounded-md border-2 border-[#166534] bg-[#2e8540] hover:bg-[#359449] flex flex-col items-center justify-center gap-0.5 text-center p-1 cursor-pointer transition-colors"
                      >
                        <span className="text-xs">🔒</span>
                        <span className="text-[10px] font-mono font-bold text-[#fde047]">
                          {unlockPrice}g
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
                      className={`relative aspect-square rounded-md border-2 flex flex-col items-center justify-center cursor-pointer transition-transform active:scale-95 ${
                        plot.watered
                          ? 'bg-[#4f2e17] border-[#331c0d]'
                          : 'bg-[#a47148] border-[#6f4518]'
                      } ${isRipe ? 'ring-2 ring-[#fde047] ring-offset-1 ring-offset-[#5c3618]' : ''}`}
                    >
                      {/* Pixel soil furrow lines */}
                      <div className="pointer-events-none absolute inset-x-1.5 bottom-2 h-0.5 bg-black/20" />
                      <div className="pointer-events-none absolute inset-x-2.5 bottom-4 h-0.5 bg-black/15" />

                      {crop ? (
                        <>
                          <div className={isRipe ? 'farm-float' : ''}>
                            <CropSprite cropId={crop.id} stage={plot.stage} className="w-10 h-10 sm:w-12 sm:h-12" />
                          </div>
                          {isRipe && (
                            <span className="absolute -top-1.5 -right-1.5 px-1 rounded bg-[#facc15] border border-[#713f12] text-[9px] font-bold text-[#451a03]">
                              Thu!
                            </span>
                          )}
                          {plot.hasPest && (
                            <div className="absolute -top-1 -left-1 farm-float">
                              <PestSprite className="w-6 h-6" />
                            </div>
                          )}
                          {!isRipe && !plot.hasPest && (
                            <div className="absolute bottom-0.5 inset-x-1 flex items-center justify-between text-[9px] font-mono text-[#fef3c7]/90">
                              <span>{plot.stage}/{plot.maxStage}</span>
                              {!plot.watered && <span>💧</span>}
                            </div>
                          )}
                        </>
                      ) : (
                        <span className="text-[10px] font-mono text-[#fef3c7]/45">+</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Animated Animal Pasture */}
            <div className="lg:col-span-5 relative min-h-[210px] rounded-xl border-[4px] border-[#78350f] bg-[#5cb85c] overflow-hidden p-2 shadow-[inset_0_4px_0_rgba(0,0,0,0.12)]">
              <div className="absolute top-1.5 left-2 z-10 px-2 py-0.5 rounded bg-[#4a2e19]/80 text-[10px] font-semibold text-[#fef3c7]">
                🐾 Chuồng thú ({farm.animals.length}/8)
              </div>

              {/* Grass tufts */}
              <div className="pointer-events-none absolute bottom-4 left-6 w-3 h-2 bg-[#2d8a34]" />
              <div className="pointer-events-none absolute top-12 right-8 w-3 h-2 bg-[#2d8a34]" />
              <div className="pointer-events-none absolute bottom-10 right-14 w-2 h-2 bg-[#fde047]" />

              {farm.animals.map((animal) => {
                const def = ANIMAL_MAP[animal.type];
                const coord = animalCoords[animal.id] ?? { x: 40, y: 40, flip: false };
                const isReady = Boolean(def.produceId && nowMs >= animal.readyAt);
                return (
                  <button
                    key={animal.id}
                    type="button"
                    onClick={() => handleAnimalClick(animal)}
                    style={{
                      left: `${coord.x}%`,
                      top: `${coord.y}%`,
                      transition: 'left 2.5s linear, top 2.5s linear',
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer flex flex-col items-center group"
                    title={`${animal.name} (${def.name})`}
                  >
                    {isReady && def.produceId && (
                      <div className="farm-float mb-0.5 p-0.5 rounded bg-white border-2 border-[#4a2e19] shadow">
                        <ProduceIcon produceId={def.produceId} className="w-5 h-5" />
                      </div>
                    )}
                    <div
                      style={{ transform: coord.flip ? 'scaleX(-1)' : 'scaleX(1)' }}
                      className="transition-transform group-hover:scale-110"
                    >
                      <AnimalSprite type={animal.type} className="w-11 h-11 drop-shadow-[0_3px_0_rgba(0,0,0,0.25)]" />
                    </div>
                  </button>
                );
              })}

              {farm.animals.length === 0 && (
                <div className="h-full flex items-center justify-center text-xs text-white/90 font-medium">
                  Chưa có thú nuôi — ghé Cửa hàng nhé!
                </div>
              )}
            </div>
          </div>

          {/* Bottom 4 Decor Slots */}
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {DECOR_SLOTS.slice(4, 8).map((slotId) => {
              const placed = farm.placedDecors[slotId];
              return (
                <button
                  key={slotId}
                  type="button"
                  onClick={() => handleDecorSlotClick(slotId)}
                  className={`h-14 sm:h-16 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer ${
                    placed
                      ? 'bg-[#358238]/60 border-[#245926]/80 hover:border-[#fde047]'
                      : tool === 'decor'
                      ? 'bg-[#fef3c7]/30 border-dashed border-[#fde047] hover:bg-[#fef3c7]/50'
                      : 'bg-transparent border-dashed border-white/25 hover:border-white/50'
                  }`}
                >
                  {placed ? (
                    <DecorSprite decorId={placed} className="w-12 h-12 sm:w-14 sm:h-14" />
                  ) : (
                    <span className="text-[10px] font-mono text-white/60">
                      {tool === 'decor' ? '+ Đặt đồ' : ''}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Stardew Tool Hotbar */}
      <div className="rounded-xl border-[3px] border-[#4a2e19] bg-[#6e421e] p-2.5 sm:p-3 space-y-2.5 shadow-[0_6px_0_#3b2314]">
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
                onClick={() => setTool(t.id)}
                className={`relative h-12 rounded-lg border-2 flex flex-col items-center justify-center cursor-pointer transition-all ${
                  active
                    ? 'bg-[#fef3c7] border-[#facc15] text-[#3b2314] -translate-y-0.5 shadow-[0_3px_0_#713f12]'
                    : 'bg-[#4a2e19] border-[#2b1d14] text-[#fde68a] hover:bg-[#5c3618]'
                }`}
              >
                <span className="absolute top-0.5 left-1.5 text-[9px] font-mono opacity-70">
                  {t.key}
                </span>
                <span className="text-base leading-none">{t.icon}</span>
                <span className="text-[10px] font-semibold mt-0.5 truncate max-w-full px-1">
                  {t.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Contextual sub-bar for Seed & Topic selector */}
        {(tool === 'seed' || tool === 'hand') && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#4a2e19]">
            <div className="flex flex-wrap items-center gap-1.5">
              {FARM_CROPS.map((c) => {
                const count = farm.seeds[c.id] ?? 0;
                const active = selectedSeed === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedSeed(c.id)}
                    className={`h-8 px-2 rounded-md border-2 inline-flex items-center gap-1 text-xs font-semibold cursor-pointer ${
                      active
                        ? 'bg-[#fef3c7] border-[#facc15] text-[#3b2314]'
                        : 'bg-[#4a2e19] border-[#2b1d14] text-[#fde68a] hover:bg-[#5c3618]'
                    }`}
                  >
                    <ProduceIcon produceId={c.id} className="w-4 h-4" />
                    <span className="font-mono">x{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[#fde68a]">
              <span className="hidden sm:inline">Chủ đề ôn:</span>
              <select
                value={selectedTopicId}
                onChange={(e) => setSelectedTopicId(e.target.value)}
                className="h-8 px-2 rounded-md bg-[#4a2e19] border border-[#facc15]/50 text-[#fef3c7] text-xs outline-none"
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

        {/* Contextual sub-bar for Decor placement */}
        {tool === 'decor' && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#4a2e19]">
            {ownedDecorList.length === 0 ? (
              <span className="text-xs text-[#fde68a]">
                Kho đồ trang trí đang trống — hãy ghé <b>Cửa hàng → Trang trí</b> để mua thêm!
              </span>
            ) : (
              ownedDecorList.map((d) => {
                const qty = farm.ownedDecors[d.id] ?? 0;
                const active = selectedDecor === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDecor(d.id)}
                    className={`h-9 px-2.5 rounded-md border-2 inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                      active
                        ? 'bg-[#fef3c7] border-[#facc15] text-[#3b2314]'
                        : 'bg-[#4a2e19] border-[#2b1d14] text-[#fde68a]'
                    }`}
                  >
                    <DecorSprite decorId={d.id} className="w-5 h-5" />
                    <span>{d.name}</span>
                    <span className="font-mono opacity-80">x{qty}</span>
                  </button>
                );
              })
            )}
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
