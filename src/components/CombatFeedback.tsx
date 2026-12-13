"use client";

import { useEffect, useEffectEvent, useRef, type CSSProperties } from "react";
import { useI18n } from "@/i18n/client";
import { playCombatBurst, playCombatHaptic, playCombatSound, shakeCombatStage, watchCombatTaps } from "@/lib/combatFx";
import { useCombatEffects } from "@/lib/combatPrefs";
import { comboMedal, COMBO_MILESTONES, comboTier, correctAnswerGain, nextComboTarget, scoreFxLevel } from "@/lib/combo";

interface Props {
  combo: number;
  earned: number;
  answerCount: number;
  outcome: "correct" | "incorrect" | "timeout" | null;
  base: number;
  oni: boolean;
}

/** 固定の高さの演出帯。手牌・選択肢には重ねず、回答待ち500ms以内に完結する。 */
export default function CombatFeedback({ combo, earned, answerCount, outcome, base, oni }: Props) {
  const { t } = useI18n();
  const { reduced, sound, haptic } = useCombatEffects();
  const bandRef = useRef<HTMLDivElement>(null);
  const correct = outcome === "correct";
  const milestone = correct && COMBO_MILESTONES.some((n) => n === combo);
  const medal = comboMedal(combo);
  const target = nextComboTarget(combo);
  const gain = correctAnswerGain(base, combo, oni);
  // 演出の強さは連斬ではなく、そのプレイの獲得点で上がる。
  const fxLevel = scoreFxLevel(earned, base);
  const levelUp = correct && fxLevel > scoreFxLevel(earned - gain, base);
  const headline = outcome === "timeout" ? t("時間切れ")
    : outcome === "incorrect" ? t("✗ 不正解")
    : correct ? (levelUp ? t("斬撃 Lv.{n}！", { n: fxLevel + 1 }) : milestone && medal ? t(medal) : t("一閃！"))
    : combo > 0 ? t("その調子、次の一打へ") : t("正解をつないで連斬！");

  useEffect(() => watchCombatTaps(), []);

  // 回答ごとに1回だけ鳴らす。設定変更などの再描画では再生しない。
  const playFx = useEffectEvent((result: NonNullable<Props["outcome"]>) => {
    if (sound) playCombatSound(result, fxLevel, levelUp);
    if (haptic) playCombatHaptic(result, levelUp);
    if (reduced) return;
    shakeCombatStage(result, levelUp);
    if (result === "correct") {
      playCombatBurst(fxLevel, levelUp, gain, bandRef.current?.getBoundingClientRect());
    }
  });
  useEffect(() => {
    if (outcome) playFx(outcome);
  }, [answerCount, outcome]);

  return (
    <div ref={bandRef} className="combat-feedback" data-reduced={reduced} data-outcome={outcome ?? "ready"} data-tier={comboTier(combo)}>
      <div className="combat-feedback-content">
        <div className="combat-copy" role="status" aria-live="polite" aria-atomic="true">
          <div key={`${answerCount}-${outcome}`} className={correct ? "combat-headline combat-hit" : "combat-headline"}>
            {headline}
          </div>
          <div className="combat-caption">
            {correct ? `${t("✓ 正解！")} +${gain.toLocaleString()}${t("点")}`
              : outcome ? t("切り替えて、次の一打へ")
              : target ? t("あと{n}連斬で次の勲章", { n: target - combo }) : t("全勲章達成！記録を伸ばそう")}
          </div>
        </div>
        <div className="combat-counter" aria-label={t("{n}連斬", { n: combo })}>
          <span key={combo} className={correct ? "combat-number combat-hit" : "combat-number"}>{combo}</span>
          <span className="combat-counter-label">{t("連斬")}</span>
        </div>
      </div>
      {correct && !reduced && (
        <div key={answerCount} className="combat-strike" aria-hidden="true">
          <i className="combat-slash" />
          {levelUp && <i className="combat-slash combat-slash-cross" />}
          {(levelUp ? [-66, -38, -14, 19, 42, 68] : [-38, 19, 42]).map((angle) => (
            <i key={angle} className="combat-spark" style={{ "--angle": `${angle}deg` } as CSSProperties} />
          ))}
        </div>
      )}
      <div className="combat-track" aria-hidden="true">
        <span style={{ width: `${target ? Math.min(100, combo / target * 100) : 100}%` }} />
      </div>
    </div>
  );
}
