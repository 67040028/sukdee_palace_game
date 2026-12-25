import { BookOpen, Play, RotateCcw } from 'lucide-react';
import {
  ALL_ENDING_LIST,
  PALACE_CHAMBER_IMG,
  PALACE_COURTYARD_IMG,
  RANKS,
  STAT_META,
} from '../data/storyData';
import type {
  CharacterProfile,
  EndingInfo,
  RunSnapshot,
  StatKey,
} from '../types/game';
import { ImperialEmblem } from './ImperialEmblem';

interface EndingScreenProps {
  character: CharacterProfile;
  run: RunSnapshot;
  ending: EndingInfo;
  unlockedEndingsCount: number;
  onPlayAgain: () => void;
  onOpenGallery: () => void;
  onOpenHistory: () => void;
}

const STAT_KEYS: StatKey[] = ['favor', 'wit', 'virtue', 'power'];

export function EndingScreen({
  character,
  run,
  ending,
  unlockedEndingsCount,
  onPlayAgain,
  onOpenGallery,
  onOpenHistory,
}: EndingScreenProps) {
  const rank = RANKS[run.rankIndex] ?? RANKS[0];
  const backdropSrc =
    ending.backdrop === 'chamber' ? PALACE_CHAMBER_IMG : PALACE_COURTYARD_IMG;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex items-center justify-center bg-obsidian py-8 px-4 md:px-6">
      <img
        src={backdropSrc}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="animate-ken-burns fixed inset-0 w-full h-full object-cover opacity-50"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-gradient-to-b from-[#12080c]/88 via-[#180c12]/72 to-[#0e060a]/96"
      />

      <main className="relative z-10 w-full max-w-3xl animate-scene-in bg-lacquer/95 gold-frame rounded-3xl p-6 md:p-10 space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <ImperialEmblem sealChar={ending.sealChar} size={74} />
          <p className="text-xs font-medium text-gold-bright tracking-wide">
            {ending.subtitle}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-silk silk-text-shadow leading-tight">
            {ending.title}
          </h1>
          <div className="gold-divider w-40" />
        </div>

        {/* Character Portrait + Quote */}
        <div className="flex flex-col sm:flex-row items-center gap-5 bg-obsidian/55 border border-gold/25 rounded-2xl p-5">
          <img
            src={character.portrait}
            alt={character.name}
            referrerPolicy="no-referrer"
            className="w-24 h-32 rounded-xl object-cover object-top border border-gold/55 shrink-0"
          />
          <div className="space-y-2 text-center sm:text-left">
            <p className="text-xs text-gold-bright">
              {character.name} · ยศสุดท้าย: {rank.title}
            </p>
            <p className="text-[15px] text-silk/92 leading-relaxed">
              {ending.epilogue}
            </p>
            <p className="font-display text-sm text-gold-bright/95 pt-1">
              {ending.finalQuote}
            </p>
          </div>
        </div>

        {/* Final Stats Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          {STAT_KEYS.map((key) => (
            <div
              key={key}
              className="rounded-xl bg-obsidian/65 border border-gold/22 px-3 py-3"
            >
              <p className="text-xs text-champagne">{STAT_META[key].label}</p>
              <p
                className="font-display text-2xl font-bold tabular-nums mt-0.5"
                style={{ color: STAT_META[key].color }}
              >
                {run.stats[key]}
              </p>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-champagne tabular-nums">
          ค้นพบความลับ {run.secrets.length} เรื่อง · ปลดล็อกตอนจบแล้ว{' '}
          {unlockedEndingsCount}/{ALL_ENDING_LIST.length} แบบ
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="flex-1 min-h-[50px] rounded-xl bg-vermilion border border-gold/65 text-silk font-display text-base font-semibold flex items-center justify-center gap-2 hover:bg-[#be3436] transition-colors"
          >
            <Play size={17} fill="currentColor" aria-hidden="true" />
            เริ่มชะตากรรมใหม่
          </button>
          <button
            type="button"
            onClick={onOpenGallery}
            className="min-h-[50px] px-5 rounded-xl bg-lacquer-soft border border-gold/40 text-gold-bright text-sm font-medium flex items-center justify-center gap-2 hover:border-gold transition-colors"
          >
            <BookOpen size={16} aria-hidden="true" />
            ดูตอนจบทั้งหมด
          </button>
          <button
            type="button"
            onClick={onOpenHistory}
            className="min-h-[50px] px-4 rounded-xl bg-obsidian/70 border border-gold/25 text-champagne hover:text-silk text-sm font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <RotateCcw size={15} aria-hidden="true" />
            ย้อนอ่าน
          </button>
        </div>
      </main>
    </div>
  );
}
