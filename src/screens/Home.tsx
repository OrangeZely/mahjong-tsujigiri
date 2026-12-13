"use client";
import { useI18n } from "@/i18n/client";

import React, { useEffect, useState } from "react";
import { useRouter } from "@/i18n/client";
import { motion } from "framer-motion";
import { getBestScore } from "@/lib/history";
import { getRank } from "@/lib/ranks";
import { getPlayerName } from "@/lib/profile";
import { registerPlayerName } from "@/lib/cloudSync";
import { LOCAL_DATA_REPLACED_EVENT } from "@/lib/localData";
import { useAuthStore } from "@/store/authStore";
import AccountSection from "@/components/AccountSection";
import { PLAYER_NAME_EVENT } from "@/lib/liff";
import PurchaseSection from "@/components/PurchaseSection";
import AdBanner from "@/components/AdBanner";
import PlaysLeft from "@/components/PlaysLeft";
import AppPromoBanner from "@/components/AppPromoBanner";
import { LESSONS } from "@/lib/lessons";

export default function HomePage() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [bestScore, setBestScore] = useState(0);
  const [playerName, setPlayerNameState] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [editingName, setEditingName] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [nameError, setNameError] = useState("");
  const [registering, setRegistering] = useState(false);
  const nameTaken = useAuthStore((s) => s.nameTaken);
  const clearNameTaken = useAuthStore((s) => s.clearNameTaken);

  /* eslint-disable react-hooks/set-state-in-effect -- 端末保存値はハイドレーション後に読む */
  useEffect(() => {
    setBestScore(getBestScore());
    setPlayerNameState(getPlayerName());
    setLoaded(true);

    // LIFF（LINEミニアプリ）がプロフィール名を設定したら反映する
    const onLiffName = (e: Event) => {
      setPlayerNameState((e as CustomEvent<string>).detail);
    };
    // ログイン時の同期で最高スコアが増えたら表示を更新する
    const onReplaced = () => setBestScore(getBestScore());
    window.addEventListener(PLAYER_NAME_EVENT, onLiffName);
    window.addEventListener(LOCAL_DATA_REPLACED_EVENT, onReplaced);
    return () => {
      window.removeEventListener(PLAYER_NAME_EVENT, onLiffName);
      window.removeEventListener(LOCAL_DATA_REPLACED_EVENT, onReplaced);
    };
  }, []);

  // ログインしたとき、端末の名前がすでに他のプレイヤーのものだったら別名を入れてもらう
  useEffect(() => {
    if (!nameTaken) return;
    setNameInput(nameTaken);
    setEditingName(true);
    setNameError(t("「{name}」は他のプレイヤーが使っています。別の名前を登録してください", { name: nameTaken }));
  }, [nameTaken, t]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleRegister = async () => {
    const name = nameInput.trim();
    if (!name || registering) return;
    setRegistering(true);
    const result = await registerPlayerName(name);
    setRegistering(false);
    if (result === "taken") {
      setNameError(t("「{name}」は他のプレイヤーが使っています。別の名前を登録してください", { name }));
      return;
    }
    clearNameTaken();
    setNameError("");
    setPlayerNameState(name.slice(0, 20));
    setEditingName(false);
    setNameInput("");
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4">
      {/* タイトルは画像に描かれているので、見出しは読み上げ用にだけ残す */}
      <h1 className="sr-only">{t("麻雀 辻斬る！")}</h1>
      {/* トップ画像はボタンの列より広く取る。スマホでは左右の余白を詰めて少しでも大きく見せる */}
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="w-[calc(100%+1rem)] sm:w-full max-w-2xl mb-6"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero-tsujigiri.webp"
          alt=""
          width={1024}
          height={500}
          className="w-full h-auto rounded-2xl shadow-2xl shadow-black/50 ring-2 ring-gold-400/70"
        />
      </motion.div>
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="text-center w-full max-w-sm mx-auto"
      >

        {/* プレイヤー名 & 過去最高段位 */}
        {loaded && (playerName && !editingName ? (
          <div className="flex items-center justify-center gap-2 mb-6 flex-wrap">
            <div className="bg-black/25 rounded-xl px-4 py-2">
              <span className="text-red-100/75 text-xs mr-2">{t("雀士")}</span>
              <span className="text-white font-black">{playerName}</span>
              <button
                onClick={() => { setNameInput(playerName); setEditingName(true); }}
                className="ml-2 text-red-100/70 hover:text-gray-300 text-xs underline"
              >
                {t("変更")}</button>
            </div>
            {bestScore > 0 && (
              <div className="bg-gold-400/10 border border-gold-400/50 rounded-xl px-4 py-2">
                <span className="text-gold-300 text-xs mr-2">{t("最高段位")}</span>
                <span className="text-gold-400 font-black">{getRank(bestScore, locale)}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-black/25 border border-gold-400/40 rounded-2xl p-4 mb-6">
            <p className="text-white text-sm font-bold mb-3">
              {playerName ? t("プレイヤー名を変更") : t("⚔️ プレイヤー名を登録して参戦！")}
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder={t("プレイヤー名")}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={20}
                className="flex-1 min-w-0 bg-white/90 rounded-xl px-3 py-2 text-center text-gray-900 font-bold focus:outline-none placeholder-gray-400"
              />
              <button
                onClick={handleRegister}
                disabled={!nameInput.trim() || registering}
                className="bg-gold-400 text-gray-900 font-black px-4 py-2 rounded-xl hover:bg-gold-300 disabled:opacity-40 transition-colors"
              >
                {t("登録")}</button>
            </div>
            {nameError && <p className="text-orange-300 text-xs font-bold mt-2">{nameError}</p>}
            <p className="text-red-100/60 text-xs mt-2">
              {t("ランキングにはこの名前で自動登録されます")}</p>
          </div>
        ))}

        {loaded && <AccountSection />}

        {/* 清一色モード */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => router.push("/game?mode=speed")}
          className="cursor-pointer bg-gradient-to-br from-lacquer-600 to-lacquer-900 border-2 border-gold-400 rounded-2xl p-5 mb-4 text-left shadow-xl shadow-black/40"
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">⚡</span>
            <div>
              <div className="text-white font-black text-xl">{t("清一色モード")}</div>
              <div className="text-red-200 text-xs">{t("染め手特訓・高難易度")}</div>
            </div>
          </div>
          <div className="text-gray-300 text-sm space-y-1">
            <div>{t("・清一色の何切る問題に挑戦")}</div>
            <div>{t("・60秒間で何問正解できるか")}</div>
            <div>{t("・")}<span className="text-gold-300 font-bold">{t("👹鬼斬りモード")}</span>{t("は1問5秒＆連続正解で獲得点倍々")}</div>
          </div>
        </motion.div>

        {/* カジュアルモード（何切る） */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => router.push("/game?mode=casual")}
          className="cursor-pointer bg-gradient-to-br from-emerald-700 to-emerald-950 border-2 border-gold-400 rounded-2xl p-5 mb-4 text-left shadow-xl shadow-black/40"
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🧘</span>
            <div>
              <div className="text-white font-black text-xl">{t("何切るモード")}</div>
              <div className="text-emerald-300 text-xs">{t("60秒間で何問正解できるか")}</div>
            </div>
          </div>
          <div className="text-gray-300 text-sm space-y-1">
            <div>{t("・1問ごとの制限時間は")}<span className="text-gold-300 font-bold">{t("なし")}</span></div>
            <div>{t("・60秒間で解いた問題数を競う")}</div>
            <div>{t("・")}<span className="text-gold-300 font-bold">{t("👺鬼斬りモード")}</span>{t("は1問5秒＆連続正解で獲得点倍々")}</div>
          </div>
        </motion.div>

        {/* 符計算モード */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => router.push("/fu-game")}
          className="cursor-pointer bg-gradient-to-br from-purple-700 to-indigo-950 border-2 border-gold-400 rounded-2xl p-5 mb-4 text-left shadow-xl shadow-black/40"
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🧮</span>
            <div>
              <div className="text-white font-black text-xl">{t("符計算モード")}</div>
              <div className="text-purple-300 text-xs">{t("60秒間で符計算を何問解けるか")}</div>
            </div>
          </div>
          <div className="text-gray-300 text-sm space-y-1">
            <div>{t("・完成した手牌を見て合計符を4択で回答")}</div>
            <div>{t("・60秒間で解いた問題数を競う")}</div>
            <div>{t("・")}<span className="text-gold-300 font-bold">{t("👹鬼斬りモード")}</span>{t("は1問5秒＆連続正解で獲得点倍々")}</div>
          </div>
        </motion.div>

        {/* 初心者レッスン */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => router.push("/learn")}
          className="cursor-pointer bg-gradient-to-br from-blue-700 to-blue-950 border-2 border-gold-400 rounded-2xl p-5 mb-3 text-left shadow-xl shadow-black/40"
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">📖</span>
            <div>
              <div className="text-white font-black text-xl">{t("🔰 初心者レッスン")}</div>
              <div className="text-sky-300 text-xs">{t("ルール・役・何切るの基本を、図とクイズで学べるレッスン")}</div>
            </div>
          </div>
          <div className="text-gray-300 text-sm space-y-1">
            <div>{t("・全{n}レッスン、1つ3〜5分", { n: LESSONS.length })}</div>
            <div>{t("・プレイ回数は消費しません")}</div>
          </div>
        </motion.div>

        {/* 学習用の資料 */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => router.push("/guide")}
          className="w-full bg-black/25 border-2 border-gold-400/60 text-white font-bold py-3 rounded-xl hover:bg-gold-400/15 transition-colors"
        >
          {t("📚 何切るガイド・用語集")}</motion.button>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => router.push("/score-table")}
          className="mt-3 mb-8 w-full bg-black/25 border-2 border-gold-400/60 text-white font-bold py-3 rounded-xl hover:bg-gold-400/15 transition-colors"
        >
          {t("📊 点数表・符計算表・捲り表")}</motion.button>

        <AppPromoBanner />

        <PlaysLeft />

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => router.push("/premium")}
          className="mt-3 w-full bg-black/25 border-2 border-gold-400/60 text-white font-bold py-3 rounded-xl hover:bg-gold-400/15 transition-colors"
        >
          {t("⭐ プレミアム（プレイ無制限・広告なし）")}</motion.button>

        <div className="flex gap-3 justify-center">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => router.push("/ranking")}
            className="flex-1 bg-black/25 border-2 border-gold-400/60 text-white font-bold py-3 rounded-xl hover:bg-gold-400/15 transition-colors"
          >
            {t("🏆 ランキング")}</motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => router.push("/history")}
            className="flex-1 bg-black/25 border-2 border-gold-400/60 text-white font-bold py-3 rounded-xl hover:bg-gold-400/15 transition-colors"
          >
            {t("📜 プレイ履歴")}</motion.button>
        </div>

        <PurchaseSection />

        <div className="mt-6 flex gap-4 justify-center">
          <button
            onClick={() => router.push("/terms")}
            className="text-red-100/50 hover:text-red-100/80 text-xs underline transition-colors"
          >
            {t("利用規約")}</button>
          <button
            onClick={() => router.push("/privacy")}
            className="text-red-100/50 hover:text-red-100/80 text-xs underline transition-colors"
          >
            {t("プライバシーポリシー")}</button>
        </div>
      </motion.div>

      <AdBanner />
    </main>
  );
}
