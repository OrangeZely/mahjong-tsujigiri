import type { Metadata } from "next";
import ScoreTable from "@/screens/ScoreTable";

export const metadata: Metadata = { title: "日本麻將點數表・符數表・逆轉表 | 麻雀 辻斬る！", description: "莊家與閒家、榮和與自摸的點數速查表（1–4番與滿貫以上）、符數表，以及計算逆轉所需榮和或自摸的工具。" };

export default function Page() {
  return <ScoreTable />;
}
