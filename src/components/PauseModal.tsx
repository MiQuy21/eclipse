import { useState } from 'react';
import { soundEngine } from '../game/audio/SoundEngine';
import { gameStore, StoreSnapshot } from '../game/systems/GameStore';
import { PixelPortrait } from './PixelPortraits';

interface PauseModalProps {
  snapshot: StoreSnapshot;
}

export function PauseModal({ snapshot }: PauseModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  if (snapshot.screen === 'GAME_OVER') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4">
        <div className="w-full max-w-md bg-[#0b1020] border border-rose-500/50 rounded-2xl p-8 text-center shadow-2xl">
          <h2 className="font-display text-2xl font-bold text-rose-300 mb-2">Gục Ngã</h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-6">
            Bóng tối Nhật Thực đã áp đảo bạn. Linh hồn bạn có thể được triệu hồi trở lại Suối Linh Hồn tại Ngôi Làng Cổ.
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => {
                soundEngine.playUiClick();
                gameStore.reviveAtVillage();
              }}
              className="w-full py-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold cursor-pointer"
            >
              Hồi Sinh Tại Ngôi Làng
            </button>
            <button
              onClick={() => {
                soundEngine.playUiClick();
                gameStore.setScreen('TITLE_MENU');
              }}
              className="w-full py-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium cursor-pointer"
            >
              Về Màn Hình Chính
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (snapshot.screen === 'VICTORY') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4">
        <div className="w-full max-w-lg bg-[#0b1020] border border-amber-400/60 rounded-2xl p-8 text-center shadow-2xl">
          <div className="w-24 h-24 mx-auto mb-4 rounded-xl overflow-hidden border border-[#d4b475]/70 bg-[#26293d] flex items-center justify-center">
            <PixelPortrait id="ancient_guardian" className="w-22 h-22" />
          </div>
          <h2 className="font-display text-2xl font-bold text-amber-200 mb-2">
            Ánh Sáng Elyndra Hồi Sinh
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-6">
            Bạn đã đánh bại Vệ Thần Cổ Đại, thu hồi Nhật Thực Kiếm và mở ra cánh cổng dẫn vào Hầm Ngục Vĩnh Hằng.
            Chương đầu tiên của Bản Trường Ca Vĩnh Hằng đã hoàn tất!
          </p>
          <div className="grid grid-cols-2 gap-3 text-xs bg-slate-900/90 border border-slate-800 rounded-xl p-4 mb-6">
            <div>
              <p className="text-slate-400">Cấp độ hiện tại</p>
              <p className="font-mono-num text-base font-bold text-amber-300">
                Cấp {snapshot.computedStats.level}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Quái đã tiêu diệt</p>
              <p className="font-mono-num text-base font-bold text-sky-300">
                {snapshot.enemiesDefeatedTotal}
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => {
                soundEngine.playUiClick();
                gameStore.saveGame();
                gameStore.setScreen('PLAYING');
              }}
              className="flex-1 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold cursor-pointer"
            >
              Tiếp Tục Khám Phá
            </button>
            <button
              onClick={() => {
                soundEngine.playUiClick();
                gameStore.setScreen('TITLE_MENU');
              }}
              className="flex-1 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium cursor-pointer"
            >
              Về Màn Hình Chính
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (snapshot.screen !== 'PAUSED') return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="w-full max-w-md bg-[#0b1020] border border-amber-500/45 rounded-2xl p-6 shadow-2xl">
        <h2 className="font-display text-xl font-bold text-amber-200 text-center mb-1">
          Tạm Dừng
        </h2>
        <p className="text-xs text-slate-400 text-center mb-6">
          {snapshot.lastSavedMessage ?? 'Nhớ lưu tiến trình trước khi thoát'}
        </p>

        {/* Audio Settings */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 mb-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">Âm thanh hiệu ứng</span>
            <button
              onClick={() =>
                gameStore.setAudioSettings({ muted: !snapshot.audioSettings.muted })
              }
              className="px-2.5 py-1 rounded bg-slate-800 text-sky-300 font-medium cursor-pointer"
            >
              {snapshot.audioSettings.muted ? 'Đang tắt' : 'Đang bật'}
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(snapshot.audioSettings.volume * 100)}
            onChange={(e) =>
              gameStore.setAudioSettings({
                volume: Number(e.target.value) / 100,
                muted: false,
              })
            }
            className="w-full accent-sky-400 cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            onClick={() => {
              soundEngine.playUiClick();
              gameStore.setScreen('PLAYING');
            }}
            className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold cursor-pointer"
          >
            Tiếp Tục
          </button>

          <button
            onClick={() => gameStore.saveGame()}
            className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold cursor-pointer"
          >
            Lưu Trò Chơi
          </button>

          {snapshot.hasSave && !confirmReset && (
            <button
              onClick={() => setConfirmReset(true)}
              className="w-full py-2.5 rounded-lg bg-slate-900 hover:bg-rose-950/70 border border-slate-800 text-rose-300 text-xs font-medium cursor-pointer"
            >
              Xóa Dữ Liệu Lưu
            </button>
          )}

          {confirmReset && (
            <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-500/40 text-center">
              <p className="text-xs text-rose-200 mb-2">Xác nhận xóa bản lưu vĩnh viễn?</p>
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => {
                    gameStore.resetSave();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 rounded bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Xóa
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded bg-slate-800 text-slate-300 text-xs cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            </div>
          )}

          <button
            onClick={() => {
              soundEngine.playUiClick();
              gameStore.setScreen('TITLE_MENU');
            }}
            className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium cursor-pointer"
          >
            Về Màn Hình Chính
          </button>
        </div>
      </div>
    </div>
  );
}
