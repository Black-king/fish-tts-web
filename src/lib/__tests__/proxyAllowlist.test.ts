import { describe, expect, it } from 'vitest';
import { validateFishProxyTarget } from '../../../shared/fishProxy';

describe('validateFishProxyTarget', () => {
  it('allows documented Fish Audio GET and POST endpoints', () => {
    expect(validateFishProxyTarget('/v1/tts', 'POST').allowed).toBe(true);
    expect(validateFishProxyTarget('/model', 'GET').allowed).toBe(true);
    expect(
      validateFishProxyTarget('/model/933563129e564b19a115bedd57b7406a', 'GET').allowed,
    ).toBe(true);
    expect(validateFishProxyTarget('/wallet/self/api-credit', 'GET').allowed).toBe(true);
    expect(validateFishProxyTarget('/wallet/self/package', 'GET').allowed).toBe(true);
  });

  it('rejects wrong HTTP methods, arbitrary paths, and traversal attempts', () => {
    expect(validateFishProxyTarget('/v1/tts', 'GET').allowed).toBe(false);
    expect(validateFishProxyTarget('/model', 'POST').allowed).toBe(false);
    expect(validateFishProxyTarget('/model', 'DELETE').allowed).toBe(false);
    expect(validateFishProxyTarget('/wallet/other-user/api-credit', 'GET').allowed).toBe(
      false,
    );
    expect(validateFishProxyTarget('/model/../v1/tts', 'GET').allowed).toBe(false);
    expect(validateFishProxyTarget('/model/%2e%2e/v1/tts', 'GET').allowed).toBe(false);
    expect(validateFishProxyTarget('/model/abc%2fdef12345', 'GET').allowed).toBe(false);
    expect(validateFishProxyTarget('//evil.com/steal', 'GET').allowed).toBe(false);
  });
});
