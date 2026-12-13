import EnglishArticle from "@/components/EnglishArticle";
import Link from "next/link";
export const metadata = {"title": "怎麼算符 | 麻雀 辻斬る！", "description": "練習日本麻將計分中與牌型有關的部分。"};
const sections = [
  {
    "title": "符與番",
    "paragraphs": [
      "符是依手牌形狀與和牌方式計算的點數單位；番來自役種與寶牌。兩者都會影響最後的點數，實際支付還取決於莊閒、和牌方式與點數上限。算符模式只問符數。"
    ]
  },
  {
    "title": "1. 副底與和牌方式",
    "bullets": [
      "一般四面子一雀頭的手牌從20符開始。",
      "門前榮和加10符。",
      "自摸加2符；但門前平和自摸固定為20符。"
    ]
  },
  {
    "title": "2. 面子",
    "paragraphs": [
      "順子不加符。刻子與槓子依明暗，以及是中張牌（2–8）還是么九牌而定。靠榮和完成的刻子，即使手牌仍是門前，計符時也算明刻。"
    ],
    "table": [
      [
        "面子",
        "中張牌（2–8）",
        "么九牌・字牌"
      ],
      [
        "明刻",
        "2符",
        "4符"
      ],
      [
        "暗刻",
        "4符",
        "8符"
      ],
      [
        "明槓",
        "8符",
        "16符"
      ],
      [
        "暗槓",
        "16符",
        "32符"
      ]
    ]
  },
  {
    "title": "3. 雀頭",
    "paragraphs": [
      "三元牌的雀頭加2符；自風或場風的雀頭加2符。本App在雀頭同時是自風與場風（連風牌）時算4符。其他雀頭不加符。連風牌雀頭的算法依規則可能不同。"
    ]
  },
  {
    "title": "4. 聽牌",
    "paragraphs": [
      "嵌張、邊張、單騎加2符。兩面與雙碰不加符。"
    ]
  },
  {
    "title": "5. 進位與例外",
    "paragraphs": [
      "把符相加後進位到10的倍數：38符變成40符，40符維持40符。",
      "門前平和自摸固定20符。副露、全是順子、雀頭非役牌、兩面榮和的手牌，即使合計20符也固定為30符。",
      "七對子固定25符，不在本模式自動出題的四面子一雀頭題目中。"
    ]
  },
  {
    "title": "在算符模式試試看",
    "paragraphs": [
      "先看黃框標示的和了牌，確認是門前還是副露，再從四個選項中選出總符數。每局結束後看明細，了解每一符從哪裡來。"
    ]
  }
];
export default function Page() { return <EnglishArticle locale="zh-Hant" title={"怎麼算符"} intro={"練習日本麻將計分中與牌型有關的部分。"} sections={sections} practice="/zh-hant/fu-game/"><nav className="mt-8"><Link className="text-gold-300 underline" href="/zh-hant/score-table/">📊 在點數表查詢點數</Link></nav></EnglishArticle>; }
