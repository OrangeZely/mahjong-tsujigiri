// ==================== 記録のクラウド同期 ====================
// ログイン中だけ動く。ログインした瞬間に端末とアカウントの記録を統合し、
// 以後は端末の記録が変わるたびに（少し待ってまとめて）アカウントへ保存する。
// テーブルは supabase/migrations/20261026_accounts.sql。

import { supabase } from "@/lib/supabase";
import { getBestScore, loadHistory, MAX_HISTORY, replaceLocalHistory, type GameRecord } from "@/lib/history";
import { getCompletedLessons, replaceCompletedLessons } from "@/lib/lessonProgress";
import { getPlayerName, setPlayerName } from "@/lib/profile";
import { PLAYER_NAME_EVENT } from "@/lib/liff";
import { LOCAL_DATA_EVENT, notifyLocalDataReplaced } from "@/lib/localData";
import { mergeProgress } from "@/lib/syncMerge";

const PUSH_DELAY_MS = 1500;
const UNIQUE_VIOLATION = "23505";

let currentUserId: string | null = null;
let pushTimer: ReturnType<typeof setTimeout> | null = null;

function announcePlayerName(name: string): void {
  window.dispatchEvent(new CustomEvent<string>(PLAYER_NAME_EVENT, { detail: name }));
}

async function pushProgress(): Promise<void> {
  const userId = currentUserId;
  if (!userId) return;
  const { error } = await supabase.from("user_progress").upsert(
    { user_id: userId, history: loadHistory(), best_score: getBestScore(), lessons_done: getCompletedLessons() },
    { onConflict: "user_id" },
  );
  if (error) console.warn("progress sync failed:", error.message);
}

function schedulePush(): void {
  if (!currentUserId) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    pushTimer = null;
    void pushProgress();
  }, PUSH_DELAY_MS);
}

/**
 * ログイン直後に呼ぶ。端末とアカウントの記録を統合し、以後の変更を保存し始める。
 * 端末の名前が他人に確保済みだった場合はその名前を返す（画面で別名を入れてもらう）。
 */
export async function startSync(userId: string): Promise<{ nameTaken: string | null }> {
  if (currentUserId === userId) return { nameTaken: null };
  stopSync();
  currentUserId = userId;
  window.addEventListener(LOCAL_DATA_EVENT, schedulePush);

  const [progress, profile] = await Promise.all([
    supabase.from("user_progress").select("history, best_score, lessons_done").eq("user_id", userId).maybeSingle(),
    supabase.from("profiles").select("player_name").eq("user_id", userId).maybeSingle(),
  ]);

  if (progress.error) {
    console.warn("progress load failed:", progress.error.message);
  } else {
    const cloud = progress.data;
    const merged = mergeProgress(
      { history: loadHistory(), bestScore: getBestScore(), lessonsDone: getCompletedLessons() },
      {
        history: Array.isArray(cloud?.history) ? (cloud.history as GameRecord[]) : [],
        bestScore: cloud?.best_score ?? 0,
        lessonsDone: cloud?.lessons_done ?? [],
      },
      MAX_HISTORY,
    );
    replaceLocalHistory(merged.history, merged.bestScore);
    replaceCompletedLessons(merged.lessonsDone);
    notifyLocalDataReplaced();
    await pushProgress();
  }

  if (profile.error) {
    console.warn("profile load failed:", profile.error.message);
    return { nameTaken: null };
  }
  const accountName = profile.data?.player_name;
  if (accountName) {
    // アカウントの名前を正とする（別の端末で付けた名前に揃える）
    if (accountName !== getPlayerName()) {
      setPlayerName(accountName);
      announcePlayerName(accountName);
    }
    return { nameTaken: null };
  }
  const localName = getPlayerName();
  if (!localName) return { nameTaken: null };
  const result = await registerPlayerName(localName);
  return { nameTaken: result === "taken" ? localName : null };
}

export function stopSync(): void {
  if (pushTimer) {
    clearTimeout(pushTimer);
    pushTimer = null;
  }
  window.removeEventListener(LOCAL_DATA_EVENT, schedulePush);
  currentUserId = null;
}

/**
 * プレイヤー名を登録する。ログイン中はアカウントに確保し、未ログインなら他人の確保済みでないかだけ確かめる。
 * 確認の通信に失敗したときは、遊べなくならないよう端末にだけ保存して進める（ランキング登録時にDB側でも弾かれる）。
 */
export async function registerPlayerName(name: string): Promise<"ok" | "taken"> {
  const trimmed = name.trim().slice(0, 20);
  if (!trimmed) return "ok";

  if (currentUserId) {
    const { error } = await supabase
      .from("profiles")
      .upsert({ user_id: currentUserId, player_name: trimmed }, { onConflict: "user_id" });
    if (error?.code === UNIQUE_VIOLATION) return "taken";
    if (error) console.warn("profile save failed:", error.message);
  } else {
    const { data, error } = await supabase.rpc("name_claimed_by_other", { name: trimmed });
    if (!error && data === true) return "taken";
  }

  setPlayerName(trimmed);
  return "ok";
}
