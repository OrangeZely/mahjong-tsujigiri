"use client";
import { useI18n } from "@/i18n/client";

import ProblemExplanation from "@/components/ProblemExplanation";
import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import ComboResult from "@/components/ComboResult";
import { useCombatEffects } from "@/lib/combatPrefs";
import { GameResult } from "@/types/mahjong";
import { saveScore, fetchMyRank } from "@/lib/supabase";
import { useRouter } from "@/i18n/client";
import { useGameStore } from "@/store/gameStore";
import { tileLabel } from "@/lib/mahjong";
import { getRank } from "@/lib/ranks";
import { getPlayerName } from "@/lib/profile";
import { registerPlayerName } from "@/lib/cloudSync";
import { recordAnsweredCount, maybeRequestReview } from "@/lib/reviewPrompt";
import Tile from "@/components/Tile";

interface Props {
  result: GameResult;
  onReset: () => void;
}

export default function ResultModal({ result, onReset }: Props) {
  const { t, locale } = useI18n();
  const { reduced } = useCombatEffects();
  const [playerName, setPlayerName] = useState("");
  const [editingName, setEditingName] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [myRank, setMyRank] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const router = useRouter();
  const problems = useGameStore((s) => s.problems);
  const recordedRef = useRef(false);

  // 登録済みのプレイヤー名を読み込む
  /* eslint-disable react-hooks/set-state-in-effect -- 端末保存名はモーダル表示後に読む */
  useEffect(() => {
    const saved = getPlayerName();
    if (saved) {
      setPlayerName(saved);
    } else {
      setEditingName(true); // 未登録なら入力欄を表示
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // このセッションの回答数をレビュー依頼判定用の累計に加算する（1回だけ）
  useEffect(() => {
    if (recordedRef.current) return;
    recordedRef.current = true;
    recordAnsweredCount(result.totalAnswered);
  }, [result.totalAnswered]);

  const handleSave = async () => {
    const name = playerName.trim();
    if (!name) return;
    const takenMessage = t("「{name}」は他のプレイヤーが使っています。別の名前を登録してください", { name });
    setSaving(true);
    setNameError("");
    // 次回から自動で使う。ログイン中ならアカウントに確保する
    if ((await registerPlayerName(name)) === "taken") {
      setSaving(false);
      setNameError(takenMessage);
      setEditingName(true);
      return;
    }
    const [{ error }, rank] = await Promise.all([
      saveScore(name, result),
      fetchMyRank(result.score),
    ]);
    setSaving(false);
    if (!error) {
      setMyRank(rank);
      setSubmitted(true);
      setEditingName(false);
    } else if (/row-level security/i.test(error.message)) {
      // 確認と登録の間に他の人が名前を確保した場合
      setNameError(takenMessage);
      setEditingName(true);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={reduced ? { opacity: 0 } : { scale: 0.8, y: 40 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
      >
        {/* ヘッダー */}
        <div className="bg-gradient-to-r from-lacquer-900 to-lacquer-700 p-6 text-white text-center">
          <div className="text-4xl mb-1">⚔️</div>
          <h2 className="text-3xl font-black">{t("そこまで！")}</h2>
          {result.oniMode && (
            <div className="mt-1 inline-block bg-red-600 text-white text-xs font-black px-3 py-1 rounded-full">
              {result.gameMode === "casual" ? "👺" : "👹"} {t("鬼斬りモード")}</div>
          )}
        </div>

        {/* スコア */}
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-green-50 rounded-xl p-3">
              <div className="text-3xl font-black text-green-600">
                {result.correctCount}
              </div>
              <div className="text-xs text-gray-500 mt-1">{t("正解数")}</div>
            </div>
            <div className="bg-blue-50 rounded-xl p-3">
              <div className="text-3xl font-black text-blue-600">
                {result.totalAnswered}
              </div>
              <div className="text-xs text-gray-500 mt-1">{t("回答数")}</div>
            </div>
            <div className="bg-purple-50 rounded-xl p-3">
              <div className="text-3xl font-black text-purple-600">
                {result.accuracy}%
              </div>
              <div className="text-xs text-gray-500 mt-1">{t("正答率")}</div>
            </div>
          </div>

          {/* スコア & 格付け */}
          <div className="text-center bg-yellow-50 rounded-xl p-4">
            <div className="text-xs text-gray-500 mb-1">{t("スコア")}</div>
            <div className="text-5xl font-black text-yellow-600">
              {result.score.toLocaleString()}
            </div>
            <div className="mt-3 pt-3 border-t border-yellow-200">
              <div className="text-xs text-gray-500 mb-1">{t("格付け")}</div>
              <div className="text-2xl font-black text-orange-600">
                {getRank(result.score, locale)}
              </div>
            </div>
          </div>

          <ComboResult answers={result.answers} />

          {/* 再挑戦をランキング登録より先に見せる */}
          <button
            onClick={() => { void maybeRequestReview(); onReset(); }}
            className="w-full bg-gold-400 text-gray-900 rounded-xl py-3 font-black text-lg hover:bg-gold-300 transition-colors"
          >
            {t("もう一度プレイ 🔄")}
          </button>

          {myRank && (
            <div className="text-center text-indigo-600 font-bold text-lg">
              {t("🏆 あなたの順位:")}<span className="text-2xl">{myRank}{t("位")}</span>
            </div>
          )}

          {/* 名前入力 & 登録 */}
          {!submitted ? (
            <div className="space-y-3">
              {editingName ? (
                <input
                  type="text"
                  placeholder={t("プレイヤー名を入力")}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  maxLength={20}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-center text-lg focus:outline-none focus:border-indigo-400 placeholder-gray-500"
                />
              ) : (
                <div className="text-center text-sm text-gray-500">
                  <span className="font-bold text-gray-700">{playerName}</span> {t("として登録")}<button
                    onClick={() => setEditingName(true)}
                    className="ml-2 text-indigo-500 underline"
                  >
                    {t("名前を変更")}</button>
                </div>
              )}
              {nameError && <p className="text-center text-sm font-bold text-red-600">{nameError}</p>}
              <button
                onClick={handleSave}
                disabled={!playerName.trim() || saving}
                className="w-full bg-indigo-600 text-white rounded-xl py-3 font-bold text-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                {saving ? t("登録中...") : t("ランキングに登録 🏆")}
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                void maybeRequestReview();
                onReset();
                router.push("/ranking");
              }}
              className="w-full bg-yellow-500 text-white rounded-xl py-3 font-bold text-lg hover:bg-yellow-600 transition-colors"
            >
              {t("ランキングを見る")}</button>
          )}

          {/* 答え合わせ */}
          <button
            onClick={() => setShowDetails((v) => !v)}
            className="w-full bg-gray-100 text-gray-700 rounded-xl py-3 font-bold hover:bg-gray-200 transition-colors"
          >
            {showDetails ? t("答え合わせを閉じる ▲") : t("答え合わせを見る ▼")}
          </button>

          {showDetails && (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {result.answers.map((answer, i) => {
                const problem = problems.find((p) => p.id === answer.problemId);
                const discardedTile = answer.discardedTile;
                const isTimeout = !discardedTile || discardedTile.id === "timeout";
                return (
                  <div
                    key={i}
                    className={`rounded-xl p-3 border-2 ${answer.isCorrect ? "border-green-300 bg-green-50" : "border-red-300 bg-red-50"}`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-xl font-black ${answer.isCorrect ? "text-green-600" : "text-red-500"}`}>
                        {answer.isCorrect ? "○" : "✗"}
                      </span>
                      <span className="text-sm font-bold text-gray-600">{t("問題")}{i + 1}</span>
                    </div>

                    {/* 手牌 */}
                    {problem && (
                      <div className="flex flex-wrap gap-0.5 mb-2">
                        {problem.tiles.map((tile) => {
                          const isCorrectTile = problem.correctDiscards.includes(`${tile.suit}${tile.num}`);
                          const isChosen = !isTimeout && !!discardedTile && tile.suit === discardedTile.suit && tile.num === discardedTile.num;
                          return (
                            <Tile
                              key={tile.id}
                              tile={tile}
                              size="sm"
                              highlighted={isCorrectTile}
                              wrong={isChosen && !answer.isCorrect}
                            />
                          );
                        })}
                      </div>
                    )}

                    <div className="text-xs space-y-0.5">
                      <div>
                        <span className="text-gray-500">{t("正解:")}</span>
                        <span className="font-bold text-green-700">
                          {problem?.correctDiscards.map((cd) => {
                            const suit = cd[0] as import("@/types/mahjong").Suit;
                            const num = parseInt(cd[1]);
                            return tileLabel({ suit, num, id: cd }, locale);
                          }).join(" / ")}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">{t("あなた:")}</span>
                        <span className={`font-bold ${answer.isCorrect ? "text-green-700" : "text-red-600"}`}>
                          {isTimeout || !discardedTile ? t("時間切れ") : tileLabel(discardedTile, locale)}
                        </span>
                      </div>
                      {problem?.description && (
                        <div className="mt-2 text-base leading-relaxed text-gray-700 bg-white/70 rounded-lg px-3 py-2">
                          <ProblemExplanation problem={problem} mode={result.gameMode} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* トップに戻る */}
          <button
            onClick={() => {
              void maybeRequestReview();
              onReset();
              router.push("/");
            }}
            className="w-full bg-gray-100 text-gray-700 rounded-xl py-3 font-bold hover:bg-gray-200 transition-colors"
          >
            {t("トップに戻る 🏠")}</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
