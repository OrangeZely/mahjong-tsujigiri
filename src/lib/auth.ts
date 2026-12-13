// ==================== ログイン（Supabase Auth） ====================
// Web版はGoogleのOAuth（ブラウザでGoogleの画面へ移動して戻ってくる）。
// iOSアプリは、Web方式だとSafariに切り替わってアプリに戻れないため、ネイティブSDKでIDトークンを
// 受け取って signInWithIdToken でログインする。iOSでGoogleを出す以上、Appleでサインインも必須（審査4.8）。
// Androidアプリはまだ出さない（公開前のため）。
// LINEのアプリ内ブラウザはGoogleがログインを拒否するので、外部ブラウザで開き直してもらう。

import { Capacitor } from "@capacitor/core";
// Capacitorのプラグインは「どのプロパティでも関数を返すProxy」なので、async関数から return すると
// Promiseと誤認されて永久に返らなくなる。必ず静的 import して、その場で呼ぶ。
import { SocialLogin } from "@capgo/capacitor-social-login";
import { SignInWithApple } from "@capacitor-community/apple-sign-in";
import { supabase } from "@/lib/supabase";
import { localePath, type Locale } from "@/i18n/locale";

const SITE = "https://tsujigiri.orangezely.com";
const BUNDLE_ID = "com.orangezely.mahjongtsujigiru";
const GOOGLE_IOS_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? "";

export function isLineInAppBrowser(userAgent: string): boolean {
  return /\bLine\//i.test(userAgent);
}

/** LINEで開いているページを外部ブラウザで開き直すURL（LINEが解釈するパラメータ） */
export function externalBrowserUrl(href: string): string {
  const url = new URL(href);
  url.searchParams.set("openExternalBrowser", "1");
  return url.toString();
}

export function canUseGoogleLogin(): boolean {
  const platform = Capacitor.getPlatform();
  return platform === "web" || (platform === "ios" && !!GOOGLE_IOS_CLIENT_ID);
}

export function canUseAppleLogin(): boolean {
  return Capacitor.getPlatform() === "ios";
}

/** ログイン後に戻る先。外部サイトへ飛ばされないよう、同じサイト内のパスだけを許す */
export function safeNextPath(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

/** ネイティブ版はページの置き場所（capacitor://localhost）が本番と違うので、APIは本番のURLで呼ぶ */
export function apiUrl(path: string): string {
  return Capacitor.isNativePlatform() ? SITE + path : path;
}

/** ユーザーが途中で閉じた場合。エラー表示はしない */
export function isLoginCancelled(error: unknown): boolean {
  // プラグインのエラーは Error ではない素のオブジェクトで届くことがあるので、形で判定する
  const e = typeof error === "object" && error !== null ? (error as { message?: unknown; code?: unknown }) : null;
  const text = e ? `${String(e.message ?? "")} ${String(e.code ?? "")}` : String(error);
  return /cancel|1001/i.test(text);
}

/**
 * IDトークンの使い回しを防ぐ nonce。Google/Appleにはハッシュ値を渡し、Supabaseには元の値を渡す
 * （Supabaseが元の値をハッシュして、トークンに入っている値と照合する）。
 */
async function makeNonce(): Promise<{ raw: string; hashed: string }> {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const raw = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  const hashed = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return { raw, hashed };
}

let googleReady = false;

async function signInWithGoogleNative(): Promise<void> {
  if (!googleReady) {
    await SocialLogin.initialize({ google: { iOSClientId: GOOGLE_IOS_CLIENT_ID, mode: "online" } });
    googleReady = true;
  }
  const { raw, hashed } = await makeNonce();
  const { result } = await SocialLogin.login({ provider: "google", options: { nonce: hashed } });
  const idToken = "idToken" in result ? result.idToken : null;
  if (!idToken) throw new Error("Googleのトークンを受け取れませんでした");
  const { error } = await supabase.auth.signInWithIdToken({ provider: "google", token: idToken, nonce: raw });
  if (error) throw error;
}

export async function signInWithGoogle(locale: Locale, next: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await signInWithGoogleNative();
    return;
  }
  const callback = localePath("/auth/callback/", locale);
  const redirectTo = `${window.location.origin}${callback}?next=${encodeURIComponent(safeNextPath(next))}`;
  const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
  if (error) throw error;
}

export async function signInWithApple(): Promise<void> {
  const { raw, hashed } = await makeNonce();
  const { response } = await SignInWithApple.authorize({
    clientId: BUNDLE_ID,
    // iOSのネイティブ画面では使われないが、プラグインの必須項目
    redirectURI: `${SITE}/auth/callback/`,
    scopes: "email name",
    nonce: hashed,
  });
  const { error } = await supabase.auth.signInWithIdToken({ provider: "apple", token: response.identityToken, nonce: raw });
  if (error) throw error;
}

// この端末だけログアウトする（既定の global だと、ほかの端末のログインまで切れてしまう）
export async function signOut(): Promise<void> {
  await supabase.auth.signOut({ scope: "local" });
}

/** アカウントと、紐づくプロフィール・記録・スコアを削除する（Worker の /api/account/delete） */
export async function deleteAccount(): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return false;
  const res = await fetch(apiUrl("/api/account/delete"), { method: "POST", headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) return false;
  await supabase.auth.signOut({ scope: "local" });
  return true;
}
