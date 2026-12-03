import { handleFishProxyRequest } from '../../../shared/fishProxy';

interface CloudflarePagesContext {
  request: Request;
  params: {
    path?: string | string[];
  };
}

export async function onRequest(context: CloudflarePagesContext): Promise<Response> {
  const rawParam = context.params.path;
  const segments = Array.isArray(rawParam)
    ? rawParam
    : typeof rawParam === 'string'
      ? rawParam.split('/')
      : [];

  return handleFishProxyRequest(context.request, segments);
}
