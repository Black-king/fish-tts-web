import { beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_PREFS,
  loadStudioPreferences,
  saveStudioPreferences,
} from '../storage';

describe('studio preferences persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns defaults when nothing is stored', () => {
    expect(loadStudioPreferences()).toEqual(DEFAULT_PREFS);
  });

  it('round-trips voice, model, audio settings, and autoPlay flag', () => {
    const custom = {
      ...DEFAULT_PREFS,
      selectedModel: 's2.1-pro-free',
      selectedVoice: { _id: 'voice-abc', title: '千早爱音' },
      manualReferenceId: 'voice-abc',
      format: 'wav' as const,
      speed: 1.25,
      volume: 4,
      temperature: 0.85,
      autoPlayAfterSynth: false,
    };

    saveStudioPreferences(custom);
    expect(loadStudioPreferences()).toEqual(custom);
  });

  it('falls back safely when localStorage contains malformed or out-of-range values', () => {
    localStorage.setItem(
      'fish_aquarium_prefs_v1',
      JSON.stringify({
        selectedModel: '   ',
        format: 'flac',
        speed: 99,
        temperature: -5,
      }),
    );

    const loaded = loadStudioPreferences();
    expect(loaded.selectedModel).toBe(DEFAULT_PREFS.selectedModel);
    expect(loaded.format).toBe('mp3');
    expect(loaded.speed).toBe(1.0);
    expect(loaded.temperature).toBe(0.7);
  });
});
