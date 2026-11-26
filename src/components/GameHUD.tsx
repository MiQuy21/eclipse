import { Backpack, BookOpen, Pause, User, Volume2, VolumeX } from 'lucide-react';
import { QUESTS } from '../data/quests';
import { gameStore, REGION_NAMES, StoreSnapshot } from '../game/systems/GameStore';
import { FantasyFrameCorners } from './FantasyFrameCorners';
import { PixelPortrait } from './PixelPortraits';

interface GameHUDProps {
  snapshot: StoreSnapshot;
}

export function GameHUD({ snapshot }: GameHUDProps) {
  const { computedStats, cooldowns, bossHud, interactPrompt, toasts, quests, currentRegion } = snapshot;

  const hpPct = Math.max(0, Math.min(100, (computedStats.hp / computedStats.maxHp) * 100));
  const mpPct = Math.max(0, Math.min(100, (computedStats.mp / computedStats.maxMp) * 100));
  const staminaPct = Math.max(
    0,
    Math.min(100, (computedStats.stamina / computedStats.maxStamina) * 100)
  );
  const expPct = Math.max(0, Math.min(100, (computedStats.exp / computedStats.expToNext) * 100));

  const activeQuests = Object.values(quests).filter(
    (q) => q.status === 'ACTIVE' || q.status === 'READY_TO_TURN_IN'
  );

  const hpPotCount =
    gameStore.getItemCount('small_health_potion') +
    gameStore.getItemCount('healing_elixir') +
    gameStore.getItemCount('starlight_tonic');
  const mpPotCount =
    gameStore.getItemCount('mana_potion') + gameStore.getItemCount('starlight_tonic');

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-4">
      {/* TOP BAR ROW */}
      <div className="flex items-start justify-between gap-4">
        {/* TOP-LEFT: Circular Pixel Hero Portrait Badge + Sleek Status Cluster */}
        <div className="pointer-events-auto relative flex items-center gap-3 bg-[#2a3342]/88 border border-[#d4b475]/55 rounded-2xl px-3.5 py-2.5 shadow-xl backdrop-blur-sm">
          <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-[#d4b475]/85 bg-[#323b49] shrink-0 shadow-inner flex items-center justify-center">
            <PixelPortrait id="hero" className="w-14 h-14" />
          </div>

          <div className="min-w-[205px]">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-display font-bold text-amber-200 tracking-wide">
                Cấp <span className="font-mono-num">{computedStats.level}</span>
              </span>
              <span className="font-mono-num text-amber-300 font-semibold">
                {computedStats.gold} Vàng
              </span>
            </div>

            {/* HP Bar with luminous top highlight */}
            <div className="relative h-3.5 bg-slate-950 rounded-sm overflow-hidden border border-slate-700/90 mb-1.5">
              <div
                className="h-full bg-gradient-to-r from-rose-700 via-rose-500 to-rose-400 transition-[width] duration-150"
                style={{ width: `${hpPct}%` }}
              />
              <div className="absolute inset-x-0 top-0 h-[1px] bg-white/25" />
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono-num text-white font-semibold drop-shadow">
                HP {computedStats.hp} / {computedStats.maxHp}
              </span>
            </div>

            {/* MP Bar */}
            <div className="relative h-2.5 bg-slate-950 rounded-sm overflow-hidden border border-slate-700/90 mb-1.5">
              <div
                className="h-full bg-gradient-to-r from-sky-700 via-sky-500 to-cyan-300 transition-[width] duration-150"
                style={{ width: `${mpPct}%` }}
              />
              <div className="absolute inset-x-0 top-0 h-[1px] bg-white/25" />
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono-num text-white drop-shadow">
                MP {computedStats.mp} / {computedStats.maxMp}
              </span>
            </div>

            {/* Stamina Bar */}
            <div className="relative h-2 bg-slate-950 rounded-sm overflow-hidden border border-slate-700/90 mb-1.5">
              <div
                className="h-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-lime-300 transition-[width] duration-75"
                style={{ width: `${staminaPct}%` }}
              />
              <div className="absolute inset-x-0 top-0 h-[1px] bg-white/20" />
              <span className="absolute inset-0 flex items-center justify-center text-[8px] font-mono-num text-white drop-shadow">
                Thể lực {Math.round(computedStats.stamina)} / {computedStats.maxStamina}
              </span>
            </div>

            {/* EXP Bar */}
            <div className="h-1 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-[width] duration-200"
                style={{ width: `${expPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* TOP-CENTER: Boss Health Bar + Region Banner + Toasts */}
        <div className="flex flex-col items-center gap-2 max-w-md w-full">
          {bossHud.active ? (
            <div className="relative w-full bg-[#0b091c]/94 border border-violet-400/70 rounded-xl px-5 py-3 shadow-2xl">
              <FantasyFrameCorners accent="#c084fc" />
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-display font-bold text-violet-200 tracking-wider">
                  {bossHud.name}
                </span>
                <span className="text-[11px] text-amber-300 font-medium">{bossHud.subtitle}</span>
              </div>
              <div className="relative h-4 bg-slate-950 rounded-sm overflow-hidden border border-violet-500/50">
                <div
                  className={`h-full transition-[width] duration-150 ${
                    bossHud.phase === 2
                      ? 'bg-gradient-to-r from-rose-600 via-fuchsia-500 to-amber-400'
                      : 'bg-gradient-to-r from-violet-700 via-purple-500 to-indigo-400'
                  }`}
                  style={{ width: `${Math.max(0, (bossHud.hp / bossHud.maxHp) * 100)}%` }}
                />
                <div className="absolute inset-x-0 top-0 h-[1px] bg-white/25" />
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono-num font-semibold text-white">
                  {bossHud.hp} / {bossHud.maxHp}
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-[#080d1c]/88 border border-amber-500/35 rounded-lg px-5 py-1.5 text-xs font-display font-semibold text-amber-100 tracking-wider shadow-lg">
              {REGION_NAMES[currentRegion]}
            </div>
          )}

          {/* Pickup & System Toasts */}
          <div className="flex flex-col items-center gap-1.5 mt-1">
            {toasts.map((t) => {
              const borderCol =
                t.rarity === 'epic'
                  ? 'border-violet-400/75'
                  : t.rarity === 'rare'
                  ? 'border-sky-400/75'
                  : t.rarity === 'quest'
                  ? 'border-amber-400/80'
                  : 'border-emerald-400/65';
              return (
                <div
                  key={t.id}
                  className={`bg-[#080d1c]/94 border ${borderCol} rounded-lg px-4 py-1.5 text-center shadow-lg`}
                >
                  <p className="text-xs font-semibold text-slate-100">{t.title}</p>
                  {t.subtitle && <p className="text-[11px] text-slate-300">{t.subtitle}</p>}
                </div>
              );
            })}
          </div>
        </div>

        {/* TOP-RIGHT: Circular Utility Badges + Mini-Map + Quest Tracker */}
        <div className="flex flex-col items-end gap-2">
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              onClick={() => gameStore.toggleModal('INVENTORY')}
              title="Túi đồ (I)"
              aria-label="Túi đồ (I)"
              className="w-11 h-11 rounded-full bg-[#2a3342]/88 hover:bg-[#3a4659] border border-slate-300/35 text-slate-100 flex flex-col items-center justify-center shadow-lg cursor-pointer transition-colors"
            >
              <Backpack className="w-4 h-4 text-[#f4e6c8]" />
              <span className="text-[9px] font-mono-num text-slate-300 leading-none mt-0.5">I</span>
            </button>
            <button
              onClick={() => gameStore.toggleModal('CHARACTER')}
              title="Chỉ số nhân vật (C)"
              aria-label="Chỉ số nhân vật (C)"
              className="w-11 h-11 rounded-full bg-[#2a3342]/88 hover:bg-[#3a4659] border border-slate-300/35 text-slate-100 flex flex-col items-center justify-center shadow-lg cursor-pointer transition-colors"
            >
              <User className="w-4 h-4 text-sky-300" />
              <span className="text-[9px] font-mono-num text-slate-300 leading-none mt-0.5">C</span>
            </button>
            <button
              onClick={() => gameStore.toggleModal('QUESTS')}
              title="Nhiệm vụ (J)"
              aria-label="Nhiệm vụ (J)"
              className="w-11 h-11 rounded-full bg-[#2a3342]/88 hover:bg-[#3a4659] border border-slate-300/35 text-slate-100 flex flex-col items-center justify-center shadow-lg cursor-pointer transition-colors"
            >
              <BookOpen className="w-4 h-4 text-emerald-300" />
              <span className="text-[9px] font-mono-num text-slate-300 leading-none mt-0.5">J</span>
            </button>
            <button
              onClick={() =>
                gameStore.setAudioSettings({ muted: !snapshot.audioSettings.muted })
              }
              title="Bật/Tắt âm thanh"
              aria-label="Bật/Tắt âm thanh"
              className="w-11 h-11 rounded-full bg-[#2a3342]/88 hover:bg-[#3a4659] border border-slate-300/30 text-slate-100 flex items-center justify-center shadow-lg cursor-pointer transition-colors"
            >
              {snapshot.audioSettings.muted ? (
                <VolumeX className="w-4 h-4 text-rose-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-sky-300" />
              )}
            </button>
            <button
              onClick={() => gameStore.setScreen('PAUSED')}
              title="Tạm dừng (ESC)"
              aria-label="Tạm dừng (ESC)"
              className="w-11 h-11 rounded-full bg-[#2a3342]/88 hover:bg-[#3a4659] border border-slate-300/30 text-slate-100 flex items-center justify-center shadow-lg cursor-pointer transition-colors"
            >
              <Pause className="w-4 h-4 text-[#f4e6c8]" />
            </button>
          </div>

          {/* Mini-map */}
          <div className="relative bg-[#2a3342]/88 border border-[#d4b475]/45 rounded-xl p-2 shadow-xl backdrop-blur-sm">
            <FantasyFrameCorners />
            <svg viewBox="0 0 160 112" className="w-42 h-28 bg-[#1e2636] rounded-lg border border-slate-700/70">
              {/* Region zones */}
              <rect x="0" y="0" width="76" height="48" fill="#6e7b8d" opacity="0.55" />
              <rect x="0" y="48" width="80" height="64" fill="#5d8c68" opacity="0.6" />
              <rect x="80" y="0" width="32" height="112" fill="#474d6b" opacity="0.65" />
              {/* Expanded Dungeon: North Crypt, Boss Arena, South Sanctum */}
              <rect x="112" y="6" width="44" height="98" fill="#352a59" opacity="0.65" />
              <line x1="112" y1="26" x2="156" y2="26" stroke="#7e22ce" strokeWidth="0.9" strokeDasharray="2 2" />
              <line x1="112" y1="84" x2="156" y2="84" stroke="#7e22ce" strokeWidth="0.9" strokeDasharray="2 2" />
              {/* River & Bridge */}
              <rect x="2" y="47" width="74" height="4" fill="#5998c8" opacity="0.88" />
              <rect x="32" y="47" width="8" height="4" fill="#b58052" />
              {/* Ruin Gate marker */}
              <line x1="80" y1="2" x2="80" y2="110" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2 2" />
              {/* Entities */}
              {snapshot.miniMapEntities.map((ent) => {
                const cx = ent.x * 160;
                const cy = ent.y * 112;
                if (ent.kind === 'player') {
                  return <circle key={ent.id} cx={cx} cy={cy} r="3.6" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.1" />;
                }
                if (ent.kind === 'boss') {
                  return <circle key={ent.id} cx={cx} cy={cy} r="4.2" fill="#c084fc" stroke="#fbbf24" strokeWidth="1.2" />;
                }
                if (ent.kind === 'npc') {
                  return <circle key={ent.id} cx={cx} cy={cy} r="2.5" fill="#fbbf24" />;
                }
                if (ent.kind === 'chest') {
                  return <rect key={ent.id} x={cx - 1.6} y={cy - 1.6} width="3.2" height="3.2" fill="#fde047" />;
                }
                if (ent.kind === 'portal') {
                  return <circle key={ent.id} cx={cx} cy={cy} r="3.2" fill="#22d3ee" />;
                }
                return <circle key={ent.id} cx={cx} cy={cy} r="1.8" fill="#f43f5e" />;
              })}
            </svg>
          </div>

          {/* Compact Quest Tracker */}
          {activeQuests.length > 0 && (
            <div className="relative w-64 bg-[#080d1c]/92 border border-amber-500/35 rounded-xl px-3.5 py-2.5 shadow-xl">
              <FantasyFrameCorners />
              <p className="text-[11px] font-display font-bold text-amber-300 mb-1.5 tracking-wide">
                Nhiệm vụ đang theo dõi
              </p>
              <div className="space-y-1.5">
                {activeQuests.slice(0, 2).map((q) => {
                  const def = QUESTS[q.id];
                  return (
                    <div key={q.id}>
                      <p className="text-xs font-semibold text-slate-100 truncate">{def.title}</p>
                      {q.objectives.map((obj) => (
                        <p key={obj.id} className="text-[11px] text-slate-300 flex justify-between gap-2">
                          <span className="truncate">· {obj.description}</span>
                          <span className="font-mono-num text-sky-300 shrink-0">
                            {obj.current}/{obj.required}
                          </span>
                        </p>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM BAR: Interaction Prompt + Ornate Combat Action Bar */}
      <div className="flex flex-col items-center gap-2.5">
        {interactPrompt && (
          <div className="bg-[#080d1c]/95 border border-amber-400/75 rounded-xl px-4 py-2 text-center shadow-2xl">
            <p className="text-xs font-semibold text-amber-200">
              <span className="inline-block px-1.5 py-0.5 mr-2 rounded bg-amber-400 text-slate-950 font-mono-num font-bold">
                E
              </span>
              {interactPrompt.label}
            </p>
            {interactPrompt.sublabel && (
              <p className="text-[11px] text-slate-300 mt-0.5">{interactPrompt.sublabel}</p>
            )}
          </div>
        )}

        <div className="pointer-events-auto relative flex items-center gap-2 bg-[#080d1c]/92 border border-amber-500/45 rounded-xl px-3.5 py-2.5 shadow-2xl">
          <FantasyFrameCorners />
          <SkillSlot
            label="Đánh"
            keyLabel="LMB"
            cooldownMs={0}
            maxMs={1}
            accent="sky"
            icon="slash"
          />
          <SkillSlot
            label="Trọng Kích"
            keyLabel="RMB"
            cooldownMs={cooldowns.heavyRemaining}
            maxMs={cooldowns.heavyMax}
            accent="amber"
            icon="heavy"
          />
          <SkillSlot
            label="Nhật Thực"
            keyLabel="Q"
            cooldownMs={cooldowns.skillRemaining}
            maxMs={cooldowns.skillMax}
            accent="violet"
            subtext="25 MP"
            icon="eclipse"
          />
          <SkillSlot
            label="Né Đòn"
            keyLabel="Space"
            cooldownMs={cooldowns.dodgeRemaining}
            maxMs={cooldowns.dodgeMax}
            accent="emerald"
            icon="dodge"
          />
          <SkillSlot
            label="Chạy Nhanh"
            keyLabel="Shift"
            cooldownMs={0}
            maxMs={1}
            accent="emerald"
            subtext="Thể lực"
            icon="dodge"
          />

          <div className="w-px h-9 bg-slate-700/75 mx-1" />

          <button
            onClick={() => {
              if (!gameStore.quickUseItem('small_health_potion')) {
                if (!gameStore.quickUseItem('healing_elixir')) {
                  gameStore.quickUseItem('starlight_tonic');
                }
              }
            }}
            className="flex flex-col items-center justify-center w-14 h-12 rounded-lg bg-slate-900/95 hover:bg-slate-800 border border-rose-500/45 cursor-pointer"
          >
            <span className="text-[10px] font-mono-num text-rose-300 font-semibold">1 · Máu</span>
            <span className="text-xs font-mono-num text-white font-bold">×{hpPotCount}</span>
          </button>

          <button
            onClick={() => {
              if (!gameStore.quickUseItem('mana_potion')) {
                gameStore.quickUseItem('starlight_tonic');
              }
            }}
            className="flex flex-col items-center justify-center w-14 h-12 rounded-lg bg-slate-900/95 hover:bg-slate-800 border border-sky-500/45 cursor-pointer"
          >
            <span className="text-[10px] font-mono-num text-sky-300 font-semibold">2 · MP</span>
            <span className="text-xs font-mono-num text-white font-bold">×{mpPotCount}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function SkillSlot({
  label,
  keyLabel,
  cooldownMs,
  maxMs,
  accent,
  subtext,
  icon,
}: {
  label: string;
  keyLabel: string;
  cooldownMs: number;
  maxMs: number;
  accent: 'sky' | 'amber' | 'violet' | 'emerald';
  subtext?: string;
  icon: 'slash' | 'heavy' | 'eclipse' | 'dodge';
}) {
  const onCd = cooldownMs > 0;
  const pct = onCd ? Math.min(100, (cooldownMs / maxMs) * 100) : 0;
  const borderMap = {
    sky: 'border-sky-400/55',
    amber: 'border-amber-400/55',
    violet: 'border-violet-400/65',
    emerald: 'border-emerald-400/55',
  };

  return (
    <div
      className={`relative flex flex-col items-center justify-center w-[68px] h-12 rounded-lg bg-slate-900/95 border ${borderMap[accent]} overflow-hidden`}
    >
      {/* Subtle bespoke SVG background glyph */}
      <svg
        viewBox="0 0 24 24"
        className="absolute inset-0 w-full h-full opacity-15 pointer-events-none p-1.5"
        fill="none"
      >
        {icon === 'slash' && <path d="M5 19L19 5" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />}
        {icon === 'heavy' && <path d="M4 18C9 7 15 7 20 18" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />}
        {icon === 'eclipse' && (
          <>
            <circle cx="12" cy="12" r="7" stroke="#c084fc" strokeWidth="2" />
            <path d="M4 12C9 6 15 6 20 12" stroke="#38bdf8" strokeWidth="2" />
          </>
        )}
        {icon === 'dodge' && <path d="M4 15L14 9L20 12" stroke="#34d399" strokeWidth="2.4" strokeLinecap="round" />}
      </svg>

      {onCd && (
        <div
          className="absolute bottom-0 inset-x-0 bg-slate-950/85"
          style={{ height: `${pct}%` }}
        />
      )}
      <span className="relative z-10 text-[10px] font-mono-num text-slate-300">{keyLabel}</span>
      <span className="relative z-10 text-[11px] font-semibold text-white whitespace-nowrap">
        {onCd ? `${(cooldownMs / 1000).toFixed(1)}s` : label}
      </span>
      {!onCd && subtext && (
        <span className="relative z-10 text-[9px] font-mono-num text-sky-300">{subtext}</span>
      )}
    </div>
  );
}
