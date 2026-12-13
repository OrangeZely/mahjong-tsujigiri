import type { Metadata } from "next";
import Learn from "@/screens/Learn";

export const metadata: Metadata = { title: "리치 마작 초보자 레슨 | 마작 츠지기리!", description: "그림과 퀴즈로 배우는 무료 초보자 레슨: 패의 종류, 몸통과 머리, 화료형, 대기, 울기, 역, 한 국의 흐름, 첫 '무엇을 버릴까' 문제." };

export default function Page() {
  return <Learn />;
}
