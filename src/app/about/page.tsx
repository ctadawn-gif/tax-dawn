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

// 업무 사례. 실제 업무를 바탕으로 하되 의뢰인을 알아볼 수 없게 바꿔 적는다. 금액·지역·결과는 쓰지 않는다.
const CASES = [
  {
    name: "고유빈",
    items: [
      { tag: "자금조달계획서", title: "부부 공동명의로 집을 사는데, 자금 출처가 서로 달랐습니다", body: "한 사람은 부모에게 빌린 돈이, 다른 사람은 예금과 대출이 섞여 있었습니다. 명의자별로 자금 출처를 나누어 계획서를 쓰고, 빌린 돈은 차용증과 이자 지급 계획을 함께 준비했습니다." },
      { tag: "실거래 조사 소명", title: "잔금을 치른 뒤 소명 요청을 받았습니다", body: "한국부동산원의 소명 요청을 받은 매수인이었습니다. 계좌 이체 내역을 날짜순으로 맞추어 자금 흐름표를 만들고, 소명서와 증빙을 묶어 기한 안에 제출했습니다." },
      { tag: "가족 간 거래", title: "부모 집을 자녀가 넘겨받는 방법을 고민했습니다", body: "매매, 증여, 부담부증여 세 가지 방식을 놓고 각각의 세금과 준비할 서류를 견주어 드렸습니다. 정한 방식에 맞추어 계약서와 대금 지급 계획을 함께 짰습니다." },
      { tag: "증여세 신고", title: "부모가 각자 가진 해외주식을 자녀에게 주었습니다", body: "증여하는 사람별로 주식 평가 기준일과 가액을 정리하고, 증여세 신고서를 작성해 제출했습니다." },
    ],
  },
  {
    name: "김근량",
    items: [
      { tag: "종합소득세 기한후 신고", title: "지난해 종합소득세 신고를 놓쳤습니다", body: "카드와 계좌 자료로 수입과 경비를 다시 정리해 장부를 만들고, 기한후 신고를 진행했습니다." },
      { tag: "부가가치세 · 폐업", title: "폐업하면서 마지막 부가세 신고가 빠졌습니다", body: "폐업 신고와 빠진 기간의 부가가치세 기한후 신고를 함께 진행했습니다." },
      { tag: "지방자치단체 경정청구", title: "군청의 지난 부가세 신고를 다시 검토했습니다", body: "군청 원본 자료와 홈택스 신고 자료를 맞대어 보고, 다시 볼 부분을 찾아 경정청구 서류를 준비했습니다." },
      { tag: "부동산 매매업", title: "매매업자의 예정신고를 다시 살폈습니다", body: "이미 낸 예정신고 내용을 검토해 고칠 부분을 정리하고 경정청구를 진행했습니다." },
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

export default function AboutPage() {
  const [current, setCurrent] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  // 모바일 캐러셀
  const [mobileIdx, setMobileIdx] = useState(0);
  const [mobilePaused, setMobilePaused] = useState(false);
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
        <dl className="mt-14 lg:mt-20 grid grid-cols-2 lg:grid-cols-4 border-t border-white/20">
          {[["상담", "대표세무사가 직접"], ["검토", "세무사 2인이 서로 확인"], ["분야", "자금조달·상속·증여·사업자"], ["사무실", "서울 송파구 위례"]].map(([k, v]) => (
            <div key={k} className="pt-5 pb-1 pr-4">
              <dt className="text-[13px] text-[#e6d5b3] mb-1.5">{k}</dt>
              <dd className={`${serif.className} text-[17px] lg:text-[18px] text-white`}>{v}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      {/* 01 세무회계 새벽 */}
      <section className="max-w-[1100px] mx-auto px-6 lg:px-10 pt-20 lg:pt-28">
        <SectionTitle no="01" title="세무회계 새벽" />
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-16">
          <div>
            <p className={`${serif.className} text-[24px] lg:text-[30px] font-medium leading-[1.5] text-[#0b1326]`}>새벽은 가장 어둡지만,<br />아침이 가장 가까운 시간입니다.</p>
            <p className="mt-6 text-[16px] text-[#3a4050] leading-[1.9]">세무서 안내문을 받은 날, 큰돈이 오가는 계약을 앞둔 밤. 세금 문제는 대개 그런 시간에 찾아옵니다. 세무회계 새벽은 그때 가장 먼저 곁에 서는 사무실이 되고자 합니다. 무엇이 문제인지 정리하고, 할 수 있는 일을 가려내고, 신고가 끝나는 날까지 함께합니다.</p>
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
            <article key={p.name}>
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
        <SectionTitle no="04" title="업무 사례" sub="실제로 맡았던 일을 바탕으로 하되, 의뢰인을 알아볼 수 없도록 내용을 바꾸어 적었습니다. 결과는 사안마다 다릅니다." />
        <div className="space-y-14">
          {CASES.map((c) => (
            <div key={c.name}>
              <div className="flex items-baseline gap-3 mb-6">
                <h3 className={`${serif.className} text-[22px] lg:text-[24px] font-medium text-[#0b1326]`}>{c.name} 세무사</h3>
                <span className="block flex-1 h-px bg-[#0b1326]/15" />
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                {c.items.map((it, i) => (
                  <article key={it.title} className="bg-white rounded-2xl border border-[#0b1326]/10 p-7 lg:p-8">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[13px] text-[#9a7b4f]">{it.tag}</span>
                      <span className={`${serif.className} text-[15px] text-[#0b1326]/30`}>{String(i + 1).padStart(2, "0")}</span>
                    </div>
                    <h4 className={`${serif.className} text-[19px] lg:text-[21px] font-medium leading-[1.45] text-[#0b1326]`}>{it.title}</h4>
                    <p className="mt-3 text-[15px] text-[#5b6170] leading-[1.8]">{it.body}</p>
                  </article>
                ))}
              </div>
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
