import { useEffect, useState } from 'react';
import { soundEngine } from '../game/audio/SoundEngine';
import { gameStore, StoreSnapshot } from '../game/systems/GameStore';

interface TitleScreenProps {
  snapshot: StoreSnapshot;
}

export function TitleScreen({ snapshot }: TitleScreenProps) {
  const [confirmOverwrite, setConfirmOverwrite] = useState(false);
  const [confirmDeleteSave, setConfirmDeleteSave] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (snapshot.hasSave) {
          soundEngine.playUiClick();
          gameStore.continueGame();
        } else {
          soundEngine.playUiClick();
          gameStore.startNewGame();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [snapshot.hasSave]);

  const handleNewGame = () => {
    soundEngine.playUiClick();
    if (snapshot.hasSave && !confirmOverwrite) {
      setConfirmOverwrite(true);
      return;
    }
    setConfirmOverwrite(false);
    gameStore.startNewGame();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between bg-[#070b16] text-slate-100">
      {/* Full-Viewport Key Art Backdrop */}
      <img
        src="/src/assets/images/eclipse_backdrop_1795684308959.jpg"
        alt="ECLIPSE: SONG OF ETERNITY — Thế giới Elyndra"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      {/* Left contrast scrim for crisp legibility over negative space */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(7,11,22,0.92) 0%, rgba(7,11,22,0.72) 44%, rgba(7,11,22,0.18) 100%)',
        }}
      />

      {/* Main Content Anchored Left Over Calm Negative Space */}
      <div className="relative z-10 flex flex-col justify-center flex-1 max-w-2xl px-10 md:px-16">
        <p className="text-xs tracking-[0.26em] text-amber-300/90 uppercase font-medium mb-3">
          Thế giới Elyndra · Nhập vai hành động 2D
        </p>

        {/* Bespoke Inline SVG Title Lockup */}
        <svg
          viewBox="0 0 640 132"
          className="w-full max-w-[540px] h-auto mb-4"
          aria-label="ECLIPSE: SONG OF ETERNITY"
        >
          <defs>
            <linearGradient id="eclipseGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="50%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#7dd3fc" />
            </linearGradient>
          </defs>
          {/* Subtle eclipse emblem */}
          <circle cx="32" cy="48" r="22" fill="#0b1120" stroke="#eab308" strokeWidth="2.5" />
          <circle cx="38" cy="48" r="19" fill="#070b16" />
          <circle cx="32" cy="48" r="26" fill="none" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1" />

          <text
            x="72"
            y="60"
            fill="url(#eclipseGold)"
            fontFamily="Cinzel, Georgia, serif"
            fontSize="52"
            fontWeight="700"
            letterSpacing="4"
          >
            ECLIPSE
          </text>
          <line x1="72" y1="74" x2="430" y2="74" stroke="#d4af37" strokeOpacity="0.55" strokeWidth="1.2" />
          <text
            x="74"
            y="102"
            fill="#e2e8f0"
            fontFamily="Cinzel, Georgia, serif"
            fontSize="21"
            fontWeight="600"
            letterSpacing="6"
          >
            SONG OF ETERNITY
          </text>
        </svg>

        <p className="text-sm md:text-base text-slate-300 leading-relaxed max-w-lg mb-8">
          Bảy vương quốc cổ đại đã sụp đổ dưới bóng Nhật Thực Vĩnh Hằng. Thức tỉnh giữa khu rừng bị lãng quên,
          hãy cầm lấy thanh kiếm lam năng lượng và giải mã chân tướng sau lời nguyền của Elyndra.
        </p>

        {/* Primary Action Cluster */}
        <div className="flex flex-wrap items-center gap-4">
          {snapshot.hasSave && (
            <button
              onClick={() => {
                soundEngine.playUiClick();
                gameStore.continueGame();
              }}
              className="px-7 py-3.5 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-semibold text-sm tracking-wide shadow-lg shadow-sky-950/50 border border-sky-300/40 transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              Tiếp Tục Hành Trình
            </button>
          )}

          <button
            onClick={handleNewGame}
            className={`px-7 py-3.5 rounded-lg font-semibold text-sm tracking-wide transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap ${
              snapshot.hasSave
                ? 'bg-slate-900/90 hover:bg-slate-800 text-amber-200 border border-amber-500/50'
                : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 border border-amber-200/60 shadow-lg shadow-amber-950/40'
            }`}
          >
            {snapshot.hasSave ? 'Chơi Mới' : 'Bắt Đầu Hành Trình'}
          </button>

          {snapshot.hasSave && (
            <button
              onClick={() => {
                soundEngine.playUiClick();
                setConfirmDeleteSave(true);
              }}
              className="px-4 py-3.5 rounded-lg text-xs font-medium text-slate-400 hover:text-rose-300 bg-slate-900/70 border border-slate-700/70 transition-colors cursor-pointer whitespace-nowrap"
            >
              Xóa Dữ Liệu Lưu
            </button>
          )}
        </div>

        {/* Confirm Overwrite Prompt */}
        {confirmOverwrite && (
          <div className="mt-4 p-4 rounded-lg bg-slate-900/95 border border-amber-500/40 max-w-md">
            <p className="text-sm text-amber-200 mb-3">
              Bắt đầu trò chơi mới sẽ không ghi đè bản lưu cũ cho đến khi bạn lưu lại. Tiếp tục?
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setConfirmOverwrite(false);
                  gameStore.startNewGame();
                }}
                className="px-4 py-2 text-xs font-semibold rounded bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer"
              >
                Xác nhận chơi mới
              </button>
              <button
                onClick={() => setConfirmOverwrite(false)}
                className="px-4 py-2 text-xs font-medium rounded bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
              >
                Hủy
              </button>
            </div>
          </div>
        )}

        {/* Confirm Delete Save Prompt */}
        {confirmDeleteSave && (
          <div className="mt-4 p-4 rounded-lg bg-slate-900/95 border border-rose-500/50 max-w-md">
            <p className="text-sm text-rose-200 mb-3">
              Bạn có chắc chắn muốn xóa toàn bộ dữ liệu đã lưu trên trình duyệt?
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  gameStore.resetSave();
                  setConfirmDeleteSave(false);
                }}
                className="px-4 py-2 text-xs font-semibold rounded bg-rose-600 text-white hover:bg-rose-500 cursor-pointer"
              >
                Xóa vĩnh viễn
              </button>
              <button
                onClick={() => setConfirmDeleteSave(false)}
                className="px-4 py-2 text-xs font-medium rounded bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
              >
                Giữ lại
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Single Flat Control Hint Bar */}
      <div className="relative z-10 px-10 md:px-16 pb-6">
        <p className="text-xs text-slate-400 tracking-wide">
          WASD Di chuyển · Shift Chạy nhanh · Space Né đòn · Chuột trái Đánh combo · Chuột phải Đánh nặng · Q Nhật Thực Trảm · E Tương tác · I Túi đồ · J Nhiệm vụ · ESC Tạm dừng
        </p>
      </div>
    </div>
  );
}
