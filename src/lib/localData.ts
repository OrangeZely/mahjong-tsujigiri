// ==================== 端末データの変更通知 ====================
// 履歴やレッスン進捗が変わったことを知らせる。ログイン中ならクラウド同期（cloudSync.ts）が拾って保存する

export const LOCAL_DATA_EVENT = "tsujigiri:local-data";

export function notifyLocalDataChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(LOCAL_DATA_EVENT));
}

// 同期で端末の記録が書き換わったことを知らせる。表示中の画面が読み直すのに使う
export const LOCAL_DATA_REPLACED_EVENT = "tsujigiri:local-data-replaced";

export function notifyLocalDataReplaced(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(LOCAL_DATA_REPLACED_EVENT));
}
