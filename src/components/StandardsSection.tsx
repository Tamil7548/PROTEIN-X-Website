import { STANDARDS, TESTIMONIALS } from '../data/products';

export function StandardsSection() {
  return (
    <section
      id="standards"
      className="border-t border-black/10 bg-[#F4F4F1] py-20 sm:py-24 lg:py-28 scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium text-[#55555C] mb-3">
            Quality Standards · No shortcuts
          </p>
          <h2 className="font-display text-balance text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#0D0D0F]">
            Clean labels backed by receipts, not vibes alone.
          </h2>
        </div>

        {/* 3 Numbered Editorial Standards */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-10">
          {STANDARDS.map((standard) => (
            <div key={standard.num} className="border-t border-black/15 pt-6">
              <span className="font-mono text-xs font-medium text-[#55555C] tabular-nums">
                {standard.num}
              </span>
              <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-[#0D0D0F]">
                {standard.title}
              </h3>
              <p className="mt-2.5 text-[15px] leading-[1.65] text-[#55555C]">
                {standard.description}
              </p>
            </div>
          ))}
        </div>

        {/* Attributable Community Quotes */}
        <div className="mt-20 border-t border-black/10 pt-14">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h3 className="font-display text-2xl font-bold tracking-tight text-[#0D0D0F]">
              Why people ditched their old tubs
            </h3>
            <span className="font-mono text-xs text-[#55555C]">
              Verified early-drop buyers
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.name}
                className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white/70 p-6"
              >
                <p className="text-[15px] leading-[1.65] text-[#0D0D0F]">“{item.quote}”</p>
                <footer className="mt-6 border-t border-black/8 pt-4">
                  <div className="font-display text-sm font-bold text-[#0D0D0F]">{item.name}</div>
                  <div className="mt-0.5 text-xs text-[#55555C]">{item.role}</div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
