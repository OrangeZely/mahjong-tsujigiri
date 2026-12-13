import type { Metadata } from "next";
import ScoreTable from "@/screens/ScoreTable";

export const metadata: Metadata = { title: "리치 마작 점수표·부 계산표·역전표 | 마작 츠지기리!", description: "자와 친, 론과 쯔모의 점수 조견표(1–4판, 만관 이상), 부 계산표, 역전에 필요한 론·쯔모 계산기." };

export default function Page() {
  return <ScoreTable />;
}
