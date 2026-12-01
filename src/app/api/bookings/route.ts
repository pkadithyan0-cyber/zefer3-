import { GET as proxyGet, POST as proxyPost } from '../[...path]/route';
import type { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';
export async function GET(request: NextRequest) {
  return proxyGet(request);
}
export async function POST(request: NextRequest) {
  return proxyPost(request);
}
