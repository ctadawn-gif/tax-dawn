"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  REGION, REL, evaluate, regionInfo, won,
  type Gift, type Money, type PlanState, type PrivLoan, type Rel, type ZoneKey,
} from "@/lib/fundPlan/criteria";
import { blankPlan, samplePlan, shareOf } from "@/lib/fundPlan/plan";
import { Choice, Group, MoneyField, No, PercentField, SelectField, TextField } from "./fields";
import { FundBar, SumTable, Verdict } from "./Summary";
import ResultView from "./ResultView";
import { serif } from "@/lib/fonts";

/*
  자금조달계획서 진단 화면. 판정은 lib/fundPlan/criteria.js 가 한다.
  입력값은 이 화면의 기억 안에만 있다. 서버로 보내거나 기기에 저장하지 않는다.
  (상담 신청에 함께 담겠다고 고른 때에만 요약이 신청 화면으로 넘어간다: ResultView)

  화면은 법정 서식(별지 제1호의3)의 큰 갈래를 따라 "살 집 → 마련한 돈 → 결과"로 나눈다.
  큰 항목만 받는다. 날짜, 지급 방법, 입주 계획 같은 세부는 상담에서 통장과 서류를 보며 확인한다.
*/
const PAGES = ["살 집", "마련한 돈", "결과"];
const LAST = PAGES.length;
const REL_OPTIONS = (Object.keys(REL) as Rel[]).map((k): [string, string] => [k, REL[k].label]);
const ZONES: [ZoneKey, string][] = [
  ["tugi", "투기과열지구입니다."], ["jojeong", "조정대상지역입니다."], ["heoga", "토지거래허가구역이며, 허가를 받아 매수합니다."],
  ["none", "모두 해당하지 않습니다."], ["unknown", "잘 모르겠습니다."],
];

type Def<K extends string> = { k: K; no: string; label: string; hint?: string };
const OWN_A: Def<keyof PlanState["funds"]>[] = [
  { k: "deposit", no: "②", label: "금융기관 예금액", hint: "본인 명의 예금과 적금 중 이 집을 사는 데 쓸 금액입니다. 펀드, 보험 해지금도 보통 여기에 적습니다." },
  { k: "stock", no: "③", label: "주식, 채권, 가상화폐를 판 돈" },
];
const OWN_B: Def<keyof PlanState["funds"]>[] = [
  { k: "cash", no: "⑤", label: "현금 등 그 밖의 자금", hint: "가지고 있는 현금, 앞으로 받을 소득처럼 다른 칸에 들어가지 않는 돈을 적습니다." },
  { k: "saleHouse", no: "⑥", label: "부동산을 판 돈, 돌려받는 보증금", hint: "본인 부동산을 판 돈이나, 지금 사는 집에서 돌려받는 전세보증금 중 이 집을 사는 데 쓸 금액입니다." },
];
const LOANS: Def<keyof PlanState["loans"]>[] = [
  { k: "mortgage", no: "⑧", label: "금융기관 대출", hint: "주택담보대출, 신용대출 등 금융기관에서 받는 대출을 모두 더한 금액입니다." },
  { k: "leaseDeposit", no: "⑨", label: "이 집의 임대보증금", hint: "이 집에 세를 놓고 받거나, 매도인에게서 넘겨받는 보증금입니다." },
  { k: "company", no: "⑩", label: "회사지원금, 사채", hint: "금융기관이 아닌 법인이나 개인사업자에게 빌리는 돈입니다." },
];

const item = "rounded-xl border border-ui-border p-4 md:p-5 space-y-4";
const addBtn = "w-full sm:w-auto px-5 h-[48px] rounded-xl border border-slate-300 bg-white text-[15px] font-semibold text-text-primary hover:border-brand-blue hover:text-brand-blue transition-colors cursor-pointer";
const linkBtn = "py-2 text-[15px] text-slate-600 underline underline-offset-4 hover:text-brand-blue cursor-pointer";
const note = "text-[15px] text-slate-600 leading-relaxed";
const panel = "bg-white rounded-lg border border-ui-border p-5 md:p-6";

export default function Diagnosis({ example = false }: { example?: boolean }) {
  const [s, setS] = useState<PlanState>(example ? samplePlan : blankPlan);
  const [step, setStep] = useState(example ? LAST : 1);
  const [sample, setSample] = useState(example);
  const top = useRef<HTMLDivElement>(null);
  const res = useMemo(() => evaluate(s), [s]);
  const c = res.ctx;

  const edit = (fn: (p: PlanState) => Partial<PlanState>) => { setS((p) => ({ ...p, ...fn(p) })); setSample(false); };
  const go = (n: number) => {
    setStep(Math.max(1, Math.min(LAST, n)));
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
  };
  const load = (next: PlanState, isSample: boolean, to: number) => { setS(next); setSample(isSample); go(to); };

  const setRegion = (sido: string, area: string) => edit((p) => {
    const info = regionInfo(sido, area);
    const z: PlanState["zone"] = info ? (info.designated ? { tugi: true, jojeong: true } : { none: true }) : {};
    if (p.zone.heoga && !z.none) z.heoga = true;
    return { region: sido ? { sido, area } : null, zone: z };
  });
  const setZone = (k: ZoneKey, on: boolean) => edit((p) =>
    on && (k === "none" || k === "unknown") ? { zone: { [k]: true } } : { zone: { ...p.zone, [k]: on, ...(on ? { none: false, unknown: false } : {}) } });

  const fundFields = <K extends string>(defs: Def<K>[], vals: Partial<Record<K, Money>>, set: (k: K, v: Money) => void) =>
    defs.map((d) => <MoneyField key={d.k} no={d.no} label={d.label} hint={d.hint} value={vals[d.k]} onChange={(v) => set(d.k, v)} />);
  const setFund = (k: keyof PlanState["funds"], v: Money) => edit((p) => ({ funds: { ...p.funds, [k]: v } }));
  const setGift = (i: number, x: Partial<Gift>) => edit((p) => ({ gifts: p.gifts.map((g, j) => (j === i ? { ...g, ...x } : g)) }));
  const setPriv = (i: number, x: Partial<PrivLoan>) => edit((p) => ({ privLoans: p.privLoans.map((g, j) => (j === i ? { ...g, ...x } : g)) }));

  const areas = s.region ? REGION.areas[s.region.sido] : undefined;
  const regionNote = s.region ? regionInfo(s.region.sido, s.region.area)?.note : "";

  return (
    <div ref={top} className="scroll-mt-[60px] md:scroll-mt-4">
      <nav aria-label="진단 순서" className="no-print mb-6">
        <ol className="list-none m-0 p-0 flex items-center gap-2 md:gap-3 text-[15px]">
          {PAGES.map((name, i) => {
            const on = step === i + 1;
            return (
              <li key={name} className="flex items-center gap-2 md:gap-3 min-w-0">
                {i > 0 && <span aria-hidden className="w-5 md:w-10 h-px bg-[#cfc5b2]" />}
                <button type="button" onClick={() => go(i + 1)} aria-current={on ? "step" : undefined}
                  className={`py-2 whitespace-nowrap cursor-pointer border-b-2 transition-colors ${on ? "border-[#9a7b4f] font-semibold text-text-primary" : "border-transparent text-slate-600 hover:text-text-primary"}`}>
                  {name}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className={step === LAST ? "" : "grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-5 lg:gap-8 items-start"}>
        <div className="min-w-0">
          {step < LAST ? (
            <div className="bg-white rounded-lg border border-ui-border p-5 md:p-10">
              <h2 className={`${serif.className} text-[24px] md:text-[30px] font-medium text-[#0b1326] leading-[1.3] mb-3`}>{step === 1 ? "어떤 집을 사시나요?" : "집 살 돈은 어떻게 마련하시나요?"}</h2>

              {step === 1 && (
                <>
                  <p className={note}>소명 요청을 받으셨다면 계획했던 금액이 아니라 실제로 지급한 금액을 입력하세요.</p>
                  <div className="mt-7 space-y-8">
                    <MoneyField label="매수가(총 거래금액)" hint="계약서에 적힌 실제 거래금액입니다." value={s.price} onChange={(v) => edit((p) => ({ price: v, ...(p.sharePct ? { myShare: shareOf(v, p.sharePct) } : {}) }))} />
                    <div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <SelectField label="시, 도" value={s.region?.sido ?? ""} onChange={(v) => setRegion(v, "")} options={[["", "선택하세요"], ...REGION.sido.map((x): [string, string] => [x, x])]} />
                        {areas && s.region && <SelectField label="시, 군, 구" value={s.region.area} onChange={(v) => setRegion(s.region?.sido ?? "", v)}
                          options={[["", "선택하세요"], ...areas.map((x): [string, string] => [x, x]), ["etc", `목록에 없는 ${s.region.sido} 지역`]]} />}
                      </div>
                      <p aria-live="polite" className={regionNote ? `${note} mt-3` : ""}>{regionNote}</p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <SelectField label="주택인가요?" value={s.propType === "house" ? "house" : "other"} onChange={(v) => edit(() => ({ propType: v as PlanState["propType"] }))}
                        options={[["house", "주택(아파트, 빌라, 단독주택, 분양권·입주권)"], ["other", "주택이 아닌 부동산"]]} />
                      <SelectField label="명의" value={s.buyerType} onChange={(v) => edit(() => ({ buyerType: v as PlanState["buyerType"] }))}
                        options={[["solo", "혼자"], ["joint", "여럿이 함께(공동명의)"], ["corp", "법인"]]} />
                    </div>
                    {s.buyerType === "joint" && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-[150px_minmax(0,1fr)] gap-3 items-start">
                          <PercentField label="본인 지분" value={s.sharePct ?? ""} onChange={(v) => edit((p) => ({ sharePct: v, myShare: shareOf(p.price, v) }))} />
                          <MoneyField label="본인 몫" value={s.myShare} onChange={(v) => edit(() => ({ myShare: v, sharePct: "" }))} />
                        </div>
                        <p className="text-[14px] text-slate-600 leading-relaxed">5대5라면 지분에 50을 입력하세요. 본인 몫이 자동으로 계산됩니다. 금액을 직접 입력해도 됩니다.</p>
                        {c.price > 0 && c.B > 0 && (c.B <= c.price
                          ? <p className={note}>본인 몫은 <b className="font-semibold text-text-primary tabular-nums">{won(c.B)}</b>, 나머지 명의자 몫은 <b className="font-semibold text-text-primary tabular-nums">{won(c.price - c.B)}</b>입니다.</p>
                          : <p className="text-[15px] text-red-700 leading-relaxed">본인 몫이 매수가보다 많습니다. 금액을 다시 확인해 주세요.</p>)}
                      </div>
                    )}
                    <details className="rounded-xl border border-ui-border">
                      <summary className="cursor-pointer px-4 md:px-5 py-4 text-[16px] font-semibold text-text-primary leading-relaxed">규제지역 직접 고르기(선택)</summary>
                      <div className="px-4 md:px-5 pb-5">
                        <Group legend="규제지역인가요?" note="시, 도를 선택하면 자동으로 표시됩니다. 직접 바꿀 수도 있습니다.">
                          {ZONES.map(([k, t]) => <Choice key={k} type="checkbox" name={`zone-${k}`} checked={!!s.zone[k]} onChange={(on) => setZone(k, on)}>{t}</Choice>)}
                          <p className="pt-1 text-[14px] text-slate-600 leading-relaxed">규제지역은 바뀔 수 있습니다. 위 내용은 마지막 확인일까지 발표된 내용을 기준으로 하므로, 계약일 기준으로 해당하는지 관할 시청, 군청, 구청에 한 번 더 확인하세요.</p>
                        </Group>
                      </div>
                    </details>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <p className={note}>가진 돈 전부가 아니라 이 집의 매매대금으로 쓸 금액만 입력하세요. 해당하는 칸만 채우면 됩니다.</p>
                  <h3 className={`${serif.className} mt-9 mb-5 pb-2 border-b border-[#0b1326] text-[18px] font-medium text-[#0b1326]`}>내 돈</h3>
                  <div className="space-y-7">
                    {fundFields(OWN_A, s.funds, setFund)}
                    <Group legend={<><No>④</No>증여, 상속</>} note="이번에 집을 사려고 증여나 상속으로 받는 돈이 있으면 한 건씩 입력하세요.">
                      {s.gifts.map((g, i) => {
                        const isGift = g.kind === "gift";
                        return (
                          <div key={i} className={item}>
                            <div className="grid sm:grid-cols-2 gap-3">
                              <SelectField label="종류" value={g.kind} onChange={(v) => setGift(i, { kind: v as Gift["kind"] })} options={[["gift", "증여"], ["inherit", "상속"]]} />
                              <SelectField label="주는 사람" value={g.rel} onChange={(v) => setGift(i, { rel: v as Rel })} options={REL_OPTIONS} />
                            </div>
                            <MoneyField label="금액" value={g.amount} onChange={(v) => setGift(i, { amount: v })} />
                            <SelectField label={`${isGift ? "증여세" : "상속세"} 신고`} value={g.reported} onChange={(v) => setGift(i, { reported: v as "y" | "n" })} options={[["n", "신고 안 함"], ["y", "신고함(또는 기한 안에 신고할 예정)"]]} />
                            <button type="button" className={linkBtn} onClick={() => edit((p) => ({ gifts: p.gifts.filter((_, j) => j !== i) }))}>삭제</button>
                          </div>
                        );
                      })}
                      <button type="button" className={addBtn} onClick={() => edit((p) => ({ gifts: [...p.gifts, { kind: "gift", rel: "parent", amount: "", reported: "n", prior10: "", marriage: false, inDate: "", stage: "" }] }))}>증여 또는 상속 추가</button>
                    </Group>
                    {fundFields(OWN_B, s.funds, setFund)}
                  </div>
                  <h3 className={`${serif.className} mt-12 mb-5 pb-2 border-b border-[#0b1326] text-[18px] font-medium text-[#0b1326]`}>빌리는 돈</h3>
                  <div className="space-y-7">
                    {fundFields(LOANS, s.loans, (k, v) => edit((p) => ({ loans: { ...p.loans, [k]: v } })))}
                    <Group legend={<><No>⑪</No>가족, 지인에게 빌리는 돈</>} note="부모, 형제자매, 지인 등 개인에게 빌리는 돈이 있으면 한 건씩 입력하세요.">
                      {s.privLoans.map((p, i) => (
                        <div key={i} className={item}>
                          <div className="grid sm:grid-cols-2 gap-3">
                            <SelectField label="빌려주는 사람" value={p.rel} onChange={(v) => setPriv(i, { rel: v as Rel })} options={REL_OPTIONS} />
                            <SelectField label="차용증" value={p.note} onChange={(v) => setPriv(i, { note: v as "y" | "n" })} options={[["n", "없음"], ["y", "있음"]]} />
                          </div>
                          <MoneyField label="금액" value={p.amount} onChange={(v) => setPriv(i, { amount: v })} />
                          <TextField label="약정 이자율(연 %)" placeholder="무이자는 0" value={p.rate} onChange={(v) => {
                            const [a, ...b] = v.replace(/[^0-9.]/g, "").split(".");
                            setPriv(i, { rate: b.length ? `${a}.${b.join("")}` : a });
                          }} />
                          <button type="button" className={linkBtn} onClick={() => edit((q) => ({ privLoans: q.privLoans.filter((_, j) => j !== i) }))}>삭제</button>
                        </div>
                      ))}
                      <button type="button" className={addBtn} onClick={() => edit((p) => ({ privLoans: [...p.privLoans, { rel: "parent", amount: "", rate: "", note: "n", inDate: "", stage: "" }] }))}>빌리는 돈 추가</button>
                    </Group>
                  </div>
                </>
              )}
            </div>
          ) : (
            <ResultView res={res} sample={sample} />
          )}

          <div className="no-print mt-5">
            <div className="flex gap-3">
              {step > 1 && <button type="button" onClick={() => go(step - 1)} className="flex-1 sm:flex-none sm:px-10 h-[54px] rounded-md border border-slate-300 bg-white text-[17px] font-semibold text-text-primary hover:border-brand-blue hover:text-brand-blue transition-colors cursor-pointer">{step === LAST ? "금액 고치기" : "이전"}</button>}
              {step < LAST && <button type="button" onClick={() => go(step + 1)} className="flex-[2] sm:flex-none sm:px-14 h-[54px] rounded-md bg-brand-blue text-white text-[17px] font-semibold hover:bg-[#1c2740] transition-colors cursor-pointer">{step === LAST - 1 ? "결과 보기" : "다음"}</button>}
            </div>
            <div className="flex flex-wrap gap-x-6 mt-3">
              {step < LAST && !c.price && <button type="button" className={linkBtn} onClick={() => load(samplePlan(), true, LAST)}>예시 결과 먼저 보기</button>}
              <button type="button" className={linkBtn} onClick={() => load(blankPlan(), false, 1)}>처음부터 다시 입력</button>
              <Link href="/calculator/fund-plan" className={linkBtn}>첫 화면으로</Link>
            </div>
          </div>
        </div>

        {step < LAST && (
          <aside className="no-print lg:sticky lg:top-6 min-w-0">
            <div className={panel}>
              <h3 className="text-[13px] tracking-[0.18em] text-[#8a6a3c] mb-3">합계 확인</h3>
              <div aria-live="polite" className="mb-4"><Verdict c={c} /></div>
              <FundBar c={c} />
              <div className="mt-3 pt-2 border-t border-ui-border"><SumTable c={c} /></div>
              {res.signals.length > 0 && <p className="mt-4 pt-4 border-t border-ui-border text-[15px] text-slate-700 leading-relaxed">확인할 점이 <b className="font-semibold text-text-primary">{res.signals.length}가지</b> 있습니다. 결과에서 보여 드립니다.</p>}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
