import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { PRODUCE_MAP } from '../../data/farmData';
import {
  MUSEUM_BUNDLES,
  NIGHT_MARKET_DEALS,
  NightMarketDeal,
} from '../../data/farmExpansionData';
import { FarmState, ProduceId } from '../../types';
import { playFarmSfx } from '../../utils/farmAudio';
import { NpcSprite, ProduceIcon } from './pixelSprites';

export const FarmMuseumModal: React.FC<{
  farm: FarmState;
  initialTab?: 'museum' | 'night-market';
  onClose: () => void;
  onDonateItem: (produceId: ProduceId) => void;
  onClaimBundle: (bundleId: string) => void;
  onBuyNightDeal: (deal: NightMarketDeal) => void;
  onSummonNightMarket: () => void;
}> = ({
  farm,
  initialTab = 'museum',
  onClose,
  onDonateItem,
  onClaimBundle,
  onBuyNightDeal,
  onSummonNightMarket,
}) => {
  const [tab, setTab] = useState<'museum' | 'night-market'>(initialTab);
  const isSunset = farm.weather === 'sunset';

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
              {tab === 'museum' ? '🏛️ Bảo Tàng & Gói Sưu Tập' : '🌙 Chợ Đêm Bí Ẩn'}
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
              setTab('museum');
            }}
            className={`h-9 rounded-lg text-xs sm:text-sm font-semibold border-2 cursor-pointer ${
              tab === 'museum'
                ? 'bg-[#fff9ea] border-[#7c4d25] text-[#3b2314]'
                : 'bg-[#dfca96] border-transparent text-[#6c4f2d]'
            }`}
          >
            🏛️ Gói Sưu Tập ({farm.claimedBundles.length}/{MUSEUM_BUNDLES.length})
          </button>
          <button
            type="button"
            onClick={() => {
              playFarmSfx('ui-click');
              setTab('night-market');
            }}
            className={`h-9 rounded-lg text-xs sm:text-sm font-semibold border-2 cursor-pointer ${
              tab === 'night-market'
                ? 'bg-[#fff9ea] border-[#7c4d25] text-[#3b2314]'
                : 'bg-[#dfca96] border-transparent text-[#6c4f2d]'
            }`}
          >
            🌙 Chợ Đêm {isSunset ? '(Đang mở!)' : '(Chiều)'}
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3">
          {tab === 'museum' ? (
            <>
              {/* Unlocked Perks Banner */}
              <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                <span
                  className={`px-2 py-1 rounded border ${
                    farm.greenhouseUnlocked
                      ? 'bg-[#dcfce7] border-[#16a34a] text-[#14532d]'
                      : 'bg-[#e7d5a8] border-[#bfa678] text-[#6c4f2d]'
                  }`}
                >
                  🌿 Nhà Kính Pha Lê: {farm.greenhouseUnlocked ? 'Đã mở!' : 'Chưa mở'}
                </span>
                <span
                  className={`px-2 py-1 rounded border ${
                    farm.fineRodUnlocked
                      ? 'bg-[#dbeafe] border-[#0284c7] text-[#0c4a6e]'
                      : 'bg-[#e7d5a8] border-[#bfa678] text-[#6c4f2d]'
                  }`}
                >
                  🎣 Cần Câu Tinh Xảo: {farm.fineRodUnlocked ? 'Đã mở!' : 'Chưa mở'}
                </span>
              </div>

              {MUSEUM_BUNDLES.map((b) => {
                const claimed = farm.claimedBundles.includes(b.id);
                const doneCount = b.items.filter((it) => farm.donatedItems.includes(it)).length;
                const readyToClaim = !claimed && doneCount >= b.items.length;

                return (
                  <div
                    key={b.id}
                    className={`rounded-lg border-2 p-3.5 space-y-2.5 ${
                      claimed
                        ? 'bg-[#dcfce7]/70 border-[#16a34a]/60'
                        : 'bg-[#fff9ea] border-[#c9a86a]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold text-sm text-[#3b2314]">
                          {b.icon} {b.title}{' '}
                          <span className="font-mono text-xs text-[#7c5c36]">
                            ({doneCount}/{b.items.length})
                          </span>
                        </div>
                        <div className="text-[11px] text-[#6c4f2d]">
                          Thưởng: <b>+{b.rewardGold}g</b> · +{b.rewardXp} XP · {b.perkLabel}
                        </div>
                      </div>
                      {claimed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803d]">
                          <CheckCircle2 className="w-4 h-4" /> Đã nhận
                        </span>
                      ) : readyToClaim ? (
                        <button
                          type="button"
                          onClick={() => onClaimBundle(b.id)}
                          className="h-8 px-3 rounded-lg border-2 border-[#14532d] bg-[#22c55e] hover:bg-[#16a34a] text-white text-xs font-bold cursor-pointer animate-pulse"
                        >
                          🎁 Nhận thưởng Gói!
                        </button>
                      ) : null}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {b.items.map((itemId) => {
                        const donated = farm.donatedItems.includes(itemId);
                        const have = farm.produce[itemId] ?? 0;
                        return (
                          <div
                            key={itemId}
                            className={`rounded-lg border p-2 flex flex-col items-center text-center gap-1 ${
                              donated
                                ? 'bg-[#dcfce7] border-[#22c55e]'
                                : 'bg-[#f5ead0] border-[#d6c298]'
                            }`}
                          >
                            <div className={donated ? '' : 'opacity-65 grayscale-[35%]'}>
                              <ProduceIcon produceId={itemId} className="w-8 h-8" />
                            </div>
                            <span className="text-[11px] font-semibold text-[#3b2314] leading-tight">
                              {PRODUCE_MAP[itemId]?.name}
                            </span>
                            {donated ? (
                              <span className="text-[10px] font-bold text-[#15803d]">✓ Đã tặng</span>
                            ) : have > 0 ? (
                              <button
                                type="button"
                                onClick={() => onDonateItem(itemId)}
                                className="px-2 py-0.5 rounded bg-[#facc15] hover:bg-[#eab308] border border-[#713f12] text-[#451a03] text-[10px] font-bold cursor-pointer"
                              >
                                Hiến tặng ({have})
                              </button>
                            ) : (
                              <span className="text-[10px] text-[#7c5c36]">Chưa có</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            <div className="space-y-3">
              <div className="rounded-lg border-2 border-[#4c1d95] bg-gradient-to-r from-[#1e1b4b] to-[#312e81] p-3.5 flex items-center gap-3 text-[#fef3c7]">
                <NpcSprite npcId="traveler" className="w-14 h-14 shrink-0" />
                <div className="flex-1 space-y-1">
                  <div className="font-semibold text-sm text-[#fde047]">
                    🌙 Thương Nhân Chợ Đêm
                  </div>
                  <p className="text-xs text-[#e0e7ff]">
                    {isSunset
                      ? 'Ta chỉ ghé qua quảng trường Thị trấn lúc Hoàng hôn thôi. Chọn món quý bạn thích đi!'
                      : 'Chợ Đêm chỉ mở cửa vào lúc Hoàng hôn! Bấm nút bên phải để chuyển trời sang Hoàng hôn ngay.'}
                  </p>
                </div>
                {!isSunset && (
                  <button
                    type="button"
                    onClick={onSummonNightMarket}
                    className="h-8 px-3 rounded-lg bg-[#f59e0b] hover:bg-[#d97706] border border-[#fef08a] text-[#451a03] text-xs font-bold cursor-pointer shrink-0"
                  >
                    🔮 Gọi Chợ Đêm
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {NIGHT_MARKET_DEALS.map((deal) => {
                  const canBuy = isSunset && farm.gold >= deal.price;
                  return (
                    <div
                      key={deal.id}
                      className="rounded-lg border-2 border-[#c9a86a] bg-[#fff9ea] p-3 flex items-center gap-3"
                    >
                      <div className="w-11 h-11 rounded-lg bg-[#312e81]/15 border border-[#4c1d95]/30 flex items-center justify-center shrink-0">
                        {deal.produceId ? (
                          <ProduceIcon produceId={deal.produceId} className="w-8 h-8" />
                        ) : (
                          <span className="text-xl">✨</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="font-semibold text-sm text-[#3b2314] truncate">
                          {deal.label}
                        </div>
                        <div className="text-[11px] text-[#6c4f2d] leading-snug">{deal.desc}</div>
                        <button
                          type="button"
                          disabled={!canBuy}
                          onClick={() => onBuyNightDeal(deal)}
                          className="mt-1 h-7 px-2.5 rounded border-2 border-[#4c1d95] bg-[#7c3aed] hover:bg-[#6d28d9] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold cursor-pointer"
                        >
                          Mua ({deal.price}g)
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
