import { useState } from 'react';
import { ArrowUpDown, Trash2, X } from 'lucide-react';
import { ITEMS, RARITY_LABELS } from '../data/items';
import { gameStore, StoreSnapshot } from '../game/systems/GameStore';
import { EquipmentState, InventoryItem } from '../types/game';
import { FantasyFrameCorners } from './FantasyFrameCorners';
import { ItemIcon } from './ItemIcon';

interface InventoryModalProps {
  snapshot: StoreSnapshot;
}

export function InventoryModal({ snapshot }: InventoryModalProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    snapshot.inventory.length > 0 ? 0 : null
  );

  const selectedItem: InventoryItem | null =
    selectedIndex !== null && snapshot.inventory[selectedIndex]
      ? snapshot.inventory[selectedIndex]
      : null;
  const selectedDef = selectedItem ? ITEMS[selectedItem.itemId] : null;

  const renderEquipSlot = (slot: keyof EquipmentState, title: string) => {
    const eq = snapshot.equipment[slot];
    const def = eq ? ITEMS[eq.itemId] : null;
    const rarity = def ? RARITY_LABELS[def.rarity] : null;
    return (
      <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/90 border border-slate-700/80">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-11 h-11 rounded-lg bg-slate-950 border ${
              rarity ? rarity.borderClass : 'border-slate-700'
            } flex items-center justify-center shrink-0`}
          >
            {def ? (
              <ItemIcon iconKey={def.iconKey} className="w-8 h-8" />
            ) : (
              <span className="text-[10px] text-slate-500">Trống</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-slate-400">{title}</p>
            <p className={`text-sm font-semibold truncate ${rarity ? rarity.colorClass : 'text-slate-500'}`}>
              {def ? `${def.name}${eq?.upgradeLevel ? ` +${eq.upgradeLevel}` : ''}` : 'Chưa trang bị'}
            </p>
          </div>
        </div>
        {eq && (
          <button
            onClick={() => gameStore.unequipSlot(slot)}
            className="px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer shrink-0"
          >
            Tháo
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="relative w-full max-w-4xl bg-[#0a0f1f] border border-amber-500/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[86vh]">
        <FantasyFrameCorners />
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <h2 className="font-display text-lg font-bold text-amber-200 tracking-wide">
              Túi Đồ & Trang Bị
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Vàng hiện có: <span className="font-mono-num text-amber-300 font-semibold">{snapshot.computedStats.gold}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => gameStore.sortInventory()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-sky-300" />
              Sắp xếp
            </button>
            <button
              onClick={() => gameStore.closeModal()}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 p-6 overflow-y-auto fantasy-scroll">
          {/* Left: Equipment Slots + Item Grid */}
          <div className="md:col-span-7 space-y-5">
            <div>
              <h3 className="text-xs font-semibold text-slate-300 mb-2.5">Trang bị đang mặc</h3>
              <div className="grid grid-cols-1 gap-2">
                {renderEquipSlot('weapon', 'Vũ khí')}
                {renderEquipSlot('armor', 'Giáp trụ')}
                {renderEquipSlot('accessory', 'Phụ kiện')}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-300 mb-2.5">
                Vật phẩm trong túi ({snapshot.inventory.length})
              </h3>
              {snapshot.inventory.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-slate-900/60 border border-slate-800 text-sm text-slate-400">
                  Túi đồ hiện đang trống. Hãy thám hiểm khu rừng và mở rương báu.
                </div>
              ) : (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                  {snapshot.inventory.map((slot, idx) => {
                    const def = ITEMS[slot.itemId];
                    if (!def) return null;
                    const rarity = RARITY_LABELS[def.rarity];
                    const isSelected = selectedIndex === idx;
                    return (
                      <button
                        key={`${slot.itemId}_${idx}`}
                        onClick={() => setSelectedIndex(idx)}
                        className={`relative flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-900/90 border transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-amber-400 bg-slate-800/90'
                            : `${rarity.borderClass} hover:bg-slate-800/70`
                        }`}
                      >
                        <ItemIcon iconKey={def.iconKey} className="w-9 h-9" />
                        <span className="mt-1 text-[11px] text-slate-200 truncate w-full text-center">
                          {def.name}
                        </span>
                        {slot.quantity > 1 && (
                          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-slate-950/90 text-[10px] font-mono-num text-amber-300 font-semibold">
                            {slot.quantity}
                          </span>
                        )}
                        {(slot.upgradeLevel ?? 0) > 0 && (
                          <span className="absolute top-1.5 left-1.5 text-[10px] font-mono-num text-sky-300 font-bold">
                            +{slot.upgradeLevel}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Selected Item Detail */}
          <div className="md:col-span-5">
            {selectedDef && selectedItem ? (
              <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-700/80 flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center gap-3.5 mb-4">
                    <div
                      className={`w-14 h-14 rounded-xl bg-slate-950 border ${
                        RARITY_LABELS[selectedDef.rarity].borderClass
                      } flex items-center justify-center shrink-0`}
                    >
                      <ItemIcon iconKey={selectedDef.iconKey} className="w-10 h-10" />
                    </div>
                    <div>
                      <h4 className={`text-base font-bold ${RARITY_LABELS[selectedDef.rarity].colorClass}`}>
                        {selectedDef.name}
                        {selectedItem.upgradeLevel ? ` +${selectedItem.upgradeLevel}` : ''}
                      </h4>
                      <p className="text-xs text-slate-400">
                        {RARITY_LABELS[selectedDef.rarity].label} · Số lượng:{' '}
                        <span className="font-mono-num text-slate-200">{selectedItem.quantity}</span>
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed mb-4">
                    {selectedDef.description}
                  </p>

                  {selectedDef.stats && (
                    <div className="space-y-1.5 pt-3 border-t border-slate-800 text-xs">
                      {selectedDef.stats.attack && (
                        <p className="flex justify-between text-slate-300">
                          <span>Tấn công</span>
                          <span className="font-mono-num text-amber-300">
                            +{selectedDef.stats.attack + (selectedItem.upgradeLevel ?? 0) * 5}
                          </span>
                        </p>
                      )}
                      {selectedDef.stats.defense && (
                        <p className="flex justify-between text-slate-300">
                          <span>Phòng thủ</span>
                          <span className="font-mono-num text-sky-300">
                            +{selectedDef.stats.defense + (selectedItem.upgradeLevel ?? 0) * 3}
                          </span>
                        </p>
                      )}
                      {selectedDef.stats.maxHp && (
                        <p className="flex justify-between text-slate-300">
                          <span>Sinh lực tối đa</span>
                          <span className="font-mono-num text-emerald-300">
                            +{selectedDef.stats.maxHp + (selectedItem.upgradeLevel ?? 0) * 15}
                          </span>
                        </p>
                      )}
                      {selectedDef.stats.maxMp && (
                        <p className="flex justify-between text-slate-300">
                          <span>Năng lượng tối đa</span>
                          <span className="font-mono-num text-cyan-300">
                            +{selectedDef.stats.maxMp + (selectedItem.upgradeLevel ?? 0) * 8}
                          </span>
                        </p>
                      )}
                      {selectedDef.stats.critRate && (
                        <p className="flex justify-between text-slate-300">
                          <span>Tỉ lệ chí mạng</span>
                          <span className="font-mono-num text-amber-300">
                            +{selectedDef.stats.critRate + (selectedItem.upgradeLevel ?? 0)}%
                          </span>
                        </p>
                      )}
                      {selectedDef.stats.critDamage && (
                        <p className="flex justify-between text-slate-300">
                          <span>Sát thương chí mạng</span>
                          <span className="font-mono-num text-amber-200">
                            +{selectedDef.stats.critDamage + (selectedItem.upgradeLevel ?? 0) * 5}%
                          </span>
                        </p>
                      )}
                      {selectedDef.stats.moveSpeed && (
                        <p className="flex justify-between text-slate-300">
                          <span>Tốc độ di chuyển</span>
                          <span className="font-mono-num text-emerald-300">
                            +{selectedDef.stats.moveSpeed}
                          </span>
                        </p>
                      )}
                      {selectedDef.stats.healHp && (
                        <p className="flex justify-between text-slate-300">
                          <span>Hồi Sinh lực</span>
                          <span className="font-mono-num text-rose-300">+{selectedDef.stats.healHp}</span>
                        </p>
                      )}
                      {selectedDef.stats.healMp && (
                        <p className="flex justify-between text-slate-300">
                          <span>Hồi Năng lượng</span>
                          <span className="font-mono-num text-sky-300">+{selectedDef.stats.healMp}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2.5 pt-5 mt-5 border-t border-slate-800">
                  {(selectedDef.category === 'weapon' ||
                    selectedDef.category === 'armor' ||
                    selectedDef.category === 'accessory') && (
                    <button
                      onClick={() => {
                        if (selectedIndex !== null) gameStore.equipFromInventory(selectedIndex);
                      }}
                      className="flex-1 py-2.5 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      Trang bị
                    </button>
                  )}

                  {selectedDef.category === 'consumable' && (
                    <button
                      onClick={() => {
                        if (selectedIndex !== null) gameStore.useConsumableByIndex(selectedIndex);
                      }}
                      className="flex-1 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      Sử dụng
                    </button>
                  )}

                  {selectedDef.category !== 'quest' && (
                    <button
                      onClick={() => {
                        if (selectedIndex !== null) {
                          gameStore.discardInventoryItem(selectedIndex);
                          setSelectedIndex(null);
                        }
                      }}
                      title="Vứt bỏ"
                      className="flex items-center gap-1.5 py-2.5 px-3 rounded-lg bg-slate-800 hover:bg-rose-900/70 text-slate-300 hover:text-rose-200 text-xs cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Bỏ
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 text-sm text-slate-400 h-full flex items-center justify-center text-center">
                Chọn một vật phẩm ở bên trái để xem thông tin chi tiết.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
