"use client";
import { useI18n } from "@/i18n/client";

import React, { useEffect, useRef } from "react";
import CombatFeedback from "@/components/CombatFeedback";
import { comboStats, earnedScore } from "@/lib/combo";
import { useFuGameStore } from "@/store/fuGameStore";
import { FuHand, FuContextTags } from "@/components/FuHandDisplay";

export default function FuGameBoard() {
  const { t } = useI18n();
  const {
    phase,
    oniMode,
    rounds,
    currentIndex,
    lastAnswer,
    gameTimeLeft,
    questionTimeLeft,
    answers,
    submitAnswer,
    tickGame,
  } = useFuGameStore();

  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase !== "playing" && phase !== "answered") {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    const tick = () => {
      tickGame(Date.now());
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, tickGame]);

  const round = rounds[currentIndex];
  if (!round) return null;

  const gameSeconds = Math.ceil(gameTimeLeft / 1000);
  const questionSeconds = Math.ceil(questionTimeLeft / 1000);
  const questionProgress = (questionTimeLeft / 5000) * 100;
  const gameProgress = (gameTimeLeft / 60000) * 100;
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const totalAnswered = answers.length;

  const { current: combo } = comboStats(answers);
  const oniBase = 100;
  const nextGain = Math.min(oniBase * Math.pow(2, combo), oniBase * 8);

  const isDisabled = phase === "answered";

  return (
    <div data-combat-stage className="flex flex-col items-center gap-4 short:gap-2 w-full max-w-2xl mx-auto px-2 py-4 short:py-1">
      {/* 上部ステータスバー */}
      <div className="w-full flex items-center justify-between bg-lacquer-950/80 text-white rounded-xl px-4 py-3 short:py-1">
        <div className="flex flex-col items-center min-w-[80px]">
          <span className="text-xs text-red-100/75">{t("残り時間")}</span>
          <span className={`text-3xl short:text-2xl font-black tabular-nums ${gameSeconds <= 10 ? "text-red-300 animate-pulse" : "text-white"}`}>
            {gameSeconds}
          </span>
        </div>

        <div className="flex flex-col items-center">
          <span className="text-xs text-red-100/75">{t("正解 / 回答")}</span>
          <span className="text-2xl font-bold">
            <span className="text-green-400">{correctCount}</span>
            <span className="text-red-100/70 text-lg"> / {totalAnswered}</span>
          </span>
        </div>

        <div className="flex flex-col items-center min-w-[80px]">
          <span className="text-xs text-red-100/75">{t("問題")}</span>
          <span className="text-xl font-bold text-gold-300">#{currentIndex + 1}</span>
        </div>
      </div>

      {/* ゲーム進捗バー */}
      <div className="w-full h-2 bg-black/40 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-gold-500 to-gold-300 transition-none"
          style={{ width: `${gameProgress}%` }}
        />
      </div>

      {/* 問題タイマー＆コンボ（鬼斬りモードのみ） */}
      {oniMode && (
        <div className="w-full">
          <div className="flex justify-between text-sm text-red-100/70 mb-1">
            <span>
              {t("🧮 次の正解")}{" "}
              <span className={`font-bold ${combo > 0 ? "text-red-300" : "text-red-100/75"}`}>
                +{nextGain.toLocaleString()}{t("点")}</span>
              {combo > 0 && (
                <span className="ml-1 text-gold-400 font-bold">({combo}{t("連斬中!)")}</span>
              )}
            </span>
            <span className={questionSeconds <= 2 ? "text-orange-300 font-bold" : ""}>
              {questionSeconds}{t("秒")}</span>
          </div>
          <div className="w-full h-3 bg-black/40 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-none ${
                questionSeconds <= 2
                  ? "bg-red-500"
                  : questionSeconds <= 3
                  ? "bg-yellow-500"
                  : "bg-green-500"
              }`}
              style={{ width: `${questionProgress}%` }}
            />
          </div>
        </div>
      )}

      <CombatFeedback
        combo={combo}
        earned={earnedScore(answers, oniBase, oniMode)}
        answerCount={answers.length}
        outcome={phase === "answered" && lastAnswer
          ? lastAnswer.isCorrect ? "correct" : lastAnswer.chosenFu === -1 ? "timeout" : "incorrect"
          : null}
        base={oniBase}
        oni={oniMode}
      />

      {/* 状況タグ */}
      <FuContextTags problem={round.problem} />

      {/* 手牌 */}
      <div className="w-full bg-green-900 rounded-2xl px-2 py-4 short:py-2 shadow-xl border border-green-700">
        <p className="text-center text-green-300 text-sm short:text-xs mb-3 short:mb-1.5 font-medium tracking-wide">
          {t("この手牌の合計符は？（黄色い枠＝和了牌）")}</p>
        <FuHand problem={round.problem} />
      </div>

      {/* 4択 */}
      <div className="w-full grid grid-cols-2 short:grid-cols-4 gap-2">
        {round.choices.map((c) => {
          const isCorrectChoice = c === round.result.total;
          const isSelected = lastAnswer?.chosenFu === c;
          let cls = "bg-black/25 border-gold-400/40 text-white hover:bg-black/35";
          if (isDisabled) {
            if (isCorrectChoice) {
              cls = "bg-emerald-700 border-green-300 text-white";
            } else if (isSelected) {
              cls = "bg-lacquer-950 border-red-300 text-red-200";
            } else {
              cls = "bg-black/20 border-gold-400/20 text-red-100/70";
            }
          }
          return (
            <button
              key={c}
              onClick={isDisabled ? undefined : () => submitAnswer(c)}
              disabled={isDisabled}
              className={`border-2 rounded-xl py-4 short:py-2 font-black text-xl transition-colors ${cls}`}
            >
              {c}{t("符")}</button>
          );
        })}
      </div>
    </div>
  );
}
