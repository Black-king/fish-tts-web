import { fireEvent, render, screen } from '@testing-library/react';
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
});
