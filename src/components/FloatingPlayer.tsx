import React, { useEffect, useRef, useState } from 'react';
import { Download, Pause, Play } from 'lucide-react';
import type { SpecimenRecording } from '../types';

interface FloatingPlayerProps {
  recording: SpecimenRecording | null;
  playTrigger: number;
  toggleTrigger?: number;
  onDownload: (rec: SpecimenRecording) => void;
  onAnalyserReady: (analyser: AnalyserNode | null) => void;
  onPlayingChange: (playing: boolean) => void;
  onPlaybackError?: (message: string) => void;
}

const SPEED_CYCLE = [1, 1.25, 1.5, 0.75];

interface AudioGraphEntry {
  ctx: AudioContext;
  analyser: AnalyserNode;
}

// Keep at most one Web Audio graph per DOM <audio> element across re-renders & HMR
const AUDIO_GRAPH_MAP = new WeakMap<HTMLAudioElement, AudioGraphEntry>();

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const FloatingPlayer: React.FC<FloatingPlayerProps> = ({
  recording,
  playTrigger,
  toggleTrigger = 0,
  onDownload,
  onAnalyserReady,
  onPlayingChange,
  onPlaybackError,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastHandledTriggerRef = useRef(playTrigger);
  const lastHandledToggleRef = useRef(toggleTrigger);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speedIdx, setSpeedIdx] = useState(0);

  const playbackRate = SPEED_CYCLE[speedIdx];

  /**
   * Attaches Web Audio analyser non-blockingly only once AudioContext is running,
   * so a suspended/unavailable AudioContext can never block or mute native <audio>.
   */
  const attachAnalyserSafely = (audio: HTMLAudioElement) => {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const existing = AUDIO_GRAPH_MAP.get(audio);
    if (existing) {
      onAnalyserReady(existing.analyser);
      if (existing.ctx.state === 'suspended') {
        void existing.ctx.resume().catch(() => undefined);
      }
      return;
    }

    try {
      const ctx = new AudioCtx();
      const wireUp = () => {
        if (AUDIO_GRAPH_MAP.has(audio)) return;
        try {
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.82;
          const src = ctx.createMediaElementSource(audio);
          src.connect(analyser);
          analyser.connect(ctx.destination);
          AUDIO_GRAPH_MAP.set(audio, { ctx, analyser });
          onAnalyserReady(analyser);
        } catch {
          onAnalyserReady(null);
        }
      };

      if (ctx.state === 'running') {
        wireUp();
      } else {
        void ctx
          .resume()
          .then(() => {
            if (ctx.state === 'running') wireUp();
          })
          .catch(() => {
            onAnalyserReady(null);
          });
      }
    } catch {
      onAnalyserReady(null);
    }
  };

  const startPlayback = async () => {
    const audio = audioRef.current;
    if (!audio || !recording) return;

    if (audio.getAttribute('data-rec-id') !== recording.id || !audio.src) {
      audio.src = recording.blobUrl;
      audio.setAttribute('data-rec-id', recording.id);
      audio.playbackRate = playbackRate;
      audio.load();
    }

    if (
      audio.ended ||
      (Number.isFinite(audio.duration) &&
        audio.duration > 0 &&
        audio.currentTime >= audio.duration - 0.05)
    ) {
      audio.currentTime = 0;
    }

    audio.playbackRate = playbackRate;
    attachAnalyserSafely(audio);

    try {
      await audio.play();
      setPlaying(true);
      onPlayingChange(true);
    } catch (err) {
      setPlaying(false);
      onPlayingChange(false);
      const detail =
        err instanceof Error ? err.message : '浏览器阻止了音频播放，请重试';
      onPlaybackError?.(`播放失败：${detail}`);
    }
  };

  // Sync audio element when active recording changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    setCurrentTime(0);
    setDuration(0);
    setPlaying(false);
    onPlayingChange(false);

    if (recording) {
      audio.src = recording.blobUrl;
      audio.setAttribute('data-rec-id', recording.id);
      audio.playbackRate = playbackRate;
      audio.load();
    } else {
      audio.pause();
      audio.removeAttribute('src');
      audio.removeAttribute('data-rec-id');
      audio.load();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recording?.id]);

  // Honor explicit play requests (e.g., clicking Play inside HistoryDrawer)
  useEffect(() => {
    if (playTrigger === lastHandledTriggerRef.current) return;
    lastHandledTriggerRef.current = playTrigger;
    if (recording) {
      void startPlayback();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playTrigger, recording?.id]);

  // Honor external play/pause toggle (e.g., clicking the centerpiece VoiceMedallion orb)
  useEffect(() => {
    if (toggleTrigger === lastHandledToggleRef.current) return;
    lastHandledToggleRef.current = toggleTrigger;
    if (recording) {
      void togglePlay();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toggleTrigger]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio || !recording) return;

    if (!audio.paused && !audio.ended) {
      audio.pause();
      setPlaying(false);
      onPlayingChange(false);
      return;
    }

    await startPlayback();
  };

  const cycleSpeed = () => {
    const nextIdx = (speedIdx + 1) % SPEED_CYCLE.length;
    setSpeedIdx(nextIdx);
    if (audioRef.current) {
      audioRef.current.playbackRate = SPEED_CYCLE[nextIdx];
    }
  };

  const syncDuration = (el: HTMLAudioElement) => {
    if (Number.isFinite(el.duration) && el.duration > 0) {
      setDuration(el.duration);
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        preload="auto"
        onPlay={() => {
          setPlaying(true);
          onPlayingChange(true);
        }}
        onPlaying={() => {
          setPlaying(true);
          onPlayingChange(true);
        }}
        onPause={() => {
          setPlaying(false);
          onPlayingChange(false);
        }}
        onEnded={() => {
          setPlaying(false);
          onPlayingChange(false);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime);
          syncDuration(e.currentTarget);
        }}
        onLoadedMetadata={(e) => syncDuration(e.currentTarget)}
        onDurationChange={(e) => syncDuration(e.currentTarget)}
        onError={() => {
          if (!recording) return;
          setPlaying(false);
          onPlayingChange(false);
          onPlaybackError?.('音频解码失败，建议尝试切换 MP3 / WAV 格式重新合成。');
        }}
      />

      {recording && (
        <div className="player-capsule" role="region" aria-label="音频播放器">
          <button
            type="button"
            className="play-orb-btn"
            onClick={() => void togglePlay()}
            aria-label={playing ? '暂停' : '播放'}
          >
            {playing ? (
              <Pause size={16} />
            ) : (
              <Play size={16} style={{ marginLeft: 2 }} />
            )}
          </button>

          <div className="player-track-wrap">
            <div className="player-meta-row">
              <span className="player-meta-title">
                {recording.voiceTitle} · {recording.modelId}
              </span>
              <span className="player-meta-time">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
            <input
              type="range"
              className="player-range"
              min={0}
              max={duration || 0}
              step={0.05}
              value={Math.min(currentTime, duration || 0)}
              onChange={(e) => {
                const next = Number(e.target.value);
                if (audioRef.current) audioRef.current.currentTime = next;
                setCurrentTime(next);
              }}
              aria-label="播放进度"
            />
          </div>

          <button
            type="button"
            className="player-speed-btn"
            onClick={cycleSpeed}
            title="切换试听倍速"
          >
            {playbackRate}x
          </button>

          <button
            type="button"
            className="player-dl-btn"
            onClick={() => onDownload(recording)}
          >
            <Download size={14} />
            下载 .{recording.format}
          </button>
        </div>
      )}
    </>
  );
};
