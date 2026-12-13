"use client";

import { useEffect, useState } from "react";
import { useI18n, useRouter } from "@/i18n/client";
import { useAuthStore } from "@/store/authStore";
import {
  canUseAppleLogin,
  canUseGoogleLogin,
  externalBrowserUrl,
  isLineInAppBrowser,
  isLoginCancelled,
  signInWithApple,
  signInWithGoogle,
} from "@/lib/auth";

// Google のブランドガイドラインに沿ったロゴ（色・形は変えない）
function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export function GoogleLoginButton({ next }: { next?: string }) {
  const { t, locale } = useI18n();
  const [inLine, setInLine] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect -- 端末のブラウザ判定はハイドレーション後に行う */
  useEffect(() => {
    setInLine(isLineInAppBrowser(navigator.userAgent));
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const buttonClass =
    "w-full flex items-center justify-center gap-3 bg-white text-[#1f1f1f] border border-[#747775] font-medium py-2.5 rounded-full hover:bg-gray-100 transition-colors disabled:opacity-60";

  // LINEのアプリ内ブラウザはGoogleがログインを拒否するので、外部ブラウザで開き直す
  if (inLine) {
    return (
      <div>
        <a href={externalBrowserUrl(window.location.href)} className={buttonClass}>
          <GoogleLogo />
          {t("ブラウザで開いてGoogleでログイン")}
        </a>
        <p className="text-red-100/70 text-xs mt-2">{t("LINEの中ではGoogleログインが使えないため、ブラウザで開きます")}</p>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={async () => {
          setBusy(true);
          setFailed(false);
          try {
            await signInWithGoogle(locale, next ?? window.location.pathname);
            // Web版はGoogleの画面へ移動するのでここには戻らない。アプリ版はその場でログインが終わる
            setBusy(false);
          } catch (e) {
            if (!isLoginCancelled(e)) setFailed(true);
            setBusy(false);
          }
        }}
        disabled={busy}
        className={buttonClass}
      >
        <GoogleLogo />
        {t("Google でログイン")}
      </button>
      {failed && <p className="text-red-300 text-xs mt-2">{t("ログインできませんでした")}</p>}
    </div>
  );
}

// Appleのヒューマンインターフェイスガイドラインに沿った黒いボタン（iOSアプリのみ）
export function AppleLoginButton() {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div>
      <button
        onClick={async () => {
          setBusy(true);
          setFailed(false);
          try {
            await signInWithApple();
          } catch (e) {
            if (!isLoginCancelled(e)) setFailed(true);
          }
          setBusy(false);
        }}
        disabled={busy}
        className="w-full flex items-center justify-center gap-2 bg-black text-white font-medium py-2.5 rounded-full hover:bg-gray-900 transition-colors disabled:opacity-60"
      >
        <svg viewBox="0 0 384 512" width="16" height="18" fill="currentColor" aria-hidden>
          <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
        </svg>
        {t("Appleでサインイン")}
      </button>
      {failed && <p className="text-red-300 text-xs mt-2">{t("ログインできませんでした")}</p>}
    </div>
  );
}

/** 使える方法のログインボタンをまとめて出す（iOSアプリは Apple → Google の順） */
export function LoginButtons({ next }: { next?: string }) {
  return (
    <div className="space-y-2">
      {canUseAppleLogin() && <AppleLoginButton />}
      <GoogleLoginButton next={next} />
    </div>
  );
}

// ホーム用。未ログインならログインボタン、ログイン中ならアカウント画面への入口を出す
export default function AccountSection() {
  const { t } = useI18n();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const ready = useAuthStore((s) => s.ready);

  if (!ready || !canUseGoogleLogin()) return null;

  if (user) {
    return (
      <button
        onClick={() => router.push("/account")}
        className="w-full mb-6 text-sm bg-black/25 border border-gold-400/40 rounded-xl px-4 py-2 text-white hover:bg-black/35 transition-colors"
      >
        <span className="text-green-300 mr-1">✓</span>
        {t("ログイン中")}
        <span className="text-red-100/70 ml-2">{t("アカウント ›")}</span>
      </button>
    );
  }

  return (
    <div className="mb-6">
      <LoginButtons />
      <p className="text-red-100/75 text-xs mt-2">{t("記録を引き継ぎ、ランキングの名前を自分専用にできます")}</p>
    </div>
  );
}
