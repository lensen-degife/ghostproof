'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { toast } from 'sonner';
import { useAppState } from '@/components/providers/AppProviders';
import { LANGUAGE_META } from '@/lib/i18n';
import { EASE_OUT, MOTION_DURATION } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface VerdictPlayerProps {
  transcript: string;
  audioUrl?: string | null;
  label?: string;
  compact?: boolean;
  className?: string;
}

const BASE_BARS = [35, 65, 90, 50, 80, 100, 60, 40, 85, 70, 95, 55, 75, 45, 88, 62, 78, 42, 68, 52];

export function VerdictPlayer({
  transcript,
  audioUrl,
  label = 'AI Referee Spoken Verdict',
  compact = false,
  className,
}: VerdictPlayerProps) {
  const { voiceSettings, language } = useAppState();
  const [playing, setPlaying] = useState(false);
  const [showTranscript, setShowTranscript] = useState(!compact);
  const [barHeights, setBarHeights] = useState<number[]>(() =>
    BASE_BARS.map((h) => h * 0.55)
  );
  const [activeWordIndex, setActiveWordIndex] = useState<number>(-1);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const speechIntervalRef = useRef<number | null>(null);

  const words = useMemo(
    () => transcript.trim().split(/\s+/).filter(Boolean),
    [transcript]
  );

  const cleanupTimers = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (speechIntervalRef.current !== null) {
      window.clearInterval(speechIntervalRef.current);
      speechIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      cleanupTimers();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopPlayback = () => {
    cleanupTimers();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
    setActiveWordIndex(-1);
    setBarHeights(BASE_BARS.map((h) => h * 0.55));
  };

  const startWaveformLoop = (hasRealAnalyser: boolean) => {
    cleanupTimers();
    let tick = 0;

    const frame = () => {
      tick += 0.14;
      const analyser = analyserRef.current;

      if (hasRealAnalyser && analyser) {
        const data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
        const step = Math.max(1, Math.floor(data.length / BASE_BARS.length));
        const nextBars = BASE_BARS.map((base, idx) => {
          const val = data[idx * step] ?? 0;
          const normalized = Math.round((val / 255) * 85 + 15);
          return val > 0 ? normalized : Math.round(28 + Math.abs(Math.sin(tick + idx * 0.5)) * (base * 0.65));
        });
        setBarHeights(nextBars);
      } else {
        setBarHeights(
          BASE_BARS.map((base, idx) =>
            Math.round(26 + Math.abs(Math.sin(tick + idx * 0.55)) * (base * 0.72))
          )
        );
      }

      if (audioRef.current && audioRef.current.duration > 0) {
        const ratio = Math.min(1, audioRef.current.currentTime / audioRef.current.duration);
        setActiveWordIndex(Math.min(words.length - 1, Math.floor(ratio * words.length)));
      }

      rafRef.current = requestAnimationFrame(frame);
    };

    rafRef.current = requestAnimationFrame(frame);
  };

  const speakFallback = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      toast.error('Browser speech synthesis unavailable.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(transcript);
    utterance.lang = LANGUAGE_META[language]?.bcp47 || 'en-US';
    utterance.rate = voiceSettings.speed || 1.0;
    utterance.pitch = 1.0;

    let currentIdx = 0;
    utterance.onboundary = (event) => {
      if (event.name === 'word' && typeof event.charIndex === 'number') {
        const prefix = transcript.slice(0, event.charIndex).trim();
        const wordPos = prefix ? prefix.split(/\s+/).length : 0;
        setActiveWordIndex(Math.min(words.length - 1, wordPos));
      }
    };

    utterance.onend = () => stopPlayback();
    utterance.onerror = () => stopPlayback();

    setPlaying(true);
    setShowTranscript(true);
    setActiveWordIndex(0);
    startWaveformLoop(false);

    // Fallback timed highlight cadence in case browser speechSynthesis lacks word boundary events
    const msPerWord = Math.max(180, Math.round(310 / (voiceSettings.speed || 1)));
    speechIntervalRef.current = window.setInterval(() => {
      currentIdx += 1;
      setActiveWordIndex((prev) => (prev < words.length - 1 ? Math.max(prev, currentIdx) : prev));
    }, msPerWord);

    window.speechSynthesis.speak(utterance);
  };

  const startPlayback = () => {
    if (!voiceSettings.enabled) {
      toast.info('Voice output is muted in Settings — showing transcript.');
      setShowTranscript(true);
      return;
    }

    const preferWebSpeech = voiceSettings.voiceId === 'webspeech-fallback';
    if (audioUrl && !preferWebSpeech) {
      try {
        if (!audioRef.current || audioRef.current.src !== audioUrl) {
          const audio = new Audio(audioUrl);
          audio.crossOrigin = 'anonymous';
          audio.onended = () => stopPlayback();
          audio.onerror = () => speakFallback();
          audioRef.current = audio;

          try {
            const Ctx =
              window.AudioContext ||
              (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if (Ctx && !audioCtxRef.current) {
              const ctx = new Ctx();
              const source = ctx.createMediaElementSource(audio);
              const analyser = ctx.createAnalyser();
              analyser.fftSize = 64;
              source.connect(analyser);
              analyser.connect(ctx.destination);
              audioCtxRef.current = ctx;
              analyserRef.current = analyser;
            }
          } catch {
            // Fallback to simulated waveform when AudioContext cannot attach
          }
        }

        if (audioCtxRef.current?.state === 'suspended') {
          audioCtxRef.current.resume().catch(() => {});
        }
        audioRef.current.playbackRate = voiceSettings.speed || 1;
        audioRef.current.play().catch(() => speakFallback());
        setPlaying(true);
        setShowTranscript(true);
        setActiveWordIndex(0);
        startWaveformLoop(Boolean(analyserRef.current));
        return;
      } catch {
        // fallback to Web Speech API
      }
    }

    speakFallback();
  };

  const togglePlay = () => {
    if (playing) {
      stopPlayback();
    } else {
      startPlayback();
    }
  };

  return (
    <div
      className={cn(
        'gp-panel-elevated p-4 border border-[var(--border-subtle)]',
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? 'Pause spoken verdict' : 'Play spoken verdict'}
            className="h-10 w-10 shrink-0 rounded-full gp-btn-primary flex items-center justify-center active:scale-[0.95] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16D94B]"
          >
            <AnimatePresence mode="wait" initial={false}>
              {playing ? (
                <motion.span
                  key="pause"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: MOTION_DURATION.fast }}
                >
                  <Pause className="h-4 w-4" />
                </motion.span>
              ) : (
                <motion.span
                  key="play"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: MOTION_DURATION.fast }}
                >
                  <Play className="h-4 w-4 ml-0.5" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {voiceSettings.enabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#16D94B] shrink-0" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
              )}
              <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {label}
              </span>
              <span className="hidden sm:inline-flex rounded-full border border-[#16D94B]/30 bg-[#16D94B]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#16D94B]">
                {audioUrl && voiceSettings.voiceId !== 'webspeech-fallback'
                  ? 'ElevenLabs Audio'
                  : 'Web Speech API'}{' '}
                · {voiceSettings.speed.toFixed(1)}x
              </span>
            </div>

            {/* Amplitude-reactive Waveform */}
            <div aria-hidden="true" className="mt-2 flex items-center gap-[3px] h-5">
              {barHeights.map((height, idx) => (
                <span
                  key={idx}
                  className={cn(
                    'w-[3px] rounded-full transition-[height,background-color] duration-100',
                    playing
                      ? 'bg-[#07C927]'
                      : 'bg-[#16D94B]/35'
                  )}
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {playing && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#16D94B]/50 bg-[#16D94B]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#16D94B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#16D94B] animate-pulse" />
              Speaking...
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              stopPlayback();
              startPlayback();
            }}
            aria-label="Replay verdict"
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-xs text-[var(--text-secondary)] hover:text-[#16D94B] hover:border-[#16D94B]/50 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowTranscript((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[#16D94B]/50 transition-colors"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{showTranscript ? 'Hide Text' : 'Transcript'}</span>
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {showTranscript && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: MOTION_DURATION.base, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <p className="mt-3 pt-3 border-t border-[var(--border-subtle)] text-xs leading-relaxed text-[var(--text-secondary)]">
              {words.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className={cn(
                    'transition-colors duration-150',
                    playing && idx === activeWordIndex
                      ? 'text-[#0A0A0A] bg-[#16D94B] font-semibold rounded px-1 py-0.5'
                      : playing && idx < activeWordIndex
                        ? 'text-[var(--text-primary)]'
                        : undefined
                  )}
                >
                  {word}{' '}
                </span>
              ))}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
