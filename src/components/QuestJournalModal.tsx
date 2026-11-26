import { CheckCircle2, Circle, Clock, X } from 'lucide-react';
import { ITEMS } from '../data/items';
import { QUESTS, QUEST_ORDER } from '../data/quests';
import { gameStore, StoreSnapshot } from '../game/systems/GameStore';
import { QuestProgressState } from '../types/game';
import { FantasyFrameCorners } from './FantasyFrameCorners';

interface QuestJournalModalProps {
  snapshot: StoreSnapshot;
}

export function QuestJournalModal({ snapshot }: QuestJournalModalProps) {
  const ordered = QUEST_ORDER.map((id) => snapshot.quests[id]).filter(
    (q) => q && q.status !== 'LOCKED'
  );

  const mainQuests = ordered.filter((q) => !QUESTS[q.id]?.isSideQuest);
  const sideQuests = ordered.filter((q) => QUESTS[q.id]?.isSideQuest);

  const renderQuestCard = (q: QuestProgressState) => {
    const def = QUESTS[q.id];
    const isCompleted = q.status === 'COMPLETED';
    const isReady = q.status === 'READY_TO_TURN_IN';
    return (
      <div
        key={q.id}
        className={`p-5 rounded-xl border ${
          isCompleted
            ? 'bg-slate-900/50 border-emerald-500/30'
            : isReady
            ? 'bg-slate-900/95 border-sky-400/60'
            : 'bg-slate-900/90 border-amber-500/40'
        }`}
      >
        <div className="flex items-start justify-between gap-4 mb-2">
          <div className="flex items-center gap-2.5">
            {isCompleted ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : isReady ? (
              <Clock className="w-5 h-5 text-sky-400 shrink-0" />
            ) : (
              <Circle className="w-5 h-5 text-amber-400 shrink-0" />
            )}
            <h3 className="text-base font-bold text-slate-100">{def.title}</h3>
          </div>
          <span
            className={`text-xs font-medium ${
              isCompleted
                ? 'text-emerald-400'
                : isReady
                ? 'text-sky-300'
                : 'text-amber-300'
            }`}
          >
            {isCompleted
              ? 'Đã hoàn thành'
              : isReady
              ? 'Sẵn sàng trả nhiệm vụ'
              : 'Đang thực hiện'}
          </span>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed mb-3">{def.description}</p>

        <div className="space-y-1.5 mb-3">
          {q.objectives.map((obj) => (
            <div
              key={obj.id}
              className="flex items-center justify-between text-xs text-slate-300 bg-slate-950/60 rounded-lg px-3 py-2"
            >
              <span>{obj.description}</span>
              <span
                className={`font-mono-num font-semibold ${
                  obj.current >= obj.required ? 'text-emerald-400' : 'text-sky-300'
                }`}
              >
                {obj.current} / {obj.required}
              </span>
            </div>
          ))}
        </div>

        <div className="text-xs text-slate-400 flex flex-wrap items-center gap-3 pt-2 border-t border-slate-800/80">
          <span>Phần thưởng:</span>
          <span className="font-mono-num text-amber-300">+{def.rewards.exp} EXP</span>
          <span className="font-mono-num text-amber-400">+{def.rewards.gold} Vàng</span>
          {def.rewards.items?.map((it) => (
            <span key={it.itemId} className="text-sky-300">
              {ITEMS[it.itemId]?.name} ×{it.quantity}
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="relative w-full max-w-3xl bg-[#0a0f1f] border border-amber-500/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <FantasyFrameCorners />
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <h2 className="font-display text-lg font-bold text-amber-200 tracking-wide">
              Nhật Ký Nhiệm Vụ
            </h2>
            <p className="text-xs text-slate-400">Hành trình chính tuyến & Nhiệm vụ phụ tại Elyndra</p>
          </div>
          <button
            onClick={() => gameStore.closeModal()}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto fantasy-scroll">
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-amber-300 tracking-wide">Nhiệm vụ chính tuyến</h3>
            {mainQuests.map(renderQuestCard)}
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-sky-300 tracking-wide">Nhiệm vụ phụ</h3>
            {sideQuests.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400">
                Chưa nhận nhiệm vụ phụ nào. Hãy trò chuyện với Trưởng Lão Eldrin, Thợ Rèn Kael và Thương Nhân Lyra tại Ngôi Làng Cổ để nhận thêm nhiệm vụ.
              </div>
            ) : (
              sideQuests.map(renderQuestCard)
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
