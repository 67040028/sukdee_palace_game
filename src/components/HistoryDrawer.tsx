import { KeyRound, X } from 'lucide-react';
import type { HistoryEntry } from '../types/game';

interface HistoryDrawerProps {
  open: boolean;
  history: HistoryEntry[];
  secrets: string[];
  onClose: () => void;
}

export function HistoryDrawer({
  open,
  history,
  secrets,
  onClose,
}: HistoryDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-title"
    >
      <div
        className="absolute inset-0 bg-obsidian/75"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="animate-scene-in relative w-full max-w-md h-full bg-lacquer border-l border-gold/35 flex flex-col">
        <div className="px-5 py-4 border-b border-gold/25 flex items-center justify-between gap-3">
          <div>
            <h2
              id="history-title"
              className="font-display text-lg font-bold text-gold-bright"
            >
              บันทึกเรื่องราวของคุณ
            </h2>
            <p className="text-xs text-champagne tabular-nums">
              ตัดสินใจไปแล้ว {history.length} ครั้ง · ความลับ {secrets.length} เรื่อง
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดบันทึกเรื่องราว"
            className="min-w-[44px] min-h-[44px] rounded-xl text-champagne hover:text-silk hover:bg-obsidian/50 flex items-center justify-center"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {secrets.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-xs font-semibold text-jade flex items-center gap-1.5">
                <KeyRound size={14} aria-hidden="true" />
                ความลับและเบาะแสที่ค้นพบ
              </h3>
              <ul className="space-y-2">
                {secrets.map((sec, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl bg-jade-soft border border-jade/30 px-3.5 py-2.5 text-sm text-silk/90"
                  >
                    {sec}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {history.length === 0 ? (
            <p className="text-sm text-champagne text-center py-8">
              ยังไม่มีการตัดสินใจในรอบนี้ กดเลือกสถานการณ์แรกเพื่อเริ่มจารึกเรื่องราว
            </p>
          ) : (
            <ol className="space-y-4">
              {history.map((entry, idx) => (
                <li
                  key={idx}
                  className="rounded-xl bg-obsidian/55 border border-gold/20 p-4 space-y-1.5"
                >
                  <p className="text-xs text-gold-bright tabular-nums">
                    ตอนที่ {entry.chapterNumber} · {entry.chapterTitle}
                  </p>
                  <p className="text-sm font-medium text-silk">
                    เลือก: {entry.choiceLabel}
                  </p>
                  <p className="text-xs text-champagne leading-relaxed pt-1">
                    {entry.outcomeTitle} — {entry.outcomeText}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </aside>
    </div>
  );
}
