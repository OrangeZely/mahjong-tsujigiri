import EnglishArticle from "@/components/EnglishArticle";
import Link from "next/link";
export const metadata = {"title": "무엇을 버릴까 연습 가이드 | 마작 츠지기리!", "description": "한 장 한 장의 판단부터, 더 나은 마작으로."};
const sections = [
  {
    "title": "'무엇을 버릴까' 문제란?",
    "paragraphs": [
      "'무엇을 버릴까'(나니키루) 문제는 손패에서 가장 좋은 버림패 한 장을 고르는 문제입니다. 선택 하나하나가 화료 속도와 손패의 가치에 영향을 줍니다. 판단 하나씩을 연습하면 수백 판을 두지 않아도 좋은 패형을 알아보는 눈이 생깁니다.",
      "마작 츠지기리!는 리치 마작을 다룹니다. 여기서 연습하는 것은 손패 만들기이며, 실전에서는 상대, 버림패, 점수, 국 상황도 함께 봐야 합니다."
    ]
  },
  {
    "title": "1. 샹텐 수부터 확인",
    "paragraphs": [
      "샹텐 수는 손패가 텐파이에서 얼마나 떨어져 있는지를 나타냅니다. 먼저 샹텐 수가 가장 작게 유지되는 버림을 비교하세요. 특별한 이유 없이 텐파이에서 멀어지지 마세요."
    ]
  },
  {
    "title": "2. 유효패 세기",
    "paragraphs": [
      "샹텐 수가 같다면 유효패(우케이레)를 비교합니다. 손패를 진행시키는 패의 종류와 남은 장수입니다. 같은 일향청이라도 텐파이할 확률은 크게 다를 수 있습니다. 최종 대기의 질도 고려하세요."
    ]
  },
  {
    "title": "3. 타점과 안전도 따지기",
    "paragraphs": [
      "효율이 비슷하면 도라, 역, 버리는 패의 안전도를 비교합니다. 큰 손패만 고집하다 거의 화료하지 못하는 일은 피하세요. 실전에서 위험한 상대가 있다면 수비가 우선일 수 있습니다."
    ]
  },
  {
    "title": "자주 하는 실수",
    "bullets": [
      "모양만 보고 유효패를 세지 않는다.",
      "고립된 도라를 지키느라 훨씬 빠른 손패를 놓친다.",
      "보이는 패만큼 남은 장수가 줄어든다는 것을 잊는다.",
      "문제의 정답을 실전 상황과 상관없는 절대 규칙으로 여긴다."
    ]
  },
  {
    "title": "짧은 연습 루틴",
    "paragraphs": [
      "60초 한 판을 플레이한 뒤 정답을 돌아보세요. 틀린 패형은 왜 그 버림이 맞는지 설명할 수 있을 때까지 다시 풀어 봅니다. 오니 모드는 문제마다 5초 제한이 붙고, 연속 정답이면 점수가 두 배씩(최대 8배) 늘어납니다."
    ]
  }
];
export default function Page() { return <EnglishArticle locale="ko" title={"무엇을 버릴까 연습 가이드"} intro={"한 장 한 장의 판단부터, 더 나은 마작으로."} sections={sections} practice="/ko/"><nav className="mt-8 grid gap-3"><Link className="text-gold-300 underline" href="/ko/learn/">초보자 레슨</Link><Link className="text-gold-300 underline" href="/ko/guide/hai-koritsu/">패 효율</Link><Link className="text-gold-300 underline" href="/ko/guide/chinitsu/">청일색 대기 읽기</Link><Link className="text-gold-300 underline" href="/ko/guide/fu-calculation/">부 계산</Link><Link className="text-gold-300 underline" href="/ko/score-table/">점수표·부 계산표</Link><Link className="text-gold-300 underline" href="/ko/guide/glossary/">마작 용어집</Link></nav></EnglishArticle>; }
