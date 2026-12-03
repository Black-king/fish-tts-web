import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Dices,
  Eraser,
  Loader2,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Square,
  Waves,
} from 'lucide-react';
import { estimateUtf8BytesAndCost } from '../lib/models';
import {
  DRIFT_BOTTLE_SCRIPTS,
  EMOTION_TAGS,
  insertTagAtCursor,
  type EmotionTagItem,
} from '../lib/promptsAndTags';
import type { AudioFormat, Mp3Bitrate } from '../types';

interface ComposerDockProps {
  text: string;
  selectedModel: string;
  format: AudioFormat;
  mp3Bitrate: Mp3Bitrate;
  speed: number;
  volume: number;
  temperature: number;
  normalizeLoudness: boolean;
  autoPlayAfterSynth: boolean;
  synthesizing: boolean;
  canSynthesize: boolean;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onTextChange: (next: string) => void;
  onTypingPulse: () => void;
  onFormatChange: (fmt: AudioFormat) => void;
  onMp3BitrateChange: (br: Mp3Bitrate) => void;
  onSpeedChange: (speed: number) => void;
  onVolumeChange: (volume: number) => void;
  onTemperatureChange: (temp: number) => void;
  onNormalizeLoudnessChange: (norm: boolean) => void;
  onAutoPlayAfterSynthChange: (autoPlay: boolean) => void;
  onSynthesize: () => void;
  onCancelSynthesize: () => void;
}

export const ComposerDock: React.FC<ComposerDockProps> = ({
  text,
  selectedModel,
  format,
  mp3Bitrate,
  speed,
  volume,
  temperature,
  normalizeLoudness,
  autoPlayAfterSynth,
  synthesizing,
  canSynthesize,
  expanded,
  onExpandedChange,
  onTextChange,
  onTypingPulse,
  onFormatChange,
  onMp3BitrateChange,
  onSpeedChange,
  onVolumeChange,
  onTemperatureChange,
  onNormalizeLoudnessChange,
  onAutoPlayAfterSynthChange,
  onSynthesize,
  onCancelSynthesize,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const knobsAnchorRef = useRef<HTMLDivElement | null>(null);
  const [knobsOpen, setKnobsOpen] = useState(false);
  const [bottleIdx, setBottleIdx] = useState(1);

  const estimate = estimateUtf8BytesAndCost(text, selectedModel);

  // Auto-grow textarea smoothly with text content up to comfortable viewport cap
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    const vh = window.innerHeight || 800;
    const minH = expanded ? Math.max(260, Math.round(vh * 0.48)) : 84;
    const maxH = expanded ? Math.round(vh * 0.62) : Math.round(vh * 0.38);

    el.style.height = 'auto';
    const nextH = Math.min(maxH, Math.max(minH, el.scrollHeight));
    el.style.height = `${nextH}px`;
  }, [text, expanded]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        knobsAnchorRef.current &&
        !knobsAnchorRef.current.contains(e.target as Node)
      ) {
        setKnobsOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (knobsOpen) setKnobsOpen(false);
        else if (expanded) onExpandedChange(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [knobsOpen, expanded, onExpandedChange]);

  const handleInsertTag = (tag: EmotionTagItem) => {
    const el = textareaRef.current;
    const start = el ? el.selectionStart : text.length;
    const end = el ? el.selectionEnd : text.length;
    const savedScrollTop = el ? el.scrollTop : 0;

    const res = insertTagAtCursor(text, start, end, tag);
    onTextChange(res.nextText);
    onTypingPulse();

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus({ preventScroll: true });
        textareaRef.current.setSelectionRange(
          res.nextCursorStart,
          res.nextCursorEnd,
        );
        textareaRef.current.scrollTop = savedScrollTop;
      }
    });
  };

  const handleRandomScript = () => {
    let idx = bottleIdx % DRIFT_BOTTLE_SCRIPTS.length;
    if (DRIFT_BOTTLE_SCRIPTS[idx].text === text) {
      idx = (idx + 1) % DRIFT_BOTTLE_SCRIPTS.length;
    }
    setBottleIdx((idx + 1) % DRIFT_BOTTLE_SCRIPTS.length);
    onTextChange(DRIFT_BOTTLE_SCRIPTS[idx].text);
    onTypingPulse();
    textareaRef.current?.focus();
  };

  return (
    <div className={`composer-dock ${expanded ? 'is-expanded' : ''}`}>
      {/* Top slim bar: direct 1-click emotion strip + expand/clear utility */}
      <div className="composer-top-strip">
        <div className="emotion-strip" role="toolbar" aria-label="快捷情绪标签">
          {EMOTION_TAGS.map((tag) => (
            <button
              key={tag.id}
              type="button"
              className="emotion-pill"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleInsertTag(tag)}
              title={`${tag.hint} · 插入 ${tag.kind === 'wrap' ? '<whisper>...</whisper>' : tag.token.trim()}`}
            >
              {tag.label}
            </button>
          ))}
        </div>

        <div className="composer-top-actions">
          {text && (
            <button
              type="button"
              className="dock-mini-icon"
              onClick={() => {
                onTextChange('');
                textareaRef.current?.focus();
              }}
              title="清空文案"
              aria-label="清空文案"
            >
              <Eraser size={13} />
            </button>
          )}
          <button
            type="button"
            className={`dock-mini-icon ${expanded ? 'is-active' : ''}`}
            onClick={() => onExpandedChange(!expanded)}
            title={expanded ? '收起大稿纸 (Esc)' : '展开大稿纸，方便编辑长文案'}
            aria-label={expanded ? '收起大稿纸' : '展开大稿纸'}
          >
            {expanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
        </div>
      </div>

      <textarea
        ref={textareaRef}
        className="composer-textarea"
        value={text}
        onChange={(e) => {
          onTextChange(e.target.value);
          onTypingPulse();
        }}
        onKeyDown={(e) => {
          if (
            (e.ctrlKey || e.metaKey) &&
            e.key === 'Enter' &&
            canSynthesize &&
            !synthesizing
          ) {
            e.preventDefault();
            onSynthesize();
          }
        }}
        placeholder="写下或粘贴想转换的文案… 点上方情绪标签可直接在光标处插入"
        aria-label="需要转换的文本内容"
      />

      <div className="composer-footer">
        <div className="composer-tools-left">
          <button
            type="button"
            className="soft-chip"
            onClick={handleRandomScript}
            title="随机换一条试音文案"
          >
            <Dices size={13} />
            试音文案
          </button>

          {/* Compact Acoustic Knobs Popover */}
          <div className="popover-anchor" ref={knobsAnchorRef}>
            <button
              type="button"
              className={`soft-chip ${knobsOpen ? 'is-active' : ''}`}
              onClick={() => setKnobsOpen((prev) => !prev)}
              title="调节格式、语速与音量"
            >
              <SlidersHorizontal size={12} />
              {format.toUpperCase()} · {speed.toFixed(1)}x
            </button>

            {knobsOpen && (
              <div
                className="popover-panel from-bottom"
                role="dialog"
                aria-label="音频参数"
              >
                <div className="popover-head">
                  <span className="popover-title">音频参数</span>
                  <button
                    type="button"
                    className="mini-action-btn"
                    onClick={() => setKnobsOpen(false)}
                    aria-label="关闭音频参数"
                  >
                    完成
                  </button>
                </div>
                <div className="knobs-compact-grid">
                  <div className="knob-row">
                    <div className="knob-row-head">
                      <span>格式</span>
                      <code>{format.toUpperCase()}</code>
                    </div>
                    <div className="seg-bar">
                      {(['mp3', 'wav', 'opus'] as const).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          className={`seg-item ${format === fmt ? 'is-active' : ''}`}
                          onClick={() => onFormatChange(fmt)}
                        >
                          {fmt.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  {format === 'mp3' && (
                    <div className="knob-row">
                      <div className="knob-row-head">
                        <span>MP3 码率</span>
                        <code>{mp3Bitrate} kbps</code>
                      </div>
                      <div className="seg-bar">
                        {([64, 128, 192] as const).map((br) => (
                          <button
                            key={br}
                            type="button"
                            className={`seg-item ${mp3Bitrate === br ? 'is-active' : ''}`}
                            onClick={() => onMp3BitrateChange(br)}
                          >
                            {br}k
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="knob-row">
                    <div className="knob-row-head">
                      <span>语速</span>
                      <code>{speed.toFixed(2)}x</code>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={2.0}
                      step={0.05}
                      value={speed}
                      onChange={(e) => onSpeedChange(Number(e.target.value))}
                      style={{ accentColor: '#128c88' }}
                    />
                  </div>

                  <div className="knob-row">
                    <div className="knob-row-head">
                      <span>音量增益</span>
                      <code>{volume > 0 ? `+${volume}` : volume} dB</code>
                    </div>
                    <input
                      type="range"
                      min={-15}
                      max={15}
                      step={1}
                      value={volume}
                      onChange={(e) => onVolumeChange(Number(e.target.value))}
                      style={{ accentColor: '#128c88' }}
                    />
                  </div>

                  <div className="knob-row">
                    <div className="knob-row-head">
                      <span>随机度 Temperature</span>
                      <code>{temperature.toFixed(2)}</code>
                    </div>
                    <input
                      type="range"
                      min={0.1}
                      max={1.0}
                      step={0.05}
                      value={temperature}
                      onChange={(e) => onTemperatureChange(Number(e.target.value))}
                      style={{ accentColor: '#128c88' }}
                    />
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 7,
                      paddingTop: 4,
                      borderTop: '1px solid rgba(13,43,62,0.08)',
                    }}
                  >
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 7,
                        fontSize: 12.5,
                        color: '#36576c',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={normalizeLoudness}
                        onChange={(e) =>
                          onNormalizeLoudnessChange(e.target.checked)
                        }
                        style={{ accentColor: '#0f8a75' }}
                      />
                      自动响度归一化
                    </label>

                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 7,
                        fontSize: 12.5,
                        color: '#36576c',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={autoPlayAfterSynth}
                        onChange={(e) =>
                          onAutoPlayAfterSynthChange(e.target.checked)
                        }
                        style={{ accentColor: '#0f8a75' }}
                      />
                      合成完成后自动播放（非输入时空格键播控）
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="composer-tools-right">
          <span
            className="cost-micro"
            title={`UTF-8 字节：${estimate.utf8Bytes} B`}
          >
            <span>{estimate.charCount} 字</span>
            <span className={estimate.isFree ? 'badge-free' : 'badge-paid'}>
              {estimate.isFree ? 'FREE' : estimate.formattedCost}
            </span>
          </span>

          {synthesizing ? (
            <button
              type="button"
              className="synth-cta is-busy"
              onClick={onCancelSynthesize}
            >
              <Loader2 size={15} className="spin" />
              合成中
              <Square size={11} fill="currentColor" />
            </button>
          ) : (
            <button
              type="button"
              className="synth-cta"
              disabled={!canSynthesize}
              onClick={onSynthesize}
              title="Ctrl / ⌘ + Enter 快速合成"
            >
              <Waves size={15} />
              合成发声
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
