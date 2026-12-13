import type { Viewport } from "next";
import RootLayout from "@/components/RootLayout";
export const metadata = { title: "마작 츠지기리!", description: "60초 '무엇을 버릴까'와 부 계산 챌린지로 리치 마작 실력을 키우세요." };
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // ネイティブで safe-area-inset-* を読めるようにする。globals.css の body 側で使う。
  viewportFit: "cover",
};
export default function Layout({children}: {children: React.ReactNode}) {return <RootLayout locale="ko">{children}</RootLayout>;}
