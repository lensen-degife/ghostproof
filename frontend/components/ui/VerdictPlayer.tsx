'use client';

import { useEffect, useRef, useState } from 'react';
import { FileText, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { toast } from 'sonner';
import { useAppState } from '@/components/providers/AppProviders';
import { cn } from '@/lib/utils';

interface VerdictPlayerProps {
  transcript: string;
  audioUrl?: string | null;
  label?: string;
  compact?: boolean;
  className?: string;
}

const WAVE_BARS = [35, 65, 90, 50, 80, 100, 60, 40, 85, 70, 95, 55, 75, 45, 88, 62, 78, 42, 68, 52];

export function VerdictPlayer({
  transcript,
  audioUrl,
  label = 'AI Referee Spoken Verdict',
  compact = false,
  className,
}: VerdictPlayerProps) {
  const { voiceSettings } = useAppState();
  const [playing, setPlaying] = useState(false);
  const [showTranscript, setShowTranscript] = useState(!compact);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
  };

  const startPlayback = () => {
    if (!voiceSettings.enabled) {
      toast.info('Voice output is muted in Settings — showing transcript.');
      setShowTranscript(true);
      return;
    }

    if (audioUrl) {
      try {
        if (!audioRef.current || audioRef.current.src !== audioUrl) {
          audioRef.current = new Audio(audioUrl);
          audioRef.current.onended = () => setPlaying(false);
          audioRef.current.onerror = () => {
            speakFallback();
          };
        }
        audioRef.current.playbackRate = voiceSettings.speed || 1;
        audioRef.current.play();
        setPlaying(true);
        return;
      } catch {
        // fallback to Web Speech API
      }
    }

    speakFallback();
  };

  const speakFallback = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      toast.error('Browser speech synthesis unavailable.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(transcript);
    utterance.rate = voiceSettings.speed || 1.0;
    utterance.pitch = 1.0;
    utterance.onend = () => setPlaying(false);
    utterance.onerror = () => setPlaying(false);
    setPlaying(true);
    window.speechSynthesis.speak(utterance);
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
        'gp-panel-elevated p-4 border border-[#4F7CFF]/20',
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? 'Pause spoken verdict' : 'Play spoken verdict'}
            className="h-10 w-10 shrink-0 rounded-full gp-btn-primary flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {voiceSettings.enabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#4F7CFF] shrink-0" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
              )}
              <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {label}
              </span>
              <span className="hidden sm:inline-flex rounded-full bg-[#4F7CFF]/15 px-2 py-0.5 text-[10px] font-semibold text-[#7BA0FF]">
                {audioUrl ? 'ElevenLabs Audio' : 'Web Speech Fallback'} · {voiceSettings.speed.toFixed(1)}x
              </span>
            </div>

            {/* Waveform */}
            <div
              aria-hidden="true"
              className="mt-2 flex items-center gap-[3px] h-5"
            >
              {WAVE_BARS.map((height, idx) => (
                <span
                  key={idx}
                  className={cn(
                    'w-[3px] rounded-full transition-all duration-300',
                    playing
                      ? 'bg-[#4F7CFF] animate-pulse'
                      : 'bg-[#4F7CFF]/35'
                  )}
                  style={{
                    height: playing ? `${Math.max(24, ((height + idx * 11) % 95) + 12)}%` : `${height * 0.65}%`,
                    animationDelay: `${idx * 55}ms`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {playing && (
            <button
              type="button"
              onClick={() => {
                stopPlayback();
                setTimeout(startPlayback, 60);
              }}
              aria-label="Restart spoken verdict"
              className="rounded-lg p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            aria-expanded={showTranscript}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <FileText className="h-3.5 w-3.5" />
            {showTranscript ? 'Hide Transcript' : 'Transcript'}
          </button>
        </div>
      </div>

      {showTranscript && (
        <p className="mt-3 pt-3 border-t border-[var(--border-subtle)] text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
          “{transcript}”
        </p>
      )}
    </div>
  );
}
