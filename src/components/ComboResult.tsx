"use client";

import type { GameAnswer } from "@/types/mahjong";
import { useI18n } from "@/i18n/client";
import { useCombatEffects } from "@/lib/combatPrefs";
import { comboStats, comboMedal, COMBO_MILESTONES, nextComboTarget } from "@/lib/combo";

export default function ComboResult({ answers }: { answers: GameAnswer[] }) {
  const { t } = useI18n();
  const { reduced } = useCombatEffects();
  const { best } = comboStats(answers);
  const next = nextComboTarget(best);
  return (
    <section className="combo-result" data-reduced={reduced} aria-label={t("今回の連斬勲章")}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-gold-300">{t("今回の連斬勲章")}</p>
          <p className="text-sm text-white mt-1">{t("最大連斬")}</p>
        </div>
        <p className="text-gold-300"><strong className="text-4xl font-black tabular-nums">{best}</strong><span className="ml-1 text-sm">{t("連斬")}</span></p>
      </div>
      <div className="combo-medals">
        {COMBO_MILESTONES.map((threshold, index) => {
          const earned = best >= threshold;
          const medal = comboMedal(threshold)!;
          return (
            <div key={threshold} className="combo-medal" data-earned={earned}
              style={{ animationDelay: `${index * 80}ms` }}
              aria-label={`${t(medal)}: ${t("{n}連斬", { n: threshold })} · ${earned ? t("達成") : t("未達成")}`}>
              <span className="combo-seal" aria-hidden="true">{earned ? "✦" : "◇"}</span>
              <span className="font-bold text-sm">{t(medal)}</span>
              <span className="text-xs">{t("{n}連斬", { n: threshold })}</span>
              <span className="text-xs">{earned ? t("達成") : t("未達成")}</span>
            </div>
          );
        })}
      </div>
      <p className="text-sm text-gold-300 mt-3">
        {next ? t("次は{n}連斬で「{medal}」", { n: next, medal: t(comboMedal(next)!) }) : t("全勲章達成！記録を伸ばそう")}
      </p>
    </section>
  );
}
