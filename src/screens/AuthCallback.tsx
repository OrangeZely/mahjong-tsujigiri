"use client";

import { useEffect, useState } from "react";
import { useI18n, useRouter } from "@/i18n/client";
import { supabase } from "@/lib/supabase";
import { safeNextPath } from "@/lib/auth";

// Googleから戻ってくるページ。URLの code は Supabase が自動で引き換えるので、完了を待って元の画面へ戻す
export default function AuthCallbackPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = safeNextPath(params.get("next"));
    if (params.get("error")) {
      // ログイン画面で「キャンセル」した場合など
      // eslint-disable-next-line react-hooks/set-state-in-effect -- URLはハイドレーション後に読む
      setFailed(true);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace(next);
      else setFailed(true);
    });
  }, [router]);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 gap-6 text-center">
      {failed ? (
        <>
          <p className="text-white font-bold">{t("ログインできませんでした")}</p>
          <p className="text-red-100/75 text-sm">{t("もう一度お試しください")}</p>
          <button
            onClick={() => router.replace("/")}
            className="bg-gold-400 hover:bg-gold-300 text-gray-900 font-black px-8 py-3 rounded-xl transition-colors"
          >
            {t("トップに戻る")}
          </button>
        </>
      ) : (
        <>
          <div className="text-5xl animate-spin">⚔️</div>
          <p className="text-white font-bold">{t("ログイン中…")}</p>
        </>
      )}
    </main>
  );
}
