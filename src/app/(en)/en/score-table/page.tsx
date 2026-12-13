import type { Metadata } from "next";
import ScoreTable from "@/screens/ScoreTable";

export const metadata: Metadata = {
  title: "Riichi mahjong score, fu and comeback tables | Mahjong Tsujigiri!",
  description:
    "Quick-reference scoring tables for non-dealer and dealer, ron and tsumo, 1–4 han and limit hands, a fu counting chart, and a calculator for the ron or tsumo you need to overtake another player.",
};

export default function ScoreTablePage() {
  return <ScoreTable />;
}
