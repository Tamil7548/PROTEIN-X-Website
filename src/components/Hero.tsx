import { ArrowRight, ArrowDownRight } from 'lucide-react';
import { HERO_IMAGE } from '../data/products';
import { useState } from 'react';

const PROOF_STATS = [
  { value: '25g', label: 'Max protein per scoop', context: 'Complete amino profile' },
  { value: '0–2g', label: 'Sugar per serving', context: 'Zero candy-crash spike' },
  { value: '0', label: 'Artificial dyes or gums', context: 'Clean short labels' },
  { value: '100%', label: 'Third-party lab verified', context: 'Batch reports published' },
];

const TAPE_ITEMS = [
  'Matcha Vanilla Isolate',
  'Salted Fudge Crunch Bars',
  'Yuzu Spritz Clear Whey',
  'Berry Balance Cold Brew',
  'Cinnamon Churro Bars',
  'Third-Party Tested',
];

export function Hero() {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="top" className="relative overflow-hidden bg-[#F4F4F1]">
      <div className="mx-auto max-w-7xl px-5 pt-10 pb-10 sm:px-8 sm:pt-14 lg:px-10 lg:pt-16 lg:pb-14">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left editorial headline column */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="font-mono text-xs font-medium tracking-tight text-[#55555C] mb-5">
                Small-batch protein drops · Built for how Gen Z actually eats
              </p>

              <h1 className="font-display text-balance text-[clamp(2.6rem,5.2vw,4.35rem)] font-bold leading-[1.01] tracking-[-0.035em] text-[#0D0D0F]">
                Protein that actually tastes like a treat.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-[1.65] text-[#55555C] sm:text-[17px]">
                Ditch the dusty chalk tubs and rubbery locker-room bars. ProteinX pairs
                cafe-grade matcha, crisp yuzu, and gooey dark fudge with 20–25g of clean
                protein you will look forward to every day.
              </p>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4 sm:gap-6">
              <a
                href="#products"
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-lg bg-[#C8FF2E] px-6 py-3 text-sm font-semibold text-[#0D0D0F] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#B8F21D] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F4F1]"
              >
                <span>Shop the drop</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href="#mission"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0D0D0F] whitespace-nowrap shrink-0 underline decoration-black/25 underline-offset-4 transition-colors duration-150 hover:decoration-[#0D0D0F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0F] rounded"
              >
                <span>Read the mission</span>
                <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right campaign hero photograph */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] overflow-hidden rounded-2xl bg-[#EAEAE5] sm:min-h-[380px] lg:min-h-[460px]">
              {!imgError ? (
                <img
                  src={HERO_IMAGE}
                  alt="ProteinX matte black tub with acid-lime stripe, frosted iced matcha shaker, and dark chocolate protein bars on a brushed concrete pedestal"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.02]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#17171A] to-[#2B2B30] p-8 text-center">
                  <span className="font-display text-4xl font-bold tracking-tight text-[#C8FF2E]">
                    ProteinX
                  </span>
                  <span className="mt-2 font-mono text-xs text-white/70">
                    Matcha Tub · Iced Shaker · Fudge Bars
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-width 4-column quantitative proof strip */}
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-black/10 pt-8 sm:mt-12 lg:grid-cols-4 lg:gap-8">
          {PROOF_STATS.map((item) => (
            <div key={item.label} className="min-w-0">
              <div className="font-display text-3xl font-bold tracking-tight text-[#0D0D0F] tabular-nums sm:text-4xl">
                {item.value}
              </div>
              <div className="mt-1 text-sm font-semibold text-[#0D0D0F]">{item.label}</div>
              <div className="mt-0.5 text-xs text-[#55555C]">{item.context}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Minimal editorial tape strip separating Hero from Obsidian Mission band */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-t border-black/10 bg-[#C8FF2E] py-2.5 text-[#0D0D0F]"
      >
        <div className="animate-px-marquee flex items-center gap-10 whitespace-nowrap font-display text-sm font-semibold tracking-tight">
          {[...TAPE_ITEMS, ...TAPE_ITEMS, ...TAPE_ITEMS, ...TAPE_ITEMS].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-10">
              <span>{item}</span>
              <span className="font-mono text-xs text-black/45">✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
