"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Nanum_Pen_Script } from "next/font/google";

// 아이폰 처음 켤 때 "hello"처럼, 손글씨 "안녕하세요"가 써진 뒤 질문이 나온다.
// 화면을 누르거나 스크롤하면 바로 넘어가고, 같은 창에서 다시 오면 생략한다.
const pen = Nanum_Pen_Script({ weight: "400", subsets: ["latin"], preload: false, display: "block" });

// 첫 화면: 가볍게 "어떤 도움이 필요하신가요?"만 묻는다.
// 고르면 담당 세무사와 맞는 메뉴가 바로 아래 한 줄로 나오고, 안 고르면 그대로 아래 홈페이지로 내려가면 된다.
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

export default function HelpHero() {
  const [pick, setPick] = useState<string | null>(null);
  const need = NEEDS.find((n) => n.id === pick) ?? null;
  const p = need ? PEOPLE[need.who] : null;
  const [skip, setSkip] = useState(false);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("hh-seen") === "1"; sessionStorage.setItem("hh-seen", "1"); } catch {}
    if (seen) { setSkip(true); return; }
    const go = () => setSkip(true);
    const t = setTimeout(() => cleanup(), 3500);
    const opts = { passive: true } as const;
    function cleanup() { window.removeEventListener("wheel", go); window.removeEventListener("touchmove", go); window.removeEventListener("keydown", go); }
    window.addEventListener("wheel", go, opts);
    window.addEventListener("touchmove", go, opts);
    window.addEventListener("keydown", go);
    return () => { clearTimeout(t); cleanup(); };
  }, []);

  return (
    <section className={`hh relative px-5 md:px-6 pt-12 md:pt-20 pb-12 md:pb-16 max-w-[960px] mx-auto text-center ${skip ? "hh-skip" : ""}`}>
      <div className="hh-hello absolute inset-0 z-10 flex items-center justify-center bg-white cursor-pointer" onClick={() => setSkip(true)} aria-hidden="true">
        <svg viewBox="0 0 600 180" className="w-[min(88vw,560px)] h-auto">
          <text x="300" y="125" textAnchor="middle" className={pen.className} fontSize="140">안녕하세요</text>
        </svg>
      </div>
      <div className="hh-main">
      <p className="text-[14px] md:text-[15px] text-text-secondary mb-3">안녕하세요, 세무회계 새벽입니다</p>
      <h1 className="text-[30px] md:text-[46px] font-semibold leading-[1.25] tracking-tight text-text-primary">
        어떤 도움이 필요하신가요?
      </h1>

      <ul className="mt-8 flex flex-wrap justify-center gap-2.5" role="list">
        {NEEDS.map((n) => {
          const on = n.id === pick;
          return (
            <li key={n.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setPick(on ? null : n.id)}
                className={`px-4 md:px-5 py-2.5 md:py-3 rounded-full border text-[15px] md:text-[16px] font-medium transition-colors ${
                  on ? "border-brand-blue bg-brand-blue text-white" : "border-ui-border bg-white text-text-primary hover:border-slate-400"
                }`}
              >
                {n.label}
              </button>
            </li>
          );
        })}
      </ul>

      {need && p && (
        <div className="mt-6 mx-auto max-w-[640px] bg-white border border-ui-border rounded-2xl p-5 text-left flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-3 flex-none">
            <div className="w-12 h-12 rounded-full overflow-hidden bg-ui-surface">
              <Image src={p.img} alt={p.name} width={48} height={48} className="w-full h-full object-cover object-top" />
            </div>
            <div>
              <p className="text-[13px] text-text-secondary">담당</p>
              <p className="text-[15px] font-semibold text-text-primary">{p.name}</p>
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

      <a href="#calculators" className="mt-8 inline-block text-[14px] text-text-secondary hover:text-text-primary no-underline">
        그냥 둘러볼게요 ↓
      </a>
      </div>
    </section>
  );
}
