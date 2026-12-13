// アカウント削除 API（POST /api/account/delete）。
//
// ブラウザ・アプリから届いたログイン中のトークンを Supabase に確かめてから、
// service_role キー（Secret SUPABASE_SERVICE_ROLE_KEY）で auth のユーザーを消す。
// profiles・user_progress・scores は外部キーの on delete cascade で一緒に消える。
import { json, verifiedUserId } from './apiCommon.js';

export async function accountRoute(req, env, url) {
  if (url.pathname !== '/api/account/delete') return null;
  if (req.method !== 'POST') return json(req, 405, { error: 'method_not_allowed' });
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return json(req, 500, { error: 'not_configured' });

  const userId = await verifiedUserId(req, env);
  if (!userId) return json(req, 401, { error: 'unauthorized' });

  const res = await fetch(`${env.SUPABASE_URL.replace(/\/+$/, '')}/auth/v1/admin/users/${userId}`, {
    method: 'DELETE',
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` },
  });
  if (!res.ok) return json(req, 502, { error: 'delete_failed' });
  return json(req, 200, { deleted: true });
}
