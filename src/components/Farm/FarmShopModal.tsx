import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import {
  FARM_ANIMALS,
  FARM_CROPS,
  FARM_DECORS,
  SUPPLY_PRICES,
} from '../../data/farmData';
import { AnimalId, CropId, DecorId, FarmState } from '../../types';
import { AnimalSprite, CropSprite, DecorSprite } from './pixelSprites';
import { playFarmSfx } from '../../utils/farmAudio';

type ShopTab = 'seeds' | 'animals' | 'supplies' | 'decors';

export const FarmShopModal: React.FC<{
  farm: FarmState;
  onClose: () => void;
  onBuySeed: (cropId: CropId) => void;
  onBuyAnimal: (animalId: AnimalId) => void;
  onBuyDecor: (decorId: DecorId) => void;
  onBuySupply: (supply: 'water' | 'fertilizer' | 'rain') => void;
}> = ({ farm, onClose, onBuySeed, onBuyAnimal, onBuyDecor, onBuySupply }) => {
  const [tab, setTab] = useState<ShopTab>('seeds');

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/65"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="sdv-parchment w-full max-w-2xl rounded-xl overflow-hidden max-h-[88vh] flex flex-col"
      >
        {/* Header */}
        <div className="sdv-wood-panel rounded-none border-x-0 border-t-0 flex items-center justify-between px-4 py-3 text-[#fef3c7] shrink-0">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-base">🏪 Cửa hàng Nông trại</span>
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

        {/* Tabs */}
        <div className="grid grid-cols-4 gap-1 p-2 bg-[#ead7aa] border-b-2 border-[#c9a86a] shrink-0">
          {(
            [
              { id: 'seeds', label: '🌱 Hạt giống' },
              { id: 'animals', label: '🐄 Vật nuôi' },
              { id: 'supplies', label: '💧 Vật tư' },
              { id: 'decors', label: '🏡 Trang trí' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                playFarmSfx('ui-click');
                setTab(t.id);
              }}
              className={`h-9 rounded-lg text-xs sm:text-sm font-semibold border-2 cursor-pointer transition-colors ${
                tab === t.id
                  ? 'bg-[#fff9ea] border-[#7c4d25] text-[#3b2314]'
                  : 'bg-[#dfca96] border-transparent text-[#6c4f2d] hover:bg-[#ebd9ac]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
          {tab === 'seeds' &&
            FARM_CROPS.map((crop) => {
              const locked = farm.level < crop.unlockLevel;
              const owned = farm.seeds[crop.id] ?? 0;
              const canBuy = !locked && farm.gold >= crop.seedPrice;
              return (
                <div
                  key={crop.id}
                  className={`rounded-lg border-2 p-3 flex items-center gap-3 ${
                    locked
                      ? 'bg-[#e7d8b5] border-[#bfa678] opacity-75'
                      : 'bg-[#fff9ea] border-[#c9a86a]'
                  }`}
                >
                  <div className="w-12 h-12 rounded-lg bg-[#6c4423]/15 border border-[#a68346]/50 flex items-center justify-center shrink-0">
                    <CropSprite cropId={crop.id} stage={3} className="w-10 h-10" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-sm truncate">{crop.name}</span>
                      <span className="text-[11px] font-mono text-[#7c5c36] shrink-0">
                        Có: {owned}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#6c4f2d] leading-snug">
                      Bán: <b>{crop.sellPrice}g</b> · +{crop.xpReward} XP
                    </div>
                    <div className="pt-1">
                      {locked ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9a3412]">
                          <Lock className="w-3 h-3" /> Mở ở Lv.{crop.unlockLevel}
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!canBuy}
                          onClick={() => onBuySeed(crop.id)}
                          className="h-7 px-3 rounded border-2 border-[#14532d] bg-[#22c55e] hover:bg-[#16a34a] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer"
                        >
                          Mua ({crop.seedPrice}g)
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

          {tab === 'animals' &&
            FARM_ANIMALS.map((a) => {
              const locked = farm.level < a.unlockLevel;
              const ownedCount = farm.animals.filter((x) => x.type === a.id).length;
              const canBuy = !locked && farm.gold >= a.price && farm.animals.length < 8;
              return (
                <div
                  key={a.id}
                  className={`rounded-lg border-2 p-3 flex items-center gap-3 ${
                    locked
                      ? 'bg-[#e7d8b5] border-[#bfa678] opacity-75'
                      : 'bg-[#fff9ea] border-[#c9a86a]'
                  }`}
                >
                  <div className="w-12 h-12 rounded-lg bg-[#4ade80]/20 border border-[#16a34a]/40 flex items-center justify-center shrink-0">
                    <AnimalSprite type={a.id} className="w-10 h-10" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-sm truncate">{a.name}</span>
                      <span className="text-[11px] font-mono text-[#7c5c36] shrink-0">
                        Đang nuôi: {ownedCount}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#6c4f2d] leading-snug">{a.description}</div>
                    <div className="pt-1">
                      {locked ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9a3412]">
                          <Lock className="w-3 h-3" /> Mở ở Lv.{a.unlockLevel}
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!canBuy}
                          onClick={() => onBuyAnimal(a.id)}
                          className="h-7 px-3 rounded border-2 border-[#14532d] bg-[#22c55e] hover:bg-[#16a34a] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer"
                        >
                          {farm.animals.length >= 8 ? 'Đầy chuồng (8/8)' : `Mua (${a.price}g)`}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

          {tab === 'supplies' && (
            <>
              <div className="rounded-lg border-2 border-[#c9a86a] bg-[#fff9ea] p-3.5 space-y-2">
                <div className="font-semibold text-sm">💧 Bình Nước (+5 Nước)</div>
                <p className="text-xs text-[#6c4f2d]">
                  Đổ đầy bình tưới ngay lập tức (hiện có {farm.water}/{farm.maxWater}).
                </p>
                <button
                  type="button"
                  disabled={farm.gold < SUPPLY_PRICES.waterRefill || farm.water >= farm.maxWater}
                  onClick={() => onBuySupply('water')}
                  className="h-8 px-3 rounded border-2 border-[#0369a1] bg-[#0ea5e9] hover:bg-[#0284c7] disabled:opacity-45 text-white text-xs font-semibold cursor-pointer"
                >
                  Mua ({SUPPLY_PRICES.waterRefill}g)
                </button>
              </div>

              <div className="rounded-lg border-2 border-[#c9a86a] bg-[#fff9ea] p-3.5 space-y-2">
                <div className="font-semibold text-sm">✨ Phân bón Tăng tốc</div>
                <p className="text-xs text-[#6c4f2d]">
                  Giúp cây nhảy thẳng +1 giai đoạn phát triển (đang có {farm.fertilizer}).
                </p>
                <button
                  type="button"
                  disabled={farm.gold < SUPPLY_PRICES.fertilizer}
                  onClick={() => onBuySupply('fertilizer')}
                  className="h-8 px-3 rounded border-2 border-[#a16207] bg-[#eab308] hover:bg-[#ca8a04] disabled:opacity-45 text-white text-xs font-semibold cursor-pointer"
                >
                  Mua ({SUPPLY_PRICES.fertilizer}g)
                </button>
              </div>

              <div className="rounded-lg border-2 border-[#c9a86a] bg-[#fff9ea] p-3.5 space-y-2 sm:col-span-2">
                <div className="font-semibold text-sm">🌧️ Bùa Cầu Mưa (Rain Totem)</div>
                <p className="text-xs text-[#6c4f2d]">
                  Đổi thời tiết sang Mưa để tự động tưới ẩm toàn bộ cây trồng trên nông trại!
                </p>
                <button
                  type="button"
                  disabled={farm.gold < SUPPLY_PRICES.rainTotem || farm.weather === 'rainy'}
                  onClick={() => onBuySupply('rain')}
                  className="h-8 px-3 rounded border-2 border-[#1d4ed8] bg-[#3b82f6] hover:bg-[#2563eb] disabled:opacity-45 text-white text-xs font-semibold cursor-pointer"
                >
                  {farm.weather === 'rainy'
                    ? 'Đang mưa rồi!'
                    : `Gọi mưa (${SUPPLY_PRICES.rainTotem}g)`}
                </button>
              </div>
            </>
          )}

          {tab === 'decors' &&
            FARM_DECORS.map((d) => {
              const locked = farm.level < d.unlockLevel;
              const owned = farm.ownedDecors[d.id] ?? 0;
              const canBuy = !locked && farm.gold >= d.price;
              return (
                <div
                  key={d.id}
                  className={`rounded-lg border-2 p-3 flex items-center gap-3 ${
                    locked
                      ? 'bg-[#e7d8b5] border-[#bfa678] opacity-75'
                      : 'bg-[#fff9ea] border-[#c9a86a]'
                  }`}
                >
                  <div className="w-12 h-12 rounded-lg bg-[#86efac]/25 border border-[#65a30d]/40 flex items-center justify-center shrink-0">
                    <DecorSprite decorId={d.id} className="w-10 h-10" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-sm truncate">{d.name}</span>
                      <span className="text-[11px] font-mono text-[#7c5c36] shrink-0">
                        Trong kho: {owned}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#6c4f2d] leading-snug">{d.description}</div>
                    <div className="pt-1">
                      {locked ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9a3412]">
                          <Lock className="w-3 h-3" /> Mở ở Lv.{d.unlockLevel}
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!canBuy}
                          onClick={() => onBuyDecor(d.id)}
                          className="h-7 px-3 rounded border-2 border-[#14532d] bg-[#22c55e] hover:bg-[#16a34a] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer"
                        >
                          Mua ({d.price}g)
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
