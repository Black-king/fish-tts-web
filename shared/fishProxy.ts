const FISH_API_ORIGIN = 'https://api.fish.audio';
const MAX_TTS_BODY_BYTES = 256 * 1024; // 256 KB (~80,000 CJK chars)

export interface ProxyValidationResult {
  allowed: boolean;
  upstreamPath: string;
  reason?: string;
}

const ALLOWED_GET_PATTERNS = [
  /^\/model$/,
  /^\/model\/[a-zA-Z0-9_-]{8,64}$/,
  /^\/wallet\/self\/api-credit$/,
  /^\/wallet\/self\/package$/,
];

const ALLOWED_POST_PATTERNS = [/^\/v1\/tts$/];

/**
 * Validates and normalizes the target Fish Audio path against an explicit allow-list
 * so the edge proxy cannot be abused as an open relay or SSRF vector.
 */
export function validateFishProxyTarget(
  rawPath: string,
  method: string,
): ProxyValidationResult {
  const normalizedMethod = method.toUpperCase();
  let decodedPath = rawPath;
  try {
    decodedPath = decodeURIComponent(rawPath);
  } catch {
    return {
      allowed: false,
      upstreamPath: rawPath,
      reason: 'Malformed URL encoding',
    };
  }

  const cleanPath = decodedPath.startsWith('/') ? decodedPath : `/${decodedPath}`;

  if (
    rawPath.includes('%') ||
    cleanPath.includes('..') ||
    cleanPath.includes('//') ||
    cleanPath.includes('\\')
  ) {
    return {
      allowed: false,
      upstreamPath: cleanPath,
      reason: 'Invalid path characters',
    };
  }

  if (normalizedMethod === 'GET') {
    const ok = ALLOWED_GET_PATTERNS.some((pattern) => pattern.test(cleanPath));
    return ok
      ? { allowed: true, upstreamPath: cleanPath }
      : { allowed: false, upstreamPath: cleanPath, reason: 'GET path not allow-listed' };
  }

  if (normalizedMethod === 'POST') {
    const ok = ALLOWED_POST_PATTERNS.some((pattern) => pattern.test(cleanPath));
    return ok
      ? { allowed: true, upstreamPath: cleanPath }
      : { allowed: false, upstreamPath: cleanPath, reason: 'POST path not allow-listed' };
  }

  return {
    allowed: false,
    upstreamPath: cleanPath,
    reason: `HTTP method ${normalizedMethod} not allowed`,
  };
}

function jsonError(status: number, error: string, message: string): Response {
  return new Response(JSON.stringify({ error, message }), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

/**
 * Shared Web Fetch proxy handler used by both Cloudflare Pages Functions
 * and Vercel Edge Functions. Never persists or logs user API keys.
 */
export async function handleFishProxyRequest(
  request: Request,
  targetPathSegments: string[],
): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type, model',
      },
    });
  }

  const upstreamPath = `/${targetPathSegments.filter(Boolean).join('/')}`;
  const validation = validateFishProxyTarget(upstreamPath, request.method);

  if (!validation.allowed) {
    return jsonError(
      403,
      'forbidden_proxy_target',
      validation.reason ?? 'Endpoint not allowed',
    );
  }

  const auth = request.headers.get('authorization')?.trim();
  if (!auth || !auth.toLowerCase().startsWith('bearer ') || auth.length < 12) {
    return jsonError(401, 'missing_api_key', 'Missing or malformed Authorization header');
  }

  const incomingUrl = new URL(request.url);
  const upstreamUrl = new URL(`${FISH_API_ORIGIN}${validation.upstreamPath}`);
  upstreamUrl.search = incomingUrl.search;

  const forwardedHeaders = new Headers();
  forwardedHeaders.set('Authorization', auth);

  const model = request.headers.get('model');
  if (model) forwardedHeaders.set('model', model);

  const contentType = request.headers.get('content-type');
  if (contentType) forwardedHeaders.set('Content-Type', contentType);

  const accept = request.headers.get('accept');
  if (accept) forwardedHeaders.set('Accept', accept);

  const init: RequestInit = {
    method: request.method,
    headers: forwardedHeaders,
  };

  if (request.method === 'POST') {
    const contentLength = Number(request.headers.get('content-length') ?? '0');
    if (Number.isFinite(contentLength) && contentLength > MAX_TTS_BODY_BYTES) {
      return jsonError(413, 'payload_too_large', 'TTS payload exceeds 256 KB limit');
    }
    const bodyBuf = await request.arrayBuffer();
    if (bodyBuf.byteLength > MAX_TTS_BODY_BYTES) {
      return jsonError(413, 'payload_too_large', 'TTS payload exceeds 256 KB limit');
    }
    init.body = bodyBuf;
  }

  try {
    const upstreamResponse = await fetch(upstreamUrl.toString(), init);

    const responseHeaders = new Headers();
    const passThroughHeaders = [
      'content-type',
      'content-length',
      'content-disposition',
      'x-fish-error-code',
      'x-fish-trace-id',
      'retry-after',
    ];
    for (const headerName of passThroughHeaders) {
      const value = upstreamResponse.headers.get(headerName);
      if (value) responseHeaders.set(headerName, value);
    }
    responseHeaders.set('Cache-Control', 'no-store');
    responseHeaders.set('X-Content-Type-Options', 'nosniff');

    return new Response(upstreamResponse.body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers: responseHeaders,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upstream request failed';
    return jsonError(502, 'upstream_unreachable', message);
  }
}
