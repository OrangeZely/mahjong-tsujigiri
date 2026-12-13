// 購入状態 API（GET /api/entitlements）。Web版がプレミアムかどうかを知るために使う。
//
// アプリでログインすると、RevenueCat の利用者IDが Supabase のユーザーIDにそろう（purchases.ts の
// linkPurchasesToAccount）。ここではトークンを確かめてから、そのIDの購入状態を RevenueCat の
// REST API に秘密キー（Secret REVENUECAT_SECRET_KEY）で問い合わせる。秘密キーはブラウザに出さない。
import { json, verifiedUserId } from './apiCommon.js';

// エンタイトルメントID（src/lib/purchases.ts と同じ）
const PREMIUM = 'premium';
const NO_ADS = 'no_ads';

function isActive(entitlement, now) {
  if (!entitlement) return false;
  // 買い切りは期限なし。サブスクは期限（猶予期間があればその期限）が未来なら有効
  const expires = entitlement.grace_period_expires_date || entitlement.expires_date;
  return !expires || Date.parse(expires) > now;
}

export async function entitlementsRoute(req, env, url) {
  if (url.pathname !== '/api/entitlements') return null;
  if (req.method !== 'GET') return json(req, 405, { error: 'method_not_allowed' });
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY || !env.REVENUECAT_SECRET_KEY) {
    return json(req, 500, { error: 'not_configured' });
  }

  const userId = await verifiedUserId(req, env);
  if (!userId) return json(req, 401, { error: 'unauthorized' });

  const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(userId)}`, {
    headers: { authorization: `Bearer ${env.REVENUECAT_SECRET_KEY}` },
  });
  if (!res.ok) return json(req, 502, { error: 'revenuecat_failed' });
  const { subscriber } = await res.json();
  const entitlements = subscriber?.entitlements || {};
  const now = Date.now();
  return json(req, 200, { premium: isActive(entitlements[PREMIUM], now), noAds: isActive(entitlements[NO_ADS], now) });
}
