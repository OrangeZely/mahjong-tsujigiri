import type { Metadata } from "next";
import Learn from "@/screens/Learn";

export const metadata: Metadata = {
  title: "麻雀初心者レッスン — 牌・役・何切るの基本 | 麻雀 辻斬る！",
  description:
    "麻雀をこれから始める人向けの無料レッスン。牌の種類、面子と雀頭、アガリの形、待ち、鳴き、役、1局の流れ、はじめての何切るまで、図とクイズで1つずつ学べます。",
};

export default function LearnPage() {
  return <Learn />;
}
