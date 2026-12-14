import React, { useEffect, useRef, useState } from 'react';
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import {
  AUDIO_CHAPTERS,
  AUDIO_LANGUAGES,
  AudioChapter,
  AudioLanguage,
} from '../data/kaliademData';

interface AudioGuideSectionProps {
  activeTrackId: string;
  onTrackChange: (trackId: string) => void;
  externalPlayTrigger: number;
}

export const AudioGuideSection: React.FC<AudioGuideSectionProps> = ({
  activeTrackId,
  onTrackChange,
  externalPlayTrigger,
}) => {
  const [language, setLanguage] = useState<AudioLanguage>('en');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [ambientEnabled, setAmbientEnabled] = useState<boolean>(true);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const windGainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const currentChapter: AudioChapter =
    AUDIO_CHAPTERS.find((c) => c.id === activeTrackId) || AUDIO_CHAPTERS[0];
  const currentLangMeta =
    AUDIO_LANGUAGES.find((l) => l.code === language) || AUDIO_LANGUAGES[0];
  const scriptText = currentChapter.scripts[language];

  // Start/Stop subtle procedural Web Audio mountain wind & memorial chime
  const startAmbientSound = () => {
    if (!ambientEnabled) return;
    try {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextCtor) return;
      if (!audioCtxRef.current) {
        const ctx = new AudioContextCtor();
        audioCtxRef.current = ctx;

        // Filtered noise for Merapi highland wind
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 340;
        filter.Q.value = 1.8;

        const gain = ctx.createGain();
        gain.gain.value = 0.035;
        windGainRef.current = gain;

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        whiteNoise.start();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      if (windGainRef.current && audioCtxRef.current) {
        windGainRef.current.gain.setTargetAtTime(0.035, audioCtxRef.current.currentTime, 0.2);
      }
    } catch {
      // Ignore Web Audio restriction if unavailable
    }
  };

  const stopAmbientSound = () => {
    if (windGainRef.current && audioCtxRef.current) {
      windGainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.2);
    }
  };

  const playMemorialChime = () => {
    try {
      const ctx = audioCtxRef.current;
      if (!ctx || !ambientEnabled) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.4);
    } catch {
      // ignore
    }
  };

  const stopPlayback = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    stopAmbientSound();
    setIsPlaying(false);
  };

  const startNarration = (chapter: AudioChapter, lang: AudioLanguage) => {
    stopPlayback();
    setHasInteracted(true);
    setProgressPct(0);
    setIsPlaying(true);

    startAmbientSound();
    playMemorialChime();

    const text = chapter.scripts[lang];
    const langMeta = AUDIO_LANGUAGES.find((l) => l.code === lang) || AUDIO_LANGUAGES[0];

    // Estimated fallback duration based on character count
    const estimatedMs = Math.max(12000, text.length * 62);
    const startTime = Date.now();

    timerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(99, (elapsed / estimatedMs) * 100);
      setProgressPct(pct);
    }, 180);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = langMeta.speechLang;
        utterance.rate = lang === 'ja' ? 0.94 : 0.92;
        utterance.pitch = 0.95;

        const voices = window.speechSynthesis.getVoices();
        const exact = voices.find((v) =>
          v.lang.toLowerCase().startsWith(langMeta.speechLang.slice(0, 2).toLowerCase())
        );
        if (exact) {
          utterance.voice = exact;
        }

        utterance.onend = () => {
          if (timerRef.current) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          setProgressPct(100);
          setIsPlaying(false);
          stopAmbientSound();
        };

        utterance.onerror = () => {
          // Keep visual timed narration running cleanly even if TTS voice isn't installed
        };

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Fallback visual progress timer remains active
      }
    }
  };

  // Trigger playback when user clicks "Play Audio Guide" from Hero, Chronicle, Timeline, or 3D Hotspot
  useEffect(() => {
    if (externalPlayTrigger > 0) {
      startNarration(currentChapter, language);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPlayTrigger, activeTrackId]);

  useEffect(() => {
    if (!ambientEnabled) {
      stopAmbientSound();
    } else if (isPlaying) {
      startAmbientSound();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ambientEnabled]);

  useEffect(() => {
    return () => {
      stopPlayback();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      startNarration(currentChapter, language);
    }
  };

  const handleStepTrack = (dir: -1 | 1) => {
    const idx = AUDIO_CHAPTERS.findIndex((c) => c.id === currentChapter.id);
    const nextIdx = (idx + dir + AUDIO_CHAPTERS.length) % AUDIO_CHAPTERS.length;
    const nextChapter = AUDIO_CHAPTERS[nextIdx];
    onTrackChange(nextChapter.id);
    if (isPlaying) {
      startNarration(nextChapter, language);
    } else {
      setProgressPct(0);
    }
  };

  const handleLanguageChange = (nextLang: AudioLanguage) => {
    setLanguage(nextLang);
    if (isPlaying) {
      startNarration(currentChapter, nextLang);
    }
  };

  return (
    <>
      <section id="audio-guide" className="border-b border-[#D6CEBE] bg-[#EBE6DF]/65">
        <div className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#D6CEBE] pb-6 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#9A3412] font-medium mb-2">
                Multilingual Oral Archive
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                Curatorial Audio Guide in Five Languages
              </h2>
            </div>

            {/* Language Selector */}
            <div
              role="group"
              aria-label="Select audio guide language"
              className="inline-flex flex-wrap items-center gap-1 p-1 border border-[#D6CEBE] bg-[#FBF9F5] rounded-lg"
            >
              {AUDIO_LANGUAGES.map((lang) => {
                const active = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleLanguageChange(lang.code)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#9A3412] text-[#FBF9F5]'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {lang.nativeLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Chapter List */}
            <div className="lg:col-span-5 border border-[#D6CEBE] bg-[#FBF9F5] divide-y divide-[#EBE6DF]">
              {AUDIO_CHAPTERS.map((chapter) => {
                const active = chapter.id === currentChapter.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => {
                      onTrackChange(chapter.id);
                      startNarration(chapter, language);
                    }}
                    className={`w-full text-left px-5 py-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                      active ? 'bg-[#EBE6DF]' : 'hover:bg-[#F7F4EE]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`font-mono text-xs px-2 py-1 rounded ${
                          active
                            ? 'bg-[#9A3412] text-white'
                            : 'bg-[#EBE6DF] text-[#57534E]'
                        }`}
                      >
                        {chapter.number}
                      </span>
                      <div className="min-w-0">
                        <p className="font-serif text-lg font-semibold text-[#1C1917] truncate">
                          {chapter.title}
                        </p>
                        <p className="text-xs text-[#78716C]">
                          {currentLangMeta.nativeLabel} Narration · {chapter.durationLabel}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-[#9A3412]">
                      {active && isPlaying ? (
                        <Pause className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Play className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Audio Console & Synchronized Transcript */}
            <div className="lg:col-span-7 border border-[#D6CEBE] bg-[#FBF9F5] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EBE6DF] pb-4 mb-5">
                <div className="flex items-center gap-2 text-xs text-[#57534E]">
                  <span className="font-mono text-[#9A3412]">
                    Chapter {currentChapter.number}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{currentLangMeta.label} ({currentLangMeta.nativeLabel})</span>
                </div>

                <button
                  type="button"
                  onClick={() => setAmbientEnabled((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                    ambientEnabled
                      ? 'border-[#9A3412]/40 bg-[#9A3412]/10 text-[#9A3412]'
                      : 'border-[#D6CEBE] bg-[#F7F4EE] text-[#78716C]'
                  }`}
                >
                  <Wind className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{ambientEnabled ? 'Mountain Wind On' : 'Wind Muted'}</span>
                </button>
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] mb-4">
                {currentChapter.title}
              </h3>

              {/* Transport Controls & Progress Scrubber */}
              <div className="bg-[#F7F4EE] border border-[#D6CEBE] p-4 mb-6">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStepTrack(-1)}
                      className="p-2 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                      aria-label="Previous chapter"
                    >
                      <SkipBack className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#1C1917] text-[#FBF9F5] hover:bg-[#9A3412] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Pause Narration</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Play Narration</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStepTrack(1)}
                      className="p-2 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                      aria-label="Next chapter"
                    >
                      <SkipForward className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <span className="font-mono text-xs text-[#78716C] tabular-nums">
                    {Math.round(progressPct)}% · {currentChapter.durationLabel}
                  </span>
                </div>

                <div className="h-1.5 w-full bg-[#EBE6DF] overflow-hidden rounded-full">
                  <div
                    className="h-full bg-[#9A3412] transition-all duration-200"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Transcript Box */}
              <div>
                <p className="text-[11px] uppercase tracking-widest text-[#78716C] mb-2">
                  Spoken Transcript ({currentLangMeta.nativeLabel})
                </p>
                <p className="font-serif text-lg leading-[1.8] text-[#292524]">
                  {scriptText}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Floating Mini-Player (Only appears once user starts listening, stays <15% mobile height) */}
      {hasInteracted && (
        <div
          role="region"
          aria-label="Active audio guide player"
          className="fixed bottom-4 right-4 z-40 max-w-sm border border-[#1C1917] bg-[#1C1917] text-[#FBF9F5] px-4 py-2.5 shadow-lg flex items-center gap-3"
        >
          <button
            type="button"
            onClick={handleTogglePlay}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#9A3412] text-white hover:bg-[#7C2D12] cursor-pointer"
            aria-label={isPlaying ? 'Pause audio guide' : 'Resume audio guide'}
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-white truncate">
              {currentChapter.number}. {currentChapter.title}
            </p>
            <p className="text-[11px] text-stone-300 truncate">
              {currentLangMeta.nativeLabel} · {isPlaying ? 'Playing across archive' : 'Paused'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              stopPlayback();
              setHasInteracted(false);
            }}
            className="p-1.5 text-stone-400 hover:text-white cursor-pointer"
            aria-label="Close audio mini-player"
          >
            {isPlaying ? (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </>
  );
};
