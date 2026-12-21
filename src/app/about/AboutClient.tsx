"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { reviews, SOURCE_LABELS } from "@/lib/reviews";
import PageHero, { SectionTitle, PhotoBand } from "@/components/PageHero";
import Footer from "@/components/Footer";
import { serif } from "@/lib/fonts";

const TALK_URL = "https://talk.naver.com/ct/wbwmjv1?frm=mnmb&frm=nmb_detail#nafullscreen";
const PLACE_URL = "https://naver.me/5yP5BKUk";
const KO_EXPERT_URL = "https://m.expert.naver.com/expert/profile/home?storeId=100055567&u=pPfkLxZfCoZXp4gZwIn7Gwh13UsHEXKuynJIyvXjZ5A%3D";
const KIM_EXPERT_URL = "https://m.expert.naver.com/expert/profile/home?storeId=100058445&u=%2FPXSLGf999lYdP5IwsGyCb6FWam%2FygHjBfMrSAjEZzI%3D";

// 베스트 리뷰 10개
const bestReviews = [
  reviews[0], reviews[3], reviews[5], reviews[10], reviews[15],
  reviews[20], reviews[25], reviews[30], reviews[40], reviews[50],
  reviews[60], reviews[70],
].filter(Boolean);

// 모바일용 큐레이션 3개
const MOBILE_REVIEWS = [
  { text: "종소세 기한후신고 때문에 급했는데, 당일날 해결해주셨어요. 꼼꼼하고 전문적이고 친절하시기까지.", reviewer: "명**", source: "숨고" as const },
  { text: "자금조달계획서 상담받았는데, 복잡한 상황임에도 현실적인 분석과 대책 방안을 잘 설명해주셨습니다.", reviewer: "손**", source: "숨고" as const },
  { text: "오프라인에서 세무사에 알아볼 때 잘 안 알려주려 하는 게 많아 답답했는데, 하나하나 꼼꼼히 봐주셨어요.", reviewer: "이**", source: "네이버 엑스퍼트" as const },
];

// 세무사별 주요 업무. 실제로 맡아 온 일의 종류만 적는다(고객 정보·건수·결과는 쓰지 않는다).
const WORK = [
  {
    name: "고유빈",
    lead: "집을 사고, 가족에게 넘기고, 물려주는 과정의 세금을 맡습니다.",
    groups: [
      {
        title: "주택 취득과 자금조달",
        items: [
          ["자금조달계획서 작성·검토", "매수 자금의 출처를 계획서 항목에 맞춰 정리하고 증빙 서류를 함께 준비합니다."],
          ["구청·한국부동산원 실거래 조사 소명", "소명 요청을 받은 거래의 자금 흐름을 정리해 소명서와 증빙을 제출합니다."],
          ["자금출처조사 대응", "세무서의 자금출처 해명 요청과 부채 사후관리에 대응합니다."],
        ],
      },
      {
        title: "가족 간 거래와 증여",
        items: [
          ["차용증·채무면제 계약", "가족 간에 빌려주는 돈의 계약서와 이자, 상환 계획을 함께 짭니다."],
          ["저가양도·부담부증여 검토", "가족 간 부동산 이전 방식을 세금 기준으로 견주어 봅니다."],
          ["증여세 신고", "현금, 부동산, 상가, 해외주식 증여 신고와 해명자료 제출을 맡습니다."],
        ],
      },
      {
        title: "상속과 양도",
        items: [
          ["상속세 신고", "상속공제, 사전증여, 추정상속재산을 검토해 신고합니다."],
          ["상속·증여 사전 검토", "협업 평가기관의 부동산 탁상감정과 예상 세액 계산을 함께 드립니다."],
          ["양도소득세 신고", "부동산 양도 신고와 사전 컨설팅을 맡습니다."],
        ],
      },
    ],
  },
  {
    name: "김근량",
    lead: "사업자의 신고와 장부를 처음부터 끝까지 맡습니다.",
    groups: [
      {
        title: "사업자 세금 신고",
        items: [
          ["부가가치세 신고", "일반·간이과세자의 확정 신고와 예정 신고를 맡습니다."],
          ["종합소득세 신고", "개인사업자의 결산과 종합소득세 신고를 맡습니다."],
          ["기한후 신고", "기한을 놓친 부가가치세와 종합소득세 신고를 정리합니다."],
        ],
      },
      {
        title: "장부와 법인",
        items: [
          ["사업자 기장 대행", "달마다 장부를 작성하고 신고 때까지 이어서 관리합니다."],
          ["법인세", "법인의 결산과 법인세 신고를 맡습니다."],
        ],
      },
      {
        title: "공공 업무와 경정청구",
        items: [
          ["지방자치단체 부가가치세 신고", "군 단위 지방자치단체의 부가가치세 신고를 담당하고 있습니다."],
          ["경정청구", "이미 신고한 내용을 다시 검토해 경정청구를 진행합니다."],
        ],
      },
    ],
  },
];

// 업무 사례. 실제 상담·수임 기록을 바탕으로 하되 의뢰인을 알아볼 수 없게 바꿔 적는다.
// 이름·지역·단지명·세액·결과는 쓰지 않는다. 세법 수치는 조문으로 확인한 것만 쓴다.
const CASES = [
  {
    name: "고유빈",
    items: [
      {
        tag: "자금조달 설계",
        place: "디에○○ 방배",
        cond: "청약 당첨 · 투기과열지구 · 단독명의 · 부모와 친족 자금 포함",
        q: "청약에 당첨됐는데, 계약금부터 잔금까지 돈을 어떻게 짜야 문제가 없을까요?",
        a: "계약금, 중도금, 잔금 단계별로 자금 출처를 나누어 표로 만들었습니다. 부모와 친족에게서 오는 돈은 증여분과 차용분으로 구분하고, 차용분은 차용증과 이자 지급 계획을 세웠습니다. 중도금 대출 이자가 잔금일까지 얼마나 쌓이는지 회차별로 계산해, 잔금 때 모자랄 금액과 메울 방법까지 미리 맞추었습니다.",
      },
      {
        tag: "가족 간 금전거래",
        cond: "4년 전 이체 · 차용증 없음 · 일부 상환 · 동생 전세자금 지원 예정",
        q: "4년 전 아버지에게 받은 전세자금, 차용증이 없는데 지금이라도 정리할 수 있나요?",
        a: "먼저 그 돈이 증여로 보일 때와 차용으로 볼 때 각각 어떤 세금 문제가 생기는지 설명드렸습니다. 이체와 상환 내역을 근거로 이미 갚은 돈과 남은 돈을 나누고, 남은 금액은 이자와 상환 일정을 정했습니다. 동생에게 건넬 돈은 아버지의 혼인 증여재산공제와 형제 간 차용을 어떻게 나눌지, 이자에서 떼는 세금은 어떻게 신고할지까지 함께 정리했습니다.",
      },
      {
        tag: "양도소득세",
        place: "파○○오",
        cond: "1990년대 취득 · 재건축 뒤 새 아파트 · 관리처분 당시 자료 없음",
        q: "재건축 전에 산 집이라 취득 자료가 남아 있지 않습니다. 양도소득세를 어떻게 계산합니까?",
        a: "폐쇄 등기부등본으로 옛 아파트의 면적을 확인하고, 구청에 관리처분 관련 자료가 남아 있는지부터 확인했습니다. 분담금, 이주비 대출 기록, 확장 공사처럼 필요경비가 될 수 있는 지출을 증빙이 있는 것과 없는 것으로 나누었습니다. 다른 집의 비슷한 가액은 취득가액으로 쓸 수 없다는 점을 먼저 말씀드리고, 인정받을 수 있는 자료 범위에서 세액을 계산했습니다.",
      },
      {
        tag: "자금조달계획서",
        place: "서초구 갈아타기",
        cond: "부부 공동명의 · 살던 집 매도 전 · 배우자 증여 포함",
        q: "살던 집이 아직 안 팔렸는데, 새 집 자금조달계획서를 어떻게 써야 합니까?",
        a: "아직 체결되지 않은 매도 대금과 실행 전인 대출은 미제출 사유서로 처리했습니다. 대출과 현금을 누구 명의의 자금으로 적을지 명의자별로 정리했습니다. 배우자에게 주는 돈은 배우자 증여재산공제 6억 원(상속세 및 증여세법 제53조) 범위 안에서 짜고, 증여세 신고까지 함께 진행했습니다.",
      },
      {
        tag: "실거래 조사 소명",
        place: "서초구청 소명 요청",
        cond: "잔금 완료 후 구청 소명 요청 · 계좌 여러 개 · 가족 차입 포함",
        q: "구청에서 소명자료를 내라고 하는데, 어디서 들어온 돈인지 기억나지 않는 입금도 있습니다.",
        a: "계약금 지급 2주 전부터 잔금 지급 2주 후까지 모든 계좌의 거래내역을 받아 날짜순 자금 흐름표를 만들었습니다. 출처가 불분명한 입금은 보험 해지금, 퇴직금, 가족 이체처럼 하나씩 원천을 찾아 증빙을 붙였습니다. 가족에게 빌린 돈은 차용증과 이체 내역을 함께 묶어 소명서로 제출했습니다.",
      },
      {
        tag: "가족 간 부동산 이전",
        cond: "재개발 조합설립 전 단독주택 · 지분 증여와 지분 매매 혼합 · 세대 분리 검토",
        q: "재개발을 앞둔 아버지 집을 가족이 나눠 받으려 합니다. 증여와 매매 중 무엇이 낫습니까?",
        a: "감정평가로 시가부터 잡았습니다. 지분 증여와 지분 매매를 섞는 안별로 아버지의 양도소득세, 받는 가족의 증여세와 취득세를 나란히 계산해 드렸습니다. 매매 대금을 가족끼리 증여하고 빌려주어 마련하는 구조가 세법상 어떻게 보일 수 있는지도 미리 짚었습니다.",
      },
      {
        tag: "자금조달계획서",
        place: "잠실 르○",
        cond: "부부 공동명의 · 상가 임대 수입 · 출산 증여 포함",
        q: "공동명의로 사는데, 아내 몫의 돈은 증여로 적어야 합니까, 빌린 돈으로 적어야 합니까?",
        a: "명의자별로 자금 출처를 나누어 정리했습니다. 부부 사이에 오가는 돈은 증여로 둘 때와 차용으로 둘 때 각각 뒤따르는 신고와 이자 문제를 견주어 드렸습니다. 상가 임대 수입으로 모은 예금은 잔고증명서만으로 충분한지, 임대차계약서처럼 돈이 모인 경위를 보여 줄 자료를 함께 낼지도 정했습니다.",
      },
      {
        tag: "세대를 건너뛴 증여",
        cond: "할아버지에서 손자로 · 단독주택 일부 지분 · 건물 미등기 · 임차인 있음",
        q: "할아버지 집의 일부 지분만 증여받고 싶습니다. 바로 진행해도 됩니까?",
        a: "등기부와 건축물대장부터 맞대어 보았습니다. 건물이 등기되어 있지 않고, 대장의 층수가 실제와 다르다는 점을 찾았습니다. 임차인이 있어 보증금을 함께 넘겨받는 부담부증여가 된다는 점, 미등기 상태로 넘기면 양도소득세에서 불이익이 생긴다는 점을 설명드리고, 보존등기부터 법무사와 확인하도록 순서를 잡았습니다.",
      },
      {
        tag: "양도소득세 설계",
        cond: "거주주택 1채 · 등록 임대주택 2채 · 해외 주재 중",
        q: "거주주택과 임대주택 가운데 무엇을 먼저 팔아야 합니까?",
        a: "주택별 취득가액과 필요경비를 증빙으로 다시 정리했습니다. 임대 등록일과 의무 임대기간이 끝나는 날을 주택별로 따지고, 파는 순서를 바꾸어 가며 양도소득세를 나란히 계산해 드렸습니다. 해외에 머무는 기간이 거주 요건에 주는 영향도 함께 확인했습니다.",
      },
      {
        tag: "상속세 신고",
        cond: "토지 20여 필지 · 조합 출자금 · 생전에 판 인근 토지 있음",
        q: "물려받은 땅이 여러 필지인데, 전부 감정평가를 받아야 합니까?",
        a: "필지별로 감정평가를 받을 땅과 개별공시지가로 평가할 땅을 나누고, 그렇게 섞어 평가해도 되는지 국세청 예규로 근거를 확인했습니다. 돌아가시기 전에 판 인근 토지의 거래가격이 남은 땅의 시가로 보일 수 있는지도 따졌습니다. 농협과 산림조합 출자금처럼 놓치기 쉬운 재산까지 상속재산에 넣어 과세표준을 계산했습니다.",
      },
      {
        tag: "상속 사전 설계",
        cond: "아버지 명의 단독주택 · 형제 여럿 · 다른 지역 재산 별도",
        q: "아버지 집을 제가 혼자 물려받으려면, 지금 증여받는 것과 유언으로 받는 것 중 무엇이 낫습니까?",
        a: "지금 증여받는 경우, 유언으로 단독 상속받는 경우, 다른 형제에게 현금으로 보상하는 경우로 나누었습니다. 경우마다 증여세, 상속세, 취득세를 계산해 비교표로 드렸습니다. 다른 지역 재산이 상속재산에 들어갈 때와 들어가지 않을 때도 따로 계산했습니다.",
      },
    ],
  },
  {
    name: "김근량",
    items: [
      {
        tag: "지방자치단체 경정청구",
        cond: "군 단위 지방자치단체 · 과세사업 시설 여러 곳 · 여러 해 매입세액 미공제",
        q: "지난 몇 해 동안 공제받지 못한 부가가치세 매입세액, 지금이라도 돌려받을 수 있습니까?",
        a: "경정청구는 법정신고기한이 지난 뒤 5년 안에 해야 합니다(국세기본법 제45조의2). 과세기간별로 기한을 따져 이미 지난 기간과 임박한 기간을 먼저 가렸습니다. 추정 금액이 아니라 실제 세금계산서를 건별로 판정해 공제 대상을 다시 계산하고, 기한이 가까운 기간부터 경정청구 서류를 준비했습니다.",
      },
      {
        tag: "종합소득세 기한후 신고",
        cond: "프리랜서 · 장부 없음 · 신고 기한 경과",
        q: "작년 종합소득세 신고를 놓쳤고 장부도 없습니다. 지금 할 수 있는 일이 있나요?",
        a: "계좌와 카드 내역을 한 건씩 분류해 수입과 사업 경비를 가려냈습니다. 이를 바탕으로 간편장부를 새로 만들고, 그 장부로 기한후 신고를 진행했습니다.",
      },
      {
        tag: "부동산 매매업",
        cond: "매매업 사업자 · 판 부동산이 양도소득세로 신고됨 · 근로소득 있음",
        q: "매매업 사업자인데, 판 부동산이 양도소득세로 신고되어 있었습니다.",
        a: "사업자가 판 부동산이라 신고 방식부터 바로잡아야 했습니다. 양도소득세 신고 자료의 삭제를 요청하고, 토지 등 매매차익 예정신고를 다시 진행했습니다. 흩어져 있던 지출 서류를 모아 필요경비를 정리했고, 이후 종합소득세 신고까지 이어서 맡았습니다.",
      },
      {
        tag: "부가가치세 · 폐업",
        cond: "개인사업자 · 폐업 · 마지막 과세기간 신고 누락",
        q: "가게를 접으면서 마지막 부가세 신고를 못 했습니다.",
        a: "홈택스 신고 도움 자료와 카드 매출 자료를 받아 빠진 기간의 매출과 매입을 다시 맞추었습니다. 폐업 신고와 부가가치세 기한후 신고를 함께 진행했습니다.",
      },
      {
        tag: "지방자치단체 부가가치세",
        cond: "군 단위 지방자치단체 · 과세사업과 면세사업 혼재 · 분기 매입처 1천 곳 이상",
        q: "과세사업과 면세사업이 섞여 있어, 매입세액을 어디까지 공제받을 수 있는지 매번 어렵습니다.",
        a: "부서별 지출 자료와 홈택스 매입 자료를 맞대어 과세사업에 쓰인 매입을 가려냅니다. 입장료와 사용료처럼 과세되는 수입이 매출로 빠짐없이 잡혔는지도 함께 확인합니다. 이 과정을 과세기간마다 되풀이해 신고하고 있습니다.",
      },
      {
        tag: "이자소득 기한후 신고",
        cond: "가족 간 금전 대여 · 여러 해 이자 수령 · 신고 누락",
        q: "가족에게 빌려준 돈의 이자를 몇 해 동안 신고하지 않았습니다.",
        a: "당시 차용증과 금융거래 내역으로 해마다 받은 이자를 확정했습니다. 연도별로 기한후 신고를 진행하고, 고쳐야 할 부분은 경정청구 이유서를 써서 함께 냈습니다.",
      },
      {
        tag: "사망자의 종합소득세",
        cond: "상속인 2인 · 돌아가신 분에게 신고할 소득 있음",
        q: "돌아가신 분의 종합소득세도 신고해야 합니까? 세금은 누가 냅니까?",
        a: "돌아가신 날까지의 소득을 정리해 상속인 이름으로 신고했습니다. 세액은 상속인별 지분에 따라 나누어 계산하고, 안분 계산 내역서를 만들어 함께 제출했습니다.",
      },
    ],
  },
];

const PRINCIPLES = [
  ["대표세무사가 처음부터 끝까지", "상담한 세무사가 서류를 만들고 신고까지 직접 합니다. 중간에 담당자가 바뀌지 않습니다."],
  ["한 사람이 쓰고, 다른 한 사람이 다시 봅니다", "세무사 2인이 서로의 계산과 서류를 검토한 뒤에 제출합니다."],
  ["되는 것과 안 되는 것을 먼저 말씀드립니다", "근거 조문과 숫자로 설명하고, 어려운 부분은 어렵다고 말씀드립니다."],
];

const PEOPLE = [
  { name: "고유빈", img: "/ko.jpg", pos: "50% 0%", zoom: 1.3, areas: ["상속세 · 증여세", "자금조달계획서", "자금출처 소명", "양도소득세"], tel: "010-9374-4916", telHref: "tel:01093744916", expert: KO_EXPERT_URL },
  { name: "김근량", img: "/kim.jpg", pos: "50% 20%", zoom: 1, areas: ["종합소득세 · 부가가치세", "사업자 기장대행", "법인세"], tel: "010-3262-3295", telHref: "tel:01032623295", expert: KIM_EXPERT_URL },
];

function StarRating({ size = 3 }: { size?: number }) {
  return (
    <div className="flex gap-0.5">
      {[...Array(5)].map((_, i) => (
        <svg key={i} className={`w-${size} h-${size} text-[#c9a86a]`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export interface ColumnItem { id: string; title: string; url: string; date: string; category: string }

export default function AboutClient({ columns }: { columns: Record<string, ColumnItem[]> }) {
  const [current, setCurrent] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  // 모바일 캐러셀
  const [mobileIdx, setMobileIdx] = useState(0);
  const [mobilePaused, setMobilePaused] = useState(false);
  const [openCases, setOpenCases] = useState<Record<string, boolean>>({});
  const mobileTouchStartX = useRef(0);
  const mobileTouchCurrentX = useRef(0);

  const startAutoPlay = useCallback(() => {
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    autoPlayRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % bestReviews.length);
    }, 4000);
  }, []);

  useEffect(() => {
    startAutoPlay();
    return () => { if (autoPlayRef.current) clearInterval(autoPlayRef.current); };
  }, [startAutoPlay]);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ left: current * 356, behavior: "smooth" });
    }
  }, [current]);

  // 모바일 캐러셀 자동 전환
  useEffect(() => {
    if (mobilePaused) return;
    const timer = setInterval(() => {
      setMobileIdx((i) => (i + 1) % MOBILE_REVIEWS.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [mobilePaused]);

  const mobileNext = () => setMobileIdx((i) => (i + 1) % MOBILE_REVIEWS.length);
  const mobilePrev = () => setMobileIdx((i) => (i - 1 + MOBILE_REVIEWS.length) % MOBILE_REVIEWS.length);

  return (
    <div className="min-h-screen bg-[#f6f2ea]">
      <PageHero
        image="/dawn/ko-4-morning.jpg"
        eyebrow="세무회계 새벽 소개"
        title={<>어두운 밤을 지나<br />밝은 아침이 오기까지</>}
        desc={<>세금 걱정으로 잠 못 드는 밤이 길어지지 않도록.<br />대표세무사 2인이 상담부터 신고까지 직접 맡습니다.</>}
      >
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/contact" className="px-6 py-3.5 bg-white text-[#0b1326] rounded-lg text-[15px] font-semibold hover:bg-white/90 transition-colors no-underline">상담 신청하기 →</Link>
          <a href="#people" className="text-[15px] text-white/85 hover:text-white no-underline">세무사 소개 ↓</a>
          <a href="#cases" className="text-[15px] text-white/85 hover:text-white no-underline">업무 사례 ↓</a>
          <a href="#location" className="text-[15px] text-white/85 hover:text-white no-underline">오시는 길 ↓</a>
        </div>
      </PageHero>

      {/* 01 세무회계 새벽 */}
      <section className="max-w-[1100px] mx-auto px-6 lg:px-10 pt-20 lg:pt-28">
        <SectionTitle no="01" title="세무회계 새벽" />
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-16">
          <div>
            <p className={`${serif.className} text-[24px] lg:text-[30px] font-medium leading-[1.5] text-[#0b1326]`}>새벽은 아침을 여는<br />시간입니다.</p>
            <p className="mt-6 text-[16px] text-[#3a4050] leading-[1.9]">세무서 안내문을 받은 날, 큰돈이 오가는 계약을 앞둔 밤. 세금 문제는 대개 그런 때 찾아옵니다. 세무회계 새벽은 그 걱정이 아침까지 이어지지 않도록 먼저 움직이는 사무실입니다. 무엇이 문제인지 정리하고, 할 수 있는 일을 가려내고, 신고가 끝나는 날까지 함께합니다.</p>
          </div>
          <ol className="border-t border-[#0b1326]/15">
            {PRINCIPLES.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[48px_1fr] gap-x-2 py-6 border-b border-[#0b1326]/10">
                <span className={`${serif.className} text-[18px] text-[#9a7b4f]`}>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <div className={`${serif.className} text-[20px] font-medium text-[#0b1326]`}>{t}</div>
                  <div className="mt-1.5 text-[15px] text-[#5b6170] leading-[1.7]">{d}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 02 세무사 소개 */}
      <section id="people" className="scroll-mt-8 max-w-[1100px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
        <SectionTitle no="02" title="세무사 소개" />
        <div className="grid md:grid-cols-2 gap-10 lg:gap-14">
          {PEOPLE.map((p) => (
            <article key={p.name} id={`profile-${p.name}`} className="scroll-mt-24 md:grid md:grid-rows-subgrid md:row-span-4 md:gap-y-0">
              <a href={`#work-${p.name}`} aria-label={`${p.name} 세무사 업무 분야 보기`} className="block relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#e4ddd0]">
                <Image src={p.img} alt={`${p.name} 세무사`} fill sizes="(min-width: 1100px) 480px, (min-width: 768px) 45vw, 90vw" className="object-cover" style={{ objectPosition: p.pos, transform: `scale(${p.zoom})`, transformOrigin: "50% 0%" }} />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0b1326]/70 to-transparent" />
                <div className="absolute left-6 bottom-5 text-white">
                  <div className="text-[13px] text-[#e6d5b3] mb-1">대표세무사</div>
                  <div className={`${serif.className} text-[28px] font-medium`}>{p.name} 세무사</div>
                </div>
              </a>
              <ul className="mt-6 border-t border-[#0b1326]/15">
                {p.areas.map((a) => (
                  <li key={a} className="flex items-center gap-3 py-3 border-b border-[#0b1326]/10 text-[15px] text-[#2a3040]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9a7b4f]" />
                    {a}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link href="/contact" className="px-5 py-3 bg-[#0b1326] text-white rounded-lg text-[14px] font-semibold hover:bg-[#1c2740] transition-colors no-underline">
                  상담 신청하기 →
                </Link>
                <a href={p.telHref} className="text-[15px] font-semibold text-[#0b1326] no-underline tabular-nums">{p.tel}</a>
                <a href={`#work-${p.name}`} className="text-[14px] font-semibold text-[#9a7b4f] no-underline hover:underline underline-offset-4">업무 분야 보기 ↓</a>
                <a href={p.expert} target="_blank" rel="noopener noreferrer" className="md:hidden text-[14px] text-[#5b6170] underline underline-offset-4">엑스퍼트 프로필 보기</a>
              </div>
              {(columns[p.name]?.length ?? 0) > 0 && (
                <div className="mt-10">
                  <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#0b1326]/15">
                    <h4 className={`${serif.className} text-[19px] font-medium text-[#0b1326]`}>최근 칼럼</h4>
                    <Link href="/blog" className="text-[13px] font-semibold text-[#9a7b4f] no-underline hover:underline underline-offset-4">전체 보기 →</Link>
                  </div>
                  <ul>
                    {columns[p.name].map((c) => (
                      <li key={c.id} className="border-b border-[#0b1326]/10">
                        <a href={c.url} target="_blank" rel="noopener noreferrer" className="group block py-4 no-underline">
                          <div className="flex items-center gap-2 text-[12px] text-[#7a7f8c] tabular-nums">
                            <span className="text-[#9a7b4f] font-semibold">{c.category}</span>
                            <span aria-hidden>·</span>
                            <span>{c.date}</span>
                          </div>
                          <div className="mt-1.5 text-[15px] leading-[1.55] text-[#1c2233] group-hover:text-[#9a7b4f] transition-colors md:line-clamp-2 md:min-h-[3.1em]">{c.title}</div>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* 02 주요 업무 */}
      <PhotoBand image="/dawn/ko-2-dawn.jpg">
        <div className="max-w-[1100px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
          <SectionTitle no="03" title="업무 분야" sub="두 세무사가 맡는 일을 분야별로 정리했습니다." dark />
          <div className="grid lg:grid-cols-2 gap-14 lg:gap-16">
            {WORK.map((w) => (
              <div key={w.name} id={`work-${w.name}`} className="scroll-mt-8">
                <div className="flex items-baseline gap-3 pb-5 border-b border-white/25">
                  <h3 className={`${serif.className} text-[26px] lg:text-[30px] font-medium`}>{w.name}</h3>
                  <span className="text-[14px] text-[#e6d5b3]">대표세무사</span>
                </div>
                <p className="mt-5 text-[16px] text-white/85 leading-[1.7]">{w.lead}</p>
                {w.groups.map((g, gi) => (
                  <div key={g.title} className="mt-9">
                    <div className="flex items-center gap-3 mb-3">
                      <span className={`${serif.className} text-[14px] text-[#e6d5b3]`}>{String(gi + 1).padStart(2, "0")}</span>
                      <h4 className="text-[15px] font-semibold text-[#e6d5b3]">{g.title}</h4>
                    </div>
                    <ul className="border-t border-white/15">
                      {g.items.map(([t, d]) => (
                        <li key={t} className="py-4 border-b border-white/10">
                          <div className="text-[16px] font-semibold text-white">{t}</div>
                          <div className="mt-1 text-[14px] text-white/65 leading-[1.7]">{d}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </PhotoBand>

      {/* 04 업무 사례 */}
      <section id="cases" className="scroll-mt-8 max-w-[1100px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
        <SectionTitle no="04" title="업무 사례" sub="실제 상담과 수임 기록을 바탕으로 하되, 의뢰인을 알아볼 수 없도록 이름을 가리고 내용을 바꾸어 적었습니다. 결과는 사안마다 다릅니다." />
        <div className="space-y-14">
          {CASES.map((c) => (
            <div key={c.name}>
              <div className="flex items-baseline gap-3 mb-6">
                <h3 className={`${serif.className} text-[22px] lg:text-[24px] font-medium text-[#0b1326]`}>{c.name} 세무사</h3>
                <span className="block flex-1 h-px bg-[#0b1326]/15" />
              </div>
              <ul className="border-t border-[#0b1326]/15">
                {(openCases[c.name] ? c.items : c.items.slice(0, 4)).map((it, i) => (
                  <li key={it.q} className="grid lg:grid-cols-[72px_250px_1fr] gap-x-6 gap-y-3 py-8 lg:py-9 border-b border-[#0b1326]/10">
                    <span className={`${serif.className} hidden lg:block text-[22px] text-[#9a7b4f]`}>{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <span className="inline-block text-[13px] font-semibold text-[#0b1326] border border-[#0b1326]/25 rounded px-2 py-1 bg-white">{it.tag}</span>
                      {"place" in it && it.place && <p className={`${serif.className} mt-3 text-[18px] font-medium text-[#0b1326]`}>{it.place}</p>}
                      <p className={`${"place" in it && it.place ? "mt-1" : "mt-3"} text-[13px] text-[#6b7180] leading-[1.75]`}>{it.cond}</p>
                    </div>
                    <div>
                      <h4 className={`${serif.className} text-[19px] lg:text-[21px] font-medium leading-[1.5] text-[#0b1326]`}>&ldquo;{it.q}&rdquo;</h4>
                      <p className="mt-3 text-[15px] text-[#454b5a] leading-[1.85]">{it.a}</p>
                    </div>
                  </li>
                ))}
              </ul>
              {c.items.length > 4 && (
                <button
                  type="button"
                  onClick={() => setOpenCases((o) => ({ ...o, [c.name]: !o[c.name] }))}
                  aria-expanded={!!openCases[c.name]}
                  className="mt-6 px-5 py-3 border border-[#0b1326]/25 rounded-lg text-[14px] font-semibold text-[#0b1326] bg-white hover:bg-[#0b1326] hover:text-white transition-colors"
                >
                  {openCases[c.name] ? "접기 ↑" : `사례 ${c.items.length - 4}건 더 보기 ↓`}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 05 오시는 길 */}
      <section id="location" className="scroll-mt-8 bg-white border-y border-[#0b1326]/10">
        <div className="max-w-[1100px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
          <SectionTitle no="05" title="오시는 길" />
          <div className="grid lg:grid-cols-[1.4fr_1fr] gap-8 lg:gap-12 items-start">
            <a href={PLACE_URL} target="_blank" rel="noopener noreferrer" className="block rounded-2xl overflow-hidden border border-[#0b1326]/15">
              <iframe
                src="https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=서울+송파구+위례서로+252&zoom=16&language=ko"
                width="100%"
                height="360"
                style={{ border: 0, display: "block" }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </a>
            <div>
              <div className={`${serif.className} text-[22px] font-medium mb-5 text-[#0b1326]`}>세무회계 새벽</div>
              <dl className="text-[15px] leading-[1.7]">
                <div className="py-3 border-t border-[#0b1326]/12"><dt className="text-[13px] text-[#9a7b4f] mb-1">주소</dt><dd className="text-[#2a3040]">서울 송파구 위례서로 252, 유원플러스송파 610호</dd></div>
                <div className="py-3 border-t border-[#0b1326]/12"><dt className="text-[13px] text-[#9a7b4f] mb-1">영업시간</dt><dd className="text-[#2a3040]">평일 09:00 ~ 19:00 (주말·공휴일 휴무)</dd></div>
                <div className="py-3 border-t border-[#0b1326]/12"><dt className="text-[13px] text-[#9a7b4f] mb-1">방문 상담</dt><dd className="text-[#2a3040]">방문 상담은 예약 후 가능합니다</dd></div>
                <div className="py-3 border-y border-[#0b1326]/12"><dt className="text-[13px] text-[#9a7b4f] mb-1">시간 외 문의</dt><dd className="text-[#2a3040]">문자나 이메일(<a href="mailto:cta.dawn@gmail.com" className="text-[#0b1326] underline underline-offset-2">cta.dawn@gmail.com</a>)로 남겨 주시면 확인 후 답변드립니다.</dd></div>
              </dl>
              <div className="mt-6 flex gap-3">
                <a href={PLACE_URL} target="_blank" rel="noopener noreferrer" className="flex-1 h-12 border border-[#0b1326]/25 rounded-lg flex items-center justify-center text-[14px] font-semibold text-[#0b1326] hover:bg-[#0b1326]/5 transition-colors no-underline">
                  네이버 플레이스 →
                </a>
                <a href={TALK_URL} target="_blank" rel="noopener noreferrer" className="flex-1 h-12 bg-[#0b1326] rounded-lg flex items-center justify-center gap-1.5 text-[14px] font-semibold text-white hover:bg-[#1c2740] transition-colors no-underline">
                  <svg className="w-4 h-4 text-[#03C75A]" viewBox="0 0 20 20" fill="currentColor"><path d="M10 0C4.477 0 0 3.582 0 8c0 2.867 1.89 5.39 4.726 6.836-.152.554-.55 2.013-.63 2.326-.098.382.14.377.295.274.122-.08 1.94-1.31 2.736-1.846A11.81 11.81 0 0010 16c5.523 0 10-3.582 10-8S15.523 0 10 0z"/></svg>
                  톡톡 문의
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 고객 리뷰 */}
      <section className="max-w-[1100px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle no="06" title="고객 리뷰" />
          <div className="mb-10 lg:mb-12 flex items-center gap-2 text-[14px] text-[#5b6170]">
            <StarRating size={4} />
            <span className="font-semibold text-[#0b1326]">5.0</span> · 500건+
          </div>
        </div>

        {/* PC: 가로로 넘어가는 리뷰 */}
        <div className="hidden md:block">
          <div ref={containerRef} className="flex gap-4 overflow-x-auto select-none" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
            {bestReviews.map((r, i) => (
              <div key={i} className="shrink-0 w-[340px] bg-white rounded-2xl p-7 border border-[#0b1326]/10">
                <div className={`${serif.className} text-[40px] leading-none text-[#c9a86a] mb-2`}>&ldquo;</div>
                <p className="text-[15px] text-[#2a3040] leading-[1.75] mb-5 line-clamp-4">{r.text}</p>
                <div className="flex items-center justify-between text-[13px] text-[#5b6170]">
                  <span>{r.reviewer}</span>
                  <span>{SOURCE_LABELS[r.source]}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-1.5 mt-8">
            {bestReviews.map((_, i) => (
              <button key={i} aria-label={`${i + 1}번 리뷰`} onClick={() => { setCurrent(i); startAutoPlay(); }} className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${current === i ? "w-6 bg-[#0b1326]" : "w-1.5 bg-[#0b1326]/20"}`} />
            ))}
          </div>
        </div>

        {/* 모바일: 한 장씩 넘기는 리뷰 */}
        <div className="md:hidden">
          <div
            className="relative w-full overflow-hidden"
            onTouchStart={(e) => {
              setMobilePaused(true);
              mobileTouchStartX.current = e.touches[0].clientX;
              mobileTouchCurrentX.current = e.touches[0].clientX;
            }}
            onTouchMove={(e) => {
              mobileTouchCurrentX.current = e.touches[0].clientX;
            }}
            onTouchEnd={() => {
              const diff = mobileTouchStartX.current - mobileTouchCurrentX.current;
              if (Math.abs(diff) > 50) {
                if (diff > 0) mobileNext();
                else mobilePrev();
              }
              setMobilePaused(false);
            }}
          >
            <div className="flex transition-transform duration-500 ease-in-out w-full" style={{ transform: `translateX(-${mobileIdx * 100}%)` }}>
              {MOBILE_REVIEWS.map((r, idx) => (
                <div key={idx} className="w-full shrink-0">
                  <div className="bg-white rounded-2xl border border-[#0b1326]/10 p-6 min-h-[220px] flex flex-col">
                    <div className={`${serif.className} text-[36px] leading-none text-[#c9a86a] mb-2`}>&ldquo;</div>
                    <p className="text-[15px] text-[#2a3040] leading-[1.75] flex-1">{r.text}</p>
                    <div className="mt-5 flex items-center justify-between text-[13px] text-[#5b6170]">
                      <span>{r.reviewer}</span>
                      <span>{r.source}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-center gap-2 mt-5">
            {MOBILE_REVIEWS.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setMobileIdx(i)}
                aria-label={`${i + 1}번 리뷰`}
                className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${i === mobileIdx ? "w-6 bg-[#0b1326]" : "w-1.5 bg-[#0b1326]/20"}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 상담 띠 */}
      <PhotoBand image="/dawn/ko-1-night.jpg">
        <div className="max-w-[1100px] mx-auto px-6 lg:px-10 py-16 lg:py-20 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <p className={`${serif.className} text-[22px] lg:text-[30px] font-medium leading-[1.4]`}>어두운 밤을 지나 밝은 아침이 오기까지,<br />세무회계 새벽이 함께합니다</p>
          <Link href="/contact" className="shrink-0 px-6 py-3.5 bg-white text-[#0b1326] rounded-lg text-[15px] font-semibold hover:bg-white/90 transition-colors no-underline self-start md:self-auto">
            상담 신청하기 →
          </Link>
        </div>
      </PhotoBand>

      <Footer />
    </div>
  );
}
