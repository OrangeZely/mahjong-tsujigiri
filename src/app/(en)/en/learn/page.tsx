import type { Metadata } from "next";
import Learn from "@/screens/Learn";

export const metadata: Metadata = {
  title: "Riichi mahjong lessons for beginners | Mahjong Tsujigiri!",
  description:
    "Free beginner lessons with pictures and quizzes: tiles, sets and the pair, winning hands, waits, calls, yaku, how a hand plays, and your first discard puzzles.",
};

export default function LearnPage() {
  return <Learn />;
}
