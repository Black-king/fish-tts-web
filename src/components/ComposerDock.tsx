import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Dices,
  Eraser,
  Loader2,
  Maximize2,
  Minimize2,
  Plus,
  SlidersHorizontal,
  Square,
  Waves,
} from 'lucide-react';
import { estimateUtf8BytesAndCost } from '../lib/models';
import {
  ALL_EMOTION_TAGS,
  DRIFT_BOTTLE_SCRIPTS,
  EMOTION_TAGS,
  TAG_CATEGORIES,
  insertTagAtCursor,
  tokenizeScriptText,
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
  const highlightRef = useRef<HTMLDivElement | null>(null);
  const editorWrapRef = useRef<HTMLDivElement | null>(null);
  const knobsAnchorRef = useRef<HTMLDivElement | null>(null);
  const tagsAnchorRef = useRef<HTMLDivElement | null>(null);
  const [knobsOpen, setKnobsOpen] = useState(false);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [bottleIdx, setBottleIdx] = useState(1);

  const estimate = estimateUtf8BytesAndCost(text, selectedModel);
  const highlightedSegments = useMemo(() => tokenizeScriptText(text), [text]);

  const syncMirrorGeometry = () => {
    const el = textareaRef.current;
    const mirror = highlightRef.current;
    if (!el || !mirror) return;
    const scrollbarWidth = Math.max(0, el.offsetWidth - el.clientWidth);
    mirror.style.width =
      scrollbarWidth > 0 ? `calc(100% - ${scrollbarWidth}px)` : '100%';
    mirror.style.height = `${el.clientHeight}px`;
    mirror.scrollTop = el.scrollTop;
    mirror.scrollLeft = el.scrollLeft;
  };

  // Auto-grow textarea & lock highlight mirror to exact textarea clientWidth/clientHeight
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    const vh = window.innerHeight || 800;
    const minH = expanded ? Math.max(306, Math.round(vh * 0.48) + 46) : 122;
    const maxH = expanded
      ? Math.max(minH, Math.round(vh * 0.62) + 46)
      : Math.max(minH, Math.round(vh * 0.32) + 46);

    el.style.height = 'auto';
    const nextH = Math.min(maxH, Math.max(minH, el.scrollHeight));
    el.style.height = `${nextH}px`;
    syncMirrorGeometry();
  }, [text, expanded]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      syncMirrorGeometry();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        knobsAnchorRef.current &&
        !knobsAnchorRef.current.contains(e.target as Node)
      ) {
        setKnobsOpen(false);
      }
      const target = e.target as Node;
      if (
        tagsAnchorRef.current &&
        !tagsAnchorRef.current.contains(target) &&
        !(editorWrapRef.current && editorWrapRef.current.contains(target))
      ) {
        setTagsOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (tagsOpen) setTagsOpen(false);
        else if (knobsOpen) setKnobsOpen(false);
        else if (expanded) onExpandedChange(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [knobsOpen, tagsOpen, expanded, onExpandedChange]);

  const applyUndoableEdit = (
    replaceStart: number,
    replaceEnd: number,
    replacement: string,
    expectedText: string,
    nextSelStart: number,
    nextSelEnd: number,
  ) => {
    const el = textareaRef.current;
    if (!el) {
      onTextChange(expectedText);
      onTypingPulse();
      return;
    }

    const savedScrollTop = el.scrollTop;
    let appliedViaNativeUndo = false;

    try {
      el.focus({ preventScroll: true });
      el.setSelectionRange(replaceStart, replaceEnd);
      if (typeof document.execCommand === 'function') {
        const ok =
          replacement === ''
            ? document.execCommand('delete', false)
            : document.execCommand('insertText', false, replacement);
        if (ok && el.value === expectedText) {
          appliedViaNativeUndo = true;
        }
      }
    } catch {
      appliedViaNativeUndo = false;
    }

    if (!appliedViaNativeUndo) {
      onTextChange(expectedText);
      onTypingPulse();
    }

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus({ preventScroll: true });
        textareaRef.current.setSelectionRange(nextSelStart, nextSelEnd);
        textareaRef.current.scrollTop = savedScrollTop;
        syncMirrorGeometry();
      }
    });
  };

  const handleInsertTag = (tag: EmotionTagItem) => {
    const el = textareaRef.current;
    const start = el ? el.selectionStart : text.length;
    const end = el ? el.selectionEnd : text.length;

    const res = insertTagAtCursor(text, start, end, tag);
    if (tag.kind === 'wrap' && tag.wrapOpen && tag.wrapClose) {
      const inner = text.slice(start, end) || tag.placeholder || '悄悄告诉你';
      applyUndoableEdit(
        start,
        end,
        `${tag.wrapOpen}${inner}${tag.wrapClose}`,
        res.nextText,
        res.nextCursorStart,
        res.nextCursorEnd,
      );
      return;
    }

    applyUndoableEdit(
      start,
      start,
      tag.token,
      res.nextText,
      res.nextCursorStart,
      res.nextCursorEnd,
    );
  };

  const handleClearText = () => {
    applyUndoableEdit(0, text.length, '', '', 0, 0);
  };

  const handleRandomScript = () => {
    let idx = bottleIdx % DRIFT_BOTTLE_SCRIPTS.length;
    if (DRIFT_BOTTLE_SCRIPTS[idx].text === text) {
      idx = (idx + 1) % DRIFT_BOTTLE_SCRIPTS.length;
    }
    setBottleIdx((idx + 1) % DRIFT_BOTTLE_SCRIPTS.length);
    const nextScript = DRIFT_BOTTLE_SCRIPTS[idx].text;
    applyUndoableEdit(
      0,
      text.length,
      nextScript,
      nextScript,
      nextScript.length,
      nextScript.length,
    );
  };

  return (
    <div className={`composer-dock ${expanded ? 'is-expanded' : ''}`}>
      {/* Top slim bar: direct 1-click emotion strip + tag library + expand/clear utility */}
      <div className="composer-top-strip">
        <div className="emotion-strip" role="toolbar" aria-label="快捷情绪标签">
          {EMOTION_TAGS.map((tag) => (
            <button
              key={tag.id}
              type="button"
              className={`emotion-pill is-${tag.category}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleInsertTag(tag)}
              title={`${tag.hint} · 插入 ${tag.kind === 'wrap' ? `${tag.wrapOpen}...${tag.wrapClose}` : tag.token.trim()}`}
            >
              <span className={`emotion-dot is-${tag.category}`} aria-hidden="true" />
              {tag.label}
            </button>
          ))}
        </div>

        <div className="composer-top-actions">
          <div className="popover-anchor" ref={tagsAnchorRef}>
            <button
              type="button"
              className={`emotion-pill emotion-more-btn ${tagsOpen ? 'is-active' : ''}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setTagsOpen((prev) => !prev);
                setKnobsOpen(false);
              }}
              title="展开全部拟声、情绪、停顿与局部包裹标签"
              aria-expanded={tagsOpen}
              aria-label="更多拟声与情绪标签"
            >
              <Plus size={12} />
              更多
            </button>

            {tagsOpen && (
              <div
                className="popover-panel tag-library-popover"
                role="dialog"
                aria-label="情绪与拟声标签库"
              >
                <div className="popover-head">
                  <div>
                    <div className="popover-title">拟声与情绪标签库</div>
                    <div className="tag-library-sub">
                      点击插入光标处 · 也可直接手写任意 [自然语言]
                    </div>
                  </div>
                  <button
                    type="button"
                    className="mini-action-btn"
                    onClick={() => setTagsOpen(false)}
                    aria-label="关闭标签库"
                  >
                    完成
                  </button>
                </div>

                <div className="tag-library-groups">
                  {TAG_CATEGORIES.map((cat) => {
                    const items = ALL_EMOTION_TAGS.filter(
                      (item) => item.category === cat.id,
                    );
                    return (
                      <div key={cat.id} className="tag-library-group">
                        <div className="tag-library-group-head">
                          <span
                            className={`emotion-dot is-${cat.id}`}
                            aria-hidden="true"
                          />
                          <span className="tag-library-group-title">
                            {cat.label}
                          </span>
                          <span className="tag-library-group-desc">
                            {cat.description}
                          </span>
                        </div>
                        <div className="tag-library-grid">
                          {items.map((tag) => {
                            const codeLabel =
                              tag.kind === 'wrap'
                                ? `${tag.wrapOpen}`
                                : tag.token.trim();
                            return (
                              <button
                                key={tag.id}
                                type="button"
                                className={`tag-library-chip is-${tag.category}`}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => handleInsertTag(tag)}
                                title={`${tag.hint} · 插入 ${tag.kind === 'wrap' ? `${tag.wrapOpen}...${tag.wrapClose}` : tag.token.trim()}`}
                              >
                                <span className="tag-chip-label">{tag.label}</span>
                                <span className="tag-chip-code">{codeLabel}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {text && (
            <button
              type="button"
              className="dock-mini-icon"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleClearText}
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

      <div className="composer-editor-wrap" ref={editorWrapRef}>
        <div
          ref={highlightRef}
          className="composer-highlight-layer"
          aria-hidden="true"
        >
          {highlightedSegments.map((seg, i) =>
            seg.kind === 'text' ? (
              <React.Fragment key={i}>{seg.text}</React.Fragment>
            ) : (
              <span key={i} className={`script-tok tok-${seg.kind}`}>
                {seg.text}
              </span>
            ),
          )}
          {text.endsWith('\n') ? '\u200b' : null}
        </div>

        <textarea
          ref={textareaRef}
          className="composer-textarea"
          value={text}
          spellCheck={false}
          onScroll={() => syncMirrorGeometry()}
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
          placeholder="写下或粘贴想转换的文案… 点上方标签可直接在光标处插入"
          aria-label="需要转换的文本内容"
        />
      </div>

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
