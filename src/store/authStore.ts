import { create } from "zustand";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { startSync, stopSync } from "@/lib/cloudSync";
import { canUseGoogleLogin } from "@/lib/auth";
import { linkPurchasesToAccount } from "@/lib/purchases";
import { usePremiumStore } from "@/store/premiumStore";

interface AuthState {
  user: User | null;
  ready: boolean; // 起動時のログイン状態の確認が済んだか（済むまでボタンを出さない）
  nameTaken: string | null; // ログイン時、端末の名前が他人に確保済みだった
  init: () => void;
  clearNameTaken: () => void;
}

let initialized = false;

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  ready: false,
  nameTaken: null,

  init: () => {
    if (initialized) return;
    initialized = true;
    if (!canUseGoogleLogin()) {
      set({ ready: true });
      return;
    }
    supabase.auth.onAuthStateChange((event, session) => {
      const user = session?.user ?? null;
      set({ user, ready: true });
      if (!user) {
        stopSync();
        if (event === "SIGNED_OUT") {
          setTimeout(async () => {
            await linkPurchasesToAccount(null);
            await usePremiumStore.getState().load();
          }, 0);
        }
        return;
      }
      // コールバック内で Supabase を呼ぶと応答待ちが詰まるので、処理を後ろに回す（Supabase の注意事項）
      if (event === "INITIAL_SESSION" || event === "SIGNED_IN") {
        setTimeout(async () => {
          // アプリで買ったプレミアムをアカウントに紐づけ、Web版でも有効にする（ネイティブ版はここで購入状態を取り直す）
          await linkPurchasesToAccount(user.id);
          await usePremiumStore.getState().load();
          const { nameTaken } = await startSync(user.id);
          if (nameTaken) set({ nameTaken });
        }, 0);
      }
    });
  },

  clearNameTaken: () => set({ nameTaken: null }),
}));
