"use client";

import { useI18n } from "@/i18n/client";
import { useCombatEffects } from "@/lib/combatPrefs";

const rowClass = "flex items-center gap-3 rounded-xl bg-black/25 px-3 py-3 text-sm text-white cursor-pointer";
const checkClass = "w-5 h-5 accent-yellow-400";

export default function CombatEffectsOptions() {
  const { t } = useI18n();
  const { gentle, setGentle, systemReduced, sound, setSound, haptic, setHaptic } = useCombatEffects();
  return (
    <div className="max-w-xs mx-auto mb-5 text-left space-y-2">
      <label className={rowClass}>
        <input type="checkbox" checked={sound} onChange={(event) => setSound(event.target.checked)} className={checkClass} />
        <span>{t("効果音")}</span>
      </label>
      <label className={rowClass}>
        <input type="checkbox" checked={haptic} onChange={(event) => setHaptic(event.target.checked)} className={checkClass} />
        <span>{t("振動")}</span>
      </label>
      <label className={rowClass}>
        <input type="checkbox" checked={gentle || systemReduced} disabled={systemReduced}
          onChange={(event) => setGentle(event.target.checked)} className={checkClass} />
        <span>{t("斬撃演出を控えめにする")}</span>
      </label>
      {systemReduced && <p className="mt-2 text-xs text-red-100/75">{t("端末の視差効果を減らす設定を適用中")}</p>}
    </div>
  );
}
