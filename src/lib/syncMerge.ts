// ==================== 端末とクラウドの記録の統合 ====================
// ログインした瞬間に、端末に残っている記録とアカウントの記録をまとめる。
// どちらかを捨てると機種変更前の記録やログイン前に遊んだ分が消えるので、常に和集合をとる。

import type { GameRecord } from "@/lib/history";

export interface ProgressSnapshot {
  history: GameRecord[];
  bestScore: number;
  lessonsDone: string[];
}

/** 記録IDで重複を除き、新しい順に max 件まで残す */
export function mergeHistory(a: GameRecord[], b: GameRecord[], max: number): GameRecord[] {
  const byId = new Map<string, GameRecord>();
  for (const record of [...a, ...b]) {
    if (record && typeof record.id === "string" && !byId.has(record.id)) byId.set(record.id, record);
  }
  return [...byId.values()]
    .sort((x, y) => (y.playedAt ?? "").localeCompare(x.playedAt ?? ""))
    .slice(0, max);
}

/** 修了レッスンは順番を保ったまま和集合にする */
export function mergeLessons(a: string[], b: string[]): string[] {
  return [...new Set([...a, ...b].filter((id) => typeof id === "string"))];
}

export function mergeProgress(local: ProgressSnapshot, cloud: ProgressSnapshot, maxHistory: number): ProgressSnapshot {
  const history = mergeHistory(local.history, cloud.history, maxHistory);
  return {
    history,
    // 最高スコアは履歴の上限から外れた試合の分も残したいので、保存値と履歴の両方から取る
    bestScore: Math.max(local.bestScore || 0, cloud.bestScore || 0, ...history.map((r) => r.score || 0)),
    lessonsDone: mergeLessons(local.lessonsDone, cloud.lessonsDone),
  };
}
