import type { Viewport } from "next";
import RootLayout from "@/components/RootLayout";
export const metadata = { title: "麻雀 辻斬る！", description: "60秒挑戰日本麻將何切題與算符，鍛鍊你的牌效。" };
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // ネイティブで safe-area-inset-* を読めるようにする。globals.css の body 側で使う。
  viewportFit: "cover",
};
export default function Layout({children}: {children: React.ReactNode}) {return <RootLayout locale="zh-Hant">{children}</RootLayout>;}
