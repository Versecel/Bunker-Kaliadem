import React from 'react';
import { Compass, Volume2 } from 'lucide-react';

interface HeroSectionProps {
  onStartAudio: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onStartAudio }) => {
  return (
    <section id="top" className="relative border-b border-[#D6CEBE] archival-grid-bg">
      <div className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
        {/* Archival Folio Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#D6CEBE] pb-4 text-xs tracking-widest uppercase text-[#57534E]">
          <span>Archival Dossier · Kepuharjo, Cangkringan, Sleman</span>
          <span className="font-mono tabular-nums">7°34&apos;55&quot;S 110°26&apos;52&quot;E · 4.5 km from Merapi Summit</span>
        </div>

        {/* 2-Column Editorial Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#9A3412] mb-3">
                Mount Merapi Historical Memorial · 2001–Present
              </p>
              <h1
                className="font-serif text-4xl sm:text-5xl lg:text-[3.45rem] font-semibold leading-[1.08] tracking-tight text-[#1C1917] mb-6"
                style={{ textWrap: 'balance' }}
              >
                Bunker Kaliadem: Concrete, Ash &amp; Memory
              </h1>

              <p className="text-base sm:text-[17px] leading-[1.75] text-[#44403C] max-w-xl first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.85] first-letter:text-[#9A3412]">
                Constructed between 2001 and 2005 as an emergency shelter four kilometers from Mount Merapi&apos;s smoking crater, Bunker Kaliadem became the center of two defining volcanic tragedies in 2006 and 2010—and now endures as an open-air historical monument along the Kali Gendol slope.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[#D6CEBE]">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#virtual-tour"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1C1917] text-[#FBF9F5] hover:bg-[#292524] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F4EE]"
                >
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span>Explore 3D Virtual Tour</span>
                </a>

                <button
                  type="button"
                  onClick={onStartAudio}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium border border-[#1C1917]/30 bg-[#FBF9F5] text-[#1C1917] hover:border-[#9A3412] hover:text-[#9A3412] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3412]"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>Play Audio Guide (5 Languages)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Primary Archival Plate */}
          <div className="lg:col-span-6 flex flex-col">
            <figure className="relative flex-1 overflow-hidden border border-[#D6CEBE] bg-[#EBE6DF] p-2.5">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[320px] w-full overflow-hidden bg-[#292524]">
                <img
                  src="/assets/aistudio/IMG_1096_18655ce1.jpeg"
                  alt="Bunker Kaliadem entrance portal and monument lettering framed directly below Mount Merapi's volcanic cone"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                {/* Engraved Corner Registration Marks */}
                <div className="pointer-events-none absolute top-3 left-3 h-4 w-4 border-t border-l border-white/70" />
                <div className="pointer-events-none absolute top-3 right-3 h-4 w-4 border-t border-r border-white/70" />
                <div className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-white/70" />
                <div className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-white/70" />

                <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4 text-[#FBF9F5]">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-stone-300">
                      Plate I · Field Photograph
                    </p>
                    <p className="font-serif text-lg sm:text-xl font-medium">
                      Excavated Portal Facing Mount Merapi
                    </p>
                  </div>
                  <a
                    href="#gallery"
                    className="text-xs font-medium underline underline-offset-4 text-stone-200 hover:text-white whitespace-nowrap shrink-0"
                  >
                    Inspect Hotspots
                  </a>
                </div>
              </div>
              <figcaption className="pt-2.5 px-1 flex items-center justify-between gap-4 text-xs font-serif italic text-[#57534E]">
                <span>Fig. 1 — Bunker Kaliadem retaining terrace, Kepuharjo, Sleman Regency.</span>
                <span className="font-mono not-italic text-[11px] tabular-nums">1,100 m ASL</span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Full-Width Historical Key Metrics Ribbon */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-[#D6CEBE] bg-[#FBF9F5] divide-y lg:divide-y-0 lg:divide-x divide-[#D6CEBE]">
          <div className="p-4 sm:p-5">
            <p className="text-[11px] uppercase tracking-widest text-[#78716C]">Summit Proximity</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-[#1C1917] tabular-nums">4.0 – 4.5 km</p>
            <p className="mt-0.5 text-xs text-[#57534E]">South slope above Kali Gendol</p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-[11px] uppercase tracking-widest text-[#78716C]">2006 Surge Velocity</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-[#9A3412] tabular-nums">100 km/h · 700°C</p>
            <p className="mt-0.5 text-xs text-[#57534E]">June 14 wedhus gembel flow</p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-[11px] uppercase tracking-widest text-[#78716C]">2010 Burial Depth</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-[#1C1917] tabular-nums">~4.0 meters</p>
            <p className="mt-0.5 text-xs text-[#57534E]">Volcanic sand &amp; rock cover</p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-[11px] uppercase tracking-widest text-[#78716C]">Current Designation</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-[#1C1917]">Memorial Site</p>
            <p className="mt-0.5 text-xs text-[#57534E]">Decommissioned shelter · Open daily</p>
          </div>
        </div>
      </div>
    </section>
  );
};
