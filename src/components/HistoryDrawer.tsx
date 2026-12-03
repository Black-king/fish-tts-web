import React, { useEffect, useState } from 'react';
import { Check, Download, Pause, Pencil, Play, Trash2, X } from 'lucide-react';
import type { SpecimenRecording } from '../types';

interface HistoryDrawerProps {
  open: boolean;
  recordings: SpecimenRecording[];
  activeRecordingId: string | null;
  isPlaying?: boolean;
  onClose: () => void;
  onSelect: (rec: SpecimenRecording, autoPlay?: boolean) => void;
  onTogglePlay?: () => void;
  onRename: (id: string, label: string) => void;
  onDownload: (rec: SpecimenRecording) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

function formatKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  open,
  recordings,
  activeRecordingId,
  isPlaying = false,
  onClose,
  onSelect,
  onTogglePlay,
  onRename,
  onDownload,
  onDelete,
  onClearAll,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="drawer-sheet"
        onClick={(e) => e.stopPropagation()}
        aria-label="本次语音记录"
      >
        <div className="drawer-header">
          <h2 className="drawer-title">声音记录 ({recordings.length})</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {recordings.length > 0 && (
              <button
                type="button"
                className="mini-action-btn"
                onClick={onClearAll}
                title="清空本机保存的全部历史音频"
                style={{ color: '#b53820' }}
              >
                清空全部
              </button>
            )}
            <button
              type="button"
              className="icon-circle-btn"
              onClick={onClose}
              aria-label="关闭记录"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="drawer-body">
          {recordings.length === 0 ? (
            <div className="empty-hint">
              合成后的音频会自动保存在本机浏览器（最多保留最近 30 条），刷新不丢失
            </div>
          ) : (
            recordings.map((rec) => {
              const isActive = rec.id === activeRecordingId;
              const isItemPlaying = isActive && isPlaying;
              const isEditing = editingId === rec.id;

              return (
                <div
                  key={rec.id}
                  className={`history-card-clean ${isActive ? 'is-active' : ''} ${
                    isItemPlaying ? 'is-playing' : ''
                  }`}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    {isEditing ? (
                      <div style={{ display: 'flex', gap: 6, flex: 1 }}>
                        <input
                          type="text"
                          className="clean-input"
                          style={{ padding: '4px 8px', fontSize: 12.5 }}
                          value={draft}
                          autoFocus
                          onChange={(e) => setDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && draft.trim()) {
                              onRename(rec.id, draft.trim());
                              setEditingId(null);
                            }
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                        />
                        <button
                          type="button"
                          className="icon-circle-btn"
                          onClick={() => {
                            if (draft.trim()) onRename(rec.id, draft.trim());
                            setEditingId(null);
                          }}
                        >
                          <Check size={13} />
                        </button>
                      </div>
                    ) : (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          minWidth: 0,
                          cursor: 'pointer',
                        }}
                        onClick={() => onSelect(rec)}
                      >
                        <span style={{ fontWeight: 700, fontSize: 13.5 }}>
                          {rec.label}
                        </span>
                        <span className={rec.modelIsFree ? 'badge-free' : 'badge-paid'}>
                          {rec.modelId}
                        </span>
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        className={`icon-circle-btn history-play-btn ${
                          isItemPlaying ? 'is-playing' : ''
                        }`}
                        onClick={() => {
                          if (isActive && onTogglePlay) {
                            onTogglePlay();
                          } else {
                            onSelect(rec, true);
                          }
                        }}
                        title={
                          isItemPlaying
                            ? '暂停播放'
                            : isActive
                              ? '继续播放'
                              : '立即播放'
                        }
                        aria-label={isItemPlaying ? '暂停播放' : '播放'}
                        aria-pressed={isItemPlaying}
                      >
                        {isItemPlaying ? (
                          <Pause size={12} fill="currentColor" />
                        ) : (
                          <Play size={12} fill="currentColor" style={{ marginLeft: 1 }} />
                        )}
                      </button>
                      <button
                        type="button"
                        className="icon-circle-btn"
                        onClick={() => {
                          setEditingId(rec.id);
                          setDraft(rec.label);
                        }}
                        title="重命名"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        type="button"
                        className="icon-circle-btn"
                        onClick={() => onDownload(rec)}
                        title="下载"
                      >
                        <Download size={12} />
                      </button>
                      <button
                        type="button"
                        className="icon-circle-btn"
                        onClick={() => onDelete(rec.id)}
                        title="删除"
                        style={{ color: '#c4371c' }}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: 12.5,
                      color: '#36576c',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      cursor: 'pointer',
                    }}
                    onClick={() => onSelect(rec)}
                  >
                    {rec.text}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      gap: 10,
                      fontFamily: 'var(--font-mono)',
                      fontSize: 11,
                      color: '#688699',
                    }}
                  >
                    <span>{rec.voiceTitle}</span>
                    <span>
                      {rec.format.toUpperCase()} · {formatKb(rec.sizeBytes)}
                    </span>
                    <span>{(rec.durationHintMs / 1000).toFixed(1)}s</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};
