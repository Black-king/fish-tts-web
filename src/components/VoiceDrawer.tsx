import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Loader2,
  Mic,
  Play,
  Search,
  Square,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { getVoiceModelById, listVoiceModels } from '../lib/fishApi';
import type { VoiceModel } from '../types';

type DrawerTab = 'community' | 'mine' | 'favorites' | 'manual';

interface VoiceDrawerProps {
  open: boolean;
  apiKey: string;
  accountVerified: boolean;
  selectedVoice: VoiceModel | null;
  manualReferenceId: string;
  favorites: VoiceModel[];
  manualVoices?: VoiceModel[];
  onClose: () => void;
  onSelectVoice: (voice: VoiceModel | null) => void;
  onManualReferenceIdChange: (id: string) => void;
  onToggleFavorite: (voice: VoiceModel) => void;
  onSaveManualVoice?: (voice: VoiceModel) => void;
  onRemoveManualVoice?: (id: string) => void;
}

const LANG_STORAGE_KEY = 'fish_aquarium_voice_lang_v1';

const LANGS = [
  { id: 'zh', label: '中文' },
  { id: 'all', label: '全部' },
  { id: 'en', label: 'EN' },
  { id: 'ja', label: '日本語' },
];

function loadSavedLang(): string {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY) || 'zh';
  } catch {
    return 'zh';
  }
}

function resolveFishAssetUrl(path?: string): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `https://public-platform.r2.fish.audio/${path.replace(/^\/+/, '')}`;
}

function formatCount(n?: number): string {
  if (!n) return '0';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

export const VoiceDrawer: React.FC<VoiceDrawerProps> = ({
  open,
  apiKey,
  accountVerified,
  selectedVoice,
  manualReferenceId,
  favorites,
  manualVoices = [],
  onClose,
  onSelectVoice,
  onManualReferenceIdChange,
  onToggleFavorite,
  onSaveManualVoice,
  onRemoveManualVoice,
}) => {
  const [tab, setTab] = useState<DrawerTab>('community');
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState<string>(loadSavedLang);
  const [voices, setVoices] = useState<VoiceModel[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [manualInput, setManualInput] = useState(manualReferenceId);
  const [lookingUp, setLookingUp] = useState(false);
  const [manualHint, setManualHint] = useState<string | null>(null);

  const previewRef = useRef<HTMLAudioElement | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const stopPreview = () => {
    const prev = previewRef.current;
    previewRef.current = null;
    if (prev) {
      prev.onended = null;
      prev.onerror = null;
      prev.onpause = null;
      prev.pause();
      prev.removeAttribute('src');
      prev.load();
    }
    setPreviewId(null);
  };

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage error
    }
  }, [language]);

  useEffect(() => {
    setManualInput(manualReferenceId);
  }, [manualReferenceId]);

  useEffect(() => {
    if (!open) stopPreview();
    return () => stopPreview();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const fetchVoices = async (targetPage: number, append: boolean) => {
    if (!apiKey.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await listVoiceModels(apiKey, {
        self: tab === 'mine',
        title: query,
        language,
        pageNumber: targetPage,
        pageSize: 18,
      });
      setTotal(res.total);
      setPage(targetPage);
      setVoices((prev) => (append ? [...prev, ...res.items] : res.items));
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载音色失败');
      if (!append) setVoices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (
      open &&
      (tab === 'community' || tab === 'mine') &&
      (accountVerified || apiKey.trim())
    ) {
      void fetchVoices(1, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, tab, language, accountVerified]);

  if (!open) return null;

  const togglePreview = (voice: VoiceModel, e: React.MouseEvent) => {
    e.stopPropagation();
    const rawUrl = voice.samples?.find((s) => s.audio)?.audio;
    const url = resolveFishAssetUrl(rawUrl);
    if (!url) return;
    if (previewId === voice._id) {
      stopPreview();
      return;
    }
    stopPreview();
    const audio = new Audio(url);
    previewRef.current = audio;
    setPreviewId(voice._id);
    audio.onended = () => {
      if (previewRef.current === audio) {
        previewRef.current = null;
        setPreviewId(null);
      }
    };
    audio.onerror = () => {
      if (previewRef.current === audio) {
        previewRef.current = null;
        setPreviewId(null);
      }
    };
    void audio.play().catch(() => {
      if (previewRef.current === audio) {
        previewRef.current = null;
        setPreviewId(null);
      }
    });
  };

  const applyManualId = async () => {
    const trimmed = manualInput.trim();
    if (!trimmed) {
      onManualReferenceIdChange('');
      onSelectVoice(null);
      setManualHint(null);
      return;
    }
    const existingVoice =
      manualVoices.find((v) => v._id === trimmed) ??
      favorites.find((v) => v._id === trimmed);
    const fallbackVoice: VoiceModel = existingVoice ?? {
      _id: trimmed,
      title: `ID:${trimmed.slice(0, 8)}…`,
    };

    onManualReferenceIdChange(trimmed);
    setManualHint(null);
    if (!apiKey.trim()) {
      onSelectVoice(fallbackVoice);
      onSaveManualVoice?.(fallbackVoice);
      setManualHint('已装载并保存该 ID');
      return;
    }
    setLookingUp(true);
    try {
      const found = await getVoiceModelById(apiKey, trimmed);
      onSelectVoice(found);
      onSaveManualVoice?.(found);
      setManualHint(`已识别并保存：${found.title}`);
    } catch {
      onSelectVoice(fallbackVoice);
      onSaveManualVoice?.(fallbackVoice);
      setManualHint('已直接绑定并保存该 ID');
    } finally {
      setLookingUp(false);
    }
  };

  const activeId = selectedVoice?._id || manualReferenceId;
  const favSet = new Set(favorites.map((v) => v._id));
  const listToShow = tab === 'favorites' ? favorites : voices;

  const renderVoiceGrid = (items: VoiceModel[], isManualList = false) => (
    <div className="voice-gallery-grid">
      {items.map((voice) => {
        const isSelected = activeId === voice._id;
        const isFav = favSet.has(voice._id);
        const hasSample = Boolean(voice.samples?.some((s) => s.audio));
        const isPreviewing = previewId === voice._id;
        const coverUrl = resolveFishAssetUrl(voice.cover_image);

        return (
          <div
            key={voice._id}
            className={`voice-tile ${isSelected ? 'is-active' : ''}`}
            onClick={() => {
              onSelectVoice(voice);
              if (isManualList) {
                onManualReferenceIdChange(voice._id);
                setManualInput(voice._id);
              } else {
                onManualReferenceIdChange('');
              }
              onClose();
            }}
          >
            <div className="voice-tile-cover">
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt={voice.title}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div className="voice-tile-fallback">
                  <Mic size={24} />
                </div>
              )}
              <div className="voice-tile-vignette" />

              {isSelected && (
                <span className="voice-tile-active-tag">
                  <Check size={11} /> 使用中
                </span>
              )}

              <button
                type="button"
                className={`voice-tile-star ${isFav ? 'is-fav' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(voice);
                }}
                title={isFav ? '取消收藏' : '收藏'}
                aria-label={isFav ? '取消收藏' : '收藏'}
              >
                <Star size={13} fill={isFav ? 'currentColor' : 'none'} />
              </button>

              {isManualList && onRemoveManualVoice && (
                <button
                  type="button"
                  className="voice-tile-remove"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (previewId === voice._id) stopPreview();
                    onRemoveManualVoice(voice._id);
                  }}
                  title="从手动列表中移除"
                  aria-label="移除手动音色"
                >
                  <Trash2 size={12} />
                </button>
              )}

              {hasSample && (
                <button
                  type="button"
                  className={`voice-tile-play ${isPreviewing ? 'is-playing' : ''}`}
                  onClick={(e) => togglePreview(voice, e)}
                  title={isPreviewing ? '停止试听' : '试听原声'}
                  aria-label={isPreviewing ? '停止试听' : '试听原声'}
                >
                  {isPreviewing ? (
                    <Square size={11} fill="currentColor" />
                  ) : (
                    <Play size={12} fill="currentColor" style={{ marginLeft: 1 }} />
                  )}
                </button>
              )}
            </div>

            <div className="voice-tile-footer">
              <div
                className="voice-tile-title"
                title={isManualList ? `${voice.title} (${voice._id})` : voice.title}
              >
                {voice.title}
              </div>
              <div className="voice-tile-meta">
                <span title={voice._id}>
                  {voice.languages?.[0] ??
                    (isManualList ? voice._id.slice(0, 8) : 'multi')}
                </span>
                {typeof voice.task_count === 'number' && (
                  <span>{formatCount(voice.task_count)}</span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="drawer-sheet voice-gallery-drawer"
        onClick={(e) => e.stopPropagation()}
        aria-label="参考音色画廊"
      >
        <div className="drawer-header">
          <h2 className="drawer-title">参考音色画廊</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {activeId && (
              <button
                type="button"
                className="mini-action-btn"
                onClick={() => {
                  onSelectVoice(null);
                  onManualReferenceIdChange('');
                  setManualInput('');
                }}
              >
                恢复默认人声
              </button>
            )}
            <button
              type="button"
              className="icon-circle-btn"
              onClick={onClose}
              aria-label="关闭音色库"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="drawer-body">
          <div className="seg-bar">
            {(
              [
                ['community', '社区精选'],
                ['mine', '我的'],
                ['favorites', `收藏 ${favorites.length}`],
                [
                  'manual',
                  manualVoices.length > 0 ? `手动 ID ${manualVoices.length}` : '手动 ID',
                ],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`seg-item ${tab === id ? 'is-active' : ''}`}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          {(tab === 'community' || tab === 'mine') && (
            <>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type="text"
                  className="clean-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void fetchVoices(1, false);
                  }}
                  placeholder="搜索音色名，如 旁白 / 赛马娘 / 播客…"
                />
                <button
                  type="button"
                  className="solid-btn"
                  disabled={!apiKey.trim() || loading}
                  onClick={() => void fetchVoices(1, false)}
                >
                  <Search size={14} />
                </button>
              </div>

              {tab === 'community' && (
                <div style={{ display: 'flex', gap: 6 }}>
                  {LANGS.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      className={`soft-chip ${language === l.id ? 'is-active' : ''}`}
                      onClick={() => setLanguage(l.id)}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'manual' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type="text"
                  className="clean-input mono"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void applyManualId();
                  }}
                  placeholder="粘贴 32 位 reference_id…"
                />
                <button
                  type="button"
                  className="solid-btn mint"
                  disabled={lookingUp}
                  onClick={() => void applyManualId()}
                >
                  {lookingUp ? (
                    <Loader2 size={14} className="spin" />
                  ) : (
                    <Check size={14} />
                  )}
                  应用
                </button>
              </div>
              {manualHint && (
                <div style={{ fontSize: 12, color: '#0f8a75', fontWeight: 600 }}>
                  {manualHint}
                </div>
              )}

              {manualVoices.length > 0 ? (
                <>
                  <div className="manual-section-header">
                    <span>已保存的手动音色 ({manualVoices.length})</span>
                  </div>
                  {renderVoiceGrid(manualVoices, true)}
                </>
              ) : (
                <div className="empty-hint">
                  应用过的手动 ID 会自动保存在这里，切换其他音色也不丢失
                </div>
              )}
            </div>
          ) : loading && listToShow.length === 0 ? (
            <div className="empty-hint">
              <Loader2 size={18} className="spin" />
            </div>
          ) : error && tab !== 'favorites' ? (
            <div className="empty-hint" style={{ color: '#c4371c' }}>
              {error}
            </div>
          ) : listToShow.length === 0 ? (
            <div className="empty-hint">
              {tab === 'favorites'
                ? '暂无收藏音色，点右上角星标即可收藏'
                : !apiKey.trim()
                  ? '请先点击右上角「连接 Key」'
                  : '暂无匹配音色'}
            </div>
          ) : (
            <>
              {renderVoiceGrid(listToShow, false)}

              {(tab === 'community' || tab === 'mine') && voices.length < total && (
                <button
                  type="button"
                  className="mini-action-btn"
                  style={{ alignSelf: 'center', marginTop: 6, padding: '7px 14px' }}
                  disabled={loading}
                  onClick={() => void fetchVoices(page + 1, true)}
                >
                  {loading ? '加载中…' : `加载更多 (${voices.length}/${total})`}
                </button>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
};
