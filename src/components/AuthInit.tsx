"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/authStore";

// 起動時にログイン状態を確認し、ログイン中なら記録の同期を始める
export default function AuthInit() {
  const init = useAuthStore((s) => s.init);

  useEffect(() => {
    init();
  }, [init]);

  return null;
}
