import { Lock, X } from 'lucide-react';
import { ALL_ENDING_LIST, RANKS } from '../data/storyData';
import type { GalleryState } from '../types/game';

interface GalleryModalProps {
  open: boolean;
  gallery: GalleryState;
  onClose: () => void;
}

export function GalleryModal({ open, gallery, onClose }: GalleryModalProps) {
  if (!open) return null;
  const bestRank = RANKS[gallery.highestRankIndex] ?? RANKS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-title"
    >
      <div
        className="absolute inset-0 bg-obsidian/80"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="animate-scene-in relative w-full max-w-3xl max-h-[86vh] bg-lacquer gold-frame rounded-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-gold/25 flex items-center justify-between gap-3">
          <div>
            <h2
              id="gallery-title"
              className="font-display text-xl font-bold text-gold-bright"
            >
              หอจดหมายเหตุตอนจบ ({gallery.unlockedEndingIds.length}/{ALL_ENDING_LIST.length})
            </h2>
            <p className="text-xs text-champagne tabular-nums">
              เล่นจบไปแล้ว {gallery.completedRuns} รอบ · ยศสูงสุดที่เคยได้: {bestRank.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหอจดหมายเหตุ"
            className="min-w-[44px] min-h-[44px] rounded-xl text-champagne hover:text-silk hover:bg-obsidian/50 flex items-center justify-center"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {ALL_ENDING_LIST.map((end) => {
            const unlocked = gallery.unlockedEndingIds.includes(end.id);
            return (
              <div
                key={end.id}
                className={`rounded-xl p-4 border flex gap-3.5 ${
                  unlocked
                    ? 'bg-obsidian/65 border-gold/45'
                    : 'bg-obsidian/40 border-gold/15 opacity-70'
                }`}
              >
                <div
                  aria-hidden="true"
                  className={`w-12 h-12 rounded-lg flex items-center justify-center font-serif text-xl font-bold shrink-0 ${
                    unlocked
                      ? 'bg-vermilion border border-gold/60 text-silk'
                      : 'bg-lacquer-soft border border-gold/20 text-champagne/60'
                  }`}
                >
                  {unlocked ? end.sealChar : <Lock size={16} />}
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-[11px] text-gold-bright/90">
                    {unlocked ? end.subtitle : 'ยังไม่ได้ปลดล็อก'}
                  </p>
                  <h3 className="font-display text-base font-bold text-silk">
                    {unlocked ? end.title : 'ตอนจบปริศนา'}
                  </h3>
                  <p className="text-xs text-champagne leading-relaxed line-clamp-3">
                    {unlocked
                      ? end.finalQuote
                      : 'ลองเลือกฐานะใหม่หรือปรับแนวทางการตัดสินใจในวังหลังเพื่อค้นพบ'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
