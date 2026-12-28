"use client";

import { useState } from "react";
import ConsultButton from "@/components/ConsultButton";
import { CHECKED_ON, dt, type Level, type Result } from "@/lib/fundPlan/criteria";
import { consultLines } from "@/lib/fundPlan/plan";
import { FundBar, SumTable, Verdict } from "./Summary";
import { serif } from "@/lib/fonts";

/*
  결과 화면. 합계가 맞는지와 "확인할 점"의 제목까지만 보여 준다.
  항목별 준비 방법, 첨부서류, 계획서 초안은 상담에서 통장과 서류를 보며 정리한다.
*/
const card = "bg-white rounded-lg border border-ui-border p-5 md:p-10";
const h3 = `${serif.className} text-[22px] md:text-[26px] font-medium text-[#0b1326] mb-5`;
const LEVELS: [Level, string, string][] = [
  ["check", "먼저 확인할 것", "text-[#a8432f]"],
  ["look", "살펴볼 것", "text-[#8a6a3c]"],
  ["info", "안내", "text-slate-600"],
];

export default function ResultView({ res, sample }: { res: Result; sample: boolean }) {
  const c = res.ctx;
  const lines = consultLines(res, sample);
  const [attach, setAttach] = useState(false);

  return (
    <div id="result-section" className="space-y-5">
      {sample && <p className="border-l-2 border-[#9a7b4f] bg-[#f6f0e4] text-[#5b4a2c] px-5 py-3.5 text-[15px]">이해를 돕기 위한 가상 예시이며, 실제 사례가 아닙니다.</p>}

      <section className={card}>
        <h2 className="text-[13px] tracking-[0.18em] text-[#8a6a3c] mb-3">합계와 매수가</h2>
        <Verdict c={c} big />
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 mt-6">
          <FundBar c={c} />
          <SumTable c={c} />
        </div>
      </section>

      <section className={card}>
        <h3 className={h3}>확인할 점 {res.signals.length}가지</h3>
        {res.signals.length ? (
          <>
            <ul className="list-none m-0 p-0 border-t border-ui-border">
              {LEVELS.flatMap(([lv, name, color]) => res.signals.filter((x) => x.level === lv).map((x) => (
                <li key={x.id} className="grid md:grid-cols-[120px_minmax(0,1fr)] gap-1 md:gap-4 py-4 border-b border-ui-border">
                  <span className={`text-[14px] font-semibold leading-[1.7] ${color}`}>{name}</span>
                  <span className="min-w-0 text-[16px] md:text-[17px] font-medium text-text-primary leading-[1.6]">{x.title}</span>
                </li>
              )))}
            </ul>
            <p className="mt-5 text-[15px] text-slate-600 leading-relaxed">항목마다 무엇을 어떻게 준비해야 하는지는 통장과 서류에 따라 달라집니다. 상담에서 자료를 보고 함께 정리해 드립니다.</p>
          </>
        ) : (
          <p className="text-[16px] text-slate-700 leading-relaxed">입력하신 내용에서는 확인할 점이 나오지 않았습니다. 다만 큰 항목만 확인한 결과이며, 날짜와 지급 방법, 돈을 모은 경위는 확인하지 않았습니다.</p>
        )}
      </section>

      <section className="no-print rounded-lg bg-[#0b1326] text-white p-6 md:p-12">
        <h3 className={`${serif.className} text-[24px] md:text-[30px] font-medium leading-[1.3] mb-4`}>세무사와 함께 정리해 보시겠어요?</h3>
        <p className="text-[16px] text-white/80 leading-relaxed max-w-[640px]">이 결과는 입력하신 큰 금액만으로 본 것입니다. 상담에서는 통장과 서류를 확인하고, 계획서에 적을 내용과 준비할 자료를 개별 사정에 맞게 다시 검토합니다.</p>
        {lines.length > 0 && (
          <label className="flex items-start gap-3 mt-6 text-[15px] text-white/90 leading-relaxed cursor-pointer max-w-[640px]">
            <input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} className="mt-[5px] w-4 h-4 shrink-0 accent-[#e6d5b3]" />
            <span>진단 요약(매수가, 자금 합계, 확인할 점)을 상담 신청서에 함께 담겠습니다. 보내기 전에 내용을 확인하고 뺄 수 있습니다.</span>
          </label>
        )}
        <ConsultButton source="자금조달계획서 진단" topic="기타 (자금조달계획서 등)" lines={attach ? lines : []}
          className="mt-6 inline-flex items-center justify-center w-full sm:w-auto h-[54px] px-10 rounded-md bg-[#e6d5b3] text-[#0b1326] text-[17px] font-semibold hover:bg-white transition-colors no-underline">
          상담 신청하기
        </ConsultButton>
      </section>

      <p className="text-[14px] text-slate-600 leading-relaxed px-1">
        이 결과는 입력하신 금액과 법령 기준으로 계산한 일반적인 안내입니다. 실제 사정에 따라 달라질 수 있으며 어떤 결과도 보장하지 않습니다. 법령을 마지막으로 확인한 날은 {dt(CHECKED_ON)}입니다.
      </p>
    </div>
  );
}
