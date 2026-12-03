import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SpecimenRecording } from '../../types';
import { FloatingPlayer } from '../FloatingPlayer';

const sampleRecording: SpecimenRecording = {
  id: 'rec-1',
  plateNumber: '#01',
  label: '高高3.0 #1',
  text: '你好，海洋声场',
  modelId: 's3-pro-free',
  modelIsFree: true,
  voiceId: 'voice-123',
  voiceTitle: '高高3.0',
  format: 'mp3',
  sizeBytes: 42000,
  durationHintMs: 1800,
  createdAt: Date.now(),
  blobUrl: 'blob:http://localhost:5173/mock-audio-1',
  mimeType: 'audio/mpeg',
};

describe('FloatingPlayer', () => {
  let playMock: ReturnType<typeof vi.fn>;
  let pauseMock: ReturnType<typeof vi.fn>;
  let loadMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    playMock = vi.fn().mockResolvedValue(undefined);
    pauseMock = vi.fn();
    loadMock = vi.fn();

    Object.defineProperty(HTMLMediaElement.prototype, 'play', {
      configurable: true,
      value: playMock,
    });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
      configurable: true,
      value: pauseMock,
    });
    Object.defineProperty(HTMLMediaElement.prototype, 'load', {
      configurable: true,
      value: loadMock,
    });
  });

  it('starts playback, toggles to pause, and surfaces errors when play rejects', async () => {
    const onPlayingChange = vi.fn();
    const onPlaybackError = vi.fn();

    const { container } = render(
      <FloatingPlayer
        recording={sampleRecording}
        playTrigger={0}
        onDownload={vi.fn()}
        onAnalyserReady={vi.fn()}
        onPlayingChange={onPlayingChange}
        onPlaybackError={onPlaybackError}
      />,
    );

    const audio = container.querySelector('audio') as HTMLAudioElement;
    expect(audio).toBeTruthy();

    // Clicking Play invokes audio.play() and flips aria-label to 暂停
    const playBtn = screen.getByRole('button', { name: '播放' });
    fireEvent.click(playBtn);

    await waitFor(() => {
      expect(playMock).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('button', { name: '暂停' })).toBeTruthy();
    });
    expect(onPlayingChange).toHaveBeenLastCalledWith(true);

    // Simulate active playback state and click Pause
    Object.defineProperty(audio, 'paused', { configurable: true, value: false });
    fireEvent.click(screen.getByRole('button', { name: '暂停' }));

    expect(pauseMock).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: '播放' })).toBeTruthy();
    expect(onPlayingChange).toHaveBeenLastCalledWith(false);

    // Simulate play() rejection — must report error instead of failing silently
    Object.defineProperty(audio, 'paused', { configurable: true, value: true });
    playMock.mockRejectedValueOnce(new Error('NotAllowedError'));
    fireEvent.click(screen.getByRole('button', { name: '播放' }));

    await waitFor(() => {
      expect(onPlaybackError).toHaveBeenCalledWith(expect.stringContaining('NotAllowedError'));
    });
  });

  it('auto-plays when playTrigger increments (e.g., from HistoryDrawer)', async () => {
    const { rerender } = render(
      <FloatingPlayer
        recording={sampleRecording}
        playTrigger={0}
        onDownload={vi.fn()}
        onAnalyserReady={vi.fn()}
        onPlayingChange={vi.fn()}
      />,
    );

    expect(playMock).not.toHaveBeenCalled();

    rerender(
      <FloatingPlayer
        recording={sampleRecording}
        playTrigger={1}
        onDownload={vi.fn()}
        onAnalyserReady={vi.fn()}
        onPlayingChange={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(playMock).toHaveBeenCalledTimes(1);
    });
  });
});
