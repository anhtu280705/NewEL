import React, { useState } from 'react';
import { X } from 'lucide-react';
import { PRODUCE_MAP } from '../../data/farmData';
import {
  ARTISAN_RECIPES,
  ArtisanRecipeDef,
  SPRINKLER_RECIPE,
  WATERING_CAN_TIERS,
} from '../../data/farmExpansionData';
import { FarmState } from '../../types';
import { playFarmSfx } from '../../utils/farmAudio';
import { AnimalSprite, JunimoSprite, ProduceIcon, SprinklerSprite } from './pixelSprites';

export const FarmKitchenModal: React.FC<{
  farm: FarmState;
  initialTab?: 'kitchen' | 'forge';
  masteredWordsCount: number;
  onClose: () => void;
  onCookRecipe: (recipe: ArtisanRecipeDef) => void;
  onConsumeDish: (recipe: ArtisanRecipeDef) => void;
  onUpgradeWateringCan: () => void;
  onCraftSprinkler: () => void;
  onToggleJunimo: () => void;
  onTogglePetFollow: () => void;
}> = ({
  farm,
  initialTab = 'kitchen',
  masteredWordsCount,
  onClose,
  onCookRecipe,
  onConsumeDish,
  onUpgradeWateringCan,
  onCraftSprinkler,
  onToggleJunimo,
  onTogglePetFollow,
}) => {
  const [tab, setTab] = useState<'kitchen' | 'forge'>(initialTab);

  const nextCanTier = WATERING_CAN_TIERS.find((t) => t.tier === farm.wateringCanTier + 1);
  const canUpgradeCan =
    Boolean(nextCanTier) &&
    farm.gold >= (nextCanTier?.gold ?? Infinity) &&
    (nextCanTier?.items ?? []).every((it) => (farm.produce[it.produceId] ?? 0) >= it.count);

  const haveCopper = farm.produce.copper_ore ?? 0;
  const canCraftSprinkler =
    farm.sprinklerCount < SPRINKLER_RECIPE.maxCount &&
    farm.gold >= SPRINKLER_RECIPE.gold &&
    haveCopper >= SPRINKLER_RECIPE.copperOre;

  const junimoUnlocked = masteredWordsCount >= 10 || farm.greenhouseUnlocked;
  const hasDog = farm.animals.some((a) => a.type === 'dog');

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/65"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="sdv-parchment w-full max-w-2xl rounded-xl overflow-hidden max-h-[88vh] flex flex-col"
      >
        <div className="sdv-wood-panel rounded-none border-x-0 border-t-0 flex items-center justify-between px-4 py-3 text-[#fef3c7] shrink-0">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-base">
              {tab === 'kitchen' ? '🍳 Xưởng Bếp & Món Buff' : '🔥 Lò Rèn & Tự động hóa'}
            </span>
            <span className="px-2 py-0.5 rounded bg-[#5c3618] border border-[#facc15]/60 font-mono text-xs text-[#fde047]">
              🪙 {farm.gold}g
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-7 h-7 rounded bg-[#5c3618] hover:bg-[#4a2a11] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1 p-2 bg-[#ead7aa] border-b-2 border-[#c9a86a] shrink-0">
          <button
            type="button"
            onClick={() => {
              playFarmSfx('ui-click');
              setTab('kitchen');
            }}
            className={`h-9 rounded-lg text-xs sm:text-sm font-semibold border-2 cursor-pointer ${
              tab === 'kitchen'
                ? 'bg-[#fff9ea] border-[#7c4d25] text-[#3b2314]'
                : 'bg-[#dfca96] border-transparent text-[#6c4f2d]'
            }`}
          >
            🍳 Xưởng Bếp &amp; Buff
          </button>
          <button
            type="button"
            onClick={() => {
              playFarmSfx('ui-click');
              setTab('forge');
            }}
            className={`h-9 rounded-lg text-xs sm:text-sm font-semibold border-2 cursor-pointer ${
              tab === 'forge'
                ? 'bg-[#fff9ea] border-[#7c4d25] text-[#3b2314]'
                : 'bg-[#dfca96] border-transparent text-[#6c4f2d]'
            }`}
          >
            🔥 Lò Rèn &amp; Tự động
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3">
          {tab === 'kitchen' ? (
            ARTISAN_RECIPES.map((recipe) => {
              const owned = farm.produce[recipe.id] ?? 0;
              const canCook = recipe.ingredients.every(
                (it) => (farm.produce[it.produceId] ?? 0) >= it.count
              );
              const isEdible = Boolean(recipe.buffType || recipe.instantWater);

              return (
                <div
                  key={recipe.id}
                  className="rounded-lg border-2 border-[#c9a86a] bg-[#fff9ea] p-3.5 flex flex-col sm:flex-row sm:items-center gap-3 justify-between"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-lg bg-[#e8d5a3] border border-[#a68346] flex items-center justify-center shrink-0">
                      <ProduceIcon produceId={recipe.id} className="w-9 h-9" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-[#3b2314]">{recipe.name}</span>
                        <span className="text-[11px] font-mono text-[#7c5c36]">
                          Có: <b>{owned}</b> · Giá bán: {PRODUCE_MAP[recipe.id].sellPrice}g
                        </span>
                      </div>
                      <p className="text-xs text-[#6c4f2d]">{recipe.desc}</p>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {recipe.ingredients.map((it) => {
                          const have = farm.produce[it.produceId] ?? 0;
                          const ok = have >= it.count;
                          return (
                            <span
                              key={it.produceId}
                              className={`px-2 py-0.5 rounded border text-[11px] inline-flex items-center gap-1 ${
                                ok
                                  ? 'bg-[#dcfce7] border-[#22c55e] text-[#14532d]'
                                  : 'bg-[#f5ead0] border-[#d6c298] text-[#5c3e1f]'
                              }`}
                            >
                              <ProduceIcon produceId={it.produceId} className="w-4 h-4" />
                              <span>{PRODUCE_MAP[it.produceId]?.name}</span>
                              <span className="font-mono font-semibold">
                                {have}/{it.count}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={!canCook}
                      onClick={() => onCookRecipe(recipe)}
                      className="h-8 px-3 rounded-lg border-2 border-[#713f12] bg-[#facc15] hover:bg-[#eab308] disabled:opacity-45 disabled:cursor-not-allowed text-[#451a03] text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      🍳 Nấu món
                    </button>
                    {isEdible && owned > 0 && (
                      <button
                        type="button"
                        onClick={() => onConsumeDish(recipe)}
                        className="h-8 px-3 rounded-lg border-2 border-[#14532d] bg-[#22c55e] hover:bg-[#16a34a] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        🍽️ Dùng ngay
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="space-y-3">
              {/* Watering Can Upgrade */}
              <div className="rounded-lg border-2 border-[#c9a86a] bg-[#fff9ea] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-sm text-[#3b2314]">
                      💧 Nâng cấp Bình Tưới (Hiện tại: Cấp {farm.wateringCanTier}/3)
                    </div>
                    <div className="text-xs text-[#6c4f2d]">
                      {WATERING_CAN_TIERS[farm.wateringCanTier - 1].name} —{' '}
                      {WATERING_CAN_TIERS[farm.wateringCanTier - 1].rangeLabel}
                    </div>
                  </div>
                </div>
                {nextCanTier ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#e7d5a8]">
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-[#1e40af]">
                        Lên cấp {nextCanTier.tier}: {nextCanTier.name} ({nextCanTier.rangeLabel})
                      </div>
                      <div className="flex flex-wrap gap-1.5 text-[11px]">
                        <span className="px-2 py-0.5 rounded bg-[#fef08a] border border-[#b45309]/40 font-mono">
                          🪙 {nextCanTier.gold}g
                        </span>
                        {nextCanTier.items.map((it) => (
                          <span
                            key={it.produceId}
                            className={`px-2 py-0.5 rounded border inline-flex items-center gap-1 ${
                              (farm.produce[it.produceId] ?? 0) >= it.count
                                ? 'bg-[#dcfce7] border-[#22c55e] text-[#14532d]'
                                : 'bg-[#f5ead0] border-[#d6c298] text-[#5c3e1f]'
                            }`}
                          >
                            <ProduceIcon produceId={it.produceId} className="w-4 h-4" />
                            <span>
                              {farm.produce[it.produceId] ?? 0}/{it.count}
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canUpgradeCan}
                      onClick={onUpgradeWateringCan}
                      className="h-8 px-3 rounded-lg border-2 border-[#0369a1] bg-[#0ea5e9] hover:bg-[#0284c7] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold cursor-pointer"
                    >
                      ⚒️ Rèn nâng cấp
                    </button>
                  </div>
                ) : (
                  <div className="text-xs font-semibold text-[#15803d]">
                    ✨ Đã đạt cấp tối đa (Tưới lan 3×3 ô cực đã)!
                  </div>
                )}
              </div>

              {/* Quadrant Sprinklers */}
              <div className="rounded-lg border-2 border-[#c9a86a] bg-[#fff9ea] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-[#e0f2fe] border border-[#38bdf8] flex items-center justify-center shrink-0">
                    <SprinklerSprite className="w-9 h-9" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-[#3b2314]">
                      💦 Vòi phun Sprinkler ({farm.sprinklerCount}/{SPRINKLER_RECIPE.maxCount} góc vườn)
                    </div>
                    <div className="text-xs text-[#6c4f2d]">
                      Tự động giữ ẩm 4 ô đất mỗi góc vườn — đỡ tốn sức tưới tay!
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-[#fef08a] border border-[#b45309]/40 font-mono">
                        🪙 {SPRINKLER_RECIPE.gold}g
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border inline-flex items-center gap-1 ${
                          haveCopper >= SPRINKLER_RECIPE.copperOre
                            ? 'bg-[#dcfce7] border-[#22c55e] text-[#14532d]'
                            : 'bg-[#f5ead0] border-[#d6c298] text-[#5c3e1f]'
                        }`}
                      >
                        <ProduceIcon produceId="copper_ore" className="w-4 h-4" />
                        <span>
                          {haveCopper}/{SPRINKLER_RECIPE.copperOre}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canCraftSprinkler}
                  onClick={onCraftSprinkler}
                  className="h-8 px-3 rounded-lg border-2 border-[#14532d] bg-[#22c55e] hover:bg-[#16a34a] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold cursor-pointer"
                >
                  {farm.sprinklerCount >= SPRINKLER_RECIPE.maxCount ? 'Đã đủ 4 góc!' : '🔧 Lắp thêm'}
                </button>
              </div>

              {/* Junimo Auto-Harvest Spirit */}
              <div className="rounded-lg border-2 border-[#c9a86a] bg-[#fff9ea] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-[#dcfce7] border border-[#22c55e] flex items-center justify-center shrink-0">
                    <JunimoSprite className="w-9 h-9" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-[#3b2314]">
                      🧚 Tinh linh Junimo (Thu hoạch hộ tự động)
                    </div>
                    <div className="text-xs text-[#6c4f2d]">
                      {junimoUnlocked
                        ? 'Đã mở khóa! Cứ 22s tự gặt giúp 1 ô cây chín (+10g & XP).'
                        : `Cần thuộc lòng 10 từ vựng (hiện tại: ${masteredWordsCount}/10) hoặc mở Nhà Kính.`}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!junimoUnlocked}
                  onClick={onToggleJunimo}
                  className={`h-8 px-3 rounded-lg border-2 text-xs font-bold cursor-pointer disabled:opacity-45 ${
                    farm.junimoActive && junimoUnlocked
                      ? 'bg-[#22c55e] border-[#14532d] text-white'
                      : 'bg-[#e7d5a8] border-[#8c5a2b] text-[#451a03]'
                  }`}
                >
                  {junimoUnlocked ? (farm.junimoActive ? 'Đang bật' : 'Đang tắt') : 'Chưa mở khóa'}
                </button>
              </div>

              {/* Following Pet Dog */}
              <div className="rounded-lg border-2 border-[#c9a86a] bg-[#fff9ea] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-[#fef3c7] border border-[#d97706] flex items-center justify-center shrink-0">
                    <AnimalSprite type="dog" className="w-9 h-9" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-[#3b2314]">
                      🐶 Cún cưng chạy theo &amp; Đào kho báu
                    </div>
                    <div className="text-xs text-[#6c4f2d]">
                      {hasDog
                        ? 'Đi theo sau bạn qua cả 4 bản đồ & thỉnh thoảng đào lên vàng/cổ vật!'
                        : 'Mua thêm "Chó canh vườn" trong Cửa hàng để mở khóa.'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!hasDog}
                  onClick={onTogglePetFollow}
                  className={`h-8 px-3 rounded-lg border-2 text-xs font-bold cursor-pointer disabled:opacity-45 ${
                    farm.petFollowing && hasDog
                      ? 'bg-[#22c55e] border-[#14532d] text-white'
                      : 'bg-[#e7d5a8] border-[#8c5a2b] text-[#451a03]'
                  }`}
                >
                  {hasDog ? (farm.petFollowing ? 'Đang theo bạn' : 'Ở chuồng') : 'Chưa nuôi'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
