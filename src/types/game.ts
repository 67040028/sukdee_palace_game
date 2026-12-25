export type GameScreen =
  | 'title'
  | 'select_character'
  | 'playing'
  | 'ending';

export type StatKey = 'favor' | 'wit' | 'virtue' | 'power';

export type Stats = Record<StatKey, number>;

export type SceneBackdropKey = 'courtyard' | 'chamber';

export type EndingTone = 'legend' | 'romance' | 'triumph' | 'bittersweet' | 'tragedy';

export interface CharacterProfile {
  id: string;
  name: string;
  title: string;
  house: string;
  tagline: string;
  description: string;
  advantage: string;
  portrait: string;
  openingSceneId: string;
  initialRankIndex: number;
  initialStats: Stats;
  accentColor: string;
  sealChar: string;
}

export interface StatRequirement {
  stat: StatKey;
  min: number;
  label: string;
}

export interface StoryChoice {
  id: string;
  label: string;
  hint: string;
  outcomeTitle: string;
  outcomeText: string;
  statDelta: Partial<Stats>;
  addFlags?: string[];
  secretUnlocked?: string;
  nextSceneId: string | 'RESOLVE_ENDING';
  tone?: 'bold' | 'clever' | 'graceful' | 'risky';
  requireStat?: StatRequirement;
  requireFlag?: string;
  mood?: 'positive' | 'tense' | 'dramatic' | 'tragic';
}

export interface StoryScene {
  id: string;
  actLabel: string;
  chapterTitle: string;
  location: string;
  timeOfDay: string;
  backdrop: SceneBackdropKey;
  speaker: string;
  speakerRole: string;
  narrative: string;
  choices: StoryChoice[];
}

export interface RankInfo {
  index: number;
  title: string;
  chineseSeal: string;
  minPowerPlusFavor: number;
}

export interface EndingInfo {
  id: string;
  title: string;
  subtitle: string;
  tone: EndingTone;
  sealChar: string;
  epilogue: string;
  finalQuote: string;
  backdrop: SceneBackdropKey;
}

export interface HistoryEntry {
  chapterNumber: number;
  chapterTitle: string;
  choiceLabel: string;
  outcomeTitle: string;
  outcomeText: string;
  statDelta: Partial<Stats>;
}

export interface ActiveOutcome {
  choice: StoryChoice;
  appliedDelta: Partial<Stats>;
  promotedToRank: RankInfo | null;
  secretUnlocked: string | null;
}

export interface RunSnapshot {
  characterId: string;
  currentSceneId: string;
  chapterNumber: number;
  stats: Stats;
  rankIndex: number;
  flags: string[];
  secrets: string[];
  history: HistoryEntry[];
  pendingOutcome: ActiveOutcome | null;
  endingId: string | null;
}

export interface GalleryState {
  unlockedEndingIds: string[];
  highestRankIndex: number;
  completedRuns: number;
}
