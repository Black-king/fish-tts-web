import type {
  AccountWalletSummary,
  EngineModelMeta,
  ModelProbeResult,
} from '../types';

export const FISH_ENGINE_MODELS: EngineModelMeta[] = [
  {
    id: 's3-pro-free',
    name: 'S3 Pro · 免费海域版',
    tier: 'free',
    depthLabel: '0m 浅海区',
    pricePerMillionBytesUsd: 0,
    priceDisplay: 'FREE · $0.00',
    tagline: '最新旗舰免费开发档，支持 68 语言与 [情绪] / <whisper> 表演标签',
    features: ['官方免费档', '68 种语言', '行内情绪标签'],
    recommended: true,
  },
  {
    id: 's2.1-pro-free',
    name: 'S2.1 Pro · 免费海域版',
    tier: 'free',
    depthLabel: '20m 珊瑚礁',
    pricePerMillionBytesUsd: 0,
    priceDisplay: 'FREE · $0.00',
    tagline: '稳定多语种免费开发档，公平使用配额内免费调用',
    features: ['官方免费档', '多语种稳定', '开放情绪词'],
  },
  {
    id: 's3-pro',
    name: 'S3 Pro · 旗舰深海版',
    tier: 'paid',
    depthLabel: '200m 中层海',
    pricePerMillionBytesUsd: 15,
    priceDisplay: '$15 / M 字节',
    tagline: '超低延迟生产旗舰，无免费档限流，适合高频与正式配音',
    features: ['~100ms 延迟', '68 种语言', '高并发保障'],
  },
  {
    id: 'drama-3',
    name: 'Drama 3 · 剧场深渊版',
    tier: 'paid',
    depthLabel: '1000m 深海沟',
    pricePerMillionBytesUsd: 50,
    priceDisplay: '$50 / M 字节',
    tagline: '专为长文叙事、广播剧与高表现力情感演绎优化',
    features: ['叙事戏剧感', '长文本稳态', '细粒度语气'],
  },
  {
    id: 's2.1-pro',
    name: 'S2.1 Pro · 生产版',
    tier: 'paid',
    depthLabel: '350m 陆坡带',
    pricePerMillionBytesUsd: 15,
    priceDisplay: '$15 / M 字节',
    tagline: '经典平衡型多语种生产引擎，音色还原自然',
    features: ['均衡自然', '多语种', '低延迟'],
  },
  {
    id: 's2-pro',
    name: 'S2 Pro · 经典版',
    tier: 'paid',
    depthLabel: '500m 经典层',
    pricePerMillionBytesUsd: 15,
    priceDisplay: '$15 / M 字节',
    tagline: '初代 S2 引擎，短句停顿与节奏感利落准确',
    features: ['短句利落', '经典韵律'],
  },
];

export interface ModelEligibilityBadge {
  tone: 'free' | 'ready' | 'warn' | 'blocked' | 'neutral';
  label: string;
  detail: string;
}

export function findEngineMeta(modelId: string): EngineModelMeta | undefined {
  return FISH_ENGINE_MODELS.find((m) => m.id === modelId);
}

export function isModelFreeById(modelId: string): boolean {
  const known = findEngineMeta(modelId);
  if (known) return known.tier === 'free';
  return modelId.toLowerCase().includes('free');
}

/**
 * Computes human-readable eligibility status combining wallet balance (zero cost)
 * and optional live probe result.
 */
export function evaluateModelEligibility(
  model: EngineModelMeta,
  wallet: AccountWalletSummary | null,
  probe?: ModelProbeResult,
): ModelEligibilityBadge {
  if (probe && probe.status !== 'untested') {
    switch (probe.status) {
      case 'probing':
        return {
          tone: 'neutral',
          label: '探针下潜中…',
          detail: '正在发送极短探针检测接口权限',
        };
      case 'available':
        return {
          tone: model.tier === 'free' ? 'free' : 'ready',
          label:
            model.tier === 'free'
              ? `免费实测可用 · ${probe.latencyMs ?? 0}ms`
              : `实测可用 · ${probe.latencyMs ?? 0}ms`,
          detail: '已通过真实 /v1/tts 探针返回 200',
        };
      case 'payment_required':
        return {
          tone: 'blocked',
          label: '实测余额不足 (402)',
          detail: '当前账户余额不足以调用此付费引擎，建议改用免费海域版',
        };
      case 'forbidden':
        return {
          tone: 'blocked',
          label: 'Key 无权访问 (403)',
          detail: probe.message || '该 API Key 暂无此模型权限',
        };
      case 'rate_limited':
        return {
          tone: 'warn',
          label: '触发限流 (429)',
          detail: '引擎存在但当前触发公平使用频率限制，稍后可重试',
        };
      case 'not_found':
        return {
          tone: 'blocked',
          label: '模型未开放 (404)',
          detail: probe.message || '服务端未识别该模型标识',
        };
      case 'error':
        return {
          tone: 'warn',
          label: `探测异常${probe.httpStatus ? ` (${probe.httpStatus})` : ''}`,
          detail: probe.message || '探测请求异常，请稍后再试',
        };
    }
  }

  if (!wallet) {
    return model.tier === 'free'
      ? {
          tone: 'free',
          label: '官方免费档 · 待连接 Key',
          detail: '填入 Fish Audio API Key 后即可直接免费使用',
        }
      : {
          tone: 'neutral',
          label: '付费引擎 · 待连接 Key',
          detail: '连接 Key 后自动校验你的余额与可用状态',
        };
  }

  if (model.tier === 'free') {
    return {
      tone: 'free',
      label: '当前 Key 免费可用',
      detail: '免费开发版不扣 API 余额（受公平使用限额约束）',
    };
  }

  const hasPackageBalance = (wallet.packageBalance ?? 0) > 0;
  if (wallet.credit > 0 || hasPackageBalance) {
    return {
      tone: 'ready',
      label: '余额充足可用',
      detail: `当前可用余额 $${wallet.credit.toFixed(2)}${hasPackageBalance ? ' + 套餐余量' : ''}`,
    };
  }

  if (wallet.hasFreeCredit) {
    return {
      tone: 'ready',
      label: '含免费赠金可试',
      detail: '账户存在可用免费额度，可尝试调用生产引擎',
    };
  }

  return {
    tone: 'warn',
    label: '余额为 $0 · 建议切免费档',
    detail: '付费模型需充值 API 余额，可切换上方免费海域模型零成本合成',
  };
}

export interface CostEstimate {
  utf8Bytes: number;
  charCount: number;
  estimatedUsd: number;
  formattedCost: string;
  isFree: boolean;
}

export function estimateUtf8BytesAndCost(
  text: string,
  modelId: string,
): CostEstimate {
  const utf8Bytes = new TextEncoder().encode(text).length;
  const charCount = Array.from(text).length;
  const meta = findEngineMeta(modelId);
  const isFree = meta ? meta.tier === 'free' : modelId.toLowerCase().includes('free');

  if (isFree) {
    return {
      utf8Bytes,
      charCount,
      estimatedUsd: 0,
      formattedCost: 'FREE · $0.00',
      isFree: true,
    };
  }

  const rate = meta ? meta.pricePerMillionBytesUsd : 15;
  const estimatedUsd = (utf8Bytes / 1_000_000) * rate;
  const formattedCost =
    utf8Bytes === 0
      ? '$0.00'
      : estimatedUsd < 0.0001
        ? '< $0.0001'
        : `≈ $${estimatedUsd.toFixed(4)}`;

  return {
    utf8Bytes,
    charCount,
    estimatedUsd,
    formattedCost,
    isFree: false,
  };
}
