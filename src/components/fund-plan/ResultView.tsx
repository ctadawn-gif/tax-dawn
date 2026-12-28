"use client";

import { useState } from "react";
import ConsultButton from "@/components/ConsultButton";
import { CHECKED_ON, dt, type Level, type Result } from "@/lib/fundPlan/criteria";
import { consultLines } from "@/lib/fundPlan/plan";
import { FundBar, SumTable, Verdict } from "./Summary";

/*
  결과 화면. 합계가 맞는지와 "확인할 점"의 제목까지만 보여 준다.
  항목별 준비 방법, 첨부서류, 계획서 초안은 상담에서 통장과 서류를 보며 정리한다.
*/
const card = "bg-white rounded-2xl border border-ui-border p-5 md:p-8";
const h3 = "text-[20px] md:text-[22px] font-semibold text-text-primary tracking-tight mb-4";
const LEVELS: [Level, string, string][] = [
  ["check", "먼저 확인할 것", "bg-red-50 text-red-700"],
  ["look", "살펴볼 것", "bg-amber-50 text-amber-800"],
  ["info", "안내", "bg-slate-100 text-slate-700"],
];

export default function ResultView({ res, sample }: { res: Result; sample: boolean }) {
  const c = res.ctx;
  const lines = consultLines(res, sample);
  const [attach, setAttach] = useState(false);

  return (
    <div id="result-section" className="space-y-5">
      {sample && <p className="rounded-xl bg-amber-50 text-amber-900 px-5 py-3.5 text-[15px] font-medium">이해를 돕기 위한 가상 예시이며, 실제 사례가 아닙니다.</p>}

      <section className={card}>
        <h2 className="text-[16px] font-medium text-slate-600 mb-1">합계와 매수가</h2>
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
                <li key={x.id} className="flex items-start gap-3 py-4 border-b border-ui-border">
                  <span className={`shrink-0 mt-[1px] rounded-md px-2 py-0.5 text-[13px] font-semibold ${color}`}>{name}</span>
                  <span className="flex-1 min-w-0 text-[16px] font-semibold text-text-primary leading-[1.5]">{x.title}</span>
                </li>
              )))}
            </ul>
            <p className="mt-5 text-[15px] text-slate-600 leading-relaxed">항목마다 무엇을 어떻게 준비해야 하는지는 통장과 서류에 따라 달라집니다. 상담에서 자료를 보고 함께 정리해 드립니다.</p>
          </>
        ) : (
          <p className="text-[16px] text-slate-700 leading-relaxed">입력하신 내용에서는 확인할 점이 나오지 않았습니다. 다만 큰 항목만 확인한 결과이며, 날짜와 지급 방법, 돈을 모은 경위는 확인하지 않았습니다.</p>
        )}
      </section>

      <section className="no-print rounded-2xl bg-[#0b1326] text-white p-6 md:p-10">
        <h3 className="text-[22px] md:text-[26px] font-semibold tracking-tight mb-3">세무사와 함께 정리해 보시겠어요?</h3>
        <p className="text-[16px] text-white/80 leading-relaxed max-w-[640px]">이 결과는 입력하신 큰 금액만으로 본 것입니다. 상담에서는 통장과 서류를 확인하고, 계획서에 적을 내용과 준비할 자료를 개별 사정에 맞게 다시 검토합니다.</p>
        {lines.length > 0 && (
          <label className="flex items-start gap-3 mt-6 text-[15px] text-white/90 leading-relaxed cursor-pointer max-w-[640px]">
            <input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} className="mt-[5px] w-4 h-4 shrink-0 accent-[#e6d5b3]" />
            <span>진단 요약(매수가, 자금 합계, 확인할 점)을 상담 신청서에 함께 담겠습니다. 보내기 전에 내용을 확인하고 뺄 수 있습니다.</span>
          </label>
        )}
        <ConsultButton source="자금조달계획서 진단" topic="기타 (자금조달계획서 등)" lines={attach ? lines : []}
          className="mt-6 inline-flex items-center justify-center w-full sm:w-auto h-[54px] px-10 rounded-xl bg-[#e6d5b3] text-[#0b1326] text-[17px] font-semibold hover:bg-white transition-colors no-underline">
          상담 신청하기
        </ConsultButton>
      </section>

      <p className="text-[14px] text-slate-600 leading-relaxed px-1">
        이 결과는 입력하신 금액과 법령 기준으로 계산한 일반적인 안내입니다. 실제 사정에 따라 달라질 수 있으며 어떤 결과도 보장하지 않습니다. 법령을 마지막으로 확인한 날은 {dt(CHECKED_ON)}입니다.
      </p>
    </div>
  );
}
