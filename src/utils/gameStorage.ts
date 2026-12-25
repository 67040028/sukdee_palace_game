import type { GalleryState, RunSnapshot } from '../types/game';

const RUN_KEY = 'imperial_blossoms_run_v1';
const GALLERY_KEY = 'imperial_blossoms_gallery_v1';
const MUTE_KEY = 'imperial_blossoms_muted_v1';

export const EMPTY_GALLERY: GalleryState = {
  unlockedEndingIds: [],
  highestRankIndex: 0,
  completedRuns: 0,
};

export function loadSavedRun(): RunSnapshot | null {
  try {
    const raw = window.localStorage.getItem(RUN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RunSnapshot;
    if (!parsed || !parsed.characterId || !parsed.currentSceneId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveRun(run: RunSnapshot | null): void {
  try {
    if (!run) {
      window.localStorage.removeItem(RUN_KEY);
    } else {
      window.localStorage.setItem(RUN_KEY, JSON.stringify(run));
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadGallery(): GalleryState {
  try {
    const raw = window.localStorage.getItem(GALLERY_KEY);
    if (!raw) return EMPTY_GALLERY;
    const parsed = JSON.parse(raw) as Partial<GalleryState>;
    return {
      unlockedEndingIds: Array.isArray(parsed.unlockedEndingIds)
        ? parsed.unlockedEndingIds
        : [],
      highestRankIndex:
        typeof parsed.highestRankIndex === 'number' ? parsed.highestRankIndex : 0,
      completedRuns:
        typeof parsed.completedRuns === 'number' ? parsed.completedRuns : 0,
    };
  } catch {
    return EMPTY_GALLERY;
  }
}

export function saveGallery(gallery: GalleryState): void {
  try {
    window.localStorage.setItem(GALLERY_KEY, JSON.stringify(gallery));
  } catch {
    // Ignore storage errors
  }
}

export function loadMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}
