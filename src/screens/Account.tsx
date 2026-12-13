"use client";

import { useEffect, useState } from "react";
import { useI18n, useRouter } from "@/i18n/client";
import { useAuthStore } from "@/store/authStore";
import { canUseGoogleLogin, deleteAccount, signOut } from "@/lib/auth";
import { getPlayerName } from "@/lib/profile";
import { LoginButtons } from "@/components/AccountSection";

export default function AccountPage() {
  const { t } = useI18n();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const ready = useAuthStore((s) => s.ready);
  const [playerName, setPlayerName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  /* eslint-disable react-hooks/set-state-in-effect -- 端末保存値はハイドレーション後に読む */
  useEffect(() => {
    setPlayerName(getPlayerName());
  }, [user]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleDelete = async () => {
    if (!window.confirm(t("アカウントを削除しますか？ランキングのスコアとクラウドの記録も消え、元に戻せません。この端末の記録は残ります。"))) return;
    setBusy(true);
    const ok = await deleteAccount();
    setBusy(false);
    setMessage(ok ? t("アカウントを削除しました") : t("削除できませんでした。時間をおいてもう一度お試しください"));
  };

  const card = "bg-black/25 border border-gold-400/40 rounded-2xl p-5";

  return (
    <main className="min-h-screen p-4">
      <div className="max-w-md mx-auto py-6 space-y-5">
        <h1 className="text-3xl font-black text-white">{t("アカウント")}</h1>

        {message && <p className="bg-black/30 border border-gold-400/40 rounded-xl px-4 py-3 text-white text-sm">{message}</p>}

        {!canUseGoogleLogin() ? (
          <p className={`${card} text-red-100/75 text-sm`}>{t("アプリ版のログインは準備中です")}</p>
        ) : !ready ? null : user ? (
          <>
            <section className={card}>
              <p className="text-red-100/75 text-xs mb-1">{t("ログイン中のアカウント")}</p>
              <p className="text-white font-bold break-all">{user.email}</p>
              <p className="text-red-100/75 text-xs mt-4 mb-1">{t("プレイヤー名")}</p>
              <p className="text-white font-bold">{playerName || t("未登録")}</p>
              <p className="text-red-100/70 text-xs mt-4">{t("プレイ履歴・最高段位・レッスンの進捗は、このアカウントに自動で保存されます")}</p>
            </section>
            <button
              onClick={async () => {
                setBusy(true);
                await signOut();
                setBusy(false);
                router.push("/");
              }}
              disabled={busy}
              className="w-full bg-black/25 border-2 border-gold-400/60 text-white font-bold py-3 rounded-xl hover:bg-gold-400/15 transition-colors disabled:opacity-50"
            >
              {t("ログアウト")}
            </button>
            <button
              onClick={handleDelete}
              disabled={busy}
              className="w-full text-red-200 text-sm underline disabled:opacity-50"
            >
              {t("アカウントを削除")}
            </button>
          </>
        ) : (
          <section className={card}>
            <p className="text-white text-sm mb-4">{t("記録を引き継ぎ、ランキングの名前を自分専用にできます")}</p>
            <LoginButtons next="/account" />
          </section>
        )}

        <div className="text-center pt-2">
          <button onClick={() => router.push("/")} className="text-red-100/70 hover:text-white text-sm underline transition-colors">
            {t("トップに戻る")}
          </button>
        </div>
      </div>
    </main>
  );
}
