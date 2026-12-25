import { BookOpen, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { ALL_ENDING_LIST, PALACE_COURTYARD_IMG } from '../data/storyData';
import { ImperialEmblem } from './ImperialEmblem';

interface TitleScreenProps {
  hasSavedRun: boolean;
  unlockedEndingsCount: number;
  muted: boolean;
  onStartNew: () => void;
  onContinueSaved: () => void;
  onOpenGallery: () => void;
  onToggleMute: () => void;
}

export function TitleScreen({
  hasSavedRun,
  unlockedEndingsCount,
  muted,
  onStartNew,
  onContinueSaved,
  onOpenGallery,
  onToggleMute,
}: TitleScreenProps) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-obsidian">
      {/* Full-bleed illustrated key-art backdrop */}
      <img
        src={PALACE_COURTYARD_IMG}
        alt="ลานพระราชวังจีนโบราณยามสนธยาใต้แสงโคมแดงและกลีบดอกเหมย"
        referrerPolicy="no-referrer"
        className="animate-ken-burns absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Measured atmospheric scrim concentrating calm negative space on left */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#11080c]/92 via-[#170b11]/68 to-[#11080c]/28"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#11080c]/90 via-transparent to-[#11080c]/45"
      />

      {/* Top right minimal audio toggle */}
      <div className="relative z-10 flex items-center justify-end p-5 md:p-7">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'เปิดเสียงดนตรี' : 'ปิดเสียงดนตรี'}
          className="min-w-[44px] min-h-[44px] rounded-full bg-lacquer/80 border border-gold/35 text-gold-bright hover:border-gold flex items-center justify-center transition-colors"
        >
          {muted ? (
            <VolumeX size={18} aria-hidden="true" />
          ) : (
            <Volume2 size={18} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Main Title Lockup anchored in left negative space */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-6 md:px-10 py-6 md:py-10">
        <div className="max-w-xl space-y-6">
          <div className="flex items-center gap-4">
            <ImperialEmblem sealChar="鳳" size={64} />
            <div className="gold-divider flex-1 max-w-[140px]" />
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold text-silk leading-[1.08] tracking-tight silk-text-shadow">
              บุปผาวังหลวง
            </h1>
            <p className="font-display text-lg md:text-2xl font-medium text-gold-bright tracking-wide silk-text-shadow">
              เล่ห์รัก ซ่อนคม หลังกำแพงแดง
            </p>
            <p className="text-[15px] md:text-base text-silk/85 leading-relaxed max-w-[44ch] silk-text-shadow pt-1">
              สวมบทบาทท่ามกลางตำหนักในจีนโบราณ ทุกคำตอบจะชี้ชะตาความโปรดปราน
              อำนาจ และบทสรุปทั้ง {ALL_ENDING_LIST.length} เส้นทาง
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
            <button
              type="button"
              data-start="true"
              onClick={onStartNew}
              className="min-h-[52px] px-8 rounded-xl bg-vermilion border border-gold/60 text-silk font-display text-lg font-semibold flex items-center justify-center gap-2.5 shadow-[0_10px_30px_rgba(142,34,37,0.45)] hover:bg-[#be3436] active:scale-[0.98] transition-[background-color,transform] whitespace-nowrap"
            >
              <Play size={18} fill="currentColor" aria-hidden="true" />
              เริ่มเรื่องราว
            </button>

            {hasSavedRun && (
              <button
                type="button"
                onClick={onContinueSaved}
                className="min-h-[52px] px-6 rounded-xl bg-lacquer/88 border border-gold/45 text-gold-bright text-sm font-medium flex items-center justify-center gap-2 hover:bg-lacquer-soft transition-colors whitespace-nowrap"
              >
                <RotateCcw size={16} aria-hidden="true" />
                เล่นต่อจากเดิม
              </button>
            )}

            <button
              type="button"
              onClick={onOpenGallery}
              className="min-h-[52px] px-5 rounded-xl bg-obsidian/70 border border-gold/30 text-silk/90 text-sm font-medium flex items-center justify-center gap-2 hover:border-gold/60 hover:text-gold-bright transition-colors whitespace-nowrap tabular-nums"
            >
              <BookOpen size={16} aria-hidden="true" />
              หอตอนจบ ({unlockedEndingsCount}/{ALL_ENDING_LIST.length})
            </button>
          </div>
        </div>
      </main>

      {/* Single flat bottom control hint */}
      <footer className="relative z-10 px-6 pb-6 pt-4 text-center md:text-left max-w-6xl w-full mx-auto">
        <p className="text-xs text-champagne/80 tracking-wide">
          กด Enter เริ่มเกม · กด 1–3 เลือกคำตอบ · กด M ปิด/เปิดเสียง · บันทึกอัตโนมัติในเบราว์เซอร์
        </p>
      </footer>
    </div>
  );
}
