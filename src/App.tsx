import { useCallback, useEffect, useState } from 'react';
import { AmbientPetals } from './components/AmbientPetals';
import { CharacterSelectScreen } from './components/CharacterSelectScreen';
import { EndingScreen } from './components/EndingScreen';
import { GalleryModal } from './components/GalleryModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { StoryStage } from './components/StoryStage';
import { TitleScreen } from './components/TitleScreen';
import { CHARACTERS, ENDINGS } from './data/storyData';
import type {
  CharacterProfile,
  GalleryState,
  GameScreen,
  RunSnapshot,
  StoryChoice,
} from './types/game';
import {
  advanceAfterOutcome,
  chooseOption,
  createInitialRun,
  getCharacterById,
  getSceneById,
  isChoiceAvailable,
} from './utils/gameEngine';
import {
  loadGallery,
  loadMuted,
  loadSavedRun,
  saveGallery,
  saveMuted,
  saveRun,
} from './utils/gameStorage';
import { playChime } from './utils/sound';

export default function App() {
  const [screen, setScreen] = useState<GameScreen>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'playing';
    }
    return 'title';
  });

  const [savedRun, setSavedRun] = useState<RunSnapshot | null>(() => loadSavedRun());
  const [activeRun, setActiveRun] = useState<RunSnapshot | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return createInitialRun(CHARACTERS[0]);
      }
    }
    return null;
  });

  const [gallery, setGallery] = useState<GalleryState>(() => loadGallery());
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [historyOpen, setHistoryOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);

  // Sync document.body.dataset.state for clean testability
  useEffect(() => {
    const bodyState =
      screen === 'title'
        ? 'title'
        : screen === 'ending'
          ? 'gameover'
          : 'playing';
    document.body.dataset.state = bodyState;
  }, [screen]);

  useEffect(() => {
    saveMuted(muted);
  }, [muted]);

  useEffect(() => {
    saveGallery(gallery);
  }, [gallery]);

  useEffect(() => {
    if (activeRun && !activeRun.endingId) {
      saveRun(activeRun);
      setSavedRun(activeRun);
    }
  }, [activeRun]);

  const handleToggleMute = useCallback(() => {
    setMuted((m) => !m);
  }, []);

  const handleOpenCharacterSelect = useCallback(() => {
    playChime('start', muted);
    setScreen('select_character');
  }, [muted]);

  const handleContinueSaved = useCallback(() => {
    if (!savedRun) return;
    playChime('select', muted);
    setActiveRun(savedRun);
    setScreen(savedRun.endingId ? 'ending' : 'playing');
  }, [savedRun, muted]);

  const handleConfirmCharacter = useCallback(
    (character: CharacterProfile) => {
      playChime('start', muted);
      const fresh = createInitialRun(character);
      setActiveRun(fresh);
      saveRun(fresh);
      setSavedRun(fresh);
      setScreen('playing');
      window.scrollTo({ top: 0 });
    },
    [muted]
  );

  const handleSelectChoice = useCallback(
    (choice: StoryChoice) => {
      if (!activeRun || activeRun.pendingOutcome) return;
      if (!isChoiceAvailable(choice, activeRun.stats, activeRun.flags)) return;

      const updated = chooseOption(activeRun, choice);
      setActiveRun(updated);

      if (updated.pendingOutcome?.promotedToRank) {
        playChime('rankup', muted);
      } else if (choice.mood === 'dramatic' || choice.mood === 'tense') {
        playChime('dramatic', muted);
      } else {
        playChime('positive', muted);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeRun, muted]
  );

  const handleContinueOutcome = useCallback(() => {
    if (!activeRun || !activeRun.pendingOutcome) return;
    const next = advanceAfterOutcome(activeRun);
    setActiveRun(next);

    if (next.endingId) {
      playChime('ending', muted);
      saveRun(null);
      setSavedRun(null);
      setGallery((prev) => ({
        unlockedEndingIds: prev.unlockedEndingIds.includes(next.endingId!)
          ? prev.unlockedEndingIds
          : [...prev.unlockedEndingIds, next.endingId!],
        highestRankIndex: Math.max(prev.highestRankIndex, next.rankIndex),
        completedRuns: prev.completedRuns + 1,
      }));
      setScreen('ending');
    } else {
      playChime('select', muted);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeRun, muted]);

  const handleRestartToSelect = useCallback(() => {
    playChime('select', muted);
    setHistoryOpen(false);
    setGalleryOpen(false);
    setScreen('select_character');
    window.scrollTo({ top: 0 });
  }, [muted]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (galleryOpen) setGalleryOpen(false);
        else if (historyOpen) setHistoryOpen(false);
        return;
      }

      if (galleryOpen || historyOpen) return;

      if (e.key === 'm' || e.key === 'M') {
        handleToggleMute();
        return;
      }

      if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleOpenCharacterSelect();
        return;
      }

      if (screen === 'playing' && activeRun) {
        if (activeRun.pendingOutcome) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleContinueOutcome();
          }
          return;
        }
        const scene = getSceneById(activeRun.currentSceneId);
        if (!scene) return;
        const index = Number(e.key) - 1;
        if (index >= 0 && index < scene.choices.length) {
          const choice = scene.choices[index];
          if (isChoiceAvailable(choice, activeRun.stats, activeRun.flags)) {
            e.preventDefault();
            handleSelectChoice(choice);
          }
        }
      }

      if (screen === 'ending' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleRestartToSelect();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    activeRun,
    galleryOpen,
    historyOpen,
    handleToggleMute,
    handleOpenCharacterSelect,
    handleContinueOutcome,
    handleSelectChoice,
    handleRestartToSelect,
  ]);

  const currentChar = activeRun ? getCharacterById(activeRun.characterId) : CHARACTERS[0];
  const currentScene = activeRun ? getSceneById(activeRun.currentSceneId) : null;
  const currentEnding = activeRun?.endingId ? ENDINGS[activeRun.endingId] ?? ENDINGS.empress_supreme : null;

  return (
    <div className="min-h-screen bg-obsidian text-silk relative">
      <AmbientPetals />

      {screen === 'title' && (
        <TitleScreen
          hasSavedRun={Boolean(savedRun && !savedRun.endingId)}
          unlockedEndingsCount={gallery.unlockedEndingIds.length}
          muted={muted}
          onStartNew={handleOpenCharacterSelect}
          onContinueSaved={handleContinueSaved}
          onOpenGallery={() => setGalleryOpen(true)}
          onToggleMute={handleToggleMute}
        />
      )}

      {screen === 'select_character' && (
        <CharacterSelectScreen
          onBack={() => setScreen('title')}
          onConfirm={handleConfirmCharacter}
        />
      )}

      {screen === 'playing' && activeRun && currentScene && (
        <StoryStage
          character={currentChar}
          run={activeRun}
          scene={currentScene}
          muted={muted}
          onSelectChoice={handleSelectChoice}
          onContinueOutcome={handleContinueOutcome}
          onOpenHistory={() => setHistoryOpen(true)}
          onToggleMute={handleToggleMute}
          onRestart={handleRestartToSelect}
        />
      )}

      {screen === 'ending' && activeRun && currentEnding && (
        <EndingScreen
          character={currentChar}
          run={activeRun}
          ending={currentEnding}
          unlockedEndingsCount={gallery.unlockedEndingIds.length}
          onPlayAgain={handleRestartToSelect}
          onOpenGallery={() => setGalleryOpen(true)}
          onOpenHistory={() => setHistoryOpen(true)}
        />
      )}

      <HistoryDrawer
        open={historyOpen}
        history={activeRun?.history ?? []}
        secrets={activeRun?.secrets ?? []}
        onClose={() => setHistoryOpen(false)}
      />

      <GalleryModal
        open={galleryOpen}
        gallery={gallery}
        onClose={() => setGalleryOpen(false)}
      />
    </div>
  );
}
