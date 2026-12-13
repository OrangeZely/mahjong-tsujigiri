import { DAILY_FREE_PLAYS } from "@/lib/playLimit";
import EnglishArticle from "@/components/EnglishArticle";
import Link from "next/link";
export const metadata = {"title": "이용약관 | 마작 츠지기리!", "description": "최종 수정일: 2026년 9월 16일"};
const sections = [
  {
    "title": "동의",
    "paragraphs": [
      "이 약관은 OrangeZely(이하 '개발자')가 제공하는 '마작 츠지기리!'(이하 '앱')의 이용에 적용됩니다. 앱을 이용하면 이 약관에 동의한 것으로 봅니다.",
      "이 한국어판은 참고용 번역이며, 해석에 차이가 있을 경우 일본어판이 우선합니다."
    ]
  },
  {
    "title": "1. 서비스 내용",
    "paragraphs": [
      "앱은 무료로 시작할 수 있는 마작 연습 게임으로, '무엇을 버릴까' 문제와 부 계산 문제를 풀고 점수를 겨룹니다. 계정 등록은 필요하지 않습니다."
    ]
  },
  {
    "title": "2. 금지 행위",
    "bullets": [
      "자동 플레이, 데이터 변조 등 부정한 방법으로 점수를 등록하는 행위.",
      "불쾌하거나 부적절한 플레이어 이름을 쓰는 행위.",
      "앱 운영을 방해하는 행위.",
      "허락 없이 앱의 콘텐츠를 복제, 전재, 판매하는 행위.",
      "그 밖에 개발자가 부적절하다고 판단하는 행위."
    ]
  },
  {
    "title": "3. 랭킹",
    "paragraphs": [
      "등록한 플레이어 이름과 점수는 앱 사용자에게 공개됩니다. 개발자는 이 약관을 위반한 등록을 사전 통지 없이 삭제할 수 있습니다."
    ]
  },
  {
    "title": "4. 지식재산권",
    "paragraphs": [
      "앱의 문제 데이터, 디자인, 소프트웨어, 기타 콘텐츠에 관한 권리는 개발자 또는 각 권리자에게 있습니다."
    ]
  },
  {
    "title": "5. 서비스 제공과 면책",
    "paragraphs": [
      "앱은 있는 그대로 제공되며 완전성, 정확성, 유용성을 보증하지 않습니다. 관련 법령이 허용하는 범위에서 개발자는 앱 이용으로 생긴 손해에 책임을 지지 않습니다. 앱은 사전 통지 없이 변경, 중단, 종료될 수 있습니다. 네트워크나 기기 상태에 따라 정상적으로 작동하지 않을 수 있습니다."
    ]
  },
  {
    "title": "6. 광고",
    "paragraphs": [
      "앱에는 제3자 광고가 표시될 수 있습니다. 광고 데이터와 개인정보 선택에 관해서는 개인정보 처리방침을 참고하세요."
    ]
  },
  {
    "title": "7. 유료 플랜",
    "bullets": [
      "프리미엄은 월간 또는 연간 자동 갱신 구독으로, 무제한 플레이, 광고 없음, 매달 새 문제 추가를 제공합니다. '광고 제거'는 별도의 1회 구매로 광고만 없애며 무제한 플레이는 포함하지 않습니다.",
      "가격과 통화는 지역마다 다릅니다. 적용 가격은 앱에 표시되고 App Store 또는 Google Play 구매 화면에서 확인되는 금액입니다. 구매는 앱에서만 할 수 있습니다.",
      "구독은 갱신 전에 해지하지 않으면 자동으로 갱신됩니다. App Store 구독은 현재 기간이 끝나기 최소 24시간 전에 해지해야 하며, 갱신 요금은 마지막 24시간 안에 Apple 계정으로 청구됩니다. Google Play 구독의 갱신과 해지는 Google Play에 표시된 조건을 따릅니다.",
      "무료 체험이 제공되는 경우, 체험 종료 전에 해지하지 않으면 유료 구독으로 전환됩니다. App Store에서 구독을 구매하면 무료 체험의 남은 기간은 소멸됩니다.",
      "해지 방법: iOS '설정' → 내 이름 → '구독', 또는 Google Play → '결제 및 정기 결제'. 결제한 기간이 끝날 때까지는 계속 이용할 수 있습니다. 환불은 각 스토어의 정책과 관련 법령에 따라 처리됩니다.",
      "앱을 다시 설치하거나 기기를 바꾼 뒤에는 구매한 스토어 계정으로 '구매 복원'을 해 주세요."
    ]
  },
  {
    "title": "8. 약관의 변경",
    "paragraphs": [
      "이 약관은 필요에 따라 변경될 수 있습니다. 중요한 변경은 이 페이지에서 알립니다. 변경 후 계속 이용하면 변경된 약관에 동의한 것으로 봅니다."
    ]
  },
  {
    "title": "9. 준거법",
    "paragraphs": [
      "이 약관은 일본 법률에 따라 해석되고 적용됩니다. 다만 관련 법령상의 강행 규정에 따른 보호는 영향을 받지 않습니다."
    ]
  },
  {
    "title": "10. 문의",
    "paragraphs": [
      "mahjong.tsujigiri@gmail.com"
    ]
  }
];
export default function Page() { return <EnglishArticle locale="ko" title={"이용약관"} intro={"최종 수정일: 2026년 9월 16일"} sections={sections} practice="/ko/"><p className="mt-6">무료 플랜은 하루 {DAILY_FREE_PLAYS}회 플레이할 수 있으며, 기기의 현지 시간 자정에 초기화됩니다.</p><p className="mt-4"><Link className="text-gold-300 underline" href="/ko/privacy/">개인정보 처리방침</Link> · <a className="text-gold-300 underline" href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">Apple 표준 최종 사용자 라이선스 계약(EULA)</a></p></EnglishArticle>; }
