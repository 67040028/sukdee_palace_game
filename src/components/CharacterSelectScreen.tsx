import { useState } from 'react';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';
import {
  CHARACTERS,
  PALACE_CHAMBER_IMG,
  RANKS,
  STAT_META,
} from '../data/storyData';
import type { CharacterProfile, StatKey } from '../types/game';

interface CharacterSelectScreenProps {
  onBack: () => void;
  onConfirm: (character: CharacterProfile) => void;
}

const STAT_KEYS: StatKey[] = ['favor', 'wit', 'virtue', 'power'];

export function CharacterSelectScreen({
  onBack,
  onConfirm,
}: CharacterSelectScreenProps) {
  const [selectedId, setSelectedId] = useState<string>(CHARACTERS[0].id);
  const selected =
    CHARACTERS.find((c) => c.id === selectedId) ?? CHARACTERS[0];
  const startRank = RANKS[selected.initialRankIndex] ?? RANKS[0];

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-obsidian">
      <img
        src={PALACE_CHAMBER_IMG}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="fixed inset-0 w-full h-full object-cover opacity-28"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-gradient-to-b from-[#13090e]/85 via-[#160b11]/82 to-[#10070c]/95"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-9 space-y-6">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-3.5 rounded-xl bg-lacquer/85 border border-gold/30 text-silk/90 text-sm font-medium flex items-center gap-2 hover:border-gold/60 transition-colors"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            กลับหน้าแรก
          </button>
          <p className="text-xs text-gold/90 tracking-widest hidden sm:block">
            ขั้นตอนแรก · กำหนดชะตาชีวิต
          </p>
        </div>

        <div className="text-center space-y-1.5">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-silk silk-text-shadow">
            เลือกฐานะของคุณในวังหลัง
          </h1>
          <p className="text-sm md:text-[15px] text-champagne max-w-xl mx-auto">
            แต่ละฐานะเริ่มต้นด้วยบทเปิดเรื่อง ตำแหน่ง และพรสวรรค์ที่แตกต่างกันอย่างสิ้นเชิง
          </p>
        </div>

        {/* 4 Character Portrait Cards */}
        <div
          role="radiogroup"
          aria-label="เลือกตัวละครที่จะสวมบทบาท"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5"
        >
          {CHARACTERS.map((char) => {
            const isSelected = char.id === selected.id;
            const rank = RANKS[char.initialRankIndex];
            return (
              <button
                key={char.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedId(char.id)}
                className={`group relative rounded-2xl overflow-hidden text-left transition-[transform,border-color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                  isSelected
                    ? 'border-2 border-gold shadow-[0_0_0_1px_rgba(243,219,164,0.3),0_18px_40px_rgba(0,0,0,0.65)] -translate-y-1'
                    : 'border border-gold/25 hover:border-gold/55 opacity-88 hover:opacity-100'
                }`}
              >
                <div className="aspect-[3/4] w-full relative bg-lacquer overflow-hidden">
                  <img
                    src={char.portrait}
                    alt={`${char.name} — ${char.title}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#12080d]/95 via-[#12080d]/25 to-transparent"
                  />

                  {/* Chinese Vermilion Seal Stamp */}
                  <span
                    aria-hidden="true"
                    className="absolute top-3 left-3 w-8 h-8 rounded bg-vermilion/92 border border-gold-bright/60 text-silk font-serif font-bold text-base flex items-center justify-center shadow-lg"
                  >
                    {char.sealChar}
                  </span>

                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute top-3 right-3 w-7 h-7 rounded-full bg-gold text-obsidian flex items-center justify-center shadow-lg"
                    >
                      <Check size={16} strokeWidth={3} />
                    </span>
                  )}

                  <div className="absolute bottom-0 inset-x-0 p-3.5 md:p-4 space-y-0.5">
                    <p className="text-[11px] text-gold-bright/95">
                      {rank.title} · {char.house}
                    </p>
                    <h2 className="font-display text-lg md:text-xl font-bold text-silk leading-snug">
                      {char.name}
                    </h2>
                    <p className="text-xs text-champagne line-clamp-1">
                      {char.title}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Character Detail Panel */}
        <section
          aria-live="polite"
          className="animate-scene-in bg-lacquer/94 gold-frame rounded-2xl p-5 md:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        >
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-medium text-gold-bright">
              {startRank.title} · {selected.house} · “{selected.tagline}”
            </p>
            <h3 className="font-display text-2xl md:text-3xl font-bold text-silk">
              {selected.name} — {selected.title}
            </h3>
            <p className="text-[15px] text-silk/85 leading-relaxed">
              {selected.description}
            </p>
            <p className="text-sm text-jade flex items-center gap-2 pt-1">
              <Sparkles size={15} aria-hidden="true" className="shrink-0" />
              <span>พรสวรรค์เด่น: {selected.advantage}</span>
            </p>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-2 gap-x-5 gap-y-3">
              {STAT_KEYS.map((key) => {
                const value = selected.initialStats[key];
                const meta = STAT_META[key];
                return (
                  <div key={key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-champagne">{meta.label}</span>
                      <span className="font-semibold text-silk tabular-nums">
                        {value}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-obsidian/90 border border-gold/20 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-transform duration-300 origin-left"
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

            <button
              type="button"
              data-start-character="true"
              onClick={() => onConfirm(selected)}
              className="w-full min-h-[50px] rounded-xl bg-vermilion border border-gold/70 text-silk font-display text-lg font-semibold hover:bg-[#be3436] active:scale-[0.98] transition-[background-color,transform] shadow-[0_10px_28px_rgba(142,34,37,0.45)]"
            >
              เข้าสู่วังหลวงในนาม “{selected.name}”
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
