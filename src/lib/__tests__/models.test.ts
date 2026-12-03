import { describe, expect, it } from 'vitest';
import {
  FISH_ENGINE_MODELS,
  estimateUtf8BytesAndCost,
  evaluateModelEligibility,
  isModelFreeById,
} from '../models';
import type { AccountWalletSummary } from '../../types';

const freeModel = FISH_ENGINE_MODELS.find((m) => m.id === 's3-pro-free')!;
const paidModel = FISH_ENGINE_MODELS.find((m) => m.id === 's3-pro')!;
const dramaModel = FISH_ENGINE_MODELS.find((m) => m.id === 'drama-3')!;

describe('models eligibility & cost estimation', () => {
  it('marks free models as free even when wallet credit is zero', () => {
    const zeroWallet: AccountWalletSummary = {
      credit: 0,
      creditRaw: '0',
      hasFreeCredit: false,
      packageType: null,
      packageBalance: 0,
      packageTotal: 0,
      checkedAt: Date.now(),
    };

    const freeBadge = evaluateModelEligibility(freeModel, zeroWallet);
    expect(freeBadge.tone).toBe('free');
    expect(freeBadge.label).toContain('免费');

    const paidBadge = evaluateModelEligibility(paidModel, zeroWallet);
    expect(paidBadge.tone).toBe('warn');
    expect(paidBadge.label).toContain('$0');
  });

  it('marks paid models as ready when wallet has credit or package balance', () => {
    const fundedWallet: AccountWalletSummary = {
      credit: 5.25,
      creditRaw: '5.25',
      hasFreeCredit: false,
      packageType: null,
      packageBalance: null,
      packageTotal: null,
      checkedAt: Date.now(),
    };

    const badge = evaluateModelEligibility(paidModel, fundedWallet);
    expect(badge.tone).toBe('ready');
    expect(badge.label).toContain('充足');
  });

  it('prioritizes live probe results over static wallet inference', () => {
    const badge = evaluateModelEligibility(paidModel, null, {
      status: 'payment_required',
      httpStatus: 402,
      latencyMs: 120,
    });
    expect(badge.tone).toBe('blocked');
    expect(badge.label).toContain('402');

    const freeProbe = evaluateModelEligibility(freeModel, null, {
      status: 'available',
      httpStatus: 200,
      latencyMs: 245,
    });
    expect(freeProbe.tone).toBe('free');
    expect(freeProbe.label).toContain('245ms');
  });

  it('computes UTF-8 bytes accurately for CJK text and $0 for free models', () => {
    // "海洋" = 2 chars, 6 UTF-8 bytes
    const freeEst = estimateUtf8BytesAndCost('海洋', 's3-pro-free');
    expect(freeEst.charCount).toBe(2);
    expect(freeEst.utf8Bytes).toBe(6);
    expect(freeEst.isFree).toBe(true);
    expect(freeEst.estimatedUsd).toBe(0);

    // 100,000 ASCII bytes on drama-3 ($50 / M bytes) = $5.00
    const dramaEst = estimateUtf8BytesAndCost('a'.repeat(100_000), dramaModel.id);
    expect(dramaEst.isFree).toBe(false);
    expect(dramaEst.estimatedUsd).toBeCloseTo(5.0, 5);
  });

  it('detects custom free model ids by naming heuristic', () => {
    expect(isModelFreeById('s4-pro-free')).toBe(true);
    expect(isModelFreeById('s4-pro')).toBe(false);
  });
});
