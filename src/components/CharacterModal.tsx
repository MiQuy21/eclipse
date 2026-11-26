import { Plus, X } from 'lucide-react';
import { ITEMS, RARITY_LABELS } from '../data/items';
import { gameStore, StoreSnapshot } from '../game/systems/GameStore';
import { StatAllocationKey } from '../types/game';
import { FantasyFrameCorners } from './FantasyFrameCorners';
import { ItemIcon } from './ItemIcon';
import { PixelPortrait } from './PixelPortraits';

interface CharacterModalProps {
  snapshot: StoreSnapshot;
}

export function CharacterModal({ snapshot }: CharacterModalProps) {
  const { computedStats, equipment } = snapshot;

  const statRows: { label: string; value: string; accent: string }[] = [
    { label: 'Cấp độ', value: `${computedStats.level}`, accent: 'text-amber-300' },
    {
      label: 'Kinh nghiệm',
      value: `${computedStats.exp} / ${computedStats.expToNext}`,
      accent: 'text-amber-200',
    },
    {
      label: 'Sinh lực',
      value: `${computedStats.hp} / ${computedStats.maxHp}`,
      accent: 'text-rose-300',
    },
    {
      label: 'Năng lượng',
      value: `${computedStats.mp} / ${computedStats.maxMp}`,
      accent: 'text-sky-300',
    },
    {
      label: 'Thể lực',
      value: `${Math.round(computedStats.stamina)} / ${computedStats.maxStamina}`,
      accent: 'text-emerald-300',
    },
    { label: 'Tấn công', value: `${computedStats.attack}`, accent: 'text-amber-300' },
    { label: 'Phòng thủ', value: `${computedStats.defense}`, accent: 'text-emerald-300' },
    { label: 'Tỉ lệ chí mạng', value: `${computedStats.critRate}%`, accent: 'text-violet-300' },
    { label: 'Sát thương chí mạng', value: `${computedStats.critDamage}%`, accent: 'text-violet-300' },
    { label: 'Tốc độ di chuyển', value: `${computedStats.moveSpeed}`, accent: 'text-slate-200' },
  ];

  const allocOptions: {
    key: StatAllocationKey;
    label: string;
    bonusText: string;
    points: number;
    accent: string;
  }[] = [
    {
      key: 'strength',
      label: 'Sức Mạnh',
      bonusText: '+3 Tấn công mỗi điểm',
      points: computedStats.allocatedStats.strength,
      accent: 'text-amber-300',
    },
    {
      key: 'vitality',
      label: 'Thể Lực',
      bonusText: '+20 Sinh lực · +2 Phòng thủ',
      points: computedStats.allocatedStats.vitality,
      accent: 'text-emerald-300',
    },
    {
      key: 'wisdom',
      label: 'Tinh Thông',
      bonusText: '+12 Năng lượng · +2% Chí mạng · +5% ST Chí mạng',
      points: computedStats.allocatedStats.wisdom,
      accent: 'text-sky-300',
    },
  ];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="relative w-full max-w-3xl bg-[#0a0f1f] border border-amber-500/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <FantasyFrameCorners />
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <h2 className="font-display text-lg font-bold text-amber-200 tracking-wide">
              Hồ Sơ Nhân Vật
            </h2>
            <p className="text-xs text-slate-400">Lữ Khách Thức Tỉnh · Thế giới Elyndra</p>
          </div>
          <button
            onClick={() => gameStore.closeModal()}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 overflow-y-auto fantasy-scroll">
          {/* Portrait & Equipped Summary */}
          <div className="md:col-span-5 flex flex-col gap-4">
            <div className="relative aspect-square rounded-xl overflow-hidden border border-[#d4b475]/55 bg-[#2a3342] flex items-center justify-center p-4">
              <PixelPortrait id="hero" className="w-full h-full" />
            </div>

            <div className="space-y-2">
              {(['weapon', 'armor', 'accessory'] as const).map((slot) => {
                const eq = equipment[slot];
                const def = eq ? ITEMS[eq.itemId] : null;
                const label =
                  slot === 'weapon' ? 'Vũ khí' : slot === 'armor' ? 'Giáp trụ' : 'Phụ kiện / Cổ vật';
                return (
                  <div
                    key={slot}
                    className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-900/90 border border-slate-800"
                  >
                    <div className="w-9 h-9 rounded bg-slate-950 border border-slate-700 flex items-center justify-center shrink-0">
                      {def ? (
                        <ItemIcon iconKey={def.iconKey} className="w-6 h-6" />
                      ) : (
                        <span className="text-[10px] text-slate-600">-</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-400">{label}</p>
                      <p
                        className={`text-xs font-semibold truncate ${
                          def ? RARITY_LABELS[def.rarity].colorClass : 'text-slate-500'
                        }`}
                      >
                        {def ? `${def.name}${eq?.upgradeLevel ? ` +${eq.upgradeLevel}` : ''}` : 'Trống'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Attributes Table + Stat Point Allocation */}
          <div className="md:col-span-7 flex flex-col justify-between gap-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-amber-200 mb-3">Thuộc tính chiến đấu</h3>
              <div className="divide-y divide-slate-800/80">
                {statRows.map((row) => (
                  <div key={row.label} className="flex items-center justify-between py-2 text-sm">
                    <span className="text-slate-300">{row.label}</span>
                    <span className={`font-mono-num font-semibold ${row.accent}`}>{row.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900/80 border border-amber-500/30 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-amber-200">Phân Bổ Điểm Tiềm Năng</h3>
                <span className="text-xs font-mono-num font-bold text-amber-300">
                  Còn lại: {computedStats.statPoints} điểm
                </span>
              </div>
              <div className="space-y-2">
                {allocOptions.map((opt) => (
                  <div
                    key={opt.key}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-950/70 border border-slate-800"
                  >
                    <div className="min-w-0">
                      <p className={`text-xs font-semibold ${opt.accent}`}>
                        {opt.label}{' '}
                        <span className="font-mono-num text-slate-300">({opt.points})</span>
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">{opt.bonusText}</p>
                    </div>
                    <button
                      disabled={computedStats.statPoints <= 0}
                      onClick={() => gameStore.allocateStatPoint(opt.key)}
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                        computedStats.statPoints > 0
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Tăng
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between px-1 text-xs text-slate-400">
              <span>
                Quái đã thanh tẩy:{' '}
                <strong className="font-mono-num text-slate-200">{snapshot.enemiesDefeatedTotal}</strong>
              </span>
              <span>
                Kho báu đã mở:{' '}
                <strong className="font-mono-num text-amber-300">{snapshot.openedChests.length} / 10</strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
