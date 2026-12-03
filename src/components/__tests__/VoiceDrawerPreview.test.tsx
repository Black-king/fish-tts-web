import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { VoiceModel } from '../../types';
import { VoiceDrawer } from '../VoiceDrawer';

const mockFavorites: VoiceModel[] = [
  {
    _id: 'voice-1',
    title: '音色一',
    samples: [{ audio: 'https://example.com/1.mp3' }],
  },
  {
    _id: 'voice-2',
    title: '音色二',
    samples: [{ audio: 'https://example.com/2.mp3' }],
  },
];

describe('VoiceDrawer sample preview switching', () => {
  const createdAudios: Array<{
    src: string;
    onended: (() => void) | null;
    onerror: (() => void) | null;
    onpause: (() => void) | null;
    pause: ReturnType<typeof vi.fn>;
    play: ReturnType<typeof vi.fn>;
    load: ReturnType<typeof vi.fn>;
    removeAttribute: ReturnType<typeof vi.fn>;
  }> = [];

  beforeEach(() => {
    createdAudios.length = 0;
    const FakeAudio = vi.fn().mockImplementation((src: string) => {
      const inst = {
        src,
        onended: null as (() => void) | null,
        onerror: null as (() => void) | null,
        onpause: null as (() => void) | null,
        pause: vi.fn(),
        play: vi.fn().mockResolvedValue(undefined),
        load: vi.fn(),
        removeAttribute: vi.fn(),
      };
      createdAudios.push(inst);
      return inst;
    });
    vi.stubGlobal('Audio', FakeAudio);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('keeps second voice button in playing state even if first audio errors after stop', () => {
    render(
      <VoiceDrawer
        open
        apiKey=""
        accountVerified={false}
        selectedVoice={null}
        manualReferenceId=""
        favorites={mockFavorites}
        onClose={vi.fn()}
        onSelectVoice={vi.fn()}
        onManualReferenceIdChange={vi.fn()}
        onToggleFavorite={vi.fn()}
      />,
    );

    // Switch to Favorites tab where our 2 mock voices live
    fireEvent.click(screen.getByRole('button', { name: '收藏 2' }));

    const playButtons = screen.getAllByRole('button', { name: '试听原声' });
    expect(playButtons).toHaveLength(2);

    // 1. Play voice #1
    fireEvent.click(playButtons[0]);
    expect(screen.getByRole('button', { name: '停止试听' })).toBeTruthy();
    const firstAudio = createdAudios[0];

    // 2. Stop voice #1
    fireEvent.click(screen.getByRole('button', { name: '停止试听' }));
    expect(firstAudio.onerror).toBeNull();
    expect(firstAudio.onended).toBeNull();

    // 3. Play voice #2
    const playButtonsAfterStop = screen.getAllByRole('button', { name: '试听原声' });
    fireEvent.click(playButtonsAfterStop[1]);

    // Even if a stale callback from audio #1 fired somehow, voice #2 must stay playing
    expect(screen.getByRole('button', { name: '停止试听' })).toBeTruthy();
    expect(createdAudios[1].play).toHaveBeenCalledTimes(1);
  });

  it('saves applied manual IDs and renders them as reusable cards with favorite and remove actions', async () => {
    const onSelectVoice = vi.fn();
    const onManualReferenceIdChange = vi.fn();
    const onSaveManualVoice = vi.fn();
    const onRemoveManualVoice = vi.fn();
    const onToggleFavorite = vi.fn();
    const onClose = vi.fn();

    const savedManual: VoiceModel[] = [
      {
        _id: '6ce7ea8ada884bf3889fa7c7fb286691',
        title: '保存的手动音色',
        languages: ['zh'],
      },
    ];

    const { rerender } = render(
      <VoiceDrawer
        open
        apiKey=""
        accountVerified={false}
        selectedVoice={null}
        manualReferenceId=""
        favorites={mockFavorites}
        manualVoices={[]}
        onClose={onClose}
        onSelectVoice={onSelectVoice}
        onManualReferenceIdChange={onManualReferenceIdChange}
        onToggleFavorite={onToggleFavorite}
        onSaveManualVoice={onSaveManualVoice}
        onRemoveManualVoice={onRemoveManualVoice}
      />,
    );

    // Switch to manual ID tab and apply a new ID
    fireEvent.click(screen.getByRole('button', { name: '手动 ID' }));
    const input = screen.getByPlaceholderText('粘贴 32 位 reference_id…');
    fireEvent.change(input, { target: { value: '6ce7ea8ada884bf3889fa7c7fb286691' } });
    fireEvent.click(screen.getByRole('button', { name: '应用' }));

    await waitFor(() => {
      expect(onSaveManualVoice).toHaveBeenCalledWith({
        _id: '6ce7ea8ada884bf3889fa7c7fb286691',
        title: 'ID:6ce7ea8a…',
      });
    });

    // Re-render with the saved manual voice in list while another voice is selected
    rerender(
      <VoiceDrawer
        open
        apiKey=""
        accountVerified={false}
        selectedVoice={mockFavorites[0]}
        manualReferenceId=""
        favorites={mockFavorites}
        manualVoices={savedManual}
        onClose={onClose}
        onSelectVoice={onSelectVoice}
        onManualReferenceIdChange={onManualReferenceIdChange}
        onToggleFavorite={onToggleFavorite}
        onSaveManualVoice={onSaveManualVoice}
        onRemoveManualVoice={onRemoveManualVoice}
      />,
    );

    expect(screen.getByRole('button', { name: '手动 ID 1' })).toBeTruthy();
    expect(screen.getByText('保存的手动音色')).toBeTruthy();

    // Star the manual voice into favorites
    fireEvent.click(screen.getByRole('button', { name: '收藏' }));
    expect(onToggleFavorite).toHaveBeenCalledWith(savedManual[0]);

    // Click the manual voice tile to re-apply it
    fireEvent.click(screen.getByText('保存的手动音色'));
    expect(onSelectVoice).toHaveBeenLastCalledWith(savedManual[0]);
    expect(onManualReferenceIdChange).toHaveBeenLastCalledWith(savedManual[0]._id);
    expect(onClose).toHaveBeenCalledTimes(1);

    // Remove the saved manual voice without triggering tile click
    fireEvent.click(screen.getByRole('button', { name: '移除手动音色' }));
    expect(onRemoveManualVoice).toHaveBeenCalledWith(savedManual[0]._id);
  });
});
