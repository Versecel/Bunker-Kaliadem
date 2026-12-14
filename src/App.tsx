import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HistoryChronicle } from './components/HistoryChronicle';
import { Merapi3DTour } from './components/Merapi3DTour';
import { InteractivePhotoArchive } from './components/InteractivePhotoArchive';
import { AudioGuideSection } from './components/AudioGuideSection';
import { ReviewsAndBooking } from './components/ReviewsAndBooking';

export default function App() {
  const [activeAudioTrack, setActiveAudioTrack] = useState<string>('track-1');
  const [audioPlayTrigger, setAudioPlayTrigger] = useState<number>(0);
  const [tourEraRequest, setTourEraRequest] = useState<
    'present' | '2006' | '2010' | 'cutaway' | null
  >(null);

  const handlePlayAudioTrack = (trackId: string) => {
    setActiveAudioTrack(trackId);
    setAudioPlayTrigger((n) => n + 1);
  };

  const handleJumpToTourEra = (era: 'present' | '2006' | '2010' | 'cutaway') => {
    setTourEraRequest(era);
    const el = document.getElementById('virtual-tour');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleScrollToBooking = () => {
    const el = document.getElementById('book-tour');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1C1917]">
      <Navbar onBookClick={handleScrollToBooking} />

      <main>
        <HeroSection onStartAudio={() => handlePlayAudioTrack('track-1')} />

        <HistoryChronicle
          onSelectAudioTrack={handlePlayAudioTrack}
          onJumpToTourEra={handleJumpToTourEra}
        />

        <Merapi3DTour
          externalEraRequest={tourEraRequest}
          onPlayAudioForHotspot={handlePlayAudioTrack}
        />

        <InteractivePhotoArchive onPlayAudioTrack={handlePlayAudioTrack} />

        <AudioGuideSection
          activeTrackId={activeAudioTrack}
          onTrackChange={setActiveAudioTrack}
          externalPlayTrigger={audioPlayTrigger}
        />

        <ReviewsAndBooking />
      </main>

      <footer className="border-t border-[#D6CEBE] bg-[#EBE6DF] px-6 py-10">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#57534E]">
          <div>
            <p className="font-serif text-base font-semibold text-[#1C1917]">
              Bunker Kaliadem Historical Archive &amp; Memorial
            </p>
            <p className="mt-1">
              In remembrance of Sarjono and Sudarwanto (Kenteng) · Kepuharjo, Cangkringan, Sleman Regency
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#chronicle" className="hover:text-[#1C1917]">Chronicle</a>
            <a href="#virtual-tour" className="hover:text-[#1C1917]">3D Tour</a>
            <a href="#timeline" className="hover:text-[#1C1917]">Timeline</a>
            <a href="#gallery" className="hover:text-[#1C1917]">Gallery</a>
            <a href="#book-tour" className="hover:text-[#1C1917]">Guided Tours</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
