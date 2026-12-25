import {
  ArrowRight,
  Award,
  KeyRound,
  Lock,
  RotateCcw,
  ScrollText,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  PALACE_CHAMBER_IMG,
  PALACE_COURTYARD_IMG,
  RANKS,
  STAT_META,
} from '../data/storyData';
import type {
  CharacterProfile,
  RunSnapshot,
  StatKey,
  StoryChoice,
  StoryScene,
} from '../types/game';
import { isChoiceAvailable } from '../utils/gameEngine';

interface StoryStageProps {
  character: CharacterProfile;
  run: RunSnapshot;
  scene: StoryScene;
  muted: boolean;
  onSelectChoice: (choice: StoryChoice) => void;
  onContinueOutcome: () => void;
  onOpenHistory: () => void;
  onToggleMute: () => void;
  onRestart: () => void;
}

const STAT_KEYS: StatKey[] = ['favor', 'wit', 'virtue', 'power'];
const TOTAL_CHAPTERS = 7;

export function StoryStage({
  character,
  run,
  scene,
  muted,
  onSelectChoice,
  onContinueOutcome,
  onOpenHistory,
  onToggleMute,
  onRestart,
}: StoryStageProps) {
  const rank = RANKS[run.rankIndex] ?? RANKS[0];
  const backdropSrc =
    scene.backdrop === 'chamber' ? PALACE_CHAMBER_IMG : PALACE_COURTYARD_IMG;
  const outcome = run.pendingOutcome;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col bg-obsidian">
      {/* Full-bleed atmospheric backdrop */}
      <img
        key={scene.backdrop}
        src={backdropSrc}
        alt={scene.location}
        referrerPolicy="no-referrer"
        className="animate-ken-burns fixed inset-0 w-full h-full object-cover opacity-65"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-gradient-to-b from-[#12080c]/88 via-[#170c12]/62 to-[#10070c]/96"
      />

      {/* Compact World-Matched Top HUD */}
      <header className="sticky top-0 z-30 bg-obsidian/92 border-b border-gold/25">
        <div className="max-w-5xl mx-auto px-3.5 md:px-6 py-2.5 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            {/* Player identity & current Palace Rank */}
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={character.portrait}
                alt={character.name}
                referrerPolicy="no-referrer"
                className="w-10 h-10 md:w-11 md:h-11 rounded-full object-cover object-top border border-gold/65 shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm md:text-base font-bold text-silk truncate">
                    {character.name}
                  </span>
                  <span className="text-xs font-medium text-gold-bright shrink-0">
                    · {rank.title}
                  </span>
                </div>
                <p className="text-[11px] text-champagne tabular-nums truncate">
                  ตอนที่ {run.chapterNumber}/{TOTAL_CHAPTERS} · {scene.location}
                </p>
              </div>
            </div>

            {/* Utility Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onOpenHistory}
                aria-label="เปิดบันทึกเรื่องราว"
                className="min-w-[40px] min-h-[40px] px-2.5 rounded-xl bg-lacquer border border-gold/30 text-gold-bright text-xs font-medium flex items-center gap-1.5 hover:border-gold transition-colors"
              >
                <ScrollText size={16} aria-hidden="true" />
                <span className="hidden sm:inline">บันทึก</span>
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? 'เปิดเสียง' : 'ปิดเสียง'}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-lacquer border border-gold/30 text-gold-bright flex items-center justify-center hover:border-gold transition-colors"
              >
                {muted ? (
                  <VolumeX size={16} aria-hidden="true" />
                ) : (
                  <Volume2 size={16} aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={onRestart}
                aria-label="เริ่มเรื่องใหม่"
                className="min-w-[40px] min-h-[40px] rounded-xl bg-lacquer border border-gold/30 text-champagne hover:text-silk flex items-center justify-center hover:border-gold transition-colors"
              >
                <RotateCcw size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 4 Live Imperial Stat Gauges */}
          <div className="grid grid-cols-4 gap-2.5 md:gap-4">
            {STAT_KEYS.map((key) => {
              const meta = STAT_META[key];
              const value = run.stats[key];
              const delta = outcome?.appliedDelta[key];
              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] leading-none">
                    <span className="text-champagne truncate">{meta.shortLabel}</span>
                    <span className="font-semibold text-silk tabular-nums flex items-center gap-1 shrink-0">
                      {value}
                      {typeof delta === 'number' && delta !== 0 && (
                        <span
                          className={`hidden sm:inline ${
                            delta > 0 ? 'text-jade' : 'text-[#F07E77]'
                          }`}
                        >
                          {delta > 0 ? `+${delta}` : delta}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-lacquer border border-gold/20 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{
                        width: `${value}%`,
                        backgroundColor: meta.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Narrative Stage */}
      <main className="relative z-10 flex-1 w-full max-w-3xl mx-auto px-4 md:px-6 py-6 md:py-9 flex flex-col justify-center">
        {!outcome ? (
          <section
            key={scene.id}
            className="animate-scene-in space-y-5 md:space-y-6"
          >
            {/* Chapter header */}
            <div className="text-center space-y-1.5">
              <p className="text-xs font-medium text-gold-bright tracking-wide">
                {scene.actLabel} · {scene.timeOfDay}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-silk silk-text-shadow leading-snug">
                {scene.chapterTitle}
              </h1>
            </div>

            {/* Ornate Lacquer Story Card */}
            <article className="bg-lacquer/94 gold-frame rounded-2xl p-5 md:p-7 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-gold/22">
                <span
                  aria-hidden="true"
                  className="w-8 h-8 rounded bg-vermilion border border-gold/60 text-silk font-serif font-bold text-sm flex items-center justify-center shrink-0"
                >
                  話
                </span>
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold text-gold-bright leading-tight">
                    {scene.speaker}
                  </p>
                  <p className="text-xs text-champagne">{scene.speakerRole}</p>
                </div>
              </div>

              <p className="text-[16px] md:text-[17px] text-silk/95 leading-[1.85]">
                {scene.narrative}
              </p>
            </article>

            {/* Choices */}
            <div className="space-y-3" aria-label="ตัวเลือกการตัดสินใจ">
              <p className="text-xs text-gold/90 text-center">
                เลือกการตัดสินใจของคุณ
              </p>
              {scene.choices.map((choice, idx) => {
                const available = isChoiceAvailable(choice, run.stats, run.flags);
                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={!available}
                    onClick={() => onSelectChoice(choice)}
                    className={`w-full text-left rounded-2xl p-4 md:p-5 border transition-[transform,background-color,border-color] duration-200 flex items-start gap-3.5 ${
                      available
                        ? 'bg-lacquer/92 border-gold/35 hover:border-gold hover:bg-lacquer-soft active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold'
                        : 'bg-obsidian/70 border-gold/15 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-8 h-8 rounded-lg text-sm font-display font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums ${
                        available
                          ? 'bg-vermilion/90 border border-gold/55 text-silk'
                          : 'bg-lacquer border border-gold/20 text-champagne'
                      }`}
                    >
                      {available ? idx + 1 : <Lock size={14} />}
                    </span>

                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-[15px] md:text-base font-medium text-silk leading-relaxed">
                        {choice.label}
                      </p>
                      <p className="text-xs text-champagne">
                        {available
                          ? choice.hint
                          : `ต้องมี ${choice.requireStat?.label ?? 'เงื่อนไขลับ'} จึงจะเลือกได้`}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ) : (
          /* Dramatic Outcome / Consequence Panel */
          <section
            key={`outcome-${outcome.choice.id}`}
            aria-live="polite"
            className="animate-scene-in space-y-5"
          >
            {outcome.promotedToRank && (
              <div className="animate-rank-in rounded-2xl bg-vermilion/92 border border-gold p-4 text-center shadow-[0_12px_36px_rgba(168,44,45,0.45)] flex items-center justify-center gap-3">
                <Award size={22} className="text-gold-bright shrink-0" aria-hidden="true" />
                <div className="text-left sm:text-center">
                  <p className="text-xs text-gold-bright">ราชโองการเลื่อนขั้น!</p>
                  <p className="font-display text-xl font-bold text-silk">
                    ได้รับการแต่งตั้งเป็น “{outcome.promotedToRank.title}”
                  </p>
                </div>
              </div>
            )}

            <article className="bg-lacquer/96 gold-frame rounded-2xl p-6 md:p-8 space-y-5">
              <div className="text-center space-y-2 pb-4 border-b border-gold/25">
                <p className="text-xs text-gold-bright tracking-wide">
                  ผลลัพธ์จากทางเลือกของคุณ
                </p>
                <h2 className="font-display text-2xl md:text-3xl font-bold text-silk">
                  {outcome.choice.outcomeTitle}
                </h2>
              </div>

              <p className="text-[16px] md:text-[17px] text-silk/95 leading-[1.85]">
                {outcome.choice.outcomeText}
              </p>

              {/* Stat changes summary */}
              {Object.keys(outcome.appliedDelta).length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-3 border-t border-gold/20 text-sm">
                  {STAT_KEYS.map((key) => {
                    const delta = outcome.appliedDelta[key];
                    if (!delta) return null;
                    return (
                      <span
                        key={key}
                        className={`font-semibold tabular-nums ${
                          delta > 0 ? 'text-jade' : 'text-[#F07E77]'
                        }`}
                      >
                        {STAT_META[key].label} {delta > 0 ? `+${delta}` : delta}
                      </span>
                    );
                  })}
                </div>
              )}

              {outcome.secretUnlocked && (
                <div className="rounded-xl bg-jade-soft border border-jade/40 px-4 py-3 text-sm text-silk flex items-center gap-2.5">
                  <KeyRound size={16} className="text-jade shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="text-jade font-semibold">เบาะแสใหม่: </strong>
                    {outcome.secretUnlocked}
                  </span>
                </div>
              )}

              <button
                type="button"
                data-continue="true"
                onClick={onContinueOutcome}
                className="w-full min-h-[52px] rounded-xl bg-vermilion border border-gold/65 text-silk font-display text-lg font-semibold flex items-center justify-center gap-2 hover:bg-[#be3436] active:scale-[0.98] transition-[background-color,transform] shadow-[0_10px_28px_rgba(142,34,37,0.45)]"
              >
                {outcome.choice.nextSceneId === 'RESOLVE_ENDING'
                  ? 'เปิดม่านบทสรุปชะตากรรม'
                  : 'ดำเนินเรื่องราวต่อ'}
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </article>
          </section>
        )}
      </main>
    </div>
  );
}
