import type { Locale } from "./locale";
import type { FuBreakdownItem, MentsuKind, WaitType } from "@/types/fu";
import type { Tile } from "@/types/mahjong";
import { tileLabel } from "@/lib/mahjong";
export const sets: Record<MentsuKind, Record<Locale, string>> = {
 shuntsu: {ja:"順子",en:"Sequence","zh-Hant":"順子",ko:"슌쯔"},
 ankou:{ja:"暗刻",en:"Concealed triplet","zh-Hant":"暗刻",ko:"암각"},
 minkou:{ja:"明刻",en:"Open triplet","zh-Hant":"明刻",ko:"명각"},
 ankan:{ja:"暗槓",en:"Concealed quad","zh-Hant":"暗槓",ko:"암깡"},
 minkan:{ja:"明槓",en:"Open quad","zh-Hant":"明槓",ko:"명깡"}
};
export const waits: Record<WaitType, Record<Locale, string>> = {
 ryanmen:{ja:"両面",en:"Two-sided","zh-Hant":"兩面",ko:"양면"},
 kanchan:{ja:"嵌張",en:"Closed wait","zh-Hant":"嵌張",ko:"간짱"},
 penchan:{ja:"辺張",en:"Edge wait","zh-Hant":"邊張",ko:"변짱"},
 tanki:{ja:"単騎",en:"Pair wait","zh-Hant":"單騎",ko:"단기"},
 shanpon:{ja:"双碰",en:"Double-pair wait","zh-Hant":"雙碰",ko:"샤보"}
};
const WINDS: Record<string, Record<"en" | "ko", string>> = {
 東:{en:"East",ko:"동"}, 南:{en:"South",ko:"남"}, 西:{en:"West",ko:"서"}, 北:{en:"North",ko:"북"}
};
export function windLabel(wind: string | undefined, locale: Locale) {
 if (!wind || locale === "ja" || locale === "zh-Hant") return wind;
 return WINDS[wind]?.[locale] ?? wind;
}
// 役牌の雀頭が何の理由で2符・4符になるか
const PAIR_REASONS: Record<Exclude<Locale, "ja">, Record<"dragon" | "double" | "round" | "seat", string>> = {
 en: {dragon:"dragon", double:"seat and round wind", round:"round wind", seat:"seat wind"},
 "zh-Hant": {dragon:"三元牌", double:"連風牌", round:"場風", seat:"自風"},
 ko: {dragon:"삼원패", double:"연풍패", round:"장풍", seat:"자풍"},
};
export function pairLabel(pair: Tile[], fu: number, original: string | undefined, locale: Locale): string {
 if (locale === "ja") return original ?? "";
 if (!fu || !pair[0]) return "";
 const reason = pair[0].num >= 5 ? "dragon" : fu === 4 ? "double" : original?.includes("場風") ? "round" : "seat";
 return `${tileLabel(pair[0], locale)} (${PAIR_REASONS[locale][reason]})`;
}
const FU_LABELS: Record<Exclude<Locale, "ja">, Record<"base" | "closedRon" | "tsumo" | "set" | "pair" | "wait", string>> = {
 en: {base:"Base fu", closedRon:"Closed hand won by discard", tsumo:"Self-draw", set:"Set", pair:"Value pair", wait:"Wait"},
 "zh-Hant": {base:"副底", closedRon:"門前榮和", tsumo:"自摸", set:"面子", pair:"役牌雀頭", wait:"聽牌"},
 ko: {base:"부저", closedRon:"멘젠 론", tsumo:"쯔모", set:"몸통", pair:"역패 머리", wait:"대기"},
};
export function fuItemLabel(item: FuBreakdownItem, locale: Locale): string {
 if (locale === "ja") return item.label;
 const L = FU_LABELS[locale];
 const sep = locale === "en" || locale === "ko" ? ": " : "：";
 switch(item.kind) {
  case "base": return L.base;
  case "closedRon": return L.closedRon;
  case "tsumo": return L.tsumo;
  case "set": return item.mentsu ? `${sets[item.mentsu.kind][locale]}${sep}${tileLabel(item.mentsu.tiles[0], locale)}` : L.set;
  case "pair": return `${L.pair}${sep}${pairLabel(item.pair ?? [], item.fu, item.label, locale)}`;
  case "wait": return item.waitType ? waits[item.waitType][locale] : L.wait;
  default: return item.label; // Older externally stored results remain readable.
 }
}
