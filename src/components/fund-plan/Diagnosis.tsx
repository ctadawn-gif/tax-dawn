"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  REGION, REL, evaluate, regionInfo, won,
  type Gift, type Money, type PlanState, type PrivLoan, type Rel, type ZoneKey,
} from "@/lib/fundPlan/criteria";
import { blankPlan, samplePlan, shareOf } from "@/lib/fundPlan/plan";
import { Choice, DateField, FlowDates, Group, MoneyField, No, PercentField, SelectField, TextField } from "./fields";
import { FundBar, StageTally, SumTable, Verdict } from "./Summary";
import ResultView from "./ResultView";

/*
  자금조달계획서 진단 화면. 판정은 lib/fundPlan/criteria.js 가 한다.
  입력값은 이 화면의 기억 안에만 있다. 서버로 보내거나 기기에 저장하지 않는다.
  (상담 신청에 함께 담겠다고 고른 때에만 요약이 신청 화면으로 넘어간다: ResultView)
*/
const STEPS = ["지역과 매수가", "자기자금", "차입금", "소득과 입주", "결과"];
const REL_OPTIONS = (Object.keys(REL) as Rel[]).map((k): [string, string] => [k, REL[k].label]);
const ZONES: [ZoneKey, string][] = [
  ["tugi", "투기과열지구입니다."], ["jojeong", "조정대상지역입니다."], ["heoga", "토지거래허가구역이며, 허가를 받아 매수합니다."],
  ["none", "모두 해당하지 않습니다."], ["unknown", "잘 모르겠습니다."],
];

type Def<K extends string> = { k: K; no: string; label: string; hint?: string; dated?: boolean };
const OWN_A: Def<keyof PlanState["funds"]>[] = [
  { k: "deposit", no: "②", label: "금융기관 예금액", hint: "본인 명의 예금과 적금 중 이 집을 사는 데 쓸 금액입니다." },
  { k: "stock", no: "③", label: "주식, 채권 매각대금", dated: true },
  { k: "crypto", no: "③", label: "가상화폐 매각대금", dated: true },
];
const OWN_B: Def<keyof PlanState["funds"]>[] = [
  { k: "cash", no: "⑤", label: "보유 현금" },
  { k: "otherAsset", no: "⑤", label: "그 밖의 자산", hint: "펀드, 보험 해지금처럼 예금이 아닌 금융상품으로 마련한 돈입니다.", dated: true },
  { k: "saleHouse", no: "⑥", label: "주택, 토지를 판 돈", hint: "본인 부동산을 판 돈 중 이 집을 사는 데 쓸 금액입니다.", dated: true },
  { k: "leaseBack", no: "⑥", label: "돌려받는 임대보증금", hint: "지금 사는 집의 전세보증금처럼 돌려받아 쓸 돈입니다.", dated: true },
  { k: "saleOther", no: "⑥", label: "그 밖의 처분대금", dated: true },
];
const LOANS: Def<keyof PlanState["loans"]>[] = [
  { k: "mortgage", no: "⑧", label: "주택담보대출", hint: "주택담보대출이 있으면 계획서에 기존 주택이 있는지도 표시해야 합니다.", dated: true },
  { k: "credit", no: "⑧", label: "신용대출", dated: true },
  { k: "biz", no: "⑧", label: "사업자대출", dated: true },
  { k: "overseas", no: "⑧", label: "해외 금융기관 대출", dated: true },
  { k: "otherLoan", no: "⑧", label: "그 밖의 대출", hint: "금융기관에서 받는 그 밖의 대출입니다. 계획서에는 대출 종류도 적습니다.", dated: true },
  { k: "leaseDeposit", no: "⑨", label: "취득주택의 임대보증금", hint: "이 집에 세를 놓고 받거나, 매도인에게서 넘겨받는 보증금입니다." },
  { k: "company", no: "⑩", label: "회사지원금", hint: "금융기관이 아닌 법인이나 개인사업자에게 빌린 돈입니다.", dated: true },
  { k: "sachae", no: "⑩", label: "사채", dated: true },
];
type DateKey = "pre" | "contract" | "mid" | "balance";
type AmtKey = "preAmt" | "depositAmt" | "midAmt" | "balanceAmt";

const item = "rounded-xl border border-ui-border p-4 md:p-5 space-y-4";
const addBtn = "w-full sm:w-auto px-5 h-[48px] rounded-xl border border-slate-300 bg-white text-[15px] font-semibold text-text-primary hover:border-brand-blue hover:text-brand-blue transition-colors cursor-pointer";
const linkBtn = "py-2 text-[15px] text-slate-600 underline underline-offset-4 hover:text-brand-blue cursor-pointer";
const note = "text-[15px] text-slate-600 leading-relaxed";
const panel = "bg-white rounded-2xl border border-ui-border p-5 md:p-6";

export default function Diagnosis({ example = false }: { example?: boolean }) {
  const [s, setS] = useState<PlanState>(example ? samplePlan : blankPlan);
  const [step, setStep] = useState(example ? 5 : 1);
  const [sample, setSample] = useState(example);
  const top = useRef<HTMLDivElement>(null);
  const res = useMemo(() => evaluate(s), [s]);
  const c = res.ctx;

  const edit = (fn: (p: PlanState) => Partial<PlanState>) => { setS((p) => ({ ...p, ...fn(p) })); setSample(false); };
  const go = (n: number) => {
    setStep(Math.max(1, Math.min(5, n)));
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
  };
  const load = (next: PlanState, isSample: boolean, to: number) => { setS(next); setSample(isSample); go(to); };

  const hasPre = !!s.dates.hasPre;
  const hasStage = !!(s.dates.contract || s.dates.mid || s.dates.balance || (hasPre && s.dates.pre));
  const setDate = (k: keyof PlanState["dates"], v: Money | string | boolean) => edit((p) => ({ dates: { ...p.dates, [k]: v } }));

  const setRegion = (sido: string, area: string) => edit((p) => {
    const info = regionInfo(sido, area);
    const z: PlanState["zone"] = info ? (info.designated ? { tugi: true, jojeong: true } : { none: true }) : {};
    if (p.zone.heoga && !z.none) z.heoga = true;
    return { region: sido ? { sido, area } : null, zone: z };
  });
  const setZone = (k: ZoneKey, on: boolean) => edit((p) =>
    on && (k === "none" || k === "unknown") ? { zone: { [k]: true } } : { zone: { ...p.zone, [k]: on, ...(on ? { none: false, unknown: false } : {}) } });

  const fundFields = <K extends string>(defs: Def<K>[], vals: Partial<Record<K, Money>>, set: (k: K, v: Money) => void) =>
    defs.map((d) => (
      <div key={d.k} className="space-y-3">
        <MoneyField no={d.no} label={d.label} hint={d.hint} value={vals[d.k]} onChange={(v) => set(d.k, v)} />
        {d.dated && hasStage && !!vals[d.k] && (
          <FlowDates {...s.fundDates[d.k]} hasPre={hasPre}
            onChange={(k, v) => edit((p) => ({ fundDates: { ...p.fundDates, [d.k]: { ...p.fundDates[d.k], [k]: v } } }))} />
        )}
      </div>
    ));
  const setFund = (k: keyof PlanState["funds"], v: Money) => edit((p) => ({ funds: { ...p.funds, [k]: v } }));
  const setGift = (i: number, x: Partial<Gift>) => edit((p) => ({ gifts: p.gifts.map((g, j) => (j === i ? { ...g, ...x } : g)) }));
  const setPriv = (i: number, x: Partial<PrivLoan>) => edit((p) => ({ privLoans: p.privLoans.map((g, j) => (j === i ? { ...g, ...x } : g)) }));

  const areas = s.region ? REGION.areas[s.region.sido] : undefined;
  const regionNote = s.region ? regionInfo(s.region.sido, s.region.area)?.note : "";
  const dateRows: [DateKey, AmtKey, string, string][] = [
    ["contract", "depositAmt", "계약일", hasPre ? "계약금(가계약금은 뺀 금액)" : "계약금"],
    ["mid", "midAmt", "중도금 지급일", "중도금"],
    ["balance", "balanceAmt", "잔금 지급일", "잔금"],
  ];
  // 잔금을 뺀 나머지를 냈을 때 잔금으로 남는 금액
  const balanceRest = c.B - (c.stageSum - c.d.balanceAmt);
  if (hasPre) dateRows.unshift(["pre", "preAmt", "가계약금(약정금)을 낸 날", "가계약금(약정금)"]);

  return (
    <div ref={top} className="scroll-mt-[60px] md:scroll-mt-4">
      <nav aria-label="진단 단계" className="no-print mb-5">
        <ol className="list-none m-0 p-1 flex gap-1 rounded-xl bg-slate-100">
          {STEPS.map((name, i) => {
            const on = step === i + 1;
            return (
              <li key={name} className="flex-1 min-w-0">
                <button type="button" onClick={() => go(i + 1)} aria-current={on ? "step" : undefined} aria-label={`${i + 1}단계 ${name}`}
                  className={`w-full h-[46px] rounded-lg text-[15px] whitespace-nowrap transition-colors cursor-pointer ${on ? "bg-white font-semibold text-brand-blue" : "font-medium text-slate-700 hover:text-brand-blue"}`}>
                  <span className={`tabular-nums ${i === 4 ? "hidden md:inline" : ""}`}>{i + 1}</span>
                  <span className={i === 4 ? "md:ml-2" : "hidden md:inline ml-2"}>{name}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className={step === 5 ? "" : "grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-5 lg:gap-8 items-start"}>
        <div className="min-w-0">
          {step < 5 ? (
            <div className="bg-white rounded-2xl border border-ui-border p-5 md:p-8">
              <h2 className="text-[22px] md:text-[26px] font-semibold text-text-primary tracking-tight mb-2">{step}단계. {["지역과 매수가", "자기자금", "차입금 등", "소득, 지급 방식, 입주"][step - 1]}</h2>

              {step === 1 && (
                <>
                  <p className={note}>소명 요청을 받으셨다면 계획했던 금액이 아니라 실제로 지급한 금액과 날짜를 입력하세요.</p>
                  <div className="mt-7 space-y-8">
                    <Group legend="어떤 부동산을 사시나요?">
                      {([["house", "주택(아파트, 빌라, 단독주택, 분양권과 입주권 포함)"], ["officetel", "오피스텔"], ["commercial", "상가, 사무실, 토지 등 그 밖의 부동산"]] as const).map(([v, t]) => (
                        <Choice key={v} type="radio" name="propType" checked={s.propType === v} onChange={() => edit(() => ({ propType: v }))}>{t}</Choice>
                      ))}
                    </Group>
                    <Group legend="누구 명의로 사시나요?">
                      {([["solo", "단독명의"], ["joint", "공동명의"], ["corp", "법인 명의"]] as const).map(([v, t]) => (
                        <Choice key={v} type="radio" name="buyerType" checked={s.buyerType === v} onChange={() => edit(() => ({ buyerType: v }))}>{t}</Choice>
                      ))}
                    </Group>
                    <MoneyField label="매수가(총 거래금액)" hint="계약서에 적힌 실제 거래금액입니다." value={s.price} onChange={(v) => edit((p) => ({ price: v, ...(p.sharePct ? { myShare: shareOf(v, p.sharePct) } : {}) }))} />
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
                    <div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <SelectField label="시, 도" value={s.region?.sido ?? ""} onChange={(v) => setRegion(v, "")} options={[["", "선택하세요"], ...REGION.sido.map((x): [string, string] => [x, x])]} />
                        {areas && s.region && <SelectField label="시, 군, 구" value={s.region.area} onChange={(v) => setRegion(s.region?.sido ?? "", v)}
                          options={[["", "선택하세요"], ...areas.map((x): [string, string] => [x, x]), ["etc", `목록에 없는 ${s.region.sido} 지역`]]} />}
                      </div>
                      <p aria-live="polite" className={regionNote ? `${note} mt-3` : ""}>{regionNote}</p>
                    </div>
                    <Group legend="규제지역인가요?" note="시, 도를 선택하면 자동으로 표시됩니다. 직접 바꿀 수도 있습니다.">
                      {ZONES.map(([k, t]) => <Choice key={k} type="checkbox" name={`zone-${k}`} checked={!!s.zone[k]} onChange={(on) => setZone(k, on)}>{t}</Choice>)}
                      <p className="pt-1 text-[14px] text-slate-600 leading-relaxed">규제지역은 바뀔 수 있습니다. 위 내용은 마지막 확인일까지 발표된 내용을 기준으로 하므로, 계약일 기준으로 해당하는지 관할 시청, 군청, 구청에 한 번 더 확인하세요.</p>
                    </Group>
                    <details className="rounded-xl border border-ui-border">
                      <summary className="cursor-pointer px-4 md:px-5 py-4 text-[16px] font-semibold text-text-primary leading-relaxed">지급 날짜도 확인하기(선택)</summary>
                      <div className="px-4 md:px-5 pb-5 space-y-5">
                        <p className={note}>계약금, 중도금, 잔금의 날짜와 금액을 입력하세요. 공동명의라면 본인이 내는 금액만 입력합니다. 날짜를 입력하면 2단계와 3단계에서 돈이 언제 들어오고 언제 쓰이는지도 적을 수 있습니다.</p>
                        <p className="text-[15px] font-semibold text-text-primary leading-relaxed">{c.B > 0
                          ? `${hasPre ? "가계약금부터" : "계약금부터"} 잔금까지 더해서 ${won(c.B)}이 되어야 합니다.`
                          : s.buyerType === "joint" ? "위에서 매수가와 본인 지분을 먼저 입력하면 얼마가 남았는지 알려 드립니다." : "위에서 매수가를 먼저 입력하면 얼마가 남았는지 알려 드립니다."}</p>
                        <Choice type="checkbox" name="hasPre" checked={hasPre} onChange={(on) => setDate("hasPre", on)}>계약 전에 가계약금이나 약정금을 먼저 냈습니다.</Choice>
                        {dateRows.map(([dk, ak, dl, al]) => (
                          <div key={dk} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <DateField label={dl} value={s.dates[dk]} onChange={(v) => setDate(dk, v)} />
                            <div>
                              <MoneyField label={al} value={s.dates[ak]} onChange={(v) => setDate(ak, v)} />
                              {dk === "balance" && balanceRest > 0 && c.stageSum > c.d.balanceAmt && balanceRest !== c.d.balanceAmt && (
                                <button type="button" onClick={() => setDate("balanceAmt", balanceRest)}
                                  className="mt-2 w-full rounded-xl border border-brand-blue bg-white px-4 py-3 text-[15px] font-semibold text-brand-blue leading-snug tabular-nums hover:bg-blue-50 transition-colors cursor-pointer">
                                  잔금에 {won(balanceRest)} 넣기
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                        <StageTally c={c} />
                      </div>
                    </details>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <p className={note}>가진 돈 전부가 아니라 이 집의 매매대금으로 쓸 금액만 입력하세요. 같은 돈을 두 번 입력하지 않도록 주의하세요.</p>
                  <div className="mt-7 space-y-7">
                    {fundFields(OWN_A, s.funds, setFund)}
                    <Group legend={<><No>④</No>증여, 상속</>} note="이번에 집을 사려고 증여나 상속으로 받는 돈을 한 건씩 입력하세요.">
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
                            {isGift && <MoneyField label="최근 10년 동안 같은 사람에게 받은 다른 증여" hint="아버지에게 받았다면 어머니에게 받은 것도 더하세요. 어머니에게 받은 경우도 마찬가지입니다." placeholder="없으면 비워 두세요" value={g.prior10} onChange={(v) => setGift(i, { prior10: v })} />}
                            {isGift && (g.rel === "parent" || g.rel === "grand") && (
                              <Choice type="checkbox" name={`marriage-${i}`} checked={g.marriage} onChange={(on) => setGift(i, { marriage: on })}>혼인신고일 전후 2년 이내(또는 자녀 출생일부터 2년 이내)에 받는 돈이고, 혼인·출산 공제 1억원을 아직 사용하지 않았습니다.</Choice>
                            )}
                            {hasStage && <FlowDates inDate={g.inDate} stage={g.stage} hasPre={hasPre} onChange={(k, v) => setGift(i, { [k]: v })} />}
                            <button type="button" className={linkBtn} onClick={() => edit((p) => ({ gifts: p.gifts.filter((_, j) => j !== i) }))}>삭제</button>
                          </div>
                        );
                      })}
                      <button type="button" className={addBtn} onClick={() => edit((p) => ({ gifts: [...p.gifts, { kind: "gift", rel: "parent", amount: "", reported: "n", prior10: "", marriage: false, inDate: "", stage: "" }] }))}>증여 또는 상속 추가</button>
                    </Group>
                    {fundFields(OWN_B, s.funds, setFund)}
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <p className={note}>대출받는 금액 중 이 집의 매매대금으로 쓸 금액만 입력하세요.</p>
                  <div className="mt-7 space-y-7">
                    {fundFields(LOANS, s.loans, (k, v) => edit((p) => ({ loans: { ...p.loans, [k]: v } })))}
                    <Group legend={<><No>⑪</No>그 밖의 차입금</>} note="부모, 형제자매, 지인 등 개인에게 빌리는 돈을 한 건씩 입력하세요. 금융기관, 법인, 개인사업자에게 빌리는 돈은 위 칸에 입력합니다.">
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
                          {hasStage && <FlowDates inDate={p.inDate} stage={p.stage} hasPre={hasPre} onChange={(k, v) => setPriv(i, { [k]: v })} />}
                          <button type="button" className={linkBtn} onClick={() => edit((q) => ({ privLoans: q.privLoans.filter((_, j) => j !== i) }))}>삭제</button>
                        </div>
                      ))}
                      <button type="button" className={addBtn} onClick={() => edit((p) => ({ privLoans: [...p.privLoans, { rel: "parent", amount: "", rate: "", note: "n", inDate: "", stage: "" }] }))}>빌리는 돈 추가</button>
                    </Group>
                  </div>
                </>
              )}

              {step === 4 && (
                <div className="mt-6 space-y-9">
                  <Group legend="예금, 주식, 현금은 어떻게 모으셨나요?" note="2단계의 ②, ③, ⑤에 입력한 돈 중 아래 두 가지 방법으로 모은 금액을 입력하세요. 5년보다 더 전에 번 돈도 포함합니다. 잘 모르면 비워 두셔도 되며, 이 경우 소득 관련 확인은 건너뜁니다.">
                    <div className="space-y-5">
                      <MoneyField label="신고한 소득으로 모은 금액" hint="근로소득, 사업소득처럼 세무서에 신고된 소득으로 모은 돈입니다." placeholder="" value={s.income.earned} onChange={(v) => edit((p) => ({ income: { ...p.income, earned: v } }))} />
                      <MoneyField label="예전에 신고한 증여·상속이나 재산을 팔아 모은 금액" hint="예전에 신고하고 받은 증여·상속 재산이나, 재산을 판 돈이 지금 예금으로 남아 있는 경우입니다." placeholder="" value={s.income.past} onChange={(v) => edit((p) => ({ income: { ...p.income, past: v } }))} />
                    </div>
                  </Group>
                  <Group legend={<><No>⑭</No>매도인에게 어떻게 지급하시나요?</>}>
                    <div className="space-y-5">
                      {([["transfer", "⑮", "계좌이체로 지급하는 금액"], ["assume", "⑯", "보증금이나 대출을 넘겨받는 금액"], ["cash", "⑰", "현금 등 다른 방법으로 지급하는 금액"]] as const).map(([k, no, l]) => (
                        <MoneyField key={k} no={no} label={l} value={s.pay[k]} onChange={(v) => edit((p) => ({ pay: { ...p.pay, [k]: v } }))} />
                      ))}
                      {!!s.pay.cash && <TextField label="현금 등으로 지급하는 이유" value={s.pay.reason ?? ""} onChange={(v) => edit((p) => ({ pay: { ...p.pay, reason: v } }))} />}
                    </div>
                  </Group>
                  <Group legend={<><No>⑱</No>누가 입주하나요?</>} note="계약 후 가장 먼저 입주할 사람을 기준으로 선택하세요.">
                    {([["self", "본인(같은 세대 가족 포함)"], ["family", "세대가 다른 가족"], ["rent", "임대(전세, 월세)"], ["etc", "그 밖의 경우(재건축 등)"]] as const).map(([v, t]) => (
                      <Choice key={v} type="radio" name="moveIn" checked={s.moveIn === v} onChange={() => edit(() => ({ moveIn: v }))}>{t}</Choice>
                    ))}
                  </Group>
                  <Group legend="취득세, 중개보수, 등기 비용은 무슨 돈으로 내시나요?" note="계획서에는 적지 않지만 따로 마련해야 하는 돈입니다. 직접 알아본 금액을 입력하세요(선택).">
                    <div className="pb-2"><MoneyField label="예상 부대비용 합계(선택)" value={s.extra.amount} onChange={(v) => edit((p) => ({ extra: { ...p.extra, amount: v } }))} /></div>
                    {([["own", "계획서에 적은 돈 외에 따로 가진 내 돈으로 냅니다."], ["loan", "대출금 중 매매대금으로 쓰고 남은 돈으로 냅니다."], ["family", "가족에게 받는 돈으로 냅니다."], ["undecided", "아직 정하지 않았습니다."]] as const).map(([v, t]) => (
                      <Choice key={v} type="radio" name="extraSource" checked={s.extra.source === v} onChange={() => edit((p) => ({ extra: { ...p.extra, source: v } }))}>{t}</Choice>
                    ))}
                  </Group>
                </div>
              )}
            </div>
          ) : (
            <ResultView res={res} sample={sample} />
          )}

          <div className="no-print mt-5">
            <div className="flex gap-3">
              {step > 1 && <button type="button" onClick={() => go(step - 1)} className="flex-1 sm:flex-none sm:px-10 h-[54px] rounded-xl border border-slate-300 bg-white text-[17px] font-semibold text-text-primary hover:border-brand-blue hover:text-brand-blue transition-colors cursor-pointer">이전</button>}
              {step < 5 && <button type="button" onClick={() => go(step + 1)} className="flex-[2] sm:flex-none sm:px-14 h-[54px] rounded-xl bg-brand-blue text-white text-[17px] font-semibold hover:bg-blue-700 transition-colors cursor-pointer">{step === 4 ? "결과 보기" : "다음"}</button>}
            </div>
            <div className="flex flex-wrap gap-x-6 mt-3">
              {step < 5 && !c.price && <button type="button" className={linkBtn} onClick={() => load(samplePlan(), true, 5)}>예시 결과 먼저 보기</button>}
              <button type="button" className={linkBtn} onClick={() => load(blankPlan(), false, 1)}>처음부터 다시 입력</button>
              <Link href="/calculator/fund-plan" className={linkBtn}>첫 화면으로</Link>
            </div>
          </div>
        </div>

        {step < 5 && (
          <aside className="no-print lg:sticky lg:top-6 space-y-5 min-w-0">
            <div className={panel}>
              <h3 className="text-[16px] font-semibold text-text-primary mb-2">합계 확인</h3>
              <div aria-live="polite" className="mb-4"><Verdict c={c} /></div>
              <FundBar c={c} />
              <div className="mt-3 pt-2 border-t border-ui-border"><SumTable c={c} /></div>
            </div>
            <div className={panel}>
              <h3 className="text-[16px] font-semibold text-text-primary mb-3">확인할 점 {res.signals.length > 0 && <span className="text-brand-blue">{res.signals.length}가지</span>}</h3>
              {res.signals.length ? (
                <ul className="list-disc m-0 pl-5 space-y-2.5">
                  {res.signals.map((x) => <li key={x.id} className="text-[15px] leading-[1.55] text-slate-700">{x.title}</li>)}
                </ul>
              ) : <p className={note}>금액을 입력하면 바로 나타납니다. 자세한 내용은 결과 화면에서 확인하세요.</p>}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
