import { DAILY_FREE_PLAYS } from "@/lib/playLimit";
import EnglishArticle from "@/components/EnglishArticle";
import Link from "next/link";
export const metadata = {"title": "使用條款 | 麻雀 辻斬る！", "description": "最後更新：2026年9月16日"};
const sections = [
  {
    "title": "同意",
    "paragraphs": [
      "本條款適用於 OrangeZely（以下稱「開發者」）提供的「麻雀 辻斬る！」（以下稱「本App」）。使用本App即表示你同意本條款。",
      "本中文版為參考譯文；如有歧義，以日文版為準。"
    ]
  },
  {
    "title": "1. 服務內容",
    "paragraphs": [
      "本App是可免費開始的麻將練習遊戲，你可以回答何切題與算符題並比拼分數。不需要註冊帳號。"
    ]
  },
  {
    "title": "2. 禁止事項",
    "bullets": [
      "以自動操作、竄改資料或其他不正當方式登錄分數。",
      "使用冒犯或不當的玩家名稱。",
      "妨礙本App運作。",
      "未經許可複製、轉載或販售本App的內容。",
      "其他開發者認為不適當的行為。"
    ]
  },
  {
    "title": "3. 排行榜",
    "paragraphs": [
      "登錄的玩家名稱與分數會公開給本App的使用者。對違反本條款的登錄，開發者可不經通知予以刪除。"
    ]
  },
  {
    "title": "4. 智慧財產權",
    "paragraphs": [
      "本App的題目資料、設計、軟體與其他內容的權利屬於開發者或各權利人。"
    ]
  },
  {
    "title": "5. 服務提供與免責",
    "paragraphs": [
      "本App依現狀提供，不保證其完整性、正確性或實用性。在法律允許的範圍內，開發者對使用本App所生之損失不負責任。本App可能不經通知而變更、暫停或終止。網路或裝置狀況可能導致無法正常運作。"
    ]
  },
  {
    "title": "6. 廣告",
    "paragraphs": [
      "本App可能顯示第三方廣告。關於廣告資料與隱私選擇，請參閱隱私權政策。"
    ]
  },
  {
    "title": "7. 付費方案",
    "bullets": [
      "高級會員為按月或按年自動續訂的訂閱，提供無限遊玩、無廣告，並每月新增題目。「移除廣告」是另外的一次性購買，只移除廣告，不提供無限遊玩。",
      "價格與幣別依地區而異。適用價格以App內顯示並在 App Store 或 Google Play 購買畫面確認的金額為準。購買僅限原生App。",
      "訂閱除非在續訂前取消，否則會自動續訂。App Store 訂閱請在目前期間結束前至少24小時取消；續訂費用會在最後24小時內向你的 Apple 帳號收取。Google Play 訂閱的續訂與取消依 Google Play 顯示的條款。",
      "若提供免費試用，除非在試用結束前取消，否則會轉為付費訂閱。在 App Store 購買訂閱時，免費試用中未使用的部分將失效。",
      "取消方式：iOS「設定」→ 你的名稱 →「訂閱項目」，或 Google Play →「付款和訂閱」。在已付費的期間結束前仍可使用。退款依各商店的政策與相關法律處理。",
      "重新安裝或更換裝置後，請用購買時的商店帳號進行「恢復購買」。"
    ]
  },
  {
    "title": "8. 條款變更",
    "paragraphs": [
      "本條款可能視需要修訂。重大變更會在本頁公告。變更後繼續使用即表示接受修訂後的條款。"
    ]
  },
  {
    "title": "9. 準據法",
    "paragraphs": [
      "本條款依日本法律解釋與適用，但不影響相關法律所賦予的強制性保護。"
    ]
  },
  {
    "title": "10. 聯絡方式",
    "paragraphs": [
      "mahjong.tsujigiri@gmail.com"
    ]
  }
];
export default function Page() { return <EnglishArticle locale="zh-Hant" title={"使用條款"} intro={"最後更新：2026年9月16日"} sections={sections} practice="/zh-hant/"><p className="mt-6">免費方案每日可玩 {DAILY_FREE_PLAYS} 次，於裝置當地時間午夜重置。</p><p className="mt-4"><Link className="text-gold-300 underline" href="/zh-hant/privacy/">隱私權政策</Link> · <a className="text-gold-300 underline" href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">Apple 標準使用者授權合約（EULA）</a></p></EnglishArticle>; }
