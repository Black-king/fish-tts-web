import React from 'react';
import { Loader2, Mic, Pause, Play, Sparkles } from 'lucide-react';
import { isModelFreeById } from '../lib/models';
import type { SpecimenRecording, VoiceModel } from '../types';

interface VoiceMedallionProps {
  selectedVoice: VoiceModel | null;
  manualReferenceId: string;
  selectedModel: string;
  activeRecording: SpecimenRecording | null;
  isPlaying: boolean;
  synthesizing: boolean;
  hidden: boolean;
  orbRef: React.RefObject<HTMLButtonElement | null>;
  onTogglePlay: () => void;
  onOpenVoiceDrawer: () => void;
}

function resolveCoverUrl(path?: string): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `https://public-platform.r2.fish.audio/${path.replace(/^\/+/, '')}`;
}

export const VoiceMedallion: React.FC<VoiceMedallionProps> = ({
  selectedVoice,
  manualReferenceId,
  selectedModel,
  activeRecording,
  isPlaying,
  synthesizing,
  hidden,
  orbRef,
  onTogglePlay,
  onOpenVoiceDrawer,
}) => {
  const coverUrl = resolveCoverUrl(selectedVoice?.cover_image);
  const voiceName = selectedVoice?.title
    ? selectedVoice.title
    : manualReferenceId.trim()
      ? `ID:${manualReferenceId.trim().slice(0, 8)}…`
      : '听见文字的回响';

  const hasRecording = Boolean(activeRecording);
  const isFree = isModelFreeById(selectedModel);

  const handleOrbClick = () => {
    if (synthesizing) return;
    if (hasRecording) {
      onTogglePlay();
    } else {
      onOpenVoiceDrawer();
    }
  };

  return (
    <div
      className={`voice-medallion-stage ${hidden ? 'is-hidden' : ''} ${
        isPlaying ? 'is-playing' : ''
      } ${synthesizing ? 'is-synthesizing' : ''}`}
    >
      <button
        ref={orbRef}
        type="button"
        className="medallion-orb"
        onClick={handleOrbClick}
        title={
          synthesizing
            ? '正在合成声波…'
            : hasRecording
              ? isPlaying
                ? '点击暂停播放'
                : '点击播放当前语音'
              : '点击挑选参考音色'
        }
        aria-label={
          hasRecording
            ? isPlaying
              ? '暂停当前语音'
              : '播放当前语音'
            : '挑选参考音色'
        }
      >
        <span className="medallion-glass-rim" />
        <span className="medallion-inner">
          {coverUrl ? (
            <img src={coverUrl} alt={voiceName} className="medallion-portrait" />
          ) : (
            <span className="medallion-default-art">
              <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
                <path
                  d="M9 24C14 15.5 23.5 13 33.5 19.5C35.5 20.8 36.8 22.3 37.5 24C36.8 25.7 35.5 27.2 33.5 28.5C23.5 35 14 32.5 9 24Z"
                  fill="rgba(255,255,255,0.92)"
                />
                <path d="M9 24L2 17.5V30.5L9 24Z" fill="#5ce1d6" />
                <circle cx="29" cy="22.8" r="2" fill="#0d2b3e" />
              </svg>
            </span>
          )}

          <span
            className={`medallion-action-veil ${synthesizing ? 'is-visible' : ''}`}
          >
            {synthesizing ? (
              <Loader2 size={26} className="spin" color="#ffffff" />
            ) : hasRecording ? (
              isPlaying ? (
                <Pause size={26} color="#ffffff" />
              ) : (
                <Play size={26} color="#ffffff" style={{ marginLeft: 3 }} />
              )
            ) : (
              <Mic size={24} color="#ffffff" />
            )}
          </span>
        </span>
      </button>

      <div className="medallion-caption">
        <h1 className="medallion-title">
          {synthesizing ? '正在汇聚声波…' : voiceName}
        </h1>

        <div className="medallion-meta-row">
          <button
            type="button"
            className="medallion-chip"
            onClick={onOpenVoiceDrawer}
          >
            <Sparkles size={11} />
            {selectedVoice || manualReferenceId ? '更换音色' : '挑选音色'}
          </button>
          <span className="medallion-sep">·</span>
          <span className="medallion-status-text">
            {isPlaying
              ? '声场共振中'
              : hasRecording
                ? '点击水珠播放'
                : `${selectedModel} ${isFree ? '免费可用' : ''}`}
          </span>
        </div>
      </div>
    </div>
  );
};
