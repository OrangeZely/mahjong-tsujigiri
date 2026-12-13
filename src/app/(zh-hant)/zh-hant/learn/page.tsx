import type { Metadata } from "next";
import Learn from "@/screens/Learn";

export const metadata: Metadata = { title: "日本麻將新手課程 | 麻雀 辻斬る！", description: "免費的圖解與小測驗新手課程：牌的種類、面子與雀頭、和牌形、聽牌、鳴牌、役種、一局的流程，以及你的第一道何切題。" };

export default function Page() {
  return <Learn />;
}
