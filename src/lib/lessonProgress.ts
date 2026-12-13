// ==================== 初心者レッスンの進捗 ====================
// 端末のlocalStorageに、修了したレッスンのIDだけを保存する

import { notifyLocalDataChanged } from "@/lib/localData";

const LESSON_PROGRESS_KEY = "tsujigiri_lessons_done";

export function getCompletedLessons(): string[] {
  try {
    const raw = localStorage.getItem(LESSON_PROGRESS_KEY);
    const ids: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function markLessonCompleted(id: string): string[] {
  const done = getCompletedLessons();
  if (done.includes(id)) return done;
  const next = [...done, id];
  try {
    localStorage.setItem(LESSON_PROGRESS_KEY, JSON.stringify(next));
  } catch {}
  notifyLocalDataChanged();
  return next;
}

// クラウドと統合した結果で置き換える（同期専用。変更通知は出さない）
export function replaceCompletedLessons(ids: string[]): void {
  try {
    localStorage.setItem(LESSON_PROGRESS_KEY, JSON.stringify(ids));
  } catch {}
}
