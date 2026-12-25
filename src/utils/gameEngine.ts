import { CHARACTERS, ENDINGS, RANKS, SCENES } from '../data/storyData';
import type {
  ActiveOutcome,
  CharacterProfile,
  EndingInfo,
  RankInfo,
  RunSnapshot,
  StatKey,
  Stats,
  StoryChoice,
  StoryScene,
} from '../types/game';

export function clampStat(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function applyStatDelta(stats: Stats, delta: Partial<Stats>): {
  nextStats: Stats;
  appliedDelta: Partial<Stats>;
} {
  const keys: StatKey[] = ['favor', 'wit', 'virtue', 'power'];
  const nextStats: Stats = { ...stats };
  const appliedDelta: Partial<Stats> = {};

  for (const key of keys) {
    const raw = delta[key];
    if (typeof raw === 'number' && raw !== 0) {
      const updated = clampStat(stats[key] + raw);
      nextStats[key] = updated;
      appliedDelta[key] = updated - stats[key];
    }
  }

  return { nextStats, appliedDelta };
}

export function getRankForStats(stats: Stats, currentRankIndex: number): RankInfo {
  const score = stats.power + stats.favor;
  let best = currentRankIndex;
  for (const rank of RANKS) {
    if (score >= rank.minPowerPlusFavor && rank.index > best) {
      best = rank.index;
    }
  }
  return RANKS[Math.min(best, RANKS.length - 1)];
}

export function isChoiceAvailable(
  choice: StoryChoice,
  stats: Stats,
  flags: string[]
): boolean {
  if (choice.requireStat) {
    if (stats[choice.requireStat.stat] < choice.requireStat.min) {
      return false;
    }
  }
  if (choice.requireFlag) {
    if (!flags.includes(choice.requireFlag)) {
      return false;
    }
  }
  return true;
}

export function createInitialRun(character: CharacterProfile): RunSnapshot {
  return {
    characterId: character.id,
    currentSceneId: character.openingSceneId,
    chapterNumber: 1,
    stats: { ...character.initialStats },
    rankIndex: character.initialRankIndex,
    flags: [],
    secrets: [],
    history: [],
    pendingOutcome: null,
    endingId: null,
  };
}

export function getSceneById(sceneId: string): StoryScene | null {
  return SCENES[sceneId] ?? null;
}

export function getCharacterById(characterId: string): CharacterProfile {
  return CHARACTERS.find((c) => c.id === characterId) ?? CHARACTERS[0];
}

export function chooseOption(run: RunSnapshot, choice: StoryChoice): RunSnapshot {
  const scene = getSceneById(run.currentSceneId);
  const { nextStats, appliedDelta } = applyStatDelta(run.stats, choice.statDelta);

  const nextFlags = [...run.flags];
  if (choice.addFlags) {
    for (const f of choice.addFlags) {
      if (!nextFlags.includes(f)) nextFlags.push(f);
    }
  }

  const nextSecrets = [...run.secrets];
  let newlyUnlocked: string | null = null;
  if (choice.secretUnlocked && !nextSecrets.includes(choice.secretUnlocked)) {
    nextSecrets.push(choice.secretUnlocked);
    newlyUnlocked = choice.secretUnlocked;
  }

  const nextRank = getRankForStats(nextStats, run.rankIndex);
  const promotedToRank = nextRank.index > run.rankIndex ? nextRank : null;

  const outcome: ActiveOutcome = {
    choice,
    appliedDelta,
    promotedToRank,
    secretUnlocked: newlyUnlocked,
  };

  return {
    ...run,
    stats: nextStats,
    rankIndex: nextRank.index,
    flags: nextFlags,
    secrets: nextSecrets,
    history: [
      ...run.history,
      {
        chapterNumber: run.chapterNumber,
        chapterTitle: scene?.chapterTitle ?? 'เหตุการณ์วังหลัง',
        choiceLabel: choice.label,
        outcomeTitle: choice.outcomeTitle,
        outcomeText: choice.outcomeText,
        statDelta: appliedDelta,
      },
    ],
    pendingOutcome: outcome,
  };
}

export function resolveEnding(run: RunSnapshot): EndingInfo {
  const { favor, wit, virtue, power } = run.stats;
  const hasFlag = (f: string) => run.flags.includes(f);

  // Tragedy if severely weakened and shaken in trial
  if (
    (power <= 25 && favor <= 40) ||
    (hasFlag('trial_shaken') && favor < 55 && wit < 65)
  ) {
    return ENDINGS.cold_palace;
  }

  // Player chose freedom / wisdom path
  if (hasFlag('chose_freedom')) {
    if (run.characterId === 'physician' && virtue >= 70) {
      return ENDINGS.grand_physician;
    }
    if (wit >= 82 && power >= 65) {
      return ENDINGS.shadow_master;
    }
    return ENDINGS.free_beyond_walls;
  }

  // Player chose romance path
  if (hasFlag('chose_love')) {
    if (favor >= 70 && virtue >= 50) {
      return ENDINGS.beloved_consort;
    }
    return ENDINGS.gilded_cage;
  }

  // Player chose the crown
  if (power >= 78 && virtue >= 60 && favor >= 60) {
    return ENDINGS.empress_supreme;
  }
  if (wit >= 78 && power >= 68 && virtue < 60) {
    return ENDINGS.regent_dowager;
  }
  if (run.characterId === 'physician' && virtue >= 78) {
    return ENDINGS.grand_physician;
  }
  if (favor >= 78) {
    return ENDINGS.beloved_consort;
  }
  if (power >= 70 && virtue < 55) {
    return ENDINGS.gilded_cage;
  }
  if (wit >= 75) {
    return ENDINGS.shadow_master;
  }
  return ENDINGS.empress_supreme;
}

export function advanceAfterOutcome(run: RunSnapshot): RunSnapshot {
  const pending = run.pendingOutcome;
  if (!pending) return run;

  const target = pending.choice.nextSceneId;
  if (target === 'RESOLVE_ENDING') {
    const ending = resolveEnding(run);
    return {
      ...run,
      pendingOutcome: null,
      endingId: ending.id,
      rankIndex:
        ending.id === 'empress_supreme'
          ? RANKS.length - 1
          : run.rankIndex,
    };
  }

  return {
    ...run,
    currentSceneId: target,
    chapterNumber: run.chapterNumber + 1,
    pendingOutcome: null,
  };
}
