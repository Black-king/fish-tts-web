import type {
  AccountWalletSummary,
  ModelProbeResult,
  SynthesisParams,
  VoiceListResponse,
  VoiceModel,
  WalletCreditResponse,
  WalletPackageResponse,
} from '../types';

const PROXY_BASE = '/api/fish';

export class FishApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'FishApiError';
    this.status = status;
    this.code = code;
  }
}

async function parseErrorDetail(res: Response): Promise<{ message: string; code?: string }> {
  const headerCode = res.headers.get('x-fish-error-code') ?? undefined;
  let bodyText = '';
  try {
    bodyText = await res.text();
  } catch {
    bodyText = '';
  }

  let parsedMsg = '';
  let parsedCode = headerCode;
  if (bodyText) {
    try {
      const json = JSON.parse(bodyText) as Record<string, unknown>;
      if (typeof json.message === 'string') parsedMsg = json.message;
      else if (typeof json.detail === 'string') parsedMsg = json.detail;
      else if (typeof json.error === 'string') parsedMsg = json.error;
      if (!parsedCode && typeof json.code === 'string') parsedCode = json.code;
    } catch {
      parsedMsg = bodyText.slice(0, 180);
    }
  }

  if (res.status === 401) {
    return { message: 'API Key 无效或已过期，请检查 fish.audio 控制台密钥。', code: parsedCode };
  }
  if (res.status === 402) {
    return {
      message: '账户 API 余额不足（402）。你可以直接切换到「免费海域版」引擎零成本合成！',
      code: parsedCode,
    };
  }
  if (res.status === 403) {
    return { message: parsedMsg || '当前 API Key 没有该资源或引擎的访问权限（403）。', code: parsedCode };
  }
  if (res.status === 429) {
    return { message: '请求过于频繁，触发了公平使用限流（429），请稍等几秒再试。', code: parsedCode };
  }
  if (res.status === 404) {
    return { message: parsedMsg || '请求的音色 ID 或模型不存在（404）。', code: parsedCode };
  }

  return {
    message: parsedMsg || `请求失败（HTTP ${res.status}）`,
    code: parsedCode,
  };
}

function authHeaders(apiKey: string): Record<string, string> {
  return {
    Authorization: `Bearer ${apiKey.trim()}`,
  };
}

/**
 * Zero-cost account & wallet check using Fish Audio wallet endpoints.
 */
export async function checkAccount(apiKey: string): Promise<AccountWalletSummary> {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    throw new FishApiError('请先填写 Fish Audio API Key', 400);
  }

  const [creditRes, packageRes] = await Promise.all([
    fetch(`${PROXY_BASE}/wallet/self/api-credit?check_free_credit=true`, {
      method: 'GET',
      headers: authHeaders(trimmed),
    }),
    fetch(`${PROXY_BASE}/wallet/self/package`, {
      method: 'GET',
      headers: authHeaders(trimmed),
    }).catch(() => null),
  ]);

  if (!creditRes.ok) {
    const { message, code } = await parseErrorDetail(creditRes);
    throw new FishApiError(message, creditRes.status, code);
  }

  const creditData = (await creditRes.json()) as WalletCreditResponse;
  const parsedCredit = Number.parseFloat(String(creditData.credit ?? '0'));

  let packageData: WalletPackageResponse | null = null;
  if (packageRes && packageRes.ok) {
    try {
      packageData = (await packageRes.json()) as WalletPackageResponse;
    } catch {
      packageData = null;
    }
  }

  return {
    credit: Number.isFinite(parsedCredit) ? parsedCredit : 0,
    creditRaw: String(creditData.credit ?? '0'),
    hasFreeCredit: Boolean(creditData.has_free_credit),
    packageType: packageData?.type ?? null,
    packageBalance: typeof packageData?.balance === 'number' ? packageData.balance : null,
    packageTotal: typeof packageData?.total === 'number' ? packageData.total : null,
    checkedAt: Date.now(),
  };
}

/**
 * Sends a minimal 1-character TTS probe to verify whether the provided API key
 * can currently invoke the target engine model.
 */
export async function probeEngineModel(
  apiKey: string,
  modelId: string,
): Promise<ModelProbeResult> {
  const started = performance.now();
  try {
    const res = await fetch(`${PROXY_BASE}/v1/tts`, {
      method: 'POST',
      headers: {
        ...authHeaders(apiKey),
        'Content-Type': 'application/json',
        model: modelId,
      },
      body: JSON.stringify({
        text: 'a',
        format: 'mp3',
        mp3_bitrate: 64,
      }),
    });

    const latencyMs = Math.round(performance.now() - started);
    if (res.ok) {
      // Drain body cleanly to avoid dangling connection
      await res.arrayBuffer();
      return {
        status: 'available',
        httpStatus: res.status,
        latencyMs,
        checkedAt: Date.now(),
      };
    }

    const { message } = await parseErrorDetail(res);
    if (res.status === 402) {
      return { status: 'payment_required', httpStatus: 402, latencyMs, message, checkedAt: Date.now() };
    }
    if (res.status === 403 || res.status === 401) {
      return { status: 'forbidden', httpStatus: res.status, latencyMs, message, checkedAt: Date.now() };
    }
    if (res.status === 429) {
      return { status: 'rate_limited', httpStatus: 429, latencyMs, message, checkedAt: Date.now() };
    }
    if (res.status === 404 || res.status === 422) {
      return { status: 'not_found', httpStatus: res.status, latencyMs, message, checkedAt: Date.now() };
    }
    return { status: 'error', httpStatus: res.status, latencyMs, message, checkedAt: Date.now() };
  } catch (err) {
    return {
      status: 'error',
      message: err instanceof Error ? err.message : '网络请求失败',
      checkedAt: Date.now(),
    };
  }
}

export interface ListVoiceParams {
  self?: boolean;
  title?: string;
  language?: string;
  sortBy?: 'task_count' | 'score';
  pageNumber?: number;
  pageSize?: number;
}

export async function listVoiceModels(
  apiKey: string,
  params: ListVoiceParams = {},
): Promise<VoiceListResponse> {
  const qs = new URLSearchParams();
  qs.set('page_size', String(params.pageSize ?? 12));
  qs.set('page_number', String(params.pageNumber ?? 1));
  if (params.self) {
    qs.set('self', 'true');
  } else {
    qs.set('sort_by', params.sortBy ?? 'task_count');
  }
  if (params.title && params.title.trim()) {
    qs.set('title', params.title.trim());
  }
  if (params.language && params.language !== 'all') {
    qs.set('language', params.language);
  }

  const res = await fetch(`${PROXY_BASE}/model?${qs.toString()}`, {
    method: 'GET',
    headers: authHeaders(apiKey),
  });

  if (!res.ok) {
    const { message, code } = await parseErrorDetail(res);
    throw new FishApiError(message, res.status, code);
  }

  const data = (await res.json()) as Partial<VoiceListResponse>;
  return {
    total: typeof data.total === 'number' ? data.total : (data.items?.length ?? 0),
    items: Array.isArray(data.items) ? data.items : [],
  };
}

export async function getVoiceModelById(
  apiKey: string,
  id: string,
): Promise<VoiceModel> {
  const cleanId = id.trim();
  const res = await fetch(`${PROXY_BASE}/model/${encodeURIComponent(cleanId)}`, {
    method: 'GET',
    headers: authHeaders(apiKey),
  });

  if (!res.ok) {
    const { message, code } = await parseErrorDetail(res);
    throw new FishApiError(message, res.status, code);
  }

  return (await res.json()) as VoiceModel;
}

export interface SynthesizeResult {
  blob: Blob;
  mimeType: string;
  durationHintMs: number;
}

export async function synthesizeSpeech(
  apiKey: string,
  params: SynthesisParams,
  signal?: AbortSignal,
): Promise<SynthesizeResult> {
  const started = performance.now();
  const payload: Record<string, unknown> = {
    text: params.text,
    format: params.format,
    temperature: params.temperature,
    prosody: {
      speed: params.speed,
      volume: params.volume,
      normalize_loudness: params.normalizeLoudness,
    },
  };

  if (params.format === 'mp3') {
    payload.mp3_bitrate = params.mp3Bitrate;
  }

  if (params.referenceId && params.referenceId.trim()) {
    payload.reference_id = params.referenceId.trim();
  }

  const res = await fetch(`${PROXY_BASE}/v1/tts`, {
    method: 'POST',
    headers: {
      ...authHeaders(apiKey),
      'Content-Type': 'application/json',
      model: params.model.trim(),
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok) {
    const { message, code } = await parseErrorDetail(res);
    throw new FishApiError(message, res.status, code);
  }

  const rawBlob = await res.blob();
  const fallbackMime =
    params.format === 'wav'
      ? 'audio/wav'
      : params.format === 'opus'
        ? 'audio/ogg'
        : 'audio/mpeg';
  const mimeType = rawBlob.type || res.headers.get('content-type') || fallbackMime;
  const typedBlob =
    rawBlob.type === mimeType ? rawBlob : new Blob([rawBlob], { type: mimeType });

  return {
    blob: typedBlob,
    mimeType,
    durationHintMs: Math.round(performance.now() - started),
  };
}
