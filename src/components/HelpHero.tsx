"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

// 첫 화면: 새벽 하늘이 한 번 천천히 밝아지고, 그 위에서 "어떤 도움이 필요하신가요?"를 묻는다.
// 고르면 담당 세무사와 맞는 메뉴가 바로 아래 한 줄로 나오고, 안 고르면 그대로 아래 홈페이지로 내려가면 된다.
// 움직이는 효과는 이 하늘 하나뿐이다. 나머지 화면은 조용하게 둔다.
type Person = { name: string; tel: string; img: string };
const PEOPLE: Record<"ko" | "kim", Person> = {
  ko: { name: "고유빈 세무사", tel: "010-9374-4916", img: "/ko.jpg" },
  kim: { name: "김근량 세무사", tel: "010-3262-3295", img: "/kim.jpg" },
};

type Need = { id: string; label: string; who: "ko" | "kim"; links: [string, string][] };
const NEEDS: Need[] = [
  { id: "gift", label: "가족 간 돈 거래·증여", who: "ko", links: [["상속·증여세 계산기", "/calculator/inherit-gift"], ["차용증 자동작성", "/loan-agreement"]] },
  { id: "house", label: "주택 자금조달계획서", who: "ko", links: [["자금조달계획서 진단", "/calculator/fund-plan"], ["취득세 계산기", "/calculator/acquisition-tax"]] },
  { id: "inherit", label: "상속", who: "ko", links: [["상속·증여세 계산기", "/calculator/inherit-gift"], ["세금 질문과 답", "/cases"]] },
  { id: "notice", label: "자금조달 소명 요청을 받았어요", who: "ko", links: [["소명 요청을 받았을 때", "/calculator/fund-plan/notice"]] },
  { id: "biz", label: "사업자 장부·부가세", who: "kim", links: [["부가가치세 신고접수", "/vat"], ["부가가치세 계산기", "/calculator/vat"]] },
  { id: "income", label: "종합소득세", who: "kim", links: [["종합소득세 신고대행 안내", "/income-tax"], ["종합소득세 계산기", "/calculator/income-tax"]] },
];

// 로고의 물결 줄처럼, 아래로 갈수록 간격이 넓어지는 수면
const WATER = [0, 7, 15, 25, 37, 51, 67, 85, 105, 127];

export default function HelpHero() {
  const [pick, setPick] = useState<string | null>(null);
  const need = NEEDS.find((n) => n.id === pick) ?? null;
  const p = need ? PEOPLE[need.who] : null;

  return (
    <section className="dawn relative overflow-hidden bg-[#0b1326] text-white">
      {/* 하늘: 밤색 위에 새벽빛이 한 번 번진다 */}
      <div className="dawn-glow absolute inset-0" aria-hidden="true" />
      <div className="dawn-sun absolute left-1/2 bottom-[120px] md:bottom-[152px] w-[340px] h-[340px] md:w-[520px] md:h-[520px] rounded-full" aria-hidden="true" />
      {/* 수면: 로고의 가로줄 */}
      <svg className="absolute inset-x-0 bottom-0 w-full h-[120px] md:h-[152px]" viewBox="0 0 1440 152" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="dawn-reflect" gradientUnits="userSpaceOnUse" x1="0" x2="1440" y1="0" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.12" />
            <stop offset="0.38" stopColor="#ffffff" stopOpacity="0.18" />
            <stop offset="0.5" stopColor="#ffc98f" stopOpacity="0.9" />
            <stop offset="0.62" stopColor="#ffffff" stopOpacity="0.18" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="1440" height="152" fill="#0b1326" />
        <g className="dawn-water">
          {WATER.map((y, i) => (
            <line key={y} x1="0" x2="1440" y1={y + 4} y2={y + 4} stroke="url(#dawn-reflect)" strokeWidth={1 + i * 0.12} />
          ))}
        </g>
      </svg>

      <div className="dawn-content relative z-10 px-5 md:px-6 pt-16 md:pt-24 pb-[176px] md:pb-[216px] max-w-[960px] mx-auto text-center">
        <p className="text-[14px] md:text-[15px] text-white/60 mb-3">안녕하세요, 세무회계 새벽입니다</p>
        <h1 className="text-[30px] md:text-[48px] font-semibold leading-[1.25] tracking-tight">어떤 도움이 필요하신가요?</h1>

        <ul className="mt-8 md:mt-10 flex flex-wrap justify-center gap-2.5" role="list">
          {NEEDS.map((n) => {
            const on = n.id === pick;
            return (
              <li key={n.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPick(on ? null : n.id)}
                  className={`px-4 md:px-5 py-2.5 md:py-3 rounded-full border text-[15px] md:text-[16px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    on ? "border-white bg-white text-[#0b1326]" : "border-white/25 bg-white/[0.06] text-white hover:bg-white/[0.12] hover:border-white/40"
                  }`}
                >
                  {n.label}
                </button>
              </li>
            );
          })}
        </ul>

        {need && p && (
          <div className="mt-6 mx-auto max-w-[640px] bg-white text-text-primary rounded-2xl p-5 text-left flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-3 flex-none">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-ui-surface">
                <Image src={p.img} alt={p.name} width={48} height={48} className="w-full h-full object-cover object-top" />
              </div>
              <div>
                <p className="text-[13px] text-text-secondary">담당</p>
                <p className="text-[15px] font-semibold">{p.name}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 sm:ml-auto sm:justify-end">
              {need.links.map(([label, href]) => (
                <Link key={href} href={href} className="px-3.5 py-2 rounded-lg border border-ui-border text-[14px] text-text-primary hover:border-slate-400 transition-colors no-underline">
                  {label}
                </Link>
              ))}
              <Link href="/contact" className="px-3.5 py-2 rounded-lg bg-brand-blue text-white text-[14px] font-semibold hover:bg-blue-700 transition-colors no-underline">
                상담 신청
              </Link>
            </div>
          </div>
        )}

        <a href="#calculators" className="mt-8 inline-block text-[14px] text-white/70 hover:text-white no-underline transition-colors">
          그냥 둘러볼게요 ↓
        </a>
      </div>
    </section>
  );
}
