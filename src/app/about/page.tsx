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
        eyebrow="세무회계 새벽"
        title="소개 · 오시는 길"
        desc={<>서울 송파구 소재 세무사 사무실.<br />대표세무사 2인이 직접 상담부터 신고까지 책임집니다.</>}
      />

      {/* 01 세무사 소개 */}
      <section className="max-w-[1100px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
        <SectionTitle no="01" title="세무사 소개" />
        <div className="grid md:grid-cols-2 gap-10 lg:gap-14">
          {PEOPLE.map((p) => (
            <article key={p.name}>
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#e4ddd0]">
                <Image src={p.img} alt={`${p.name} 세무사`} fill sizes="(min-width: 1100px) 480px, (min-width: 768px) 45vw, 90vw" className="object-cover" style={{ objectPosition: p.pos, transform: `scale(${p.zoom})`, transformOrigin: "50% 0%" }} />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0b1326]/70 to-transparent" />
                <div className="absolute left-6 bottom-5 text-white">
                  <div className="text-[13px] text-[#e6d5b3] mb-1">대표세무사</div>
                  <div className={`${serif.className} text-[28px] font-medium`}>{p.name} 세무사</div>
                </div>
              </div>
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
                <a href={p.expert} target="_blank" rel="noopener noreferrer" className="md:hidden text-[14px] text-[#5b6170] underline underline-offset-4">엑스퍼트 프로필 보기</a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 02 오시는 길 */}
      <PhotoBand image="/dawn/ko-2-dawn.jpg">
        <div className="max-w-[1100px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
          <SectionTitle no="02" title="오시는 길" dark />
          <div className="grid lg:grid-cols-[1.4fr_1fr] gap-8 lg:gap-12 items-start">
            <a href={PLACE_URL} target="_blank" rel="noopener noreferrer" className="block rounded-2xl overflow-hidden border border-white/15">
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
              <div className={`${serif.className} text-[22px] font-medium mb-5`}>세무회계 새벽</div>
              <dl className="text-[15px] leading-[1.7]">
                <div className="py-3 border-t border-white/15"><dt className="text-[13px] text-[#e6d5b3] mb-1">주소</dt><dd className="text-white/85">서울 송파구 위례서로 252, 유원플러스송파 610호</dd></div>
                <div className="py-3 border-t border-white/15"><dt className="text-[13px] text-[#e6d5b3] mb-1">영업시간</dt><dd className="text-white/85">평일 09:00 ~ 19:00 (주말·공휴일 휴무)</dd></div>
                <div className="py-3 border-t border-white/15"><dt className="text-[13px] text-[#e6d5b3] mb-1">방문 상담</dt><dd className="text-white/85">방문 상담은 예약 후 가능합니다</dd></div>
                <div className="py-3 border-y border-white/15"><dt className="text-[13px] text-[#e6d5b3] mb-1">시간 외 문의</dt><dd className="text-white/85">문자나 이메일(<a href="mailto:cta.dawn@gmail.com" className="text-white underline underline-offset-2">cta.dawn@gmail.com</a>)로 남겨 주시면 확인 후 답변드립니다.</dd></div>
              </dl>
              <div className="mt-6 flex gap-3">
                <a href={PLACE_URL} target="_blank" rel="noopener noreferrer" className="flex-1 h-12 border border-white/30 rounded-lg flex items-center justify-center text-[14px] font-semibold text-white hover:bg-white/10 transition-colors no-underline">
                  네이버 플레이스 →
                </a>
                <a href={TALK_URL} target="_blank" rel="noopener noreferrer" className="flex-1 h-12 bg-white rounded-lg flex items-center justify-center gap-1.5 text-[14px] font-semibold text-[#0b1326] hover:bg-white/90 transition-colors no-underline">
                  <svg className="w-4 h-4 text-[#03C75A]" viewBox="0 0 20 20" fill="currentColor"><path d="M10 0C4.477 0 0 3.582 0 8c0 2.867 1.89 5.39 4.726 6.836-.152.554-.55 2.013-.63 2.326-.098.382.14.377.295.274.122-.08 1.94-1.31 2.736-1.846A11.81 11.81 0 0010 16c5.523 0 10-3.582 10-8S15.523 0 10 0z"/></svg>
                  톡톡 문의
                </a>
              </div>
            </div>
          </div>
        </div>
      </PhotoBand>

      {/* 03 고객 리뷰 */}
      <section className="max-w-[1100px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle no="03" title="고객 리뷰" />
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
