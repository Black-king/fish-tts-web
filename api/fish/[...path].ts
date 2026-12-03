import { handleFishProxyRequest } from '../../shared/fishProxy';

export const config = {
  runtime: 'edge',
};

export default async function handler(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const stripped = url.pathname.replace(/^\/api\/fish\/?/, '');
  const segments = stripped ? stripped.split('/') : [];

  return handleFishProxyRequest(request, segments);
}
