import { ArrowRight, Check } from 'lucide-react';
import { type FormEvent, useState } from 'react';

export function Footer() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [joined, setJoined] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    setJoined(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#0D0D0F] text-[#F4F4F1]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand + mission summary */}
          <div className="lg:col-span-5">
            <a href="#top" className="font-display text-3xl font-bold tracking-tight text-white">
              ProteinX
            </a>
            <p className="mt-4 max-w-sm text-sm leading-[1.65] text-[#A1A1AA]">
              Clean-label protein supplements and crunch bars built for the next generation of
              lifters, runners, creatives, and late-night learners.
            </p>
          </div>

          {/* Nav mirror */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 lg:col-span-3">
            <div>
              <p className="font-mono text-xs text-[#9C9CA6] mb-3">Explore</p>
              <ul className="space-y-2.5 text-sm text-[#D4D4D8]">
                <li>
                  <a href="#mission" className="hover:text-[#C8FF2E] transition-colors">
                    Mission
                  </a>
                </li>
                <li>
                  <a href="#products" className="hover:text-[#C8FF2E] transition-colors">
                    All Drops
                  </a>
                </li>
                <li>
                  <a href="#flavors" className="hover:text-[#C8FF2E] transition-colors">
                    Flavor Lab
                  </a>
                </li>
                <li>
                  <a href="#standards" className="hover:text-[#C8FF2E] transition-colors">
                    Standards
                  </a>
                </li>
                <li>
                  <a href="#track" className="hover:text-[#C8FF2E] transition-colors">
                    Track Order
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-xs text-[#9C9CA6] mb-3">Contact</p>
              <ul className="space-y-2.5 text-sm text-[#D4D4D8]">
                <li>hello@proteinx.co</li>
                <li>Los Angeles, CA</li>
                <li className="text-[#9C9CA6]">Mon–Fri · 9am–6pm PT</li>
              </ul>
            </div>
          </div>

          {/* Working drop list signup */}
          <div className="lg:col-span-4">
            <p className="font-mono text-xs text-[#C8FF2E] mb-2">Early drop list</p>
            <h3 className="font-display text-lg font-bold text-white">
              Get first dibs on limited flavor runs.
            </h3>

            {joined ? (
              <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#C8FF2E]">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>You are on the list. Watch for the next flavor drop.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4" noValidate>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <label htmlFor="footer-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="min-h-[44px] flex-1 rounded-lg border border-white/15 bg-[#17171A] px-3.5 text-sm text-white placeholder:text-[#71717A] focus:border-[#C8FF2E] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#C8FF2E] px-5 text-sm font-semibold text-[#0D0D0F] whitespace-nowrap shrink-0 transition-colors hover:bg-[#B8F21D] cursor-pointer"
                  >
                    <span>Join</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
                {error && (
                  <p role="alert" className="mt-2 text-xs text-[#FCA5A5]">
                    {error}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-[#9C9CA6] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 ProteinX Nutrition Co. All rights reserved.</p>
          <p>Clean macros · Third-party tested · Built for everyday life.</p>
        </div>
      </div>
    </footer>
  );
}
