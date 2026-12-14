import React, { useState } from 'react';
import { Eye, Maximize2, X, Volume2, Layers } from 'lucide-react';
import { ARCHIVAL_PHOTOS, ArchivalPhotoItem, PhotoHotspot } from '../data/kaliademData';

interface InteractivePhotoArchiveProps {
  onPlayAudioTrack: (trackId: string) => void;
}

type LensFilter = 'natural' | 'sepia' | 'forensic';

export const InteractivePhotoArchive: React.FC<InteractivePhotoArchiveProps> = ({
  onPlayAudioTrack,
}) => {
  const [activePhoto, setActivePhoto] = useState<ArchivalPhotoItem>(ARCHIVAL_PHOTOS[0]);
  const [selectedHotspot, setSelectedHotspot] = useState<PhotoHotspot>(
    ARCHIVAL_PHOTOS[0].hotspots[0]
  );
  const [lensFilter, setLensFilter] = useState<LensFilter>('natural');
  const [burialOverlayPct, setBurialOverlayPct] = useState<number>(0);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [activeDiagram, setActiveDiagram] = useState<'cross-section' | 'kali-gendol'>('cross-section');

  const handleSelectPhoto = (photo: ArchivalPhotoItem) => {
    setActivePhoto(photo);
    setSelectedHotspot(photo.hotspots[0]);
    if (!photo.supportsBurialOverlay) {
      setBurialOverlayPct(0);
    }
  };

  const imageFilterClass =
    lensFilter === 'sepia'
      ? 'sepia-[0.75] contrast-110 brightness-95'
      : lensFilter === 'forensic'
        ? 'grayscale contrast-150 brightness-90'
        : '';

  return (
    <section id="gallery" className="border-b border-[#D6CEBE] bg-[#F7F4EE]">
      <div className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#D6CEBE] pb-6 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A3412] font-medium mb-2">
              Interactive Photographic &amp; Schematic Plates
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
              Archival Photo Gallery &amp; Forensic Inspector
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ARCHIVAL_PHOTOS.map((photo) => {
              const active = activePhoto.id === photo.id;
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => handleSelectPhoto(photo)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#1C1917] bg-[#1C1917] text-[#FBF9F5]'
                      : 'border-[#D6CEBE] bg-[#FBF9F5] text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {photo.plateLabel.split('·')[0].trim()} · {photo.id === 'exterior-monument' ? 'Exterior & Merapi' : 'Interior Bathroom'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Photo Workstation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Interactive Photo Plate with Clickable Hotspots & Burial Overlay */}
          <div className="lg:col-span-7">
            <div className="border border-[#D6CEBE] bg-[#EBE6DF] p-3">
              {/* Top Toolbar */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-[#57534E]">
                  <span className="font-mono text-[11px] text-[#9A3412]">
                    {activePhoto.accessionCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Click numbered markers to inspect</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'natural', label: 'Original' },
                      { id: 'sepia', label: 'Archival Plate' },
                      { id: 'forensic', label: 'High Contrast' },
                    ] as { id: LensFilter; label: string }[]
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setLensFilter(mode.id)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                        lensFilter === mode.id
                          ? 'bg-[#1C1917] text-[#FBF9F5]'
                          : 'bg-[#FBF9F5] text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#FBF9F5] text-[#1C1917] hover:text-[#9A3412] rounded border border-[#D6CEBE] cursor-pointer whitespace-nowrap"
                    aria-label="Open full-screen photo inspector"
                  >
                    <Maximize2 className="w-3 h-3" aria-hidden="true" />
                    <span>Zoom</span>
                  </button>
                </div>
              </div>

              {/* Photo Canvas with Hotspots & Optional 2010 4m Burial Simulation */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1C1917]">
                <img
                  src={activePhoto.imageSrc}
                  alt={activePhoto.alt}
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover transition-all duration-300 ${imageFilterClass}`}
                />

                {/* 2010 4-meter volcanic sand burial overlay simulation */}
                {activePhoto.supportsBurialOverlay && burialOverlayPct > 0 && (
                  <div
                    className="pointer-events-none absolute bottom-0 left-0 right-0 transition-all duration-150"
                    style={{
                      height: `${burialOverlayPct * 0.62}%`,
                      background:
                        'linear-gradient(to bottom, rgba(84, 78, 72, 0.94) 0%, rgba(56, 52, 48, 0.98) 40%, rgba(36, 33, 30, 0.99) 100%)',
                      borderTop: '2px dashed rgba(245, 158, 11, 0.8)',
                    }}
                  >
                    <div className="px-4 py-2 flex items-center justify-between text-[11px] font-mono text-amber-200">
                      <span>2010 Tephra &amp; Sand Level</span>
                      <span className="tabular-nums">
                        Depth: {((burialOverlayPct / 100) * 4.0).toFixed(1)} m / 4.0 m
                      </span>
                    </div>
                  </div>
                )}

                {/* Clickable Numbered Hotspot Pins */}
                {activePhoto.hotspots.map((hs) => {
                  const isSelected = selectedHotspot.id === hs.id;
                  return (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => setSelectedHotspot(hs)}
                      style={{
                        left: `${hs.xPercent}%`,
                        top: `${hs.yPercent}%`,
                      }}
                      aria-label={`Inspect ${hs.title}`}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full font-mono text-xs font-semibold transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                        isSelected
                          ? 'scale-115 bg-[#9A3412] text-white ring-2 ring-[#FBF9F5] shadow-lg'
                          : 'bg-[#1C1917]/85 text-[#FBF9F5] border border-white/70 hover:scale-110 hover:bg-[#9A3412]'
                      }`}
                    >
                      {hs.number}
                    </button>
                  );
                })}
              </div>

              {/* 2010 Burial Depth Interactive Slider (Exterior Photo Only) */}
              {activePhoto.supportsBurialOverlay && (
                <div className="mt-3 border border-[#D6CEBE] bg-[#FBF9F5] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#1C1917]">
                      <Layers className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                      <span>Simulate November 2010 Volcanic Sand Burial</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#9A3412] tabular-nums">
                      {((burialOverlayPct / 100) * 4.0).toFixed(1)} meters buried
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={burialOverlayPct}
                    onChange={(e) => setBurialOverlayPct(Number(e.target.value))}
                    aria-label="Simulate 2010 volcanic sand burial depth on photograph"
                    className="w-full accent-[#9A3412] cursor-pointer"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-[#78716C]">
                    <span>0.0 m (Excavated Today)</span>
                    <span>2.0 m (Portal Sealed)</span>
                    <span>4.0 m (Nov 2010 Burial)</span>
                  </div>
                </div>
              )}

              <p className="mt-2.5 text-xs font-serif italic text-[#57534E]">
                {activePhoto.caption}
              </p>
            </div>
          </div>

          {/* Right: Selected Hotspot Annotation & Plate Index */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-[#D6CEBE] bg-[#FBF9F5] p-6">
              <div className="flex items-center justify-between gap-2 text-xs text-[#78716C] border-b border-[#EBE6DF] pb-3 mb-4">
                <span className="font-mono text-[#9A3412]">
                  Marker {selectedHotspot.number} · {selectedHotspot.eraTag}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onPlayAudioTrack(
                      activePhoto.id === 'interior-bathroom' ? 'track-3' : 'track-4'
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1C1917] hover:text-[#9A3412] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                  <span>Hear Narration</span>
                </button>
              </div>

              <h3 className="font-serif text-2xl font-semibold text-[#1C1917] mb-3">
                {selectedHotspot.title}
              </h3>
              <p className="text-[15px] leading-[1.7] text-[#292524] mb-5">
                {selectedHotspot.description}
              </p>

              <div className="border-t border-[#EBE6DF] pt-4">
                <p className="text-[11px] uppercase tracking-widest text-[#78716C] mb-1">
                  Archival Field Fact
                </p>
                <p className="text-sm font-medium text-[#1C1917]">
                  {selectedHotspot.forensicFact}
                </p>
              </div>
            </div>

            {/* Marker List */}
            <div className="border border-[#D6CEBE] bg-[#FBF9F5] divide-y divide-[#EBE6DF]">
              <div className="px-5 py-3 bg-[#EBE6DF]/60 text-xs font-medium uppercase tracking-widest text-[#57534E]">
                Markers on {activePhoto.accessionCode}
              </div>
              {activePhoto.hotspots.map((hs) => {
                const active = selectedHotspot.id === hs.id;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() => setSelectedHotspot(hs)}
                    className={`w-full text-left px-5 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      active ? 'bg-[#EBE6DF]' : 'hover:bg-[#F7F4EE]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`font-mono text-xs px-1.5 py-0.5 rounded ${
                          active
                            ? 'bg-[#9A3412] text-white'
                            : 'bg-[#EBE6DF] text-[#57534E]'
                        }`}
                      >
                        {hs.number}
                      </span>
                      <span className="text-sm font-medium text-[#1C1917] truncate">
                        {hs.title}
                      </span>
                    </div>
                    <Eye className="w-3.5 h-3.5 text-[#78716C] shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Architectural Blueprint & Kali Gendol Map Plates */}
        <div className="mt-14 border border-[#D6CEBE] bg-[#FBF9F5] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBE6DF] pb-5 mb-6">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[#9A3412] font-medium">
                Technical Schematics · Plate III
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                Structural Cross-Section &amp; Pyroclastic Corridor
              </h3>
            </div>
            <div className="inline-flex p-1 bg-[#EBE6DF] rounded-md">
              <button
                type="button"
                onClick={() => setActiveDiagram('cross-section')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  activeDiagram === 'cross-section'
                    ? 'bg-[#1C1917] text-[#FBF9F5]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Bunker Blueprint
              </button>
              <button
                type="button"
                onClick={() => setActiveDiagram('kali-gendol')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  activeDiagram === 'kali-gendol'
                    ? 'bg-[#1C1917] text-[#FBF9F5]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Kali Gendol Flow Map
              </button>
            </div>
          </div>

          {activeDiagram === 'cross-section' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 bg-[#F7F4EE] border border-[#D6CEBE] p-4">
                <svg
                  viewBox="0 0 760 280"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Cross-section architectural schematic of Bunker Kaliadem showing entrance stairs, double iron doors, and interior bathroom water tank"
                >
                  {/* Ground & 2010 Burial Line */}
                  <line x1="20" y1="75" x2="740" y2="75" stroke="#9A3412" strokeDasharray="6 4" strokeWidth="1.5" />
                  <text x="30" y="64" fill="#9A3412" fontSize="11" fontFamily="monospace">
                    2010 BURIAL LEVEL (~4.0m SAND &amp; TEPHRA COVER)
                  </text>

                  {/* Slope & Concrete Structure */}
                  <polygon points="20,235 160,235 230,155 720,155 720,245 20,245" fill="#EBE6DF" stroke="#57534E" strokeWidth="1.5" />
                  {/* Subterranean Bunker Concrete Shell */}
                  <rect x="270" y="125" width="380" height="110" fill="#FBF9F5" stroke="#1C1917" strokeWidth="3" />
                  {/* Roof Slab */}
                  <rect x="260" y="108" width="400" height="18" fill="#D6CEBE" stroke="#1C1917" strokeWidth="2" />

                  {/* Entrance Steps */}
                  <polyline points="110,155 150,155 150,175 180,175 180,195 210,195 210,215 270,215" fill="none" stroke="#1C1917" strokeWidth="2.5" />

                  {/* Outer Iron Door (Door 1) */}
                  <line x1="270" y1="145" x2="270" y2="232" stroke="#9A3412" strokeWidth="5" />
                  <text x="270" y="258" textAnchor="middle" fill="#1C1917" fontSize="11" fontFamily="monospace">
                    DOOR 1 (OUTER)
                  </text>

                  {/* Inner Iron Door (Door 2) */}
                  <line x1="365" y1="145" x2="365" y2="232" stroke="#9A3412" strokeWidth="5" />
                  <text x="365" y="258" textAnchor="middle" fill="#1C1917" fontSize="11" fontFamily="monospace">
                    DOOR 2 (07:15 WIB)
                  </text>

                  {/* Airlock Vestibule Label */}
                  <text x="317" y="185" textAnchor="middle" fill="#57534E" fontSize="10" fontFamily="sans-serif">
                    AIRLOCK
                  </text>

                  {/* Interior Chamber & Bathroom Partition */}
                  <line x1="510" y1="130" x2="510" y2="232" stroke="#57534E" strokeWidth="2" strokeDasharray="3 3" />
                  <text x="438" y="182" textAnchor="middle" fill="#57534E" fontSize="11" fontFamily="sans-serif">
                    MAIN VAULT
                  </text>

                  {/* Brick Water Tank (Bak Mandi) */}
                  <rect x="555" y="192" width="76" height="40" fill="#78350F" opacity="0.25" stroke="#78350F" strokeWidth="2" />
                  <rect x="562" y="205" width="62" height="22" fill="#0284C7" opacity="0.25" />
                  <text x="593" y="182" textAnchor="middle" fill="#1C1917" fontSize="11" fontFamily="monospace">
                    WATER TANK
                  </text>
                  <text x="593" y="258" textAnchor="middle" fill="#9A3412" fontSize="11" fontFamily="monospace">
                    BATHROOM (07:50 WIB)
                  </text>
                </svg>
              </div>
              <div className="lg:col-span-4 space-y-3 text-sm text-[#44403C]">
                <h4 className="font-serif text-xl font-semibold text-[#1C1917]">
                  Double-Door Airlock Layout
                </h4>
                <p className="leading-relaxed">
                  Completed in 2003, the bunker relied on two consecutive heavy steel doors separated by a short airlock vestibule, leading to a concrete shelter room and a tiled rear bathroom equipped with a brick water reservoir.
                </p>
                <p className="leading-relaxed">
                  In June 2006, 600–700°C pyroclastic debris buried the entrance steps and packed tightly against Door 1, transferring lethal radiant heat into the sealed concrete interior.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 bg-[#F7F4EE] border border-[#D6CEBE] p-4">
                <svg
                  viewBox="0 0 760 280"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Topographic corridor diagram showing Mount Merapi summit 4.5 km north of Bunker Kaliadem and the 7 km Kali Gendol pyroclastic runout"
                >
                  {/* Elevation Profile Curve */}
                  <path
                    d="M 40,42 Q 160,115 350,170 T 720,235"
                    fill="none"
                    stroke="#1C1917"
                    strokeWidth="2.5"
                  />
                  {/* Pyroclastic Surge Path */}
                  <path
                    d="M 45,48 Q 165,120 355,174 T 620,224"
                    fill="none"
                    stroke="#9A3412"
                    strokeWidth="4"
                    strokeDasharray="8 5"
                  />
                  {/* Summit */}
                  <circle cx="45" cy="44" r="7" fill="#9A3412" />
                  <text x="60" y="40" fill="#1C1917" fontSize="12" fontWeight="bold" fontFamily="serif">
                    Mount Merapi Summit (2,930 m ASL)
                  </text>

                  {/* Bunker Kaliadem Marker */}
                  <circle cx="385" cy="178" r="7" fill="#1C1917" />
                  <line x1="385" y1="178" x2="385" y2="120" stroke="#1C1917" strokeWidth="1" />
                  <text x="385" y="110" textAnchor="middle" fill="#1C1917" fontSize="12" fontWeight="bold" fontFamily="serif">
                    Bunker Kaliadem (4.0–4.5 km)
                  </text>

                  {/* 7km Kali Gendol Reach */}
                  <circle cx="618" cy="222" r="6" fill="#B45309" />
                  <line x1="618" y1="222" x2="618" y2="165" stroke="#B45309" strokeWidth="1" />
                  <text x="618" y="155" textAnchor="middle" fill="#9A3412" fontSize="11" fontFamily="monospace">
                    7.0 KM SURGE REACH (KALI GENDOL)
                  </text>

                  {/* Distance Axis */}
                  <line x1="40" y1="255" x2="720" y2="255" stroke="#78716C" strokeWidth="1" />
                  <text x="45" y="272" fill="#57534E" fontSize="11" fontFamily="monospace">0 km</text>
                  <text x="385" y="272" textAnchor="middle" fill="#57534E" fontSize="11" fontFamily="monospace">4.5 km · Kepuharjo</text>
                  <text x="618" y="272" textAnchor="middle" fill="#57534E" fontSize="11" fontFamily="monospace">7.0 km · 100 km/h</text>
                </svg>
              </div>
              <div className="lg:col-span-4 space-y-3 text-sm text-[#44403C]">
                <h4 className="font-serif text-xl font-semibold text-[#1C1917]">
                  Why Kaliadem Was Struck Twice
                </h4>
                <p className="leading-relaxed">
                  Sitting just 4–4.5 km below the crater directly adjacent to the Kali Gendol channel, Kaliadem lies squarely in Merapi&apos;s south-southeast pyroclastic corridor.
                </p>
                <p className="leading-relaxed">
                  On June 14, 2006, the <span className="italic">wedhus gembel</span> surge raced 7 km down this slope in minutes—and in 2010, flows traveled even further, reshaping Cangkringan permanently.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Zoom Inspection Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Zoomed view of ${activePhoto.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181615]/92 p-4 sm:p-8"
        >
          <div className="relative max-w-5xl w-full border border-stone-700 bg-[#1C1917] p-4">
            <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-stone-700 text-stone-200">
              <div>
                <p className="font-mono text-xs text-amber-400">{activePhoto.accessionCode}</p>
                <h3 className="font-serif text-xl font-semibold text-white">{activePhoto.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="p-2 text-stone-300 hover:text-white cursor-pointer"
                aria-label="Close zoomed photograph"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="max-h-[75vh] overflow-hidden flex items-center justify-center bg-black">
              <img
                src={activePhoto.imageSrc}
                alt={activePhoto.alt}
                referrerPolicy="no-referrer"
                className={`max-h-[75vh] w-auto object-contain ${imageFilterClass}`}
              />
            </div>
            <p className="mt-3 text-xs font-serif italic text-stone-300">
              {activePhoto.caption}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
