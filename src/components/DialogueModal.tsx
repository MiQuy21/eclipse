import { FlaskConical, Hammer, ShoppingBag, Sparkles, X } from 'lucide-react';
import { ITEMS, RARITY_LABELS } from '../data/items';
import {
  ALCHEMY_RECIPES,
  FORGE_RECIPES,
  gameStore,
  getUpgradeRequirement,
  MAX_UPGRADE_LEVEL,
  StoreSnapshot,
} from '../game/systems/GameStore';
import { FantasyFrameCorners } from './FantasyFrameCorners';
import { ItemIcon } from './ItemIcon';
import { PixelPortrait, PixelPortraitId } from './PixelPortraits';

interface DialogueModalProps {
  snapshot: StoreSnapshot;
}

const MERCHANT_STOCK = [
  'small_health_potion',
  'mana_potion',
  'starlight_tonic',
  'healing_elixir',
  'forest_ranger_cloak',
  'sapphire_ring',
  'knight_armor',
  'moonsteel_blade',
];

function getNpcPortraitId(npcId: string): PixelPortraitId {
  if (npcId.includes('elder')) return 'elder_eldrin';
  if (npcId.includes('blacksmith')) return 'blacksmith_kael';
  if (npcId.includes('merchant')) return 'merchant_lyra';
  return 'hero';
}

export function DialogueModal({ snapshot }: DialogueModalProps) {
  if (snapshot.activeModal === 'BLACKSMITH') {
    const oreCount = gameStore.getItemCount('iron_ore');
    const crystalCount = gameStore.getItemCount('magic_crystal');
    const sunstoneCount = gameStore.getItemCount('sunstone_shard');
    const voidCount = gameStore.getItemCount('void_heart');

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4">
        <div className="relative w-full max-w-4xl bg-[#0a0f1f] border border-amber-500/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
          <FantasyFrameCorners />
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#2a3342] border border-[#d4b475]/75 overflow-hidden shrink-0 flex items-center justify-center">
                <PixelPortrait id="blacksmith_kael" className="w-10 h-10" />
              </div>
              <Hammer className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <h2 className="font-display text-lg font-bold text-amber-200">
                  Lò Rèn Nguyệt Thiết — Thợ Rèn Kael
                </h2>
                <p className="text-xs text-slate-400 flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
                  <span>
                    Vàng: <span className="font-mono-num text-amber-300 font-semibold">{snapshot.computedStats.gold}</span>
                  </span>
                  <span>
                    Quặng Sắt: <span className="font-mono-num text-sky-300">{oreCount}</span>
                  </span>
                  <span>
                    Tinh Thể: <span className="font-mono-num text-cyan-300">{crystalCount}</span>
                  </span>
                  <span>
                    Đá Mặt Trời: <span className="font-mono-num text-amber-300">{sunstoneCount}</span>
                  </span>
                  <span>
                    Lõi Hư Không: <span className="font-mono-num text-violet-300">{voidCount}</span>
                  </span>
                </p>
              </div>
            </div>
            <button
              onClick={() => gameStore.closeModal()}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-6 overflow-y-auto fantasy-scroll">
            {/* Cường hóa trang bị đang mặc */}
            <div>
              <h3 className="text-xs font-semibold text-amber-300 mb-3">
                Cường hóa trang bị đang mặc (Tối đa +{MAX_UPGRADE_LEVEL})
              </h3>
              <div className="space-y-3">
                {(['weapon', 'armor', 'accessory'] as const).map((slot) => {
                  const eq = snapshot.equipment[slot];
                  const def = eq ? ITEMS[eq.itemId] : null;
                  const upg = eq?.upgradeLevel ?? 0;
                  const isMax = upg >= MAX_UPGRADE_LEVEL;
                  const req = getUpgradeRequirement(upg);
                  const canAffordMats = req.materials.every((m) =>
                    gameStore.hasItem(m.itemId, m.quantity)
                  );
                  const canUpgrade =
                    Boolean(eq) && !isMax && snapshot.computedStats.gold >= req.gold && canAffordMats;

                  return (
                    <div
                      key={slot}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/90 border border-slate-800"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-lg bg-slate-950 border border-slate-700 flex items-center justify-center shrink-0">
                          {def ? (
                            <ItemIcon iconKey={def.iconKey} className="w-8 h-8" />
                          ) : (
                            <span className="text-xs text-slate-500">Trống</span>
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-100">
                            {def ? `${def.name} +${upg}` : 'Chưa có trang bị'}
                          </p>
                          {def ? (
                            isMax ? (
                              <p className="text-xs text-emerald-300 mt-0.5">
                                Đã đạt cấp cường hóa tối đa (+{MAX_UPGRADE_LEVEL})
                              </p>
                            ) : (
                              <>
                                <p className="text-xs text-slate-400 mt-0.5">
                                  Cần:{' '}
                                  <span
                                    className={`font-mono-num ${
                                      snapshot.computedStats.gold >= req.gold
                                        ? 'text-amber-300'
                                        : 'text-rose-400'
                                    }`}
                                  >
                                    {req.gold} Vàng
                                  </span>
                                  {req.materials.map((m) => {
                                    const owned = gameStore.getItemCount(m.itemId);
                                    const ok = owned >= m.quantity;
                                    return (
                                      <span
                                        key={m.itemId}
                                        className={`ml-2 font-mono-num ${
                                          ok ? 'text-sky-300' : 'text-rose-400'
                                        }`}
                                      >
                                        · {ITEMS[m.itemId]?.name} {owned}/{m.quantity}
                                      </span>
                                    );
                                  })}
                                </p>
                                <p className="text-[11px] text-emerald-300/90 mt-0.5">
                                  Lên +{upg + 1}: +5 Công, +3 Thủ, +15 HP, +8 MP, +1% Chí mạng, +5% ST Chí mạng
                                </p>
                              </>
                            )
                          ) : (
                            <p className="text-xs text-slate-400">
                              Hãy trang bị vật phẩm trong Túi đồ trước
                            </p>
                          )}
                        </div>
                      </div>

                      {def && (
                        <button
                          disabled={!canUpgrade}
                          onClick={() => gameStore.upgradeEquipped(slot)}
                          className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                            canUpgrade
                              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {isMax ? 'Tối đa' : `Cường hóa +${upg + 1}`}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Rèn trang bị cổ đại mới */}
            <div>
              <h3 className="text-xs font-semibold text-sky-300 mb-3 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Rèn Trang Bị Mới
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {FORGE_RECIPES.map((recipe) => {
                  const def = ITEMS[recipe.itemId];
                  if (!def) return null;
                  const canAffordMats = recipe.materials.every((m) =>
                    gameStore.hasItem(m.itemId, m.quantity)
                  );
                  const canCraft = snapshot.computedStats.gold >= recipe.gold && canAffordMats;
                  return (
                    <div
                      key={recipe.itemId}
                      className="flex flex-col justify-between gap-3 p-4 rounded-xl bg-slate-900/90 border border-slate-800"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-11 h-11 rounded-lg bg-slate-950 border ${
                            RARITY_LABELS[def.rarity].borderClass
                          } flex items-center justify-center shrink-0`}
                        >
                          <ItemIcon iconKey={def.iconKey} className="w-8 h-8" />
                        </div>
                        <div className="min-w-0">
                          <p className={`text-sm font-semibold ${RARITY_LABELS[def.rarity].colorClass}`}>
                            {def.name}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                            {def.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                        <div className="text-[11px] text-slate-300 flex flex-wrap gap-x-2 gap-y-0.5">
                          <span
                            className={`font-mono-num ${
                              snapshot.computedStats.gold >= recipe.gold
                                ? 'text-amber-300'
                                : 'text-rose-400'
                            }`}
                          >
                            {recipe.gold} Vàng
                          </span>
                          {recipe.materials.map((m) => {
                            const owned = gameStore.getItemCount(m.itemId);
                            const ok = owned >= m.quantity;
                            return (
                              <span
                                key={m.itemId}
                                className={`font-mono-num ${ok ? 'text-sky-300' : 'text-rose-400'}`}
                              >
                                · {ITEMS[m.itemId]?.name} {owned}/{m.quantity}
                              </span>
                            );
                          })}
                        </div>
                        <button
                          disabled={!canCraft}
                          onClick={() => gameStore.craftRecipe(recipe)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                            canCraft
                              ? 'bg-sky-600 hover:bg-sky-500 text-white'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          Chế tạo
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (snapshot.activeModal === 'MERCHANT') {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4">
        <div className="relative w-full max-w-4xl bg-[#0a0f1f] border border-amber-500/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
          <FantasyFrameCorners />
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#2a3342] border border-[#d4b475]/75 overflow-hidden shrink-0 flex items-center justify-center">
                <PixelPortrait id="merchant_lyra" className="w-10 h-10" />
              </div>
              <ShoppingBag className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <h2 className="font-display text-lg font-bold text-amber-200">
                  Cửa Hàng & Giả Kim — Thương Nhân Lyra
                </h2>
                <p className="text-xs text-slate-400">
                  Vàng hiện có:{' '}
                  <span className="font-mono-num text-amber-300 font-semibold">
                    {snapshot.computedStats.gold}
                  </span>
                </p>
              </div>
            </div>
            <button
              onClick={() => gameStore.closeModal()}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-6 overflow-y-auto fantasy-scroll">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <h3 className="text-xs font-semibold text-amber-300 mb-3">Mua vật phẩm</h3>
                <div className="space-y-2.5">
                  {MERCHANT_STOCK.map((itemId) => {
                    const def = ITEMS[itemId];
                    if (!def) return null;
                    const canBuy = snapshot.computedStats.gold >= def.price;
                    return (
                      <div
                        key={itemId}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/90 border border-slate-800"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-700 flex items-center justify-center shrink-0">
                            <ItemIcon iconKey={def.iconKey} className="w-7 h-7" />
                          </div>
                          <div className="min-w-0">
                            <p className={`text-sm font-semibold truncate ${RARITY_LABELS[def.rarity].colorClass}`}>
                              {def.name}
                            </p>
                            <p className="text-xs text-slate-400 truncate">{def.description}</p>
                          </div>
                        </div>
                        <button
                          disabled={!canBuy}
                          onClick={() => gameStore.buyMerchantItem(itemId)}
                          className={`px-3 py-2 rounded-lg text-xs font-mono-num font-semibold whitespace-nowrap cursor-pointer ${
                            canBuy
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {def.price} Vàng
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-sky-300 mb-3">Bán vật phẩm trong túi</h3>
                <div className="space-y-2.5">
                  {snapshot.inventory.filter((it) => ITEMS[it.itemId]?.sellPrice > 0).length === 0 ? (
                    <div className="p-6 text-center rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400">
                      Không có vật phẩm có thể bán.
                    </div>
                  ) : (
                    snapshot.inventory.map((slot, idx) => {
                      const def = ITEMS[slot.itemId];
                      if (!def || def.sellPrice <= 0) return null;
                      return (
                        <div
                          key={`${slot.itemId}_${idx}`}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/90 border border-slate-800"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-700 flex items-center justify-center shrink-0">
                              <ItemIcon iconKey={def.iconKey} className="w-7 h-7" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-200 truncate">
                                {def.name} ×{slot.quantity}
                              </p>
                              <p className="text-xs text-slate-400">Giá bán: {def.sellPrice} Vàng</p>
                            </div>
                          </div>
                          <button
                            onClick={() => gameStore.sellInventoryItem(idx)}
                            className="px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                          >
                            Bán 1
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Điều chế dược thủy từ nguyên liệu hiếm */}
            <div>
              <h3 className="text-xs font-semibold text-emerald-300 mb-3 flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5 text-emerald-300" />
                Điều Chế Dược Thủy
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {ALCHEMY_RECIPES.map((recipe) => {
                  const def = ITEMS[recipe.itemId];
                  if (!def) return null;
                  const canAffordMats = recipe.materials.every((m) =>
                    gameStore.hasItem(m.itemId, m.quantity)
                  );
                  const canCraft = snapshot.computedStats.gold >= recipe.gold && canAffordMats;
                  return (
                    <div
                      key={recipe.itemId}
                      className="flex flex-col justify-between gap-3 p-3.5 rounded-xl bg-slate-900/90 border border-slate-800"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-950 border border-emerald-500/40 flex items-center justify-center shrink-0">
                          <ItemIcon iconKey={def.iconKey} className="w-7 h-7" />
                        </div>
                        <div className="min-w-0">
                          <p className={`text-sm font-semibold truncate ${RARITY_LABELS[def.rarity].colorClass}`}>
                            {def.name}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate">{def.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                        <div className="text-[11px] text-slate-300 flex flex-col">
                          <span
                            className={`font-mono-num ${
                              snapshot.computedStats.gold >= recipe.gold
                                ? 'text-amber-300'
                                : 'text-rose-400'
                            }`}
                          >
                            {recipe.gold} Vàng
                          </span>
                          {recipe.materials.map((m) => {
                            const owned = gameStore.getItemCount(m.itemId);
                            const ok = owned >= m.quantity;
                            return (
                              <span
                                key={m.itemId}
                                className={`font-mono-num ${ok ? 'text-emerald-300' : 'text-rose-400'}`}
                              >
                                {ITEMS[m.itemId]?.name}: {owned}/{m.quantity}
                              </span>
                            );
                          })}
                        </div>
                        <button
                          disabled={!canCraft}
                          onClick={() => gameStore.craftRecipe(recipe)}
                          className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                            canCraft
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          Điều chế
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const dlg = snapshot.dialogue;
  if (!dlg) return null;

  const portraitId = getNpcPortraitId(dlg.npcId);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/35 px-4 pb-5 pt-16">
      <div className="relative w-full max-w-5xl bg-[#323b49]/95 border border-[#d4b475]/55 rounded-2xl shadow-2xl px-7 py-6 backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          {/* Left Dialogue Content (~72%) */}
          <div className="flex-1 min-w-0 sm:pr-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-baseline gap-3 min-w-0">
                <h3 className="font-display text-lg font-bold text-[#f4e6c8] tracking-wide truncate">
                  {dlg.npcName}
                </h3>
                <span className="text-xs text-slate-300/90 truncate">{dlg.npcTitle}</span>
              </div>
              <button
                onClick={() => gameStore.closeModal()}
                aria-label="Đóng hội thoại"
                className="p-1.5 rounded-full bg-slate-700/70 hover:bg-slate-600/80 text-slate-200 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Golden hairline divider with small diamond endcaps */}
            <div className="flex items-center gap-0 my-2.5">
              <span className="w-2 h-2 rotate-45 border border-[#d4b475] bg-[#323b49] shrink-0" />
              <div className="h-[1.5px] flex-1 bg-gradient-to-r from-[#d4b475] via-[#e4c88c] to-[#d4b475]/80" />
              <span className="w-2 h-2 rotate-45 border border-[#d4b475] bg-[#323b49] shrink-0" />
            </div>

            <p className="text-[15px] text-slate-100 leading-relaxed whitespace-pre-line mb-4">
              {dlg.text}
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              {dlg.options.map((opt, idx) => {
                let btnStyle =
                  'bg-[#252c38]/95 hover:bg-[#3e495a] text-slate-100 border border-slate-400/35';
                if (opt.action === 'complete_quest') {
                  btnStyle =
                    'bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold border border-emerald-300';
                } else if (opt.action === 'accept_quest') {
                  btnStyle =
                    'bg-[#e8b948] hover:bg-[#f2ca63] text-slate-950 font-bold border border-[#fde68a]';
                } else if (opt.action === 'open_blacksmith' || opt.action === 'open_merchant') {
                  btnStyle =
                    'bg-sky-600 hover:bg-sky-500 text-white border border-sky-400/60';
                }
                return (
                  <button
                    key={idx}
                    onClick={() => gameStore.handleDialogueOption(opt)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${btnStyle}`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Oversized Popping Pixel Bust Portrait */}
          <div className="relative self-end shrink-0 -mt-20 sm:-mt-28 -mb-2 sm:mr-2 pointer-events-none select-none">
            <PixelPortrait
              id={portraitId}
              className="w-40 h-40 sm:w-52 sm:h-52 drop-shadow-[0_10px_18px_rgba(12,16,28,0.65)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
