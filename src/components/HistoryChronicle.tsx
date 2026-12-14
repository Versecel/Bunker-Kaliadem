import React, { useState } from 'react';
import { Volume2, Compass, ArrowUpRight } from 'lucide-react';
import { HISTORY_CHAPTERS, TIMELINE_EVENTS, TimelineEvent } from '../data/kaliademData';

interface HistoryChronicleProps {
  onSelectAudioTrack: (trackId: string) => void;
  onJumpToTourEra: (era: 'present' | '2006' | '2010' | 'cutaway') => void;
}

export const HistoryChronicle: React.FC<HistoryChronicleProps> = ({
  onSelectAudioTrack,
  onJumpToTourEra,
}) => {
  const [timelineFilter, setTimelineFilter] = useState<'all' | 'construction' | '2006' | '2010'>('all');
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent>(TIMELINE_EVENTS[5]);

  const filteredEvents = TIMELINE_EVENTS.filter((ev) => {
    if (timelineFilter === 'all') return true;
    return ev.category === timelineFilter;
  });

  return (
    <>
      {/* SECTION 1: LONG-FORM CURATORIAL CHRONICLE */}
      <section id="chronicle" className="border-b border-[#D6CEBE] bg-[#F7F4EE]">
        <div className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
          <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#D6CEBE] pb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#9A3412] font-medium mb-2">
                Historical Monograph
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                Three Chapters of Stone &amp; Pyroclastic Fire
              </h2>
            </div>
            <p className="text-sm text-[#57534E] max-w-md">
              Documenting Bunker Kaliadem from its 2001 engineering blueprint through the tragedies of 2006 and 2010 to its preservation today.
            </p>
          </div>

          <div className="space-y-16">
            {HISTORY_CHAPTERS.map((chapter, idx) => (
              <article
                key={chapter.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-4"
              >
                {/* Left Column: Main Editorial Narrative (70%) */}
                <div className="lg:col-span-8">
                  <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-widest text-[#78716C] mb-3">
                    <span className="font-serif text-sm font-semibold text-[#9A3412] normal-case tracking-normal">
                      {chapter.numeral}. {chapter.eraLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{chapter.years}</span>
                  </div>

                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] mb-1">
                    {chapter.title}
                  </h3>
                  <p className="font-serif italic text-lg text-[#57534E] mb-6">
                    {chapter.subtitle}
                  </p>

                  <div className="space-y-4 text-[15.5px] leading-[1.78] text-[#292524] max-w-2xl">
                    <p className="first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.85] first-letter:text-[#1C1917]">
                      {chapter.leadParagraph}
                    </p>
                    {chapter.paragraphs.map((p, pIdx) => (
                      <p key={pIdx}>{p}</p>
                    ))}
                  </div>

                  {/* Pull Quote with subtle top/bottom hairline rules (no thick left border) */}
                  <blockquote className="my-8 border-y border-[#D6CEBE] py-6 max-w-2xl">
                    <p className="font-serif italic text-xl sm:text-2xl leading-relaxed text-[#1C1917]">
                      &ldquo;{chapter.pullQuote}&rdquo;
                    </p>
                    <footer className="mt-2 text-xs uppercase tracking-widest text-[#78716C]">
                      — {chapter.pullQuoteAttribution}
                    </footer>
                  </blockquote>
                </div>

                {/* Right Column: Margin Note & Interactive Jump Controls (30%) */}
                <aside className="lg:col-span-4 flex flex-col justify-between">
                  <div className="border border-[#D6CEBE] bg-[#FBF9F5] p-6">
                    <p className="text-[11px] uppercase tracking-widest text-[#9A3412] font-medium mb-2">
                      Curator&apos;s Margin Note
                    </p>
                    <h4 className="font-serif text-xl font-semibold text-[#1C1917] mb-2">
                      {chapter.marginNoteTitle}
                    </h4>
                    <p className="text-sm leading-relaxed text-[#57534E] mb-5">
                      {chapter.marginNoteBody}
                    </p>

                    <div className="space-y-2.5 pt-4 border-t border-[#EBE6DF]">
                      <button
                        type="button"
                        onClick={() => onSelectAudioTrack(chapter.audioChapterId)}
                        className="w-full inline-flex items-center justify-between px-3.5 py-2.5 text-xs font-medium bg-[#EBE6DF] hover:bg-[#E2DBD0] text-[#1C1917] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Volume2 className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                          <span>Listen to Chapter Audio</span>
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#78716C]" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onJumpToTourEra(chapter.tourEraId)}
                        className="w-full inline-flex items-center justify-between px-3.5 py-2.5 text-xs font-medium border border-[#D6CEBE] bg-white hover:border-[#9A3412] text-[#1C1917] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Compass className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                          <span>Inspect Era in 3D Scene</span>
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#78716C]" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {idx === 1 && (
                    <figure className="mt-6 border border-[#D6CEBE] bg-[#EBE6DF] p-2">
                      <img
                        src="/assets/aistudio/IMG_1098_8bf5daee.jpeg"
                        alt="Interior bathroom and water tank inside Bunker Kaliadem"
                        referrerPolicy="no-referrer"
                        className="w-full h-44 object-cover"
                      />
                      <figcaption className="pt-2 px-1 text-[11px] font-serif italic text-[#57534E]">
                        Fig. 2 — Interior tiled bathroom &amp; brick water tank where Sudarwanto was found on June 16, 2006.
                      </figcaption>
                    </figure>
                  )}
                </aside>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: INTERACTIVE MOUNT MERAPI ERUPTION TIMELINE */}
      <section id="timeline" className="border-b border-[#D6CEBE] bg-[#EBE6DF]/55">
        <div className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#9A3412] font-medium mb-2">
                Chronological Log · 1930–Present
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                Interactive Eruption &amp; Bunker Timeline
              </h2>
            </div>

            {/* Interactive Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter timeline by historical era"
              className="inline-flex flex-wrap items-center gap-1 p-1 border border-[#D6CEBE] bg-[#FBF9F5] rounded-lg"
            >
              {[
                { id: 'all', label: 'All Events' },
                { id: 'construction', label: '2001–2005 Build' },
                { id: '2006', label: 'June 2006 Tragedy' },
                { id: '2010', label: '2010 & Present' },
              ].map((tab) => {
                const active = timelineFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => {
                      const nextFilter = tab.id as typeof timelineFilter;
                      setTimelineFilter(nextFilter);
                      const firstMatch = TIMELINE_EVENTS.find((e) =>
                        nextFilter === 'all' ? true : e.category === nextFilter
                      );
                      if (firstMatch) setSelectedEvent(firstMatch);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#1C1917] text-[#FBF9F5]'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Timeline Selector Rail */}
            <div className="lg:col-span-5 border border-[#D6CEBE] bg-[#FBF9F5] divide-y divide-[#EBE6DF] max-h-[540px] overflow-y-auto">
              {filteredEvents.map((ev) => {
                const isSelected = selectedEvent.id === ev.id;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedEvent(ev)}
                    className={`w-full text-left px-5 py-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9A3412] ${
                      isSelected ? 'bg-[#EBE6DF]' : 'hover:bg-[#F7F4EE]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#78716C] mb-1">
                      <span className="font-mono tabular-nums font-medium text-[#9A3412]">
                        {ev.date}
                      </span>
                      {ev.alertLevel && (
                        <span className="text-[11px] text-[#57534E]">{ev.alertLevel}</span>
                      )}
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                      {ev.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#57534E] line-clamp-2">{ev.summary}</p>
                  </button>
                );
              })}
            </div>

            {/* Selected Event Dossier Card */}
            <div className="lg:col-span-7 border border-[#D6CEBE] bg-[#FBF9F5] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EBE6DF] pb-4 mb-6">
                <div className="flex items-center gap-2 text-xs text-[#57534E]">
                  <span className="font-mono tabular-nums font-medium text-[#9A3412]">
                    {selectedEvent.date}
                  </span>
                  {selectedEvent.alertLevel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Status: {selectedEvent.alertLevel}</span>
                    </>
                  )}
                </div>
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#78716C]">
                  Record #{selectedEvent.id.toUpperCase()}
                </span>
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] mb-3">
                {selectedEvent.title}
              </h3>
              <p className="text-base leading-relaxed text-[#292524] mb-4">
                {selectedEvent.summary}
              </p>
              <p className="text-[15px] leading-[1.75] text-[#57534E] mb-6">
                {selectedEvent.detail}
              </p>

              {selectedEvent.metrics && selectedEvent.metrics.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-y border-[#EBE6DF] py-4 mb-6">
                  {selectedEvent.metrics.map((m) => (
                    <div key={m.label}>
                      <p className="text-[11px] uppercase tracking-widest text-[#78716C]">
                        {m.label}
                      </p>
                      <p className="mt-1 font-mono text-base font-medium text-[#1C1917] tabular-nums">
                        {m.value}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Thermal & Alert Context Bar */}
              <div className="bg-[#F7F4EE] border border-[#EBE6DF] p-4 mb-6">
                <div className="flex items-center justify-between text-xs text-[#57534E] mb-2">
                  <span>Volcanic Thermal Comparison Scale</span>
                  <span className="font-mono tabular-nums">Ambient 24°C — Surge 700°C</span>
                </div>
                <div className="h-2 w-full bg-[#EBE6DF] overflow-hidden rounded-sm flex">
                  <div className="h-full bg-[#78716C]/40 w-[25%]" title="Ambient Mountain Climate (24°C)" />
                  <div className="h-full bg-[#B45309] w-[30%]" title="2006 SAR Excavation Debris (300°C)" />
                  <div className="h-full bg-[#9A3412] w-[45%]" title="Wedhus Gembel Pyroclastic Surge (600–700°C)" />
                </div>
                <div className="mt-2 flex justify-between text-[11px] font-mono text-[#78716C] tabular-nums">
                  <span>24°C Mountain Air</span>
                  <span>300°C SAR Sand (June 15)</span>
                  <span>700°C Surge (June 14)</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onJumpToTourEra(selectedEvent.tourEraId)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#1C1917] text-[#FBF9F5] hover:bg-[#292524] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Simulate This Moment in 3D</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const track =
                      selectedEvent.category === '2006'
                        ? selectedEvent.id.includes('06-15') || selectedEvent.id.includes('06-16')
                          ? 'track-3'
                          : 'track-2'
                        : selectedEvent.category === '2010'
                          ? 'track-4'
                          : 'track-1';
                    onSelectAudioTrack(track);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#D6CEBE] bg-white hover:border-[#9A3412] text-[#1C1917] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                  <span>Play Matching Audio Narration</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
