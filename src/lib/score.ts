// ==================== 点数計算 ====================
// 本場・供託は含まない。切り上げ満貫は採用しない（4翻30符・3翻60符は 7700 / 11600）

export const SCORE_FU = [20, 25, 30, 40, 50, 60, 70, 80, 90, 100, 110] as const;
export const SCORE_HAN = [1, 2, 3, 4] as const;

export type Payment =
  | { kind: "ron"; total: number }
  | { kind: "tsumo-dealer"; each: number } // 親のツモ: 子3人が同額（オール）
  | { kind: "tsumo"; fromNonDealer: number; fromDealer: number }; // 子のツモ: 子 / 親

const roundUp100 = (n: number) => Math.ceil(n / 100) * 100;

// 満貫以上の基本点
// to が null なら「from翻以上」
export const LIMIT_HANDS = [
  { key: "mangan", from: 5, to: 5, base: 2000 },
  { key: "haneman", from: 6, to: 7, base: 3000 },
  { key: "baiman", from: 8, to: 10, base: 4000 },
  { key: "sanbaiman", from: 11, to: 12, base: 6000 },
  { key: "yakuman", from: 13, to: null, base: 8000 },
] as const;

/** 存在しない組み合わせ（20符ロン・1翻20符・1翻25符・七対子の2翻ツモ） */
export function isImpossible(han: number, fu: number, tsumo: boolean): boolean {
  if (fu === 20) return !tsumo || han < 2;
  if (fu === 25) return han < 2 || (tsumo && han < 3);
  return false;
}

/** 基本点。満貫に届くなら 2000 で止める */
export function basePoints(han: number, fu: number): number {
  if (han >= 5) return 2000;
  return Math.min(fu * 2 ** (han + 2), 2000);
}

export function isMangan(han: number, fu: number): boolean {
  return basePoints(han, fu) === 2000;
}

export function paymentFromBase(base: number, dealer: boolean, tsumo: boolean): Payment {
  if (!tsumo) return { kind: "ron", total: roundUp100(base * (dealer ? 6 : 4)) };
  if (dealer) return { kind: "tsumo-dealer", each: roundUp100(base * 2) };
  return { kind: "tsumo", fromNonDealer: roundUp100(base), fromDealer: roundUp100(base * 2) };
}

export function payment(han: number, fu: number, dealer: boolean, tsumo: boolean): Payment {
  return paymentFromBase(basePoints(han, fu), dealer, tsumo);
}

// ==================== 捲り計算 ====================
// 点棒の動きを実際に適用して判定する。同点は捲りに含めない。

export type MakuriSituation = {
  scores: number[];
  me: number;
  dealer: number;
  honba: number;
  kyotaku: number; // 供託リーチ棒の本数
  target: number | "top"; // 特定の相手を捲る / 全員を上回る
};

export type MakuriRoute = { kind: "ron"; from: number } | { kind: "tsumo" };

export type MakuriHand = {
  han: number;
  fu: number | null; // 満貫以上は null
  limit: (typeof LIMIT_HANDS)[number]["key"] | null;
  base: number;
};

/** 基本点の低い順。同じ点数なら、見かける形（30符以上で符が低いもの）を先にする */
function handsByValue(tsumo: boolean): MakuriHand[] {
  const hands: MakuriHand[] = [];
  for (const han of SCORE_HAN) {
    for (const fu of SCORE_FU) {
      if (isImpossible(han, fu, tsumo) || isMangan(han, fu)) continue;
      hands.push({ han, fu, limit: null, base: basePoints(han, fu) });
    }
  }
  for (const limit of LIMIT_HANDS) {
    hands.push({ han: limit.from, fu: null, limit: limit.key, base: limit.base });
  }
  const rank = (fu: number | null) => (fu === null ? 0 : fu < 30 ? fu + 1000 : fu);
  return hands.sort((a, b) => a.base - b.base || rank(a.fu) - rank(b.fu));
}

export function makuriTargets(s: MakuriSituation): number[] {
  if (s.target !== "top") return [s.target];
  return s.scores.map((_, i) => i).filter((i) => i !== s.me);
}

export function isAheadOfTargets(s: MakuriSituation, scores: number[] = s.scores): boolean {
  return makuriTargets(s).every((i) => scores[s.me] > scores[i]);
}

/** アガった後の全員の点数 */
export function scoresAfterWin(s: MakuriSituation, route: MakuriRoute, base: number): number[] {
  const after = [...s.scores];
  const dealerWins = s.me === s.dealer;
  const pay = (from: number, amount: number) => {
    after[from] -= amount;
    after[s.me] += amount;
  };
  after[s.me] += s.kyotaku * 1000;

  if (route.kind === "ron") {
    const p = paymentFromBase(base, dealerWins, false);
    if (p.kind === "ron") pay(route.from, p.total + s.honba * 300);
    return after;
  }

  const p = paymentFromBase(base, dealerWins, true);
  s.scores.forEach((_, i) => {
    if (i === s.me) return;
    if (p.kind === "tsumo-dealer") pay(i, p.each + s.honba * 100);
    if (p.kind === "tsumo") pay(i, (i === s.dealer ? p.fromDealer : p.fromNonDealer) + s.honba * 100);
  });
  return after;
}

export function routeClears(s: MakuriSituation, route: MakuriRoute, base: number): boolean {
  return isAheadOfTargets(s, scoresAfterWin(s, route, base));
}

/** 条件を満たす最も安い手。役満でも届かなければ null */
export function minimumHand(s: MakuriSituation, route: MakuriRoute): MakuriHand | null {
  const hands = handsByValue(route.kind === "tsumo");
  return hands.find((hand) => routeClears(s, route, hand.base)) ?? null;
}

/** その翻で条件を満たす最小の符。どの符でも届かなければ null */
export function minimumFu(s: MakuriSituation, route: MakuriRoute, han: number): number | null {
  const tsumo = route.kind === "tsumo";
  const fu = SCORE_FU.find((f) => !isImpossible(han, f, tsumo) && routeClears(s, route, basePoints(han, f)));
  return fu ?? null;
}
