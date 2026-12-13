import EnglishArticle from "@/components/EnglishArticle";
export const metadata = {"title": "리치 마작 용어집 | 마작 츠지기리!", "description": "'무엇을 버릴까' 문제, 부 계산 연습, 해설에 쓰이는 용어."};
const sections = [
  {
    "title": "이 앱에서 쓰는 용어",
    "table": [
      [
        "용어",
        "뜻"
      ],
      [
        "몸통 (멘쯔)",
        "슌쯔, 커쯔, 깡쯔. 일반 화료형은 몸통 4개와 머리 1개입니다."
      ],
      [
        "머리·또이츠",
        "같은 패 2장. 머리(작두)는 일반 화료형에서 머리로 쓰는 또이츠입니다."
      ],
      [
        "슌쯔",
        "같은 무늬의 연속된 세 숫자. 예: 3–4–5."
      ],
      [
        "커쯔",
        "같은 패 3장."
      ],
      [
        "깡쯔",
        "깡을 선언한 같은 패 4장."
      ],
      [
        "텐파이",
        "화료패 한 장이면 완성되는 상태."
      ],
      [
        "샹텐 수",
        "텐파이까지 필요한 진행 횟수."
      ],
      [
        "유효패 (우케이레)",
        "손패를 진행시키는 패의 종류와 남은 장수."
      ],
      [
        "부",
        "손패 형태와 화료 방법에 따라 주어지는 점수 단위."
      ],
      [
        "판",
        "역과 도라에 따라 주어지는 점수 단위."
      ],
      [
        "양면 대기",
        "예: 3–4로 2 또는 5 대기."
      ],
      [
        "간짱 대기",
        "예: 3–5로 4 대기."
      ],
      [
        "변짱 대기",
        "1–2로 3 대기, 또는 8–9로 7 대기."
      ],
      [
        "단기 대기",
        "한 장으로 머리를 만들기를 기다림."
      ],
      [
        "샤보 대기",
        "또이츠 2개 중 하나가 커쯔가 되기를 기다림."
      ],
      [
        "다면 대기",
        "세 종류 이상의 패로 완성되는 대기."
      ],
      [
        "멘젠",
        "후로하지 않은 손패. 암깡은 멘젠을 깨지 않습니다."
      ],
      [
        "후로 (울기)",
        "남의 버림패로 슌쯔, 커쯔, 명깡을 만드는 것."
      ],
      [
        "후리텐",
        "론 화료가 제한되는 상태. 내 버림패에 화료패가 있는 경우 등. 화료패를 놓쳐도 후리텐이 될 수 있으며, 쯔모 화료는 가능합니다."
      ],
      [
        "도라",
        "판을 더해 주는 보너스 패. 도라만으로는 역이 되지 않습니다."
      ],
      [
        "쯔모·타패",
        "패산에서 한 장 가져오기 / 한 장 버리기."
      ],
      [
        "쯔모·론",
        "스스로 뽑아 화료 / 남의 버림패로 화료."
      ],
      [
        "치·퐁·깡",
        "슌쯔 / 커쯔 / 깡쯔를 울기."
      ],
      [
        "만수·통수·삭수",
        "세 가지 수패. 해설에서는 m / p / s로 씁니다."
      ],
      [
        "자패",
        "동, 남, 서, 북, 백, 발, 중."
      ],
      [
        "적도라",
        "보너스인 빨간 5. 해설에서는 무늬별로 rm / rp / rs로 씁니다."
      ],
      [
        "완전 일향청",
        "슌쯔 완성과 또이츠 경로를 모두 남긴, 유연한 일향청 형태."
      ]
    ]
  },
  {
    "title": "역 이름",
    "paragraphs": [
      "이 앱의 한국어 역 이름은 한국 리치 마작 플레이어가 흔히 쓰는 표기를 따릅니다. 아래 표에 일본어 원래 이름을 함께 적었습니다. 이름은 특정 대회의 규칙 전체를 따른다는 뜻이 아닙니다."
    ]
  }
];
export default function Page() { return <EnglishArticle locale="ko" title={"리치 마작 용어집"} intro={"'무엇을 버릴까' 문제, 부 계산 연습, 해설에 쓰이는 용어."} sections={sections} practice="/ko/"><section className="mt-8"><h2 className="text-xl font-bold text-white mb-3">역 이름 대조표</h2><p className="mb-3">왼쪽은 일본어 원래 이름입니다.</p><dl className="grid gap-2"><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">立直</dt><dd>리치</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">断么九</dt><dd>탕야오</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">門前清自摸</dt><dd>멘젠쯔모</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">役牌</dt><dd>역패</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">平和</dt><dd>핑후</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">一盃口</dt><dd>이페코</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">搶槓</dt><dd>창깡</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">嶺上開花</dt><dd>영상개화</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">海底撈月</dt><dd>해저로월</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">河底撈魚</dt><dd>하저로어</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">一発</dt><dd>일발</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">ダブルリーチ</dt><dd>더블 리치</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">三色同刻</dt><dd>삼색동각</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">三槓子</dt><dd>산깡쯔</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">対々和</dt><dd>또이또이</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">三暗刻</dt><dd>산안커</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">小三元</dt><dd>소삼원</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">混老頭</dt><dd>혼노두</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">七対子</dt><dd>치또이츠</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">混全帯么九</dt><dd>찬타</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">一気通貫</dt><dd>일기통관</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">三色同順</dt><dd>삼색동순</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">二盃口</dt><dd>량페코</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">純全帯么九</dt><dd>준찬타</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">混一色</dt><dd>혼일색</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">清一色</dt><dd>청일색</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">国士無双</dt><dd>국사무쌍</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">四暗刻</dt><dd>스안커</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">大三元</dt><dd>대삼원</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">小四喜</dt><dd>소사희</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">大四喜</dt><dd>대사희</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">字一色</dt><dd>자일색</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">清老頭</dt><dd>청노두</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">緑一色</dt><dd>녹일색</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">九蓮宝燈</dt><dd>구련보등</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">四槓子</dt><dd>스깡쯔</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">天和</dt><dd>천화</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">地和</dt><dd>지화</dd></div><div className="flex flex-wrap justify-between gap-2 border-b border-gold-400/20 py-2"><dt lang="ja">人和</dt><dd>인화</dd></div></dl></section></EnglishArticle>; }
