import type { Metadata } from "next";
import ScoreTable from "@/screens/ScoreTable";

export const metadata: Metadata = {
  title: "麻雀の点数表・符計算表・捲り表（早見表） | 麻雀 辻斬る！",
  description:
    "麻雀の点数早見表（子・親、ロン・ツモ、1〜4翻と満貫以上）と、符計算の早見表を1ページで確認できます。面子・雀頭・待ちの符、平和ツモや七対子など決まった符の手もまとめています。点棒状況を入れると、捲りに必要なロン・ツモの点数も計算できます。",
};

export default function ScoreTablePage() {
  return <ScoreTable />;
}
