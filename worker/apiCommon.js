// /api 配下で共通に使う処理。
//
// ・ログイン中のトークン（Bearer）を Supabase に確かめてユーザーIDを得る
// ・iOSアプリ（capacitor://localhost）から呼ばれるので CORS を付ける。許可するのはアプリの起点だけ
//   （Web版は同じサイトから呼ぶので CORS は不要）

const APP_ORIGINS = new Set(['capacitor://localhost', 'https://localhost']);

export function corsHeaders(req) {
  const origin = req.headers.get('origin') || '';
  if (!APP_ORIGINS.has(origin)) return {};
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'authorization, content-type',
    'access-control-max-age': '86400',
    vary: 'origin',
  };
}

export function json(req, status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...corsHeaders(req) },
  });
}

/** OPTIONS（プリフライト）への応答。/api 以外は null */
export function preflight(req, url) {
  if (req.method !== 'OPTIONS' || !url.pathname.startsWith('/api/')) return null;
  return new Response(null, { status: 204, headers: corsHeaders(req) });
}

export async function verifiedUserId(req, env) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const res = await fetch(`${env.SUPABASE_URL.replace(/\/+$/, '')}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  const user = await res.json();
  return typeof user?.id === 'string' ? user.id : null;
}
