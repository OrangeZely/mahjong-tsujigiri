import type { Locale } from "@/i18n/locale";
import { lessonsZhHant } from "@/i18n/lessons-zh-hant";
import { lessonsKo } from "@/i18n/lessons-ko";

// ==================== 初心者レッスン ====================
// 牌は parseTileString の形式で書く。空白で区切ると、表示上のまとまり（面子など）として間を空ける。
// 手牌の正誤（アガリ形・待ち・最善打）は一般形の正しいシャンテン計算で確認済み。

export type LocalizedText = { ja: string; en: string };

// 繁體中文・韓国語は英語の文をキーにした対訳表から引く（lessons-*.ts）。
// 表にない文は英語のまま出す。scripts/test-localization.cjs で漏れを検出する。
export function lessonText(text: LocalizedText, locale: Locale): string {
  if (locale === "ja" || locale === "en") return text[locale];
  return (locale === "zh-Hant" ? lessonsZhHant : lessonsKo)[text.en] ?? text.en;
}

export interface LessonOption {
  label?: LocalizedText;
  tiles?: string;
}

export type LessonStep =
  // open は鳴いてさらした面子。手牌の右側に離して表示する
  | { kind: "read"; title: LocalizedText; body: LocalizedText; tiles?: string; open?: string }
  | {
      kind: "choice";
      question: LocalizedText;
      tiles?: string;
      open?: string;
      options: LessonOption[];
      answer: number;
      explain: LocalizedText;
    }
  | {
      // 手牌の中から正解の牌をタップする
      kind: "pick";
      question: LocalizedText;
      tiles: string;
      answers: string[]; // "z4" "s1" のような suit+num
      explain: LocalizedText;
    };

export interface Lesson {
  id: string;
  emoji: string;
  title: LocalizedText;
  summary: LocalizedText;
  steps: LessonStep[];
}

const YES_NO: LessonOption[] = [
  { label: { ja: "アガリの形", en: "Winning hand" } },
  { label: { ja: "アガリの形ではない", en: "Not a winning hand" } },
];

export const LESSONS: Lesson[] = [
  {
    id: "tiles",
    emoji: "🀄",
    title: { ja: "牌の種類を覚えよう", en: "Meet the tiles" },
    summary: { ja: "数牌3種類と字牌7種類", en: "Three suits and seven honor tiles" },
    steps: [
      {
        kind: "read",
        title: { ja: "牌は34種類×4枚", en: "34 kinds, 4 of each" },
        body: {
          ja: "麻雀の牌は34種類あり、それぞれ4枚ずつ、合計136枚で遊びます。\n大きく分けると、1〜9の数字がついた「数牌（シューパイ）」と、文字が書かれた「字牌（ジハイ）」の2つです。",
          en: "Riichi mahjong uses 34 kinds of tiles, four copies of each, for 136 tiles in total.\nThey split into numbered suit tiles (1–9) and honor tiles with characters on them.",
        },
      },
      {
        kind: "read",
        title: { ja: "萬子（マンズ）", en: "Characters (manzu)" },
        body: {
          ja: "漢数字と「萬」の字が書かれた牌です。上の漢数字がそのまま数字を表します。",
          en: "These show a Chinese numeral above the character 萬. The numeral is the tile's number.",
        },
        tiles: "1m2m3m4m5m6m7m8m9m",
      },
      {
        kind: "read",
        title: { ja: "筒子（ピンズ）", en: "Circles (pinzu)" },
        body: {
          ja: "丸の数が数字を表します。数えればすぐに分かります。",
          en: "Count the circles to get the number.",
        },
        tiles: "1p2p3p4p5p6p7p8p9p",
      },
      {
        kind: "read",
        title: { ja: "索子（ソーズ）", en: "Bamboo (souzu)" },
        body: {
          ja: "竹の本数が数字を表します。1索だけは絵柄で、昔ながらの牌では鳥、このアプリではパンダが描かれています。",
          en: "Count the bamboo sticks. The 1 is a picture instead: traditionally a bird, and a panda in this app.",
        },
        tiles: "1s2s3s4s5s6s7s8s9s",
      },
      {
        kind: "read",
        title: { ja: "字牌（ジハイ）", en: "Honor tiles" },
        body: {
          ja: "東・南・西・北の4つを「風牌（カゼハイ）」、白・發・中の3つを「三元牌（サンゲンパイ）」と呼びます。\n何も描かれていない牌が「白（ハク）」です。字牌には数字がないので、順番に並べる使い方はできません。",
          en: "East, South, West and North are the winds. White, Green and Red are the dragons.\nThe blank tile is the White Dragon. Honors have no numbers, so they never form runs.",
        },
        tiles: "z1z2z3z4 z5z6z7",
      },
      {
        kind: "choice",
        question: { ja: "この牌は何？", en: "What is this tile?" },
        tiles: "5p",
        options: [
          { label: { ja: "5萬", en: "5 Characters" } },
          { label: { ja: "5筒", en: "5 Circles" } },
          { label: { ja: "5索", en: "5 Bamboo" } },
          { label: { ja: "白", en: "White Dragon" } },
        ],
        answer: 1,
        explain: {
          ja: "丸が5つなので5筒（ウーピン）です。",
          en: "Five circles, so it is the 5 of Circles.",
        },
      },
      {
        kind: "choice",
        question: { ja: "この牌は何？", en: "What is this tile?" },
        tiles: "1s",
        options: [
          { label: { ja: "1萬", en: "1 Characters" } },
          { label: { ja: "1筒", en: "1 Circles" } },
          { label: { ja: "1索", en: "1 Bamboo" } },
          { label: { ja: "發", en: "Green Dragon" } },
        ],
        answer: 2,
        explain: {
          ja: "絵柄の牌は1索（イーソー）です。竹の本数で数えられないので、絵で覚えましょう。",
          en: "The picture tile is the 1 of Bamboo. Learn it by its picture.",
        },
      },
      {
        kind: "choice",
        question: { ja: "この牌は何？", en: "What is this tile?" },
        tiles: "z7",
        options: [
          { label: { ja: "白", en: "White Dragon" } },
          { label: { ja: "發", en: "Green Dragon" } },
          { label: { ja: "中", en: "Red Dragon" } },
          { label: { ja: "北", en: "North" } },
        ],
        answer: 2,
        explain: {
          ja: "赤い「中（チュン）」です。白・發と合わせて三元牌と呼びます。",
          en: "It is the Red Dragon. With White and Green it makes up the three dragons.",
        },
      },
      {
        kind: "pick",
        question: { ja: "字牌を1枚タップしよう", en: "Tap the honor tile" },
        tiles: "3m7p2sz2 9s",
        answers: ["z2"],
        explain: {
          ja: "「南」が字牌（風牌）です。ほかは数牌です。",
          en: "South is the honor tile (a wind). The rest are suit tiles.",
        },
      },
    ],
  },
  {
    id: "mentsu",
    emoji: "🧩",
    title: { ja: "面子と雀頭", en: "Sets and the pair" },
    summary: { ja: "アガリ形の部品を知る", en: "The building blocks of a win" },
    steps: [
      {
        kind: "read",
        title: { ja: "目標は「4面子＋1雀頭」", en: "Goal: four sets and a pair" },
        body: {
          ja: "麻雀は、手牌14枚で決まった形を作ったら勝ち（アガリ）のゲームです。\n基本の形は、3枚1組の「面子（メンツ）」を4つと、2枚1組の「雀頭（ジャントウ）」を1つ。3×4＋2＝14枚です。",
          en: "You win by arranging 14 tiles into a set pattern.\nThe basic pattern is four sets of three tiles plus one pair: 3 × 4 + 2 = 14.",
        },
        tiles: "1m2m3m 4p5p6p 7s8s9s z1z1z1 z5z5",
      },
      {
        kind: "read",
        title: { ja: "順子（シュンツ）", en: "Runs (shuntsu)" },
        body: {
          ja: "同じ種類で数字が続く3枚の組です。\n9の次は1に戻らないので「8・9・1」は順子になりません。字牌は数字がないので順子を作れません。",
          en: "Three consecutive numbers in the same suit.\nNumbers do not wrap around, so 8-9-1 is not a run. Honors cannot make runs.",
        },
        tiles: "2m3m4m 6p7p8p 1s2s3s",
      },
      {
        kind: "read",
        title: { ja: "刻子（コーツ）", en: "Triplets (koutsu)" },
        body: {
          ja: "同じ牌3枚の組です。数牌でも字牌でも作れます。",
          en: "Three identical tiles. Both suit tiles and honors can form them.",
        },
        tiles: "5s5s5s z5z5z5",
      },
      {
        kind: "read",
        title: { ja: "雀頭（ジャントウ）", en: "The pair (jantou)" },
        body: {
          ja: "同じ牌2枚の組です。アガリ形にはちょうど1つ必要です。",
          en: "Two identical tiles. A winning hand needs exactly one.",
        },
        tiles: "9m9m z3z3",
      },
      {
        kind: "choice",
        question: { ja: "この3枚は何？", en: "What are these three tiles?" },
        tiles: "3p4p5p",
        options: [
          { label: { ja: "順子", en: "A run" } },
          { label: { ja: "刻子", en: "A triplet" } },
          { label: { ja: "面子ではない", en: "Not a set" } },
        ],
        answer: 0,
        explain: {
          ja: "同じ筒子で3・4・5と続くので順子です。",
          en: "3-4-5 in the same suit is a run.",
        },
      },
      {
        kind: "choice",
        question: { ja: "この3枚は何？", en: "What are these three tiles?" },
        tiles: "8m9m1m",
        options: [
          { label: { ja: "順子", en: "A run" } },
          { label: { ja: "刻子", en: "A triplet" } },
          { label: { ja: "面子ではない", en: "Not a set" } },
        ],
        answer: 2,
        explain: {
          ja: "9の次は1に戻りません。8・9・1は面子ではありません。",
          en: "Numbers do not wrap from 9 to 1, so 8-9-1 is not a set.",
        },
      },
      {
        kind: "choice",
        question: { ja: "この3枚は何？", en: "What are these three tiles?" },
        tiles: "z1z2z3",
        options: [
          { label: { ja: "順子", en: "A run" } },
          { label: { ja: "刻子", en: "A triplet" } },
          { label: { ja: "面子ではない", en: "Not a set" } },
        ],
        answer: 2,
        explain: {
          ja: "東・南・西は並んでいるように見えますが、字牌は順子になりません。",
          en: "East, South and West look like a sequence, but honors never form runs.",
        },
      },
      {
        kind: "choice",
        question: { ja: "この3枚は何？", en: "What are these three tiles?" },
        tiles: "7s7s7s",
        options: [
          { label: { ja: "順子", en: "A run" } },
          { label: { ja: "刻子", en: "A triplet" } },
          { label: { ja: "面子ではない", en: "Not a set" } },
        ],
        answer: 1,
        explain: {
          ja: "同じ牌が3枚なので刻子です。",
          en: "Three identical tiles make a triplet.",
        },
      },
    ],
  },
  {
    id: "agari",
    emoji: "🎉",
    title: { ja: "アガリの形を見抜こう", en: "Spot a winning hand" },
    summary: { ja: "14枚を面子と雀頭に分ける", en: "Split 14 tiles into sets and a pair" },
    steps: [
      {
        kind: "read",
        title: { ja: "分けられたらアガリ", en: "If it splits, it wins" },
        body: {
          ja: "14枚を「面子4つ＋雀頭1つ」に過不足なく分けられれば、アガリの形です。\nコツは、まず雀頭になりそうな2枚の組を探し、残りを3枚ずつ区切ってみることです。",
          en: "If the 14 tiles split cleanly into four sets and a pair, the hand is complete.\nTip: pick a likely pair first, then try to cut the rest into groups of three.",
        },
        tiles: "2p3p4p 4p5p6p 6p7p8p z7z7z7 5s5s",
      },
      {
        kind: "read",
        title: { ja: "例外の形が2つ", en: "Two special shapes" },
        body: {
          ja: "「対子7組」で作る七対子（チートイツ）と、1・9・字牌を集める国士無双（コクシムソウ）だけは、4面子1雀頭でなくてもアガれます。",
          en: "Seven Pairs and Thirteen Orphans are the only hands that win without four sets and a pair.",
        },
        tiles: "1m1m 3m3m 5p5p 7p7p 2s2s 6s6s z1z1",
      },
      {
        kind: "choice",
        question: { ja: "この手はアガリの形？", en: "Is this a winning hand?" },
        tiles: "1m2m3m4m5m6m7p8p9p3s3s3sz5z5",
        options: YES_NO,
        answer: 0,
        explain: {
          ja: "123萬・456萬・789筒・333索の4面子と、白の雀頭に分けられます。",
          en: "It splits into 1-2-3, 4-5-6 Characters, 7-8-9 Circles, three 3 Bamboo, and a White Dragon pair.",
        },
      },
      {
        kind: "choice",
        question: { ja: "この手はアガリの形？", en: "Is this a winning hand?" },
        tiles: "1m2m3m4m5m6m7p8p9p3s3s4sz5z5",
        options: YES_NO,
        answer: 1,
        explain: {
          ja: "3索3索4索の部分が面子になっていません。1枚入れ替えればアガリに届く、惜しい形です。",
          en: "3-3-4 Bamboo is not a set. One tile swap away from a win, but not complete.",
        },
      },
      {
        kind: "choice",
        question: { ja: "この手はアガリの形？", en: "Is this a winning hand?" },
        tiles: "1m1m1m2m3m4m5p6p7p8s8sz2z2z2",
        options: YES_NO,
        answer: 0,
        explain: {
          ja: "111萬・234萬・567筒・南南南の4面子と、8索の雀頭です。1萬を雀頭にすると残りが分けられないので、うまくいかなければ別の分け方を試すのがコツです。",
          en: "1-1-1 and 2-3-4 Characters, 5-6-7 Circles, three Souths, and an 8 Bamboo pair. If one split fails, try another.",
        },
      },
      {
        kind: "choice",
        question: { ja: "この手はアガリの形？", en: "Is this a winning hand?" },
        tiles: "1m2m4m5m6m7p8p9p3s3s3sz5z5z6",
        options: YES_NO,
        answer: 1,
        explain: {
          ja: "1萬2萬と、1枚だけの發が余っています。發を捨てて3萬を引けばアガリです。",
          en: "The 1-2 Characters and the single Green Dragon are left over. Drop the Green Dragon and draw a 3 Characters to win.",
        },
      },
    ],
  },
  {
    id: "machi",
    emoji: "⏳",
    title: { ja: "テンパイと待ちの形", en: "Tenpai and waits" },
    summary: { ja: "あと1枚でアガれる状態", en: "One tile away from winning" },
    steps: [
      {
        kind: "read",
        title: { ja: "テンパイとは", en: "What tenpai means" },
        body: {
          ja: "あと1枚でアガれる状態を「テンパイ（聴牌）」、その1枚を「待ち」と言います。\n待ちの形は5種類。待てる牌の種類が多いほど、アガりやすくなります。",
          en: "Being one tile from a win is called tenpai, and the tiles that complete it are your waits.\nThere are five basic wait shapes. More kinds of waits mean more chances to win.",
        },
      },
      {
        kind: "read",
        title: { ja: "両面（リャンメン）待ち", en: "Two-sided wait (ryanmen)" },
        body: {
          ja: "4萬5萬のように連続した2枚。3萬でも6萬でも順子になるので、2種類待ちの最も良い形です。",
          en: "Two consecutive tiles such as 4-5. Either a 3 or a 6 completes the run, which makes it the best shape.",
        },
        tiles: "4m5m",
      },
      {
        kind: "read",
        title: { ja: "嵌張（カンチャン）・辺張（ペンチャン）待ち", en: "Middle and edge waits" },
        body: {
          ja: "4筒6筒のように真ん中が抜けた形がカンチャン（5筒待ち）。1索2索のように端の形がペンチャン（3索待ち）。どちらも1種類しか待てません。",
          en: "4-6 waits only on the 5 (kanchan). 1-2 waits only on the 3 (penchan). Each has just one kind of wait.",
        },
        tiles: "4p6p 1s2s",
      },
      {
        kind: "read",
        title: { ja: "双碰（シャンポン）・単騎（タンキ）待ち", en: "Double-pair and single waits" },
        body: {
          ja: "対子が2組あると、どちらかが刻子になればアガリ（シャンポン待ち）。1枚だけ浮いた牌の、同じ牌を待つのが単騎待ちです。",
          en: "With two pairs, drawing a third of either one wins (shanpon). With a lone tile, you wait for its match (tanki).",
        },
        tiles: "3m3m z7z7 z1",
      },
      {
        kind: "choice",
        question: { ja: "この2枚の待ちは？", en: "What does this shape wait on?" },
        tiles: "5s6s",
        options: [
          { label: { ja: "4索と7索", en: "4 and 7 Bamboo" } },
          { label: { ja: "5索と6索", en: "5 and 6 Bamboo" } },
          { label: { ja: "3索と8索", en: "3 and 8 Bamboo" } },
          { label: { ja: "7索だけ", en: "7 Bamboo only" } },
        ],
        answer: 0,
        explain: {
          ja: "両面待ちです。4索なら456、7索なら567の順子になります。",
          en: "A two-sided wait: 4 makes 4-5-6 and 7 makes 5-6-7.",
        },
      },
      {
        kind: "choice",
        question: { ja: "この2枚の待ちは？", en: "What does this shape wait on?" },
        tiles: "7m9m",
        options: [
          { tiles: "6m" },
          { tiles: "8m" },
          { tiles: "9m" },
          { tiles: "1m" },
        ],
        answer: 1,
        explain: {
          ja: "真ん中の8萬が入れば789の順子になるカンチャン待ちです。",
          en: "Only the middle 8 completes 7-8-9, a middle wait.",
        },
      },
      {
        kind: "choice",
        question: { ja: "この2枚の待ちは？", en: "What does this shape wait on?" },
        tiles: "8p9p",
        options: [
          { tiles: "7p" },
          { tiles: "1p" },
          { tiles: "6p" },
          { tiles: "9p" },
        ],
        answer: 0,
        explain: {
          ja: "9の先はないので、7筒だけを待つペンチャン待ちです。",
          en: "Nothing comes after 9, so only the 7 works. This is an edge wait.",
        },
      },
      {
        kind: "choice",
        question: { ja: "この手牌13枚のアガリ牌はどれ？", en: "Which tile wins this 13-tile hand?" },
        tiles: "1m2m3m 4p5p6p 7s8s9s z1z1 5m6m",
        options: [{ tiles: "5m" }, { tiles: "4m" }, { tiles: "8m" }, { tiles: "z1" }],
        answer: 1,
        explain: {
          ja: "5萬6萬の両面待ちなので、4萬か7萬でアガれます。東を引くと東が刻子になりますが、今度は雀頭がなくなります。",
          en: "5-6 Characters is a two-sided wait on 4 or 7. A third East makes a triplet but leaves no pair.",
        },
      },
      {
        kind: "choice",
        question: { ja: "この手牌13枚の待ちは？", en: "What does this 13-tile hand wait on?" },
        tiles: "2m3m4m 5p6p7p 3s4s5s z5z5 z7z7",
        options: [
          { label: { ja: "白と中", en: "White or Red Dragon" } },
          { label: { ja: "白だけ", en: "White Dragon only" } },
          { label: { ja: "中だけ", en: "Red Dragon only" } },
          { label: { ja: "發", en: "Green Dragon" } },
        ],
        answer: 0,
        explain: {
          ja: "白と中の対子が2組あるシャンポン待ちです。どちらを引いても、引いた方が刻子、残りが雀頭になります。",
          en: "Two pairs make a shanpon wait. Whichever you draw becomes a triplet and the other stays as the pair.",
        },
      },
    ],
  },
  {
    id: "naki",
    emoji: "📣",
    title: { ja: "鳴き（ポン・チー・カン）", en: "Calls: pon, chi, kan" },
    summary: { ja: "他の人の捨て牌で面子を作る", en: "Using other players' discards" },
    steps: [
      {
        kind: "read",
        title: { ja: "鳴きとは", en: "What a call is" },
        body: {
          ja: "他の人が捨てた牌をもらって面子を完成させることを「鳴き」と言います。声に出して宣言し、できた面子は表向きにして手牌の右側にさらします。\n鳴いたときは牌山から引かずに、そのまま1枚捨てます。",
          en: "Claiming another player's discard to finish a set is called a call. You announce it, then lay the set face up to the right of your hand.\nAfter a call you skip the draw and discard one tile straight away.",
        },
      },
      {
        kind: "read",
        title: { ja: "ポン", en: "Pon" },
        body: {
          ja: "同じ牌を2枚持っているときに、誰かが3枚目を捨てたら「ポン」で刻子にできます。誰の捨て牌でもポンできます。",
          en: "Holding two of a tile, you can call pon on anyone's discard of the third to make a triplet.",
        },
        tiles: "z7z7z7",
      },
      {
        kind: "read",
        title: { ja: "チー", en: "Chi" },
        body: {
          ja: "3萬4萬のように順子の一歩手前の形を持っていて、左隣の人（上家・カミチャ）が2萬か5萬を捨てたら「チー」で順子にできます。チーは上家の捨て牌だけです。",
          en: "Holding a near-run such as 3-4, you can call chi when the player on your left discards a 2 or 5 to finish the run. Chi only works on the player to your left.",
        },
        tiles: "3m4m5m",
      },
      {
        kind: "read",
        title: { ja: "カン", en: "Kan" },
        body: {
          ja: "同じ牌が4枚そろうと「カン」ができます。4枚でも面子1つとして数え、足りなくなった分の牌を1枚補充します。",
          en: "With all four copies of a tile you can declare kan. The four tiles count as one set, and you draw a replacement tile.",
        },
        tiles: "5p5p5p5p",
      },
      {
        kind: "read",
        title: { ja: "鳴いたあとのアガリの形", en: "Winning after a call" },
        body: {
          ja: "さらした面子は、そのまま面子1つとして数えます。中をポンしたなら、残りの手の中で「面子3つ＋雀頭1つ」を作ればアガリです。\nさらした3枚と合わせて、アガリのときは鳴かないときと同じ14枚分になります。",
          en: "A called set counts as one of your four sets. After a Red Dragon pon you only need three more sets and a pair in your hand.\nCounting the called tiles, a winning hand is still 14 tiles.",
        },
        tiles: "1m2m3m 5p6p7p 3s4s5s 9s9s",
        open: "z7z7z7",
      },
      {
        kind: "read",
        title: { ja: "鳴く前に気をつけること", en: "Before you call" },
        body: {
          ja: "鳴くとリーチができなくなります。また、アガリには「役」が1つ必要です（次のレッスンで学びます）。\n鳴いても残る役（中などの役牌、タンヤオ）がないまま鳴くと、形ができてもアガれません。",
          en: "Once you call, you can no longer declare riichi. Every win also needs a yaku, covered in the next lesson.\nIf you call without a yaku that survives calls, such as a dragon triplet or All Simples, you cannot win even with a complete shape.",
        },
      },
      {
        kind: "choice",
        question: {
          ja: "手に中が2枚。正面の人（対面）が中を捨てた。できるのは？",
          en: "You hold two Red Dragons. The player across discards one. What can you do?",
        },
        tiles: "z7z7",
        options: [
          { label: { ja: "ポン", en: "Pon" } },
          { label: { ja: "チー", en: "Chi" } },
          { label: { ja: "何もできない", en: "Nothing" } },
        ],
        answer: 0,
        explain: {
          ja: "同じ牌2枚に3枚目をもらうのでポンです。ポンは誰の捨て牌でもできます。",
          en: "Taking the third copy is a pon, and pon works on anyone's discard.",
        },
      },
      {
        kind: "choice",
        question: {
          ja: "手に3萬4萬。正面の人（対面）が5萬を捨てた。チーできる？",
          en: "You hold 3-4 Characters. The player across discards a 5. Can you chi?",
        },
        tiles: "3m4m",
        options: [
          { label: { ja: "チーできる", en: "Yes" } },
          { label: { ja: "チーできない", en: "No" } },
        ],
        answer: 1,
        explain: {
          ja: "チーは左隣（上家）の捨て牌だけです。同じ5萬でも、上家が捨てたならチーできます。",
          en: "Chi only works on the player to your left. The same 5 from them could be called.",
        },
      },
      {
        kind: "choice",
        question: {
          ja: "13枚の手から2枚を出してポンし、1枚捨てた。手の中に残るのは何枚？",
          en: "From 13 tiles you use two to call pon, then discard one. How many stay in your hand?",
        },
        options: [
          { label: { ja: "10枚", en: "10" } },
          { label: { ja: "11枚", en: "11" } },
          { label: { ja: "13枚", en: "13" } },
        ],
        answer: 0,
        explain: {
          ja: "13−2−1で10枚です。さらした3枚と合わせると13枚分で、アガリ牌が来ると14枚分になります。",
          en: "13 − 2 − 1 = 10. With the three called tiles that is 13, and the winning tile makes 14.",
        },
      },
      {
        kind: "choice",
        question: { ja: "中をポンしている。この手はアガリの形？", en: "You called pon on Red Dragons. Is this a winning hand?" },
        tiles: "1m2m3m5p6p7p3s4s5s9s9s",
        open: "z7z7z7",
        options: YES_NO,
        answer: 0,
        explain: {
          ja: "ポンした中で面子1つ。手の中は123萬・567筒・345索の3面子と9索の雀頭なので、アガリの形です。",
          en: "The called Red Dragons are one set. The hand holds 1-2-3 Characters, 5-6-7 Circles, 3-4-5 Bamboo and a 9 Bamboo pair, so it is complete.",
        },
      },
      {
        kind: "choice",
        question: { ja: "鳴いたあとにできなくなるのは？", en: "What can you no longer do after calling?" },
        options: [
          { label: { ja: "リーチ", en: "Declare riichi" } },
          { label: { ja: "ツモでアガる", en: "Win by tsumo" } },
          { label: { ja: "ロンでアガる", en: "Win by ron" } },
        ],
        answer: 0,
        explain: {
          ja: "リーチは一度も鳴いていない手（門前）だけの役です。鳴いてもツモやロンでアガることはできます。",
          en: "Riichi is only for hands with no calls. You can still win by tsumo or ron after calling.",
        },
      },
    ],
  },
  {
    id: "yaku",
    emoji: "📜",
    title: { ja: "役を知ろう", en: "Learn the yaku" },
    summary: { ja: "役がないとアガれない", en: "No yaku, no win" },
    steps: [
      {
        kind: "read",
        title: { ja: "アガリには「役」が必要", en: "A win needs a yaku" },
        body: {
          ja: "アガリの形ができても、「役（ヤク）」が1つ以上ないとアガれません。初心者が最初に覚えるべき、出やすい役を紹介します。\nなお、ドラは点数が増えるボーナスで、役ではありません。",
          en: "A complete hand still needs at least one yaku, a scoring condition, before you can win. Here are the easiest ones to start with.\nDora add points but are not yaku.",
        },
      },
      {
        kind: "read",
        title: { ja: "立直（リーチ）", en: "Riichi" },
        body: {
          ja: "一度も鳴かず（門前で）テンパイしたら「リーチ」と宣言して1000点を出します。それだけで役が1つ付きます。以後は手牌を変えられません。\n役が分からないうちは「門前でテンパイしたらリーチ」が一番の近道です。",
          en: "If you reach tenpai without calling tiles, declare riichi and put up 1,000 points. That alone is a yaku, but your hand is locked afterward.\nWhile learning, \"closed tenpai, call riichi\" is the simplest path to a win.",
        },
      },
      {
        kind: "read",
        title: { ja: "断么九（タンヤオ）", en: "All Simples (tanyao)" },
        body: {
          ja: "2〜8の数牌だけで作るアガリ。1・9・字牌を1枚も使いません。多くのルールでは鳴いても成立します。",
          en: "A hand made only of suit tiles 2 through 8, with no 1s, 9s or honors. Most rule sets allow it with calls.",
        },
        tiles: "2m3m4m 5p6p7p 3s4s5s 6s7s8s 2p2p",
      },
      {
        kind: "read",
        title: { ja: "役牌（ヤクハイ）", en: "Value tiles (yakuhai)" },
        body: {
          ja: "白・發・中の刻子があれば、それだけで役になります。自分の風（自風）と場の風（場風）の刻子も役になります。鳴いても成立する、とても使いやすい役です。",
          en: "A triplet of any dragon is a yaku by itself, as is a triplet of your seat wind or the round wind. It also works with calls.",
        },
        tiles: "z5z5z5 z6z6z6 z7z7z7",
      },
      {
        kind: "read",
        title: { ja: "門前清自摸和（ツモ）", en: "Closed self-draw (tsumo)" },
        body: {
          ja: "一度も鳴かずに、自分で引いた牌でアガると役が1つ付きます。リーチやタンヤオと重ねて点数が上がります。",
          en: "Winning on your own draw with a closed hand is also a yaku, and it stacks with riichi or tanyao.",
        },
      },
      {
        kind: "choice",
        question: { ja: "この手に付く役は？（門前・ロン）", en: "Which yaku does this hand have? (closed, ron)" },
        tiles: "2m3m4m 5p6p7p 3s4s5s 6s7s8s 2p2p",
        options: [
          { label: { ja: "タンヤオ", en: "All Simples" } },
          { label: { ja: "役牌", en: "Value tiles" } },
          { label: { ja: "役なし", en: "No yaku" } },
        ],
        answer: 0,
        explain: {
          ja: "すべて2〜8の数牌なのでタンヤオです。",
          en: "Every tile is a 2–8 suit tile, so it is All Simples.",
        },
      },
      {
        kind: "choice",
        question: { ja: "この手に付く役は？（中をポンしている）", en: "Which yaku? (the Red Dragons were called with pon)" },
        tiles: "1m2m3m 5p6p7p 3s4s5s 9s9s",
        open: "z7z7z7",
        options: [
          { label: { ja: "タンヤオ", en: "All Simples" } },
          { label: { ja: "役牌（中）", en: "Value tiles (Red Dragon)" } },
          { label: { ja: "役なし", en: "No yaku" } },
        ],
        answer: 1,
        explain: {
          ja: "中の刻子は役牌です。鳴いていても役になります。1萬や9索があるのでタンヤオは付きません。",
          en: "A Red Dragon triplet is a value-tile yaku even after a call. The 1 and 9s rule out All Simples.",
        },
      },
      {
        kind: "choice",
        question: {
          ja: "2萬をポンして、アガリの形ができた。アガれる？",
          en: "You called pon on 2 Characters and completed the shape. Can you win?",
        },
        tiles: "4m5m6m 7p8p9p 1s2s3s z1z1",
        open: "2m2m2m",
        options: [
          { label: { ja: "アガれる", en: "Yes" } },
          { label: { ja: "役がないのでアガれない", en: "No, there is no yaku" } },
        ],
        answer: 1,
        explain: {
          ja: "9筒・1索・東があるのでタンヤオは付かず、東は2枚（雀頭）なので役牌にもなりません。鳴いているのでリーチもできません。鳴くときは、役が残るかを先に確かめましょう。",
          en: "The 9, the 1 and the Easts rule out All Simples, and a pair of Easts is not a value triplet. Riichi is gone after a call. Check that a yaku survives before you call.",
        },
      },
      {
        kind: "choice",
        question: {
          ja: "鳴いていないのに役がない形でテンパイした。どうすればアガれる？",
          en: "You are in closed tenpai but have no yaku. How can you win?",
        },
        options: [
          { label: { ja: "リーチをかける", en: "Declare riichi" } },
          { label: { ja: "ドラがあればそのままロンできる", en: "Ron is fine if you hold dora" } },
          { label: { ja: "どうやってもアガれない", en: "You cannot win at all" } },
        ],
        answer: 0,
        explain: {
          ja: "リーチをかければ役が付きます。自分で引いてアガる（ツモ）場合も門前ツモの役が付きます。ドラは役ではないので、ドラだけではアガれません。",
          en: "Riichi gives you a yaku. A closed self-draw win also counts as a yaku. Dora are not yaku, so they cannot carry a win alone.",
        },
      },
    ],
  },
  {
    id: "flow",
    emoji: "🔄",
    title: { ja: "1局の流れ", en: "How a hand plays" },
    summary: { ja: "ツモ・ロン・フリテン・流局", en: "Draws, wins, furiten, running out" },
    steps: [
      {
        kind: "read",
        title: { ja: "引いて、捨てる", en: "Draw, then discard" },
        body: {
          ja: "4人で、親（東家）から反時計回りに順番が回ります。自分の番では牌山から1枚引き（ツモ）、1枚捨てます。\n手牌はふだん13枚、引いた直後だけ14枚になります。",
          en: "Four players take turns counterclockwise, starting with the dealer (East). On your turn you draw one tile from the wall, then discard one.\nYou normally hold 13 tiles, and 14 right after drawing.",
        },
      },
      {
        kind: "read",
        title: { ja: "ツモとロン", en: "Tsumo and ron" },
        body: {
          ja: "自分で引いた牌でアガるのが「ツモ」、他の人が捨てた牌でアガるのが「ロン」です。ロンされると、捨てた人がひとりで点数を払います。",
          en: "Winning on your own draw is tsumo. Winning on another player's discard is ron, and the discarder pays the whole bill.",
        },
      },
      {
        kind: "read",
        title: { ja: "フリテン", en: "Furiten" },
        body: {
          ja: "自分の待ち牌を自分で捨てていると、その待ちではロンできません（フリテン）。ツモならアガれます。\n流局（牌山がなくなる）では、テンパイしていない人がテンパイの人に点数を払います。",
          en: "If you have discarded one of your own winning tiles, you cannot win by ron on that wait (furiten). You can still win by tsumo.\nIf the wall runs out, players not in tenpai pay those who are.",
        },
      },
      {
        kind: "choice",
        question: { ja: "引いた直後の手牌は何枚？", en: "How many tiles do you hold right after drawing?" },
        options: [
          { label: { ja: "13枚", en: "13" } },
          { label: { ja: "14枚", en: "14" } },
          { label: { ja: "15枚", en: "15" } },
        ],
        answer: 1,
        explain: {
          ja: "13枚に1枚引いて14枚。そこから1枚捨てて13枚に戻ります。",
          en: "13 plus the drawn tile makes 14. Discarding takes you back to 13.",
        },
      },
      {
        kind: "choice",
        question: {
          ja: "3萬・6萬待ちでテンパイ中。自分は前に3萬を捨てている。他の人が6萬を捨てたらロンできる？",
          en: "You wait on 3 or 6 Characters and discarded a 3 earlier. Someone discards a 6. Can you ron?",
        },
        options: [
          { label: { ja: "できる", en: "Yes" } },
          { label: { ja: "できない（フリテン）", en: "No, you are furiten" } },
        ],
        answer: 1,
        explain: {
          ja: "待ちのうち1種類でも自分で捨てていればフリテンで、どの待ちでもロンできません。自分で引けば（ツモ）アガれます。",
          en: "Discarding any one of your waits makes you furiten for all of them. A tsumo win is still allowed.",
        },
      },
    ],
  },
  {
    id: "nanikiru",
    emoji: "⚔️",
    title: { ja: "はじめての何切る", en: "Your first discard puzzles" },
    summary: { ja: "どの牌を捨てるか考える", en: "Choosing which tile to drop" },
    steps: [
      {
        kind: "read",
        title: { ja: "「何切る」とは", en: "What a discard puzzle is" },
        body: {
          ja: "14枚の手牌から、どの1枚を捨てるのが一番よいかを考えるのが「何切る」です。\n基本は、ほかの牌とつながっていない「孤立牌」から捨てること。面子や面子の候補（両面など）は残します。",
          en: "A discard puzzle asks which of your 14 tiles is best to throw away.\nThe basic rule: drop isolated tiles that connect to nothing, and keep sets and near-sets.",
        },
      },
      {
        kind: "read",
        title: { ja: "孤立牌を切る順番", en: "Which isolated tile goes first" },
        body: {
          ja: "役にならない字牌 → 1・9 → 2・8 → 3〜7 の順に、くっつく牌が少ないものから捨てます。\n字牌は同じ牌でしか面子にならず、1・9は片側にしか伸びません。真ん中の牌ほど順子になりやすいので大事にします。",
          en: "Drop non-value honors first, then 1s and 9s, then 2s and 8s, and keep the 3–7 tiles longest.\nHonors only pair with copies of themselves, and terminals extend in one direction. Middle tiles connect most easily.",
        },
        tiles: "z4 9m 2p 5s",
      },
      {
        kind: "pick",
        question: { ja: "何を切る？", en: "Which tile do you discard?" },
        tiles: "2m3m4m6m7m3p4p5p5s6s7s8s8sz4",
        answers: ["z4"],
        explain: {
          ja: "北はどの牌ともつながっていない孤立牌です。北を切れば6萬7萬の両面待ち（5萬・8萬）でテンパイします。",
          en: "North connects to nothing. Dropping it leaves a 6-7 Characters two-sided wait on 5 or 8.",
        },
      },
      {
        kind: "pick",
        question: { ja: "何を切る？", en: "Which tile do you discard?" },
        tiles: "2m3m4m6m7m3p4p5p1s5s6s7s8s8s",
        answers: ["s1"],
        explain: {
          ja: "1索は2索・3索がなく孤立しています。1索を切ればテンパイです。",
          en: "The 1 Bamboo has no 2 or 3 to connect with. Dropping it puts you in tenpai.",
        },
      },
      {
        kind: "choice",
        question: {
          ja: "孤立牌が北と5筒の2枚。先に切るのはどっち？",
          en: "Your isolated tiles are North and a 5 Circles. Which goes first?",
        },
        options: [{ tiles: "z4" }, { tiles: "5p" }],
        answer: 0,
        explain: {
          ja: "5筒は3〜7筒のどれを引いても面子の候補になりますが、北は北を引くしかありません。くっつきにくい北から切ります。",
          en: "A 5 Circles links with any 3–7 Circles, while North only links with another North. Drop the North first.",
        },
      },
    ],
  },
];
