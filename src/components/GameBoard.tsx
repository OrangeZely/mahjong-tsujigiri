"use client";
import { useI18n } from "@/i18n/client";

import React, { useEffect, useRef } from "react";
import CombatFeedback from "@/components/CombatFeedback";
import { comboStats, earnedScore } from "@/lib/combo";
import { useGameStore } from "@/store/gameStore";
import Tile from "./Tile";
import { Tile as TileType } from "@/types/mahjong";
import { useTwoRowHand } from "@/lib/displayPrefs";

export default function GameBoard() {
  const { t } = useI18n();
  const {
    phase,
    gameMode,
    oniMode,
    problems,
    currentIndex,
    lastAnswer,
    gameTimeLeft,
    questionTimeLeft,
    answers,
    submitAnswer,
    tickGame,
  } = useGameStore();

  const [twoRows] = useTwoRowHand();
  const rafRef = useRef<number | null>(null);

  // ゲームタイマー（requestAnimationFrame）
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

  const problem = problems[currentIndex];
  if (!problem) return null;

  const gameSeconds = Math.ceil(gameTimeLeft / 1000);
  const questionSeconds = Math.ceil(questionTimeLeft / 1000);
  const questionProgress = (questionTimeLeft / 5000) * 100;
  const gameProgress = (gameTimeLeft / 60000) * 100;
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const totalAnswered = answers.length;

  // 鬼斬りモード: 現在の連続正解数（直近の不正解以降）と次の正解で得られる点
  const { current: combo } = comboStats(answers);
  const oniBase = gameMode === "casual" ? 100 : 1000;
  const nextGain = Math.min(oniBase * Math.pow(2, combo), oniBase * 8); // 素点の8倍で頭打ち

  const isDisabled = phase === "answered";

  return (
    <div data-combat-stage className="flex flex-col items-center gap-4 short:gap-2 w-full max-w-2xl md:max-w-4xl mx-auto px-1 sm:px-2 py-4 short:py-1">

      {/* 上部ステータスバー */}
      <div className="w-full flex items-center justify-between bg-lacquer-950/80 text-white rounded-xl px-4 py-3 short:py-1">
        {/* 残り時間 */}
        <div className="flex flex-col items-center min-w-[80px]">
          <span className="text-xs text-red-100/75">{t("残り時間")}</span>
          <span className={`text-3xl short:text-2xl font-black tabular-nums ${gameSeconds <= 10 ? "text-red-300 animate-pulse" : "text-white"}`}>
            {gameSeconds}
          </span>
        </div>

        {/* スコア */}
        <div className="flex flex-col items-center">
          <span className="text-xs text-red-100/75">{t("正解 / 回答")}</span>
          <span className="text-2xl font-bold">
            <span className="text-green-400">{correctCount}</span>
            <span className="text-red-100/70 text-lg"> / {totalAnswered}</span>
          </span>
        </div>

        {/* 問題番号 */}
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
              {gameMode === "casual" ? "👺" : "👹"} {t("次の正解")}{" "}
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
          ? lastAnswer.isCorrect ? "correct" : lastAnswer.tile.id === "timeout" ? "timeout" : "incorrect"
          : null}
        base={oniBase}
        oni={oniMode}
      />

      {/* ドラ表示 */}
      {problem.dora && problem.dora.length > 0 && (
        <div className="w-full bg-lacquer-950/80 rounded-xl px-3 py-2 short:py-1 border border-gold-500/50">
          <div className="flex items-center justify-center gap-3">
            <span className="text-gold-400 text-xs font-bold tracking-widest">{t("ドラ")}</span>
            <div className="flex gap-0.5">
              {problem.dora.map((tile) => (
                <Tile key={tile.id} tile={tile} size="sm" />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 副露牌エリア */}
      {problem.openSets && problem.openSets.length > 0 && (
        <div className="w-full bg-green-950 rounded-xl px-3 py-2 border border-green-700">
          <p className="text-center text-gold-400 text-xs mb-2 font-bold tracking-widest">{t("副 露")}</p>
          <div className="flex justify-center gap-3 flex-wrap">
            {problem.openSets.map((set, i) => (
              <div key={i} className="flex gap-0.5 bg-green-800 rounded-lg p-1 border border-gold-500/40">
                {set.map((tile) => (
                  <Tile key={tile.id} tile={tile} size="sm" />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* リーチ表示 */}
      {problem.isRiichi && (
        <div className="text-center">
          <span className="bg-red-600 text-white text-sm font-black px-4 py-1 rounded-full tracking-widest shadow-lg">
            {t("🀄 リーチ")}</span>
        </div>
      )}

      {/* 手牌エリア */}
      <div className="w-full bg-green-900 rounded-2xl px-1 sm:px-2 py-3 short:py-2 shadow-xl border border-green-700">
        <p className="text-center text-green-300 text-sm short:text-xs mb-3 short:mb-1.5 font-medium tracking-wide">
          {t("切る牌をタップ")}</p>
        {/* 1段なら牌の数で等分。2段表示は縦向きのスマホでだけ効かせ、半分ずつ2列に折り返す */}
        <div
          className={`grid w-full grid-cols-[repeat(var(--n),minmax(0,1fr))] ${
            twoRows ? "max-sm:portrait:grid-cols-[repeat(var(--half),minmax(0,1fr))] max-sm:portrait:gap-y-2" : ""
          }`}
          style={{ "--n": problem.tiles.length, "--half": Math.ceil(problem.tiles.length / 2) } as React.CSSProperties}
        >
          {problem.tiles.map((tile: TileType) => {
            let highlighted = false;
            let wrong = false;

            if (phase === "answered" && lastAnswer) {
              if (
                lastAnswer.isCorrect &&
                tile.id === lastAnswer.tile.id
              ) {
                highlighted = true;
              } else if (
                !lastAnswer.isCorrect &&
                tile.id === lastAnswer.tile.id
              ) {
                wrong = true;
              } else if (
                !lastAnswer.isCorrect &&
                problem.correctDiscards.includes(`${tile.suit}${tile.num}`)
              ) {
                highlighted = true; // 正解牌を緑で表示
              }
            }

            return (
              <Tile
                key={tile.id}
                tile={tile}
                onClick={isDisabled ? undefined : submitAnswer}
                disabled={isDisabled}
                highlighted={highlighted}
                wrong={wrong}
                size="md"
              />
            );
          })}
        </div>
      </div>

    </div>
  );
}
