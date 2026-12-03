import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { SpecimenRecording } from '../../types';
import { HistoryDrawer } from '../HistoryDrawer';

const recordings: SpecimenRecording[] = [
  {
    id: 'rec-1',
    plateNumber: '#01',
    label: '买马狼 #5',
    text: '第一条语音内容',
    modelId: 's3-pro-free',
    modelIsFree: true,
    voiceId: 'voice-1',
    voiceTitle: '买马狼',
    format: 'mp3',
    sizeBytes: 318600,
    durationHintMs: 5600,
    createdAt: Date.now(),
    blobUrl: 'blob:http://localhost:5173/rec-1',
    mimeType: 'audio/mpeg',
  },
  {
    id: 'rec-2',
    plateNumber: '#02',
    label: '齐静春 #4',
    text: '第二条语音内容',
    modelId: 's3-pro-free',
    modelIsFree: true,
    voiceId: 'voice-2',
    voiceTitle: '齐静春',
    format: 'mp3',
    sizeBytes: 368800,
    durationHintMs: 7500,
    createdAt: Date.now() - 1000,
    blobUrl: 'blob:http://localhost:5173/rec-2',
    mimeType: 'audio/mpeg',
  },
];

describe('HistoryDrawer playback behavior', () => {
  it('keeps the drawer open when playing an item and switches button to playing state', () => {
    const onClose = vi.fn();
    const onSelect = vi.fn();
    const onTogglePlay = vi.fn();

    const { rerender } = render(
      <HistoryDrawer
        open
        recordings={recordings}
        activeRecordingId="rec-1"
        isPlaying={false}
        onClose={onClose}
        onSelect={onSelect}
        onTogglePlay={onTogglePlay}
        onRename={vi.fn()}
        onDownload={vi.fn()}
        onDelete={vi.fn()}
        onClearAll={vi.fn()}
      />,
    );

    const playButtons = screen.getAllByRole('button', { name: '播放' });
    expect(playButtons).toHaveLength(2);

    // Click play on inactive item (#2): selects with autoPlay and keeps drawer open
    fireEvent.click(playButtons[1]);
    expect(onSelect).toHaveBeenCalledWith(recordings[1], true);
    expect(onClose).not.toHaveBeenCalled();

    // Re-render with item #2 active and playing
    rerender(
      <HistoryDrawer
        open
        recordings={recordings}
        activeRecordingId="rec-2"
        isPlaying
        onClose={onClose}
        onSelect={onSelect}
        onTogglePlay={onTogglePlay}
        onRename={vi.fn()}
        onDownload={vi.fn()}
        onDelete={vi.fn()}
        onClearAll={vi.fn()}
      />,
    );

    const pauseBtn = screen.getByRole('button', { name: '暂停播放' });
    expect(pauseBtn.className).toContain('is-playing');
    expect(pauseBtn.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getAllByRole('button', { name: '播放' })).toHaveLength(1);

    // Clicking the playing item's button toggles pause without closing drawer
    fireEvent.click(pauseBtn);
    expect(onTogglePlay).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();

    // Explicit close button still closes the drawer
    fireEvent.click(screen.getByRole('button', { name: '关闭记录' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('toggles playback when clicking play on an active paused recording without closing', () => {
    const onClose = vi.fn();
    const onSelect = vi.fn();
    const onTogglePlay = vi.fn();

    render(
      <HistoryDrawer
        open
        recordings={recordings}
        activeRecordingId="rec-1"
        isPlaying={false}
        onClose={onClose}
        onSelect={onSelect}
        onTogglePlay={onTogglePlay}
        onRename={vi.fn()}
        onDownload={vi.fn()}
        onDelete={vi.fn()}
        onClearAll={vi.fn()}
      />,
    );

    const playButtons = screen.getAllByRole('button', { name: '播放' });
    fireEvent.click(playButtons[0]);

    expect(onTogglePlay).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
});
