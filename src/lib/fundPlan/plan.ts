// 진단 입력의 첫 값, 가상 예시, 글로 된 요약 (화면과 계산 사이)
import { CHECKED_ON, REL, won, type Ctx, type PlanState, type Result } from "./criteria";

export function blankPlan(): PlanState {
  return {
    propType: "house", buyerType: "solo", price: "", myShare: "", zone: {}, region: null, dates: {}, funds: {}, fundDates: {},
    gifts: [], loans: {}, privLoans: [], income: { earned: "", past: "" }, pay: {}, moveIn: "", extra: {},
  };
}

// 지어낸 가상 예시다. 실제 사례가 아니다.
export function samplePlan(): PlanState {
  return {
    ...blankPlan(),
    price: 780000000,
    zone: { unknown: true },
    dates: { contract: "2026-11-02", mid: "2026-11-30", balance: "2026-12-28", depositAmt: 78000000, midAmt: 234000000, balanceAmt: 468000000 },
    funds: { deposit: 150000000 },
    gifts: [{ kind: "gift", rel: "parent", amount: 100000000, reported: "n", prior10: "", marriage: false, inDate: "2026-12-10", stage: "mid" }],
    loans: { mortgage: 300000000 },
    fundDates: { mortgage: { inDate: "2026-12-28", stage: "balance" } },
    privLoans: [{ rel: "parent", amount: 200000000, rate: "", note: "n", inDate: "2026-12-21", stage: "balance" }],
    income: { earned: 120000000, past: "" },
    pay: { transfer: 780000000 },
    moveIn: "self",
    extra: { source: "undecided" },
  };
}

/** 매수가와 지분율로 본인 몫을 구한다. 1원이 안 되는 끝수는 다른 명의자 몫으로 남는다 */
export function shareOf(price: PlanState["price"], pct: string): PlanState["myShare"] {
  const h = Math.round(Number(pct) * 100);
  return price && h > 0 ? Math.floor((Number(price) * h) / 10000) : "";
}

export function verdict(c: Ctx): { tone: "" | "ok" | "bad"; text: string } {
  if (!c.B) return { tone: "", text: c.joint ? "매수가와 본인 몫을 입력해 주세요." : "매수가를 입력해 주세요." };
  if (!c.hasMoney) return { tone: "", text: "금액을 입력하면 매수가와 맞는지 바로 알려 드립니다." };
  if (c.diff === 0) return { tone: "ok", text: "합계가 매수가와 같습니다." };
  return { tone: "bad", text: c.diff < 0 ? `${won(-c.diff)} 모자랍니다.` : `${won(c.diff)} 많습니다.` };
}

export function missingList(c: Ctx): string[] {
  const m: string[] = [];
  if (!c.price) m.push("매수가");
  if (c.joint && !c.B) m.push("공동명의의 본인 몫");
  if (!c.zoneAnswered) m.push("주택이 있는 지역(규제지역인지)");
  if (!c.hasMoney) m.push("자기자금과 차입금");
  if (!c.incomeEntered) m.push("예금 등을 모은 방법(4단계). 입력하지 않아 소득과 자금 출처는 확인하지 않았습니다.");
  if (!c.paySum) m.push("매도인에게 지급하는 방법(4단계)");
  if (!c.moveIn) m.push("입주 계획(4단계)");
  if (!c.extra.source) m.push("취득세 등 부대비용을 낼 돈(4단계)");
  if (!c.d.contract) m.push("계약일(1단계). 입력하지 않아 제출 기한과 날짜 순서는 확인하지 않았습니다.");
  return m;
}

function dealText(c: Ctx): string {
  const kind = { house: "주택", officetel: "오피스텔", commercial: "상가, 사무실 등" }[c.propType] ?? "주택이 아닌 것";
  const z: string[] = [];
  if (c.zone.tugi) z.push("투기과열지구");
  if (c.zone.jojeong) z.push("조정대상지역");
  if (c.zone.heoga) z.push("토지거래허가구역(허가 받아 매수)");
  if (c.zone.none) z.push("규제지역 아님");
  if (c.zone.unknown) z.push("지역 모름");
  return `${kind} / ${c.corp ? "법인" : c.joint ? "공동명의" : "단독명의"} / ${z.join(", ") || "지역 고르지 않음"}`;
}
const compareText = (c: Ctx) =>
  !(c.B && c.hasMoney) ? "매수가와 아직 비교하지 않음"
  : c.diff === 0 ? "매수가와 같음"
  : c.diff < 0 ? `매수가보다 ${won(-c.diff)} 모자람` : `매수가보다 ${won(c.diff)} 많음`;

export function briefText(res: Result, sample: boolean): string {
  const c = res.ctx;
  const miss = missingList(c);
  const L: string[] = [`[상담용 요약] 법령 확인일 ${CHECKED_ON}${sample ? " / 가상 예시" : ""}`, "", "1. 거래", ` - 대상: ${dealText(c)}`];
  L.push(` - 매수가: ${won(c.price)}${c.joint ? ` (본인 몫 ${won(c.B)})` : ""}`);
  if (c.d.contract || c.d.balance)
    L.push(` - ${c.hasPre ? `가계약금(약정금) ${c.d.pre || "날짜 미입력"} ${won(c.d.preAmt)}, ` : ""}계약일 ${c.d.contract || "미입력"}, 중도금 ${c.d.mid || "미입력"}, 잔금 ${c.d.balance || "미입력"}`);
  L.push("", "2. 자금");
  c.items.forEach((it) => L.push(` - ${it.label}: ${won(it.amount)}`));
  L.push(` - 합계 ${won(c.total)} / ${compareText(c)}`);
  [...c.gifts, ...c.inherits].forEach((g) =>
    L.push(` - ${g.kind === "gift" ? "증여" : "상속"}: ${REL[g.rel].label}, ${won(g.amount)}, 신고 ${g.reported ? "함" : "안 함"}${g.prior10 ? `, 최근 10년 다른 증여 ${won(g.prior10)}` : ""}`));
  c.priv.forEach((p) => L.push(` - 차입: ${REL[p.rel].label}, ${won(p.amount)}, 연 ${p.rate}%, 차용증 ${p.note ? "있음" : "없음"}`));
  L.push("", `3. 확인할 점 ${res.signals.length}가지`);
  res.signals.forEach((s) => L.push(` - [${s.levelLabel}] ${s.title}`));
  if (miss.length) L.push("", "4. 입력하지 않아 확인하지 못한 내용", ...miss.map((m) => ` - ${m}`));
  L.push("", "이 요약은 입력한 금액으로 계산한 일반적인 안내이며 결과를 보장하지 않습니다.");
  return L.join("\n");
}

// 상담 신청서에 붙는 짧은 요약. 한 줄 80자, 12줄을 넘으면 잘리므로 거기에 맞춘다(lib/calcSummary.ts)
export function consultLines(res: Result, sample: boolean): string[] {
  const c = res.ctx;
  if (!c.price || sample) return [];
  const head = [
    `거래: ${dealText(c)}`,
    `매수가: ${won(c.price)}${c.joint ? ` (본인 몫 ${won(c.B)})` : ""}`,
    `자기자금 ${won(c.own)}, 차입금 등 ${won(c.debt)}`,
    `자금 합계: ${won(c.total)} (${compareText(c)})`,
  ];
  const sig = res.signals.filter((s) => s.level !== "info").map((s) => `확인: ${s.title}`);
  const room = 12 - head.length;
  return [...head, ...(sig.length > room ? [...sig.slice(0, room - 1), `그 밖에 확인할 점 ${sig.length - room + 1}가지`] : sig)]
    .map((l) => (l.length > 80 ? `${l.slice(0, 79)}…` : l));
}
