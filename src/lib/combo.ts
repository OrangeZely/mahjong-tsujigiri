// 演出用の連斬集計。通常・鬼斬りとも回答履歴から導き、配点や保存形式は変更しない。
export const COMBO_MILESTONES = [3, 5, 10, 20] as const;

export function comboStats(answers: readonly { isCorrect: boolean }[]) {
  let current = 0;
  let best = 0;
  for (const answer of answers) {
    current = answer.isCorrect ? current + 1 : 0;
    best = Math.max(best, current);
  }
  return { current, best };
}

export function nextComboTarget(combo: number): number | null {
  return COMBO_MILESTONES.find((target) => target > combo) ?? null;
}

export function comboMedal(combo: number) {
  if (combo >= 20) return "剣神";
  if (combo >= 10) return "無双";
  if (combo >= 5) return "烈火";
  if (combo >= 3) return "疾風";
  return null;
}

// 連斬数字の色の段階。0=通常、以後は勲章の節目ごとに1段上がる。
export function comboTier(combo: number): number {
  return COMBO_MILESTONES.filter((target) => combo >= target).length;
}

// 今回の正解の素点。鬼斬りでは1・2・4・8倍（以後8倍）。正答率加点は試合終了時。
export function correctAnswerGain(base: number, combo: number, oni: boolean): number {
  return base * (oni ? 2 ** Math.min(Math.max(combo - 1, 0), 3) : 1);
}

// 演出レベルの基準。そのプレイで正解により積み上げた点が素点の何倍かで決まる。
// 不正解でも下がらない（減点は結果の計算だけに入り、ここには含めない）。
const FX_LEVEL_UNITS = [3, 6, 10, 15] as const;

export function earnedScore(answers: readonly { isCorrect: boolean }[], base: number, oni: boolean): number {
  let combo = 0;
  let earned = 0;
  for (const answer of answers) {
    combo = answer.isCorrect ? combo + 1 : 0;
    if (answer.isCorrect) earned += correctAnswerGain(base, combo, oni);
  }
  return earned;
}

export function scoreFxLevel(earned: number, base: number): number {
  return FX_LEVEL_UNITS.filter((units) => earned >= units * base).length;
}
