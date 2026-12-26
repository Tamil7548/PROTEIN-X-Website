import { useState } from 'react';
import { COMPARISON_ROWS, MISSION_IMAGE, MISSION_PILLARS } from '../data/products';

export function MissionSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="mission"
      className="bg-[#0D0D0F] py-20 text-[#F4F4F1] sm:py-24 lg:py-28 scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Top split: Mission manifesto + editorial lifestyle frame */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="font-mono text-xs font-medium text-[#C8FF2E] tracking-wide mb-4">
                Our Mission · Why ProteinX exists
              </p>
              <h2 className="font-display text-balance text-[clamp(2rem,3.8vw,3.35rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white">
                Make everyday fuel feel less like a chore and more like culture.
              </h2>
              <p className="mt-6 max-w-xl text-base leading-[1.7] text-[#C2C2C9] tracking-[0.005em]">
                Our generation grew up skipping intimidating supplement aisles full of giant
                black jugs, fake neon claims, and ingredients nobody can pronounce. ProteinX
                aspires to rebuild protein from scratch for real daily life—between lectures,
                late studio pushes, pickup runs, and afternoon coffee walks.
              </p>
            </div>

            <div className="mt-10 border-t border-white/12 pt-6">
              <p className="font-display text-lg font-semibold text-white">
                “Nutrition should taste honest, look good on your counter, and respect your
                time and gut.”
              </p>
              <p className="mt-2 font-mono text-xs text-[#9C9CA6]">
                ProteinX Founding Manifesto · Los Angeles, CA
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl bg-[#17171A] sm:min-h-[360px]">
              {!imgError ? (
                <img
                  src={MISSION_IMAGE}
                  alt="Gen Z friends laughing on sunlit brutalist concrete steps sharing iced protein cans and unwrapped protein bars"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-[#17171A] p-8 text-center">
                  <span className="font-display text-2xl font-bold text-[#C8FF2E]">
                    Fuel Without the Ego
                  </span>
                  <span className="mt-2 text-sm text-[#9C9CA6]">
                    Built for real routines, not locker-room hype.
                  </span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-6">
                <p className="text-sm font-semibold text-white">
                  Built for the walk after class, not just PR day.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Numbered Aspirations */}
        <div className="mt-16 grid grid-cols-1 gap-8 border-t border-white/12 pt-12 md:grid-cols-3 lg:gap-10">
          {MISSION_PILLARS.map((pillar) => (
            <div key={pillar.num} className="min-w-0">
              <span className="font-mono text-xs font-medium text-[#C8FF2E] tabular-nums">
                {pillar.num}
              </span>
              <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-white">
                {pillar.title}
              </h3>
              <p className="mt-3 text-[15px] leading-[1.65] text-[#B8B8C0]">{pillar.body}</p>
            </div>
          ))}
        </div>

        {/* Claim-to-proof comparison table */}
        <div className="mt-16 overflow-hidden rounded-2xl border border-white/12 bg-[#17171A]">
          <div className="flex flex-col gap-2 border-b border-white/10 px-6 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-8">
            <div>
              <h3 className="font-display text-xl font-bold text-white">
                How we stack up against legacy brands
              </h3>
              <p className="mt-1 text-sm text-[#9C9CA6]">
                Averages across top-selling grocery protein powders and bars vs. the ProteinX line.
              </p>
            </div>
            <span className="font-mono text-xs text-[#C8FF2E] whitespace-nowrap shrink-0">
              Verified 2026 line
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs font-mono text-[#9C9CA6]">
                  <th className="px-6 py-3.5 font-medium sm:px-8">Standard</th>
                  <th className="px-6 py-3.5 font-medium">Average Legacy Brand</th>
                  <th className="px-6 py-3.5 font-medium text-[#C8FF2E] sm:px-8">ProteinX</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.metric} className="transition-colors hover:bg-white/[0.03]">
                    <td className="px-6 py-4 font-semibold text-white sm:px-8 whitespace-nowrap">
                      {row.metric}
                    </td>
                    <td className="px-6 py-4 text-[#9C9CA6] font-mono tabular-nums whitespace-nowrap">
                      {row.legacy}
                    </td>
                    <td className="px-6 py-4 font-semibold text-[#C8FF2E] font-mono tabular-nums sm:px-8 whitespace-nowrap">
                      {row.proteinx}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
