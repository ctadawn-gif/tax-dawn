"use client";

import { useState } from "react";
import { penaltyFor, won, type Money } from "@/lib/fundPlan/criteria";
import { MoneyField } from "./fields";

export default function PenaltyLookup() {
  const [price, setPrice] = useState<Money>("");
  const amount = penaltyFor(price);
  return (
    <div className="mt-4 rounded-xl bg-ui-surface border border-ui-border p-4 md:p-5">
      <MoneyField label="신고가격을 넣으면 별표 3의 구간 금액을 보여 드립니다." value={price} onChange={setPrice} placeholder="예: 780,000,000" />
      <p aria-live="polite" className={amount ? "mt-3 text-[16px] text-slate-700 leading-relaxed" : ""}>
        {amount ? `신고가격 ${won(Number(price))} 구간의 별표 3 금액은 ${won(amount)}입니다. 신고관청은 위반행위의 동기, 결과, 횟수 등을 고려해 이 금액의 5분의 1 범위에서 늘리거나 줄일 수 있고, 늘려도 3천만원을 넘지 못합니다. 실제로 과태료를 매길지와 금액은 신고관청이 정합니다.` : ""}
      </p>
    </div>
  );
}
