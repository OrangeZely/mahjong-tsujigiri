import EnglishArticle from "@/components/EnglishArticle";
import Link from "next/link";
export const metadata = {"title": "何切練習指南 | 麻雀 辻斬る！", "description": "從每一張牌的判斷開始，打出更好的麻將。"};
const sections = [
  {
    "title": "什麼是何切題？",
    "paragraphs": [
      "「何切」題會給你一手牌，要你選出最適合打出的一張。每個選擇都會影響和牌的速度與手牌的價值。反覆練習單一判斷，不必打上百局完整牌局，也能學會辨認好的牌型。",
      "麻雀 辻斬る！以日本麻將（立直麻將）為主。這裡練的是做牌；實戰中還要注意對手、牌河、點數與局況。"
    ]
  },
  {
    "title": "1. 先看向聽數",
    "paragraphs": [
      "向聽數表示這手牌離聽牌還有多遠。先比較能讓向聽數最小的打法，沒有充分理由就不要讓手牌離聽牌更遠。"
    ]
  },
  {
    "title": "2. 數進張",
    "paragraphs": [
      "向聽數相同時，比較進張：能讓手牌前進的牌有幾種、還剩幾張。同樣是一向聽，聽牌的機率可能差很多。也要考慮最後聽牌的形狀好不好。"
    ]
  },
  {
    "title": "3. 衡量打點與安全",
    "paragraphs": [
      "效率差不多時，再比較寶牌、役種與打出牌的安全度。不要為了大牌而固執到幾乎和不了。實戰中若有危險的對手，防守可能更優先。"
    ]
  },
  {
    "title": "常見錯誤",
    "bullets": [
      "只看牌型漂亮，卻沒有數進張。",
      "為了留住孤張寶牌，犧牲了快很多的手牌。",
      "忘了看得到的牌會減少剩餘張數。",
      "把題目的答案當成放諸四海皆準的規則，忽略實戰局況。"
    ]
  },
  {
    "title": "簡單的練習流程",
    "paragraphs": [
      "先玩一局60秒，再回顧答案。答錯的牌型反覆練到能說明理由為止。鬼斬模式每題限時5秒，連續答對得分加倍，最高8倍。"
    ]
  }
];
export default function Page() { return <EnglishArticle locale="zh-Hant" title={"何切練習指南"} intro={"從每一張牌的判斷開始，打出更好的麻將。"} sections={sections} practice="/zh-hant/"><nav className="mt-8 grid gap-3"><Link className="text-gold-300 underline" href="/zh-hant/learn/">新手課程</Link><Link className="text-gold-300 underline" href="/zh-hant/guide/hai-koritsu/">牌效率</Link><Link className="text-gold-300 underline" href="/zh-hant/guide/chinitsu/">清一色的聽牌</Link><Link className="text-gold-300 underline" href="/zh-hant/guide/fu-calculation/">算符</Link><Link className="text-gold-300 underline" href="/zh-hant/score-table/">點數表・符數表</Link><Link className="text-gold-300 underline" href="/zh-hant/guide/glossary/">麻將用語集</Link></nav></EnglishArticle>; }
