import type { AudioFormat, Mp3Bitrate, VoiceModel } from '../types';

const API_KEY_STORAGE_KEY = 'fish_herbarium_api_key_v1';
const REMEMBER_KEY_FLAG = 'fish_herbarium_remember_key_v1';
const FAVORITE_VOICES_KEY = 'fish_herbarium_favorite_voices_v1';
const MANUAL_VOICES_KEY = 'fish_aquarium_manual_voices_v1';
const PREFS_STORAGE_KEY = 'fish_aquarium_prefs_v1';

export interface StudioPreferences {
  selectedModel: string;
  selectedVoice: VoiceModel | null;
  manualReferenceId: string;
  format: AudioFormat;
  mp3Bitrate: Mp3Bitrate;
  speed: number;
  volume: number;
  temperature: number;
  normalizeLoudness: boolean;
  autoPlayAfterSynth: boolean;
}

export const DEFAULT_PREFS: StudioPreferences = {
  selectedModel: 's3-pro-free',
  selectedVoice: null,
  manualReferenceId: '',
  format: 'mp3',
  mp3Bitrate: 128,
  speed: 1.0,
  volume: 0,
  temperature: 0.7,
  normalizeLoudness: true,
  autoPlayAfterSynth: true,
};

export function loadStoredApiKey(): { key: string; remember: boolean } {
  try {
    const remember = localStorage.getItem(REMEMBER_KEY_FLAG) !== 'false';
    const key = remember ? localStorage.getItem(API_KEY_STORAGE_KEY) ?? '' : '';
    return { key, remember };
  } catch {
    return { key: '', remember: false };
  }
}

export function saveStoredApiKey(key: string, remember: boolean): void {
  try {
    localStorage.setItem(REMEMBER_KEY_FLAG, String(remember));
    if (remember && key.trim()) {
      localStorage.setItem(API_KEY_STORAGE_KEY, key.trim());
    } else {
      localStorage.removeItem(API_KEY_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / private-mode restrictions
  }
}

export function loadFavoriteVoices(): VoiceModel[] {
  try {
    const raw = localStorage.getItem(FAVORITE_VOICES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VoiceModel[]) : [];
  } catch {
    return [];
  }
}

export function saveFavoriteVoices(voices: VoiceModel[]): void {
  try {
    localStorage.setItem(FAVORITE_VOICES_KEY, JSON.stringify(voices));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadManualVoices(): VoiceModel[] {
  try {
    const raw = localStorage.getItem(MANUAL_VOICES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const valid: VoiceModel[] = [];
    for (const item of parsed) {
      if (
        item &&
        typeof item === 'object' &&
        typeof item._id === 'string' &&
        item._id.trim() &&
        typeof item.title === 'string' &&
        !seen.has(item._id)
      ) {
        seen.add(item._id);
        valid.push(item as VoiceModel);
      }
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveManualVoices(voices: VoiceModel[]): void {
  try {
    localStorage.setItem(MANUAL_VOICES_KEY, JSON.stringify(voices));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadStudioPreferences(): StudioPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<StudioPreferences>;

    const format: AudioFormat =
      parsed.format === 'wav' || parsed.format === 'opus' || parsed.format === 'mp3'
        ? parsed.format
        : DEFAULT_PREFS.format;

    const mp3Bitrate: Mp3Bitrate =
      parsed.mp3Bitrate === 64 || parsed.mp3Bitrate === 128 || parsed.mp3Bitrate === 192
        ? parsed.mp3Bitrate
        : DEFAULT_PREFS.mp3Bitrate;

    const speed =
      typeof parsed.speed === 'number' && parsed.speed >= 0.5 && parsed.speed <= 2.0
        ? parsed.speed
        : DEFAULT_PREFS.speed;

    const volume =
      typeof parsed.volume === 'number' && parsed.volume >= -15 && parsed.volume <= 15
        ? parsed.volume
        : DEFAULT_PREFS.volume;

    const temperature =
      typeof parsed.temperature === 'number' &&
      parsed.temperature >= 0.1 &&
      parsed.temperature <= 1.0
        ? parsed.temperature
        : DEFAULT_PREFS.temperature;

    const selectedVoice =
      parsed.selectedVoice &&
      typeof parsed.selectedVoice === 'object' &&
      typeof parsed.selectedVoice._id === 'string' &&
      typeof parsed.selectedVoice.title === 'string'
        ? parsed.selectedVoice
        : null;

    return {
      selectedModel:
        typeof parsed.selectedModel === 'string' && parsed.selectedModel.trim()
          ? parsed.selectedModel.trim()
          : DEFAULT_PREFS.selectedModel,
      selectedVoice,
      manualReferenceId:
        typeof parsed.manualReferenceId === 'string' ? parsed.manualReferenceId : '',
      format,
      mp3Bitrate,
      speed,
      volume,
      temperature,
      normalizeLoudness:
        typeof parsed.normalizeLoudness === 'boolean'
          ? parsed.normalizeLoudness
          : DEFAULT_PREFS.normalizeLoudness,
      autoPlayAfterSynth:
        typeof parsed.autoPlayAfterSynth === 'boolean'
          ? parsed.autoPlayAfterSynth
          : DEFAULT_PREFS.autoPlayAfterSynth,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function saveStudioPreferences(prefs: StudioPreferences): void {
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}
