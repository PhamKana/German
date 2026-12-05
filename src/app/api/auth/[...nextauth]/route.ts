import { googleAuthEnabled, handlers } from '@/auth';

export function GET(request: Parameters<typeof handlers.GET>[0]) {
  if (!googleAuthEnabled) return new Response(null, { status: 404 });
  return handlers.GET(request);
}

export function POST(request: Parameters<typeof handlers.POST>[0]) {
  if (!googleAuthEnabled) return new Response(null, { status: 404 });
  return handlers.POST(request);
}
