"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useI18n, useRouter } from "@/i18n/client";
import Tile from "@/components/Tile";
import AdBanner from "@/components/AdBanner";
import { parseTileString } from "@/lib/mahjong";
import { LESSONS, lessonText, type Lesson, type LessonStep } from "@/lib/lessons";
import { getCompletedLessons, markLessonCompleted } from "@/lib/lessonProgress";
import { Tile as TileType } from "@/types/mahjong";

const tileKeyOf = (tile: TileType) => `${tile.suit}${tile.num}`;

// 空白区切りのまとまりごとに少し間を空け、1段に収まるよう等分する。
// 鳴いた面子（open）は実戦と同じく手牌の右側に、少し離して並べる
function TileGroups({
  tiles,
  open,
  onPick,
  pickedId,
  answers,
}: {
  tiles: string;
  open?: string;
  onPick?: (tile: TileType) => void;
  pickedId?: string;
  answers?: string[];
}) {
  const { t } = useI18n();
  const groups = useMemo(() => {
    let index = 0;
    // 同じ牌が別のまとまりにあっても id が重複しないよう、通し番号を付け直す
    const parse = (str: string, isOpen: boolean) =>
      str.split(" ").map((group) => ({
        isOpen,
        tiles: parseTileString(group).map((tile) => ({ ...tile, id: `${tile.id}_${index++}` })),
      }));
    return [...parse(tiles, false), ...(open ? parse(open, true) : [])];
  }, [tiles, open]);
  const answered = pickedId !== undefined;

  return (
    <div className="flex w-full justify-center items-start">
      {groups.map(({ isOpen, tiles: group }, g) => (
        <div
          key={g}
          className={`flex flex-col min-w-0 ${g === 0 ? "" : isOpen ? "ml-3" : "ml-1.5"}`}
          style={{ flex: `${group.length} 1 0`, maxWidth: `${group.length * 2.75}rem` }}
        >
          <div className="flex">
            {group.map((tile) => {
              const correct = answers?.includes(tileKeyOf(tile));
              return (
                <div key={tile.id} className="flex-1 min-w-0">
                  <Tile
                    tile={tile}
                    onClick={onPick && !answered ? onPick : undefined}
                    highlighted={answered && correct}
                    wrong={answered && tile.id === pickedId && !correct}
                  />
                </div>
              );
            })}
          </div>
          {isOpen && <span className="text-green-300 text-[10px] text-center mt-1">{t("鳴き")}</span>}
        </div>
      ))}
    </div>
  );
}

function StepView({
  step,
  onAnswered,
  onNext,
}: {
  step: LessonStep;
  onAnswered: (correct: boolean) => void;
  onNext: () => void;
}) {
  const { t, locale } = useI18n();
  const [choice, setChoice] = useState<number | null>(null);
  const [pickedId, setPickedId] = useState<string | undefined>();

  let isCorrect: boolean | null = null;
  if (step.kind === "choice" && choice !== null) isCorrect = choice === step.answer;
  if (step.kind === "pick" && pickedId !== undefined) {
    isCorrect = step.answers.includes(pickedId.split("_")[0]);
  }
  const answered = step.kind === "read" || isCorrect !== null;

  const choose = (index: number) => {
    if (step.kind !== "choice" || choice !== null) return;
    setChoice(index);
    onAnswered(index === step.answer);
  };

  const pick = (tile: TileType) => {
    if (step.kind !== "pick" || pickedId !== undefined) return;
    setPickedId(tile.id);
    onAnswered(step.answers.includes(tileKeyOf(tile)));
  };

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-black text-white leading-snug">
        {step.kind === "read" ? lessonText(step.title, locale) : lessonText(step.question, locale)}
      </h2>

      {step.kind === "read" && (
        <p className="text-gray-200 leading-relaxed whitespace-pre-line">{lessonText(step.body, locale)}</p>
      )}

      {step.tiles && (
        <div className="bg-green-900 border border-green-700 rounded-2xl px-2 py-4 shadow-xl">
          <TileGroups
            tiles={step.tiles}
            open={step.kind === "pick" ? undefined : step.open}
            onPick={step.kind === "pick" ? pick : undefined}
            pickedId={step.kind === "pick" ? pickedId : undefined}
            answers={step.kind === "pick" ? step.answers : undefined}
          />
        </div>
      )}

      {step.kind === "choice" && (
        <div className={step.options.every((o) => o.tiles) ? "flex justify-center gap-4" : "grid gap-2"}>
          {step.options.map((option, i) => {
            const state =
              choice === null ? "" : i === step.answer ? "correct" : i === choice ? "wrong" : "dim";
            if (option.tiles) {
              const tile = parseTileString(option.tiles)[0];
              return (
                <div key={i} className={`w-14 ${state === "dim" ? "opacity-50" : ""}`}>
                  <Tile
                    tile={{ ...tile, id: `${tile.id}_opt${i}` }}
                    onClick={choice === null ? () => choose(i) : undefined}
                    highlighted={state === "correct"}
                    wrong={state === "wrong"}
                  />
                </div>
              );
            }
            return (
              <button
                key={i}
                onClick={() => choose(i)}
                disabled={choice !== null}
                className={`w-full text-left rounded-xl px-4 py-3 font-bold border-2 transition-colors ${
                  state === "correct"
                    ? "bg-emerald-700 border-green-300 text-white"
                    : state === "wrong"
                      ? "bg-lacquer-950 border-red-300 text-white"
                      : state === "dim"
                        ? "bg-black/20 border-gold-400/20 text-red-100/70"
                        : "bg-black/25 border-gold-400/40 text-white hover:bg-black/35"
                }`}
              >
                {(option.label ? lessonText(option.label, locale) : undefined)}
              </button>
            );
          })}
        </div>
      )}

      {isCorrect !== null && step.kind !== "read" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-xl p-4 border ${
            isCorrect ? "bg-emerald-950/85 border-green-400/60" : "bg-black/30 border-red-300/70"
          }`}
        >
          <p className={`font-black mb-1 ${isCorrect ? "text-green-300" : "text-red-300"}`}>
            {isCorrect ? t("正解！") : t("不正解…")}
          </p>
          <p className="text-gray-200 text-sm leading-relaxed">{lessonText(step.explain, locale)}</p>
        </motion.div>
      )}

      {answered && (
        <button
          onClick={onNext}
          className="w-full bg-gold-400 hover:bg-gold-300 text-gray-900 font-black py-3 rounded-xl transition-colors"
        >
          {t("次へ")}
        </button>
      )}
    </div>
  );
}

function LessonPlayer({
  lesson,
  onExit,
  onComplete,
  nextLesson,
  onOpenNext,
  allDone,
}: {
  lesson: Lesson;
  onExit: () => void;
  onComplete: () => void;
  nextLesson?: Lesson;
  onOpenNext: () => void;
  allDone: boolean;
}) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const quizCount = lesson.steps.filter((s) => s.kind !== "read").length;
  const finished = stepIndex >= lesson.steps.length;

  const next = () => {
    if (stepIndex + 1 >= lesson.steps.length) onComplete();
    setStepIndex(stepIndex + 1);
    window.scrollTo({ top: 0 });
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onExit} className="text-red-100/75 hover:text-white text-sm underline shrink-0">
          {t("レッスン一覧")}
        </button>
        <div className="flex-1 h-2 bg-black/25 rounded-full overflow-hidden">
          <div
            className="h-full bg-gold-400 transition-all duration-300"
            style={{ width: `${(Math.min(stepIndex, lesson.steps.length) / lesson.steps.length) * 100}%` }}
          />
        </div>
      </div>

      {!finished ? (
        <>
          <p className="text-gold-300 text-xs font-bold mb-2">
            {lesson.emoji} {lessonText(lesson.title, locale)}
          </p>
          <StepView
            key={stepIndex}
            step={lesson.steps[stepIndex]}
            onAnswered={(correct) => correct && setCorrectCount((c) => c + 1)}
            onNext={next}
          />
        </>
      ) : (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center bg-black/20 border-2 border-gold-400/50 rounded-2xl p-6"
        >
          <div className="text-5xl mb-3">{lesson.emoji}</div>
          <h2 className="text-2xl font-black text-white mb-2">{t("レッスン修了！")}</h2>
          <p className="text-gray-300 text-sm mb-6">
            {t("クイズ {correct} / {total} 問正解", { correct: correctCount, total: quizCount })}
          </p>
          {nextLesson ? (
            <button
              onClick={onOpenNext}
              className="w-full bg-gold-400 hover:bg-gold-300 text-gray-900 font-black py-3 rounded-xl transition-colors mb-3"
            >
              {t("次のレッスンへ")} {nextLesson.emoji} {lessonText(nextLesson.title, locale)}
            </button>
          ) : (
            <>
              <p className="text-white font-bold mb-4">{allDone ? t("全レッスン修了！ 実際の何切る問題に挑戦してみよう") : t("実際の何切る問題に挑戦してみよう")}</p>
              <button
                onClick={() => router.push("/game?mode=casual")}
                className="w-full bg-gold-400 hover:bg-gold-300 text-gray-900 font-black py-3 rounded-xl transition-colors mb-3"
              >
                {t("何切るモードに挑戦 ⚔️")}
              </button>
              <button
                onClick={() => router.push("/guide")}
                className="w-full bg-black/25 border border-gold-400/40 text-white font-bold py-3 rounded-xl hover:bg-black/35 transition-colors mb-3"
              >
                {t("何切るガイドを読む")}
              </button>
            </>
          )}
          <button onClick={onExit} className="text-red-100/75 hover:text-white text-sm underline">
            {t("レッスン一覧")}
          </button>
        </motion.div>
      )}
    </div>
  );
}

export default function LearnPage() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [completed, setCompleted] = useState<string[]>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  /* eslint-disable react-hooks/set-state-in-effect -- 端末保存値はハイドレーション後に読む */
  useEffect(() => {
    setCompleted(getCompletedLessons());
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const open = (index: number) => {
    setOpenIndex(index);
    window.scrollTo({ top: 0 });
  };

  return (
    <main className="min-h-screen p-4">
      <div className="max-w-md mx-auto py-6">
        {openIndex !== null ? (
          <LessonPlayer
            key={LESSONS[openIndex].id}
            lesson={LESSONS[openIndex]}
            nextLesson={LESSONS[openIndex + 1]}
            onExit={() => setOpenIndex(null)}
            onComplete={() => setCompleted(markLessonCompleted(LESSONS[openIndex].id))}
            onOpenNext={() => open(openIndex + 1)}
            allDone={LESSONS.every((l) => completed.includes(l.id))}
          />
        ) : (
          <>
            <h1 className="text-3xl font-black text-white mb-1">{t("🔰 初心者レッスン")}</h1>
            <p className="text-red-100/75 text-sm mb-2">{t("麻雀のルールを基礎から、1つずつ学ぼう")}</p>
            <p className="text-gold-300 text-sm font-bold mb-6">
              {t("{done} / {total} レッスン修了", {
                done: LESSONS.filter((l) => completed.includes(l.id)).length,
                total: LESSONS.length,
              })}
            </p>

            <div className="space-y-3">
              {LESSONS.map((lesson, i) => {
                const done = completed.includes(lesson.id);
                return (
                  <motion.button
                    key={lesson.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => open(i)}
                    className={`w-full flex items-center gap-3 text-left rounded-2xl p-4 border-2 transition-colors ${
                      done ? "bg-green-900/40 border-green-600/60" : "bg-black/20 border-gold-400/30 hover:bg-black/25"
                    }`}
                  >
                    <span className="text-3xl shrink-0">{lesson.emoji}</span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-red-100/75 text-xs">
                        {t("レッスン{n}", { n: i + 1 })}
                      </span>
                      <span className="block text-white font-black">{lessonText(lesson.title, locale)}</span>
                      <span className="block text-red-100/75 text-xs mt-0.5">{lessonText(lesson.summary, locale)}</span>
                    </span>
                    {done && (
                      <span className="shrink-0 bg-green-500 text-gray-900 text-xs font-black px-2 py-1 rounded-full">
                        ✓ {t("修了")}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-8 text-center">
              <button
                onClick={() => router.push("/")}
                className="text-red-100/70 hover:text-gray-300 text-sm underline transition-colors"
              >
                {t("トップに戻る")}
              </button>
            </div>
          </>
        )}
      </div>
      <AdBanner />
    </main>
  );
}
