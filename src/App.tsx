import { useEffect, useState } from 'react';
import { CharacterModal } from './components/CharacterModal';
import { DialogueModal } from './components/DialogueModal';
import { GameHUD } from './components/GameHUD';
import { InventoryModal } from './components/InventoryModal';
import { PauseModal } from './components/PauseModal';
import { PhaserGameCanvas } from './components/PhaserGameCanvas';
import { QuestJournalModal } from './components/QuestJournalModal';
import { soundEngine } from './game/audio/SoundEngine';
import { gameStore, StoreSnapshot } from './game/systems/GameStore';
import { TitleScreen } from './screens/TitleScreen';

export default function App() {
  const [snapshot, setSnapshot] = useState<StoreSnapshot>(() => gameStore.getSnapshot());

  useEffect(() => {
    const unsub = gameStore.subscribe((next) => setSnapshot(next));
    return unsub;
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const snap = gameStore.getSnapshot();
      if (snap.screen === 'TITLE_MENU') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (snap.activeModal !== 'NONE') {
          soundEngine.playUiClick();
          gameStore.closeModal();
        } else if (snap.screen === 'PLAYING') {
          soundEngine.playUiClick();
          gameStore.setScreen('PAUSED');
        } else if (snap.screen === 'PAUSED') {
          soundEngine.playUiClick();
          gameStore.setScreen('PLAYING');
        }
        return;
      }

      if (snap.screen !== 'PLAYING') return;

      const lower = e.key.toLowerCase();
      if (lower === 'i') {
        e.preventDefault();
        gameStore.toggleModal('INVENTORY');
      } else if (lower === 'c') {
        e.preventDefault();
        gameStore.toggleModal('CHARACTER');
      } else if (lower === 'j') {
        e.preventDefault();
        gameStore.toggleModal('QUESTS');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (snapshot.screen === 'TITLE_MENU') {
    return <TitleScreen snapshot={snapshot} />;
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#070b16]">
      <PhaserGameCanvas />

      <GameHUD snapshot={snapshot} />

      {snapshot.activeModal === 'INVENTORY' && <InventoryModal snapshot={snapshot} />}
      {snapshot.activeModal === 'CHARACTER' && <CharacterModal snapshot={snapshot} />}
      {snapshot.activeModal === 'QUESTS' && <QuestJournalModal snapshot={snapshot} />}
      {(snapshot.activeModal === 'DIALOGUE' ||
        snapshot.activeModal === 'BLACKSMITH' ||
        snapshot.activeModal === 'MERCHANT') && <DialogueModal snapshot={snapshot} />}

      <PauseModal snapshot={snapshot} />
    </div>
  );
}
