export type AudioFormat = 'mp3' | 'wav' | 'opus';
export type Mp3Bitrate = 64 | 128 | 192;

export interface WalletCreditResponse {
  _id?: string;
  user_id?: string;
  credit: string;
  has_free_credit?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface WalletPackageResponse {
  _id?: string;
  user_id?: string;
  type?: string;
  total?: number;
  balance?: number;
}

export interface AccountWalletSummary {
  credit: number;
  creditRaw: string;
  hasFreeCredit: boolean;
  packageType: string | null;
  packageBalance: number | null;
  packageTotal: number | null;
  checkedAt: number;
}

export interface VoiceSample {
  title?: string;
  text?: string;
  audio?: string;
}

export interface VoiceModel {
  _id: string;
  title: string;
  description?: string;
  cover_image?: string;
  tags?: string[];
  languages?: string[];
  like_count?: number;
  task_count?: number;
  visibility?: string;
  author?: {
    _id?: string;
    nickname?: string;
    avatar?: string;
  };
  samples?: VoiceSample[];
}

export interface VoiceListResponse {
  total: number;
  items: VoiceModel[];
}

export interface EngineModelMeta {
  id: string;
  name: string;
  tier: 'free' | 'paid';
  depthLabel: string;
  pricePerMillionBytesUsd: number;
  priceDisplay: string;
  tagline: string;
  features: string[];
  recommended?: boolean;
}

export type ProbeStatus =
  | 'untested'
  | 'probing'
  | 'available'
  | 'payment_required'
  | 'forbidden'
  | 'rate_limited'
  | 'not_found'
  | 'error';

export interface ModelProbeResult {
  status: ProbeStatus;
  httpStatus?: number;
  latencyMs?: number;
  message?: string;
  checkedAt?: number;
}

export interface SynthesisParams {
  text: string;
  model: string;
  referenceId: string | null;
  format: AudioFormat;
  mp3Bitrate: Mp3Bitrate;
  temperature: number;
  speed: number;
  volume: number;
  normalizeLoudness: boolean;
}

export interface SpecimenRecording {
  id: string;
  plateNumber: string;
  label: string;
  text: string;
  modelId: string;
  modelIsFree: boolean;
  voiceId: string | null;
  voiceTitle: string;
  format: AudioFormat;
  sizeBytes: number;
  durationHintMs: number;
  createdAt: number;
  blobUrl: string;
  mimeType: string;
}
