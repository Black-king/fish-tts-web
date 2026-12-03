import { beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_PREFS,
  loadManualVoices,
  loadStudioPreferences,
  saveManualVoices,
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

describe('manual voices persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns an empty list when nothing is stored', () => {
    expect(loadManualVoices()).toEqual([]);
  });

  it('round-trips saved manual voices', () => {
    const voices = [
      { _id: '6ce7ea8ada884bf3889fa7c7fb286691', title: '自定义音色 A', languages: ['zh'] },
      { _id: 'abcdef1234567890abcdef1234567890', title: 'ID:abcdef12…' },
    ];
    saveManualVoices(voices);
    expect(loadManualVoices()).toEqual(voices);
  });

  it('filters invalid entries and deduplicates by _id', () => {
    localStorage.setItem(
      'fish_aquarium_manual_voices_v1',
      JSON.stringify([
        { _id: 'id-1', title: '音色一' },
        { _id: 'id-1', title: '重复项' },
        { _id: '   ', title: '空 ID' },
        { title: '缺少 ID' },
        null,
        { _id: 'id-2', title: '音色二' },
      ]),
    );

    expect(loadManualVoices()).toEqual([
      { _id: 'id-1', title: '音色一' },
      { _id: 'id-2', title: '音色二' },
    ]);
  });
});
