import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { PRODUCE_MAP } from '../../data/farmData';
import { SEASON_MAP, getSeasonalBonusPct, getSeasonalPrice } from '../../data/farmExpansionData';
import { FarmOrder, FarmState, ProduceId } from '../../types';
import { ProduceIcon } from './pixelSprites';
import { playFarmSfx } from '../../utils/farmAudio';

export const FarmOrdersModal: React.FC<{
  farm: FarmState;
  initialTab?: 'orders' | 'barn';
  onClose: () => void;
  onFulfillOrder: (orderId: string) => void;
  onSellProduce: (produceId: ProduceId, qty: number) => void;
}> = ({ farm, initialTab = 'orders', onClose, onFulfillOrder, onSellProduce }) => {
  const [tab, setTab] = useState<'orders' | 'barn'>(initialTab);

  const canFulfill = (order: FarmOrder) =>
    !order.completed &&
    order.items.every((it) => (farm.produce[it.produceId] ?? 0) >= it.count);

  const ownedProduceEntries = (Object.entries(farm.produce) as [ProduceId, number][]).filter(
    ([, qty]) => qty > 0
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/65"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="sdv-parchment w-full max-w-xl rounded-xl overflow-hidden max-h-[85vh] flex flex-col"
      >
        <div className="sdv-wood-panel rounded-none border-x-0 border-t-0 flex items-center justify-between px-4 py-3 text-[#fef3c7] shrink-0">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-base">
              {tab === 'orders' ? '🚚 Bảng Đơn hàng hôm nay' : '🎒 Kho nông sản'}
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
              setTab('orders');
            }}
            className={`h-9 rounded-lg text-xs sm:text-sm font-semibold border-2 cursor-pointer ${
              tab === 'orders'
                ? 'bg-[#fff9ea] border-[#7c4d25] text-[#3b2314]'
                : 'bg-[#dfca96] border-transparent text-[#6c4f2d]'
            }`}
          >
            🚚 Đơn hàng ({farm.dailyOrders.filter((o) => !o.completed).length})
          </button>
          <button
            type="button"
            onClick={() => {
              playFarmSfx('ui-click');
              setTab('barn');
            }}
            className={`h-9 rounded-lg text-xs sm:text-sm font-semibold border-2 cursor-pointer ${
              tab === 'barn'
                ? 'bg-[#fff9ea] border-[#7c4d25] text-[#3b2314]'
                : 'bg-[#dfca96] border-transparent text-[#6c4f2d]'
            }`}
          >
            🎒 Kho bán đồ ({ownedProduceEntries.reduce((s, [, q]) => s + q, 0)})
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3">
          {tab === 'orders' ? (
            farm.dailyOrders.map((order) => {
              const ready = canFulfill(order);
              return (
                <div
                  key={order.id}
                  className={`rounded-lg border-2 p-3.5 space-y-2.5 ${
                    order.completed
                      ? 'bg-[#dcfce7]/70 border-[#16a34a]/50 opacity-80'
                      : 'bg-[#fff9ea] border-[#c9a86a]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-sm text-[#3b2314]">
                        {order.customer} — {order.title}
                      </div>
                      <div className="text-[11px] font-mono text-[#7c5c36]">
                        Thưởng: <b>+{order.rewardGold}g</b> · +{order.rewardXp} XP
                        {order.rewardFertilizer ? ` · +${order.rewardFertilizer} Phân bón` : ''}
                      </div>
                    </div>
                    {order.completed && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803d]">
                        <CheckCircle2 className="w-4 h-4" /> Đã giao
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      {order.items.map((it) => {
                        const have = farm.produce[it.produceId] ?? 0;
                        const ok = have >= it.count;
                        return (
                          <div
                            key={it.produceId}
                            className={`px-2 py-1 rounded border text-xs inline-flex items-center gap-1.5 ${
                              ok
                                ? 'bg-[#dcfce7] border-[#22c55e] text-[#14532d]'
                                : 'bg-[#f5ead0] border-[#d6c298] text-[#5c3e1f]'
                            }`}
                          >
                            <ProduceIcon produceId={it.produceId} className="w-5 h-5" />
                            <span>{PRODUCE_MAP[it.produceId]?.name}</span>
                            <span className="font-mono font-semibold">
                              {have}/{it.count}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {!order.completed && (
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => onFulfillOrder(order.id)}
                        className="h-8 px-3.5 rounded border-2 border-[#14532d] bg-[#22c55e] hover:bg-[#16a34a] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer shrink-0"
                      >
                        Giao hàng!
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : ownedProduceEntries.length === 0 ? (
            <div className="text-center py-8 text-sm text-[#7c5c36]">
              Kho nông sản đang trống. Hãy trồng cây và thu hoạch để bán kiếm vàng nhé!
            </div>
          ) : (
            <div className="space-y-2">
              {ownedProduceEntries.map(([id, qty]) => {
                const def = PRODUCE_MAP[id];
                if (!def) return null;
                const bonusPct = getSeasonalBonusPct(id, farm.season, farm.greenhouseUnlocked);
                const unitPrice = getSeasonalPrice(
                  id,
                  def.sellPrice,
                  farm.season,
                  farm.greenhouseUnlocked
                );
                const seasonMeta = SEASON_MAP[farm.season];
                return (
                  <div
                    key={id}
                    className="rounded-lg border-2 border-[#c9a86a] bg-[#fff9ea] p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ProduceIcon produceId={id} className="w-8 h-8 shrink-0" />
                      <div>
                        <div className="font-semibold text-sm flex items-center gap-1.5 flex-wrap">
                          <span>{def.name}</span>
                          {bonusPct > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-[#fef08a] border border-[#b45309]/40 text-[10px] font-mono font-bold text-[#92400e]">
                              {seasonMeta.icon} +{bonusPct}%
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-mono text-[#7c5c36]">
                          Số lượng: {qty} · Giá: <b>{unitPrice}g</b> / cái
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSellProduce(id, 1)}
                        className="h-7 px-2.5 rounded border border-[#a16207] bg-[#fde68a] hover:bg-[#facc15] text-[#451a03] text-xs font-semibold cursor-pointer"
                      >
                        Bán 1
                      </button>
                      {qty > 1 && (
                        <button
                          type="button"
                          onClick={() => onSellProduce(id, qty)}
                          className="h-7 px-2.5 rounded border-2 border-[#14532d] bg-[#22c55e] hover:bg-[#16a34a] text-white text-xs font-semibold cursor-pointer"
                        >
                          Bán hết ({qty * unitPrice}g)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
