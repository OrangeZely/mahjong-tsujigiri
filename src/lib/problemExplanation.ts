import translations from "@/i18n/problem-explanations.json";
import type { Problem, GameMode } from "@/types/mahjong";
import type { Locale } from "@/i18n/locale";
type Translation = {source: string; tiles: string[]; discards: string[]; en: string; "zh-Hant"?: string; ko?: string};
const tables = translations as Record<string, Record<string, Translation>>;

// 同梱の訳。問題の本文・手牌・正解がDBと一致するときだけ使う（IDを使い回して中身を変えた問題に古い訳を当てない）
function bundled(problem: Problem, mode: GameMode): Translation | undefined {
  const item = tables[mode === "casual" ? "problems_casual" : "problems"][problem.id];
  const tiles = problem.tiles.map(t => `${t.suit}${t.num}${t.isRed ? "r" : ""}`).sort();
  if (item && item.source === (problem.description ?? "") && JSON.stringify(item.tiles) === JSON.stringify(tiles) && JSON.stringify(item.discards) === JSON.stringify([...problem.correctDiscards].sort())) {
    return item;
  }
  return undefined;
}

// 解説文と、その文が実際に何語か。訳がなければ 繁中・韓国語 → 英語 → 日本語 の順に落とす
export function problemExplanation(problem: Problem, locale: Locale, mode: GameMode): {text: string; language: Locale} {
  if (locale === "ja") return {text: problem.description ?? "", language: "ja"};
  const item = bundled(problem, mode);
  if (locale !== "en" && item?.[locale]?.trim()) return {text: item[locale]!, language: locale};
  if (problem.descriptionEn?.trim()) return {text: problem.descriptionEn, language: "en"};
  if (item) return {text: item.en, language: "en"};
  return {text: problem.description ?? "", language: "ja"};
}
