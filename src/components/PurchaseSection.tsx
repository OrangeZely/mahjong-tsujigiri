"use client";
import { useI18n } from "@/i18n/client";

import React, { useEffect, useState } from "react";
import { LocaleLink as Link } from "@/i18n/client";
import { motion } from "framer-motion";
import { Capacitor } from "@capacitor/core";
import { usePremiumStore } from "@/store/premiumStore";
import { DAILY_FREE_PLAYS } from "@/lib/playLimit";

// 課金プランの一覧（サブスク2種＋広告除去の買い切り）と購入の復元。
// ネイティブアプリでのみ表示する（Web版は購入手段が無いため）。
export default function PurchaseSection() {
  const { t } = useI18n();
  const {
    noAds,
    premium,
    loaded,
    prices,
    pricesLoading,
    purchasing,
    purchase,
    restore,
    reloadPrices,
  } = usePremiumStore();
  const [message, setMessage] = useState<string | null>(null);

  // ネイティブ判定・プラットフォーム判定はマウント後に行う。ビルド時のプリレンダリングでは
  // 常に false/web になるため、直接呼ぶとハイドレーションがずれる。
  const [isNative, setIsNative] = useState(false);
  const [platform, setPlatform] = useState<"ios" | "android" | "web">("web");
  /* eslint-disable react-hooks/set-state-in-effect -- ネイティブ・プラットフォーム判定はハイドレーション後に行う */
  useEffect(() => {
    setIsNative(Capacitor.isNativePlatform());
    setPlatform(Capacitor.getPlatform() as "ios" | "android" | "web");
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */
  const isAndroid = platform === "android";

  const hasAnyPrice = Boolean(prices.monthly || prices.annual || prices.remove_ads);

  // Web版・LINEミニアプリには購入手段が無いので、課金UIごと出さない。
  if (!isNative) return null;

  // ネイティブでは、価格が取れていなくても定期購読の開示事項と規約リンクを必ず出す。
  // App Store ガイドライン 3.1.2(c) はこれらがアプリ内に存在することを要求しており、
  // 価格取得の成否に連動して消えると審査でリジェクトされる。
  if (!loaded) return null;

  const handle = async (plan: "monthly" | "annual" | "remove_ads") => {
    setMessage(null);
    const outcome = await purchase(plan);
    if (outcome === "error") {
      setMessage(t("購入できませんでした。時間をおいて再度お試しください。"));
    }
  };

  const handleRestore = async () => {
    setMessage(null);
    const restored = await restore();
    setMessage(
      restored ? t("購入を復元しました") : t("復元できる購入が見つかりませんでした")
    );
  };

  return (
    <div className="mt-8 text-left">
      {premium ? (
        <p className="text-center text-sm text-emerald-400">
          {t("✓ プレミアム会員（無制限プレイ・広告なし）")}</p>
      ) : (
        <>
          <h2 className="text-center text-white font-bold mb-1">
            {t("プレミアムで制限解除")}</h2>
          <p className="text-center text-xs text-red-100/75 mb-3">
            {t("プレイ無制限・広告なし・毎月新しい問題が追加されます")}<br />
            {t("freeLimit", {limit: DAILY_FREE_PLAYS})}</p>

          {/* App Store ガイドライン 3.1.2 で必須の開示事項（Androidでも同内容をプラットフォームに合わせて表示） */}
          <p className="text-[11px] text-red-100/70 leading-relaxed mb-3">
            {t("プレミアムは自動更新される定期購読です。年額プランは1年ごと、月額プランは1ヶ月ごとに、 上記の内容をご利用いただけます。期間終了の24時間前までに解約されない限り自動更新され、 更新料金は")}{isAndroid ? t("Google Playの支払い方法") : "Apple ID"}{t("に請求されます。 解約は")}{isAndroid
              ? t("Google Playストアアプリの「お支払いと定期購入」")
              : t("iOSの「設定」→「サブスクリプション」")}{t("から いつでも行えます。")}</p>

          <div className="flex flex-col gap-2">
            {prices.annual && (
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => handle("annual")}
                disabled={purchasing !== null}
                className="w-full bg-gold-400/15 border-2 border-yellow-500 text-white font-bold py-3 rounded-xl hover:bg-gold-400/25 transition-colors disabled:opacity-50"
              >
                {purchasing === "annual"
                  ? t("処理中…")
                  : t("annualPrice", {price: prices.annual})}
              </motion.button>
            )}

            {prices.monthly && (
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => handle("monthly")}
                disabled={purchasing !== null}
                className="w-full bg-black/25 border-2 border-white/30 text-white font-bold py-3 rounded-xl hover:bg-black/35 transition-colors disabled:opacity-50"
              >
                {purchasing === "monthly"
                  ? t("処理中…")
                  : t("monthlyPrice", {price: prices.monthly})}
              </motion.button>
            )}
          </div>

          {/* 価格取得中・失敗時。無言で消えると購入手段が無いように見えるため、
              必ず状況を出し、その場でやり直せるようにする。 */}
          {!hasAnyPrice && (
            <div className="text-center mt-1">
              {pricesLoading ? (
                <p className="text-xs text-red-100/75">{t("購入プランを読み込み中…")}</p>
              ) : (
                <>
                  <p className="text-xs text-red-100/75 mb-2">
                    {t("購入プランを読み込めませんでした。")}<br />
                    {t("通信環境をご確認のうえ、もう一度お試しください。")}</p>
                  <button
                    onClick={() => reloadPrices()}
                    className="bg-black/25 border border-white/30 text-white text-sm px-6 py-2 rounded-xl hover:bg-black/35 transition-colors"
                  >
                    {t("再読み込み")}</button>
                </>
              )}
            </div>
          )}
        </>
      )}

      {/* 広告だけ消したい人向けの買い切り。サブスク加入者・購入済みには出さない */}
      {!noAds && prices.remove_ads && (
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => handle("remove_ads")}
          disabled={purchasing !== null}
          className="mt-3 w-full bg-black/20 border border-emerald-400/50 text-gray-200 text-sm py-2.5 rounded-xl hover:bg-emerald-400/15 transition-colors disabled:opacity-50"
        >
          {purchasing === "remove_ads"
            ? t("処理中…")
            : t("removeAdsPrice", {price: prices.remove_ads})}
        </motion.button>
      )}

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 justify-center">
        <button
          onClick={handleRestore}
          className="text-red-100/70 hover:text-gray-300 text-xs underline transition-colors"
        >
          {t("購入を復元")}</button>
        {/* App Store ガイドライン 3.1.2(c) が要求する EULA へのリンク（iOSのみ）。
            App Store Connect では Apple の標準EULAを使うと申告しているため、
            アプリ内からもその標準EULAに到達できるようにする。Google Playには同様の要求が無い。 */}
        {!isAndroid && (
          <a
            href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-red-100/70 hover:text-gray-300 text-xs underline transition-colors"
          >
            {t("利用規約（EULA）")}</a>
        )}
        <Link
          href="/terms"
          className="text-red-100/70 hover:text-gray-300 text-xs underline transition-colors"
        >
          {t("アプリ利用規約")}</Link>
        <Link
          href="/privacy"
          className="text-red-100/70 hover:text-gray-300 text-xs underline transition-colors"
        >
          {t("プライバシーポリシー")}</Link>
      </div>

      {message && (
        <p className="mt-2 text-center text-xs text-red-100/75">{message}</p>
      )}
    </div>
  );
}
