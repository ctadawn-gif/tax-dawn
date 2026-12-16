"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  REGION, REL, evaluate, regionInfo,
  type Gift, type Money, type PlanState, type PrivLoan, type Rel, type ZoneKey,
} from "@/lib/fundPlan/criteria";
import { blankPlan, samplePlan } from "@/lib/fundPlan/plan";
import { Choice, DateField, FlowDates, Group, MoneyField, No, SelectField, TextField } from "./fields";
import { FundBar, SumTable, Verdict } from "./Summary";
import ResultView from "./ResultView";

/*
  자금조달계획서 진단 화면. 판정은 lib/fundPlan/criteria.js 가 한다.
  입력값은 이 화면의 기억 안에만 있다. 서버로 보내거나 기기에 저장하지 않는다.
  (상담 신청에 함께 담겠다고 고른 때에만 요약이 신청 화면으로 넘어간다: ResultView)
*/
const STEPS = ["지역과 매수가", "자기자금", "차입금", "소득과 입주", "결과"];
const REL_OPTIONS = (Object.keys(REL) as Rel[]).map((k): [string, string] => [k, REL[k].label]);
const ZONES: [ZoneKey, string][] = [
  ["tugi", "투기과열지구입니다."], ["jojeong", "조정대상지역입니다."], ["heoga", "토지거래허가구역이고, 허가를 받아 삽니다."],
  ["none", "셋 다 아닙니다."], ["unknown", "잘 모르겠습니다."],
];

type Def<K extends string> = { k: K; no: string; label: string; hint?: string; dated?: boolean };
const OWN_A: Def<keyof PlanState["funds"]>[] = [
  { k: "deposit", no: "②", label: "금융기관 예금액", hint: "본인 이름의 예금, 적금 가운데 이 집에 쓰는 금액입니다." },
  { k: "stock", no: "③", label: "주식, 채권 매각대금", dated: true },
  { k: "crypto", no: "③", label: "가상화폐 매각대금", dated: true },
];
const OWN_B: Def<keyof PlanState["funds"]>[] = [
  { k: "cash", no: "⑤", label: "보유 현금" },
  { k: "otherAsset", no: "⑤", label: "그 밖의 자산", hint: "예금이 아닌 금융상품(펀드, 보험 해지금 등)으로 마련하는 돈입니다.", dated: true },
  { k: "saleHouse", no: "⑥", label: "주택, 토지를 판 돈", hint: "본인 소유 부동산을 팔아 마련하는 돈 가운데 이 집에 쓰는 금액입니다.", dated: true },
  { k: "leaseBack", no: "⑥", label: "돌려받는 임대보증금", hint: "지금 사는 집의 전세보증금처럼 돌려받아 쓰는 돈입니다.", dated: true },
  { k: "saleOther", no: "⑥", label: "그 밖의 처분대금", dated: true },
];
const LOANS: Def<keyof PlanState["loans"]>[] = [
  { k: "mortgage", no: "⑧", label: "주택담보대출", hint: "주택담보대출이 있으면 서식에 기존 주택 보유 여부도 표시합니다.", dated: true },
  { k: "credit", no: "⑧", label: "신용대출", dated: true },
  { k: "biz", no: "⑧", label: "사업자대출", dated: true },
  { k: "overseas", no: "⑧", label: "해외 금융기관 대출", dated: true },
  { k: "otherLoan", no: "⑧", label: "그 밖의 대출", hint: "금융기관에서 받는 다른 대출입니다. 서식에는 대출 종류를 적습니다.", dated: true },
  { k: "leaseDeposit", no: "⑨", label: "취득주택의 임대보증금", hint: "이 집을 임대해 받거나 매도인에게서 승계하는 보증금입니다." },
  { k: "company", no: "⑩", label: "회사지원금", hint: "금융기관이 아닌 법인, 개인사업자에게 빌리는 돈입니다.", dated: true },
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
    ["contract", "depositAmt", "계약일", hasPre ? "계약금(먼저 낸 돈은 뺀 금액)" : "계약금"],
    ["mid", "midAmt", "중도금 지급일", "중도금"],
    ["balance", "balanceAmt", "잔금 지급일", "잔금"],
  ];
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
                  <p className={note}>소명 요청을 이미 받으셨다면 계획이 아니라 실제로 치른 금액과 날짜를 넣습니다.</p>
                  <div className="mt-7 space-y-8">
                    <Group legend="사는 부동산">
                      {([["house", "주택(아파트, 빌라, 단독주택, 분양권과 입주권 포함)"], ["officetel", "오피스텔"], ["commercial", "상가, 사무실, 토지 등 그 밖의 부동산"]] as const).map(([v, t]) => (
                        <Choice key={v} type="radio" name="propType" checked={s.propType === v} onChange={() => edit(() => ({ propType: v }))}>{t}</Choice>
                      ))}
                    </Group>
                    <Group legend="사는 사람">
                      {([["solo", "혼자 삽니다(단독명의)."], ["joint", "둘 이상이 함께 삽니다(공동명의)."], ["corp", "법인이 삽니다."]] as const).map(([v, t]) => (
                        <Choice key={v} type="radio" name="buyerType" checked={s.buyerType === v} onChange={() => edit(() => ({ buyerType: v }))}>{t}</Choice>
                      ))}
                    </Group>
                    <MoneyField label="매수가(총 거래금액)" hint="계약서에 적히는 실제 거래가격입니다." value={s.price} onChange={(v) => edit(() => ({ price: v }))} />
                    {s.buyerType === "joint" && <MoneyField label="그 가운데 본인 몫의 금액" hint="공동명의일 때만 적습니다. 본인 지분에 해당하는 금액입니다." value={s.myShare} onChange={(v) => edit(() => ({ myShare: v }))} />}
                    <div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <SelectField label="시, 도" value={s.region?.sido ?? ""} onChange={(v) => setRegion(v, "")} options={[["", "고르세요"], ...REGION.sido.map((x): [string, string] => [x, x])]} />
                        {areas && s.region && <SelectField label="시, 군, 구" value={s.region.area} onChange={(v) => setRegion(s.region?.sido ?? "", v)}
                          options={[["", "고르세요"], ...areas.map((x): [string, string] => [x, x]), ["etc", `위에 없는 ${s.region.sido} 지역`]]} />}
                      </div>
                      <p aria-live="polite" className={regionNote ? `${note} mt-3` : ""}>{regionNote}</p>
                    </div>
                    <Group legend="주택이 있는 지역의 규제" note="시, 도를 고르면 자동으로 표시되고, 직접 고칠 수도 있습니다.">
                      {ZONES.map(([k, t]) => <Choice key={k} type="checkbox" name={`zone-${k}`} checked={!!s.zone[k]} onChange={(on) => setZone(k, on)}>{t}</Choice>)}
                      <p className="pt-1 text-[14px] text-slate-600 leading-relaxed">지역 지정은 바뀝니다. 위에서 채운 내용은 대조한 날 기준의 지정 발표를 옮긴 것입니다. 계약일 기준으로 관할 시청, 군청, 구청에 한 번 더 확인하세요.</p>
                    </Group>
                    <details className="rounded-xl border border-ui-border">
                      <summary className="cursor-pointer px-4 md:px-5 py-4 text-[16px] font-semibold text-text-primary leading-relaxed">날짜 순서도 확인하기(선택)</summary>
                      <div className="px-4 md:px-5 pb-5 space-y-5">
                        <p className={note}>계약금, 중도금, 잔금의 날짜와 금액을 넣습니다. 공동명의이면 본인이 내는 금액을 넣습니다. 날짜를 넣으면 2단계와 3단계의 각 돈에 들어오는 날과 쓰는 때를 적을 수 있습니다.</p>
                        <Choice type="checkbox" name="hasPre" checked={hasPre} onChange={(on) => setDate("hasPre", on)}>계약금보다 먼저 가계약금이나 약정금을 냈습니다.</Choice>
                        {dateRows.map(([dk, ak, dl, al]) => (
                          <div key={dk} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <DateField label={dl} value={s.dates[dk]} onChange={(v) => setDate(dk, v)} />
                            <MoneyField label={al} value={s.dates[ak]} onChange={(v) => setDate(ak, v)} />
                          </div>
                        ))}
                      </div>
                    </details>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <p className={note}>가진 돈 전부가 아니라 이 집의 매매대금에 쓰는 금액만 적습니다. 같은 돈을 두 칸에 겹쳐 적지 않습니다.</p>
                  <div className="mt-7 space-y-7">
                    {fundFields(OWN_A, s.funds, setFund)}
                    <Group legend={<><No>④</No>증여, 상속</>} note="이번에 집을 사려고 받는 돈을 건마다 적습니다.">
                      {s.gifts.map((g, i) => {
                        const isGift = g.kind === "gift";
                        return (
                          <div key={i} className={item}>
                            <div className="grid sm:grid-cols-2 gap-3">
                              <SelectField label="종류" value={g.kind} onChange={(v) => setGift(i, { kind: v as Gift["kind"] })} options={[["gift", "증여"], ["inherit", "상속"]]} />
                              <SelectField label="주는 사람" value={g.rel} onChange={(v) => setGift(i, { rel: v as Rel })} options={REL_OPTIONS} />
                            </div>
                            <MoneyField label="금액" value={g.amount} onChange={(v) => setGift(i, { amount: v })} />
                            <SelectField label={`${isGift ? "증여세" : "상속세"} 신고`} value={g.reported} onChange={(v) => setGift(i, { reported: v as "y" | "n" })} options={[["n", "하지 않음"], ["y", "함(또는 기한 안에 할 예정)"]]} />
                            {isGift && <MoneyField label="최근 10년 안에 같은 분에게서 받은 다른 증여" hint="부모이면 그 배우자에게서 받은 것도 더합니다." placeholder="없으면 비워 둠" value={g.prior10} onChange={(v) => setGift(i, { prior10: v })} />}
                            {isGift && (g.rel === "parent" || g.rel === "grand") && (
                              <Choice type="checkbox" name={`marriage-${i}`} checked={g.marriage} onChange={(on) => setGift(i, { marriage: on })}>혼인신고일 전후 2년 이내(또는 자녀 출생일부터 2년 이내)에 받는 돈이고, 혼인, 출산 공제 1억원을 아직 쓰지 않았습니다.</Choice>
                            )}
                            {hasStage && <FlowDates inDate={g.inDate} stage={g.stage} hasPre={hasPre} onChange={(k, v) => setGift(i, { [k]: v })} />}
                            <button type="button" className={linkBtn} onClick={() => edit((p) => ({ gifts: p.gifts.filter((_, j) => j !== i) }))}>이 건 지우기</button>
                          </div>
                        );
                      })}
                      <button type="button" className={addBtn} onClick={() => edit((p) => ({ gifts: [...p.gifts, { kind: "gift", rel: "parent", amount: "", reported: "n", prior10: "", marriage: false, inDate: "", stage: "" }] }))}>증여 또는 상속 한 건 추가</button>
                    </Group>
                    {fundFields(OWN_B, s.funds, setFund)}
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <p className={note}>대출은 이 집의 매매대금에 쓰는 금액을 적습니다.</p>
                  <div className="mt-7 space-y-7">
                    {fundFields(LOANS, s.loans, (k, v) => edit((p) => ({ loans: { ...p.loans, [k]: v } })))}
                    <Group legend={<><No>⑪</No>그 밖의 차입금</>} note="금융기관, 법인, 개인사업자가 아닌 사람(예: 부모, 형제자매, 지인)에게 빌리는 돈을 건마다 적습니다.">
                      {s.privLoans.map((p, i) => (
                        <div key={i} className={item}>
                          <div className="grid sm:grid-cols-2 gap-3">
                            <SelectField label="빌려주는 사람" value={p.rel} onChange={(v) => setPriv(i, { rel: v as Rel })} options={REL_OPTIONS} />
                            <SelectField label="차용증" value={p.note} onChange={(v) => setPriv(i, { note: v as "y" | "n" })} options={[["n", "없음"], ["y", "있음"]]} />
                          </div>
                          <MoneyField label="금액" value={p.amount} onChange={(v) => setPriv(i, { amount: v })} />
                          <TextField label="약정 이자율(연 %)" placeholder="무이자면 0" value={p.rate} onChange={(v) => {
                            const [a, ...b] = v.replace(/[^0-9.]/g, "").split(".");
                            setPriv(i, { rate: b.length ? `${a}.${b.join("")}` : a });
                          }} />
                          {hasStage && <FlowDates inDate={p.inDate} stage={p.stage} hasPre={hasPre} onChange={(k, v) => setPriv(i, { [k]: v })} />}
                          <button type="button" className={linkBtn} onClick={() => edit((q) => ({ privLoans: q.privLoans.filter((_, j) => j !== i) }))}>이 건 지우기</button>
                        </div>
                      ))}
                      <button type="button" className={addBtn} onClick={() => edit((p) => ({ privLoans: [...p.privLoans, { rel: "parent", amount: "", rate: "", note: "n", inDate: "", stage: "" }] }))}>빌리는 돈 한 건 추가</button>
                    </Group>
                  </div>
                </>
              )}

              {step === 4 && (
                <div className="mt-6 space-y-9">
                  <Group legend="예금, 주식, 현금으로 적은 돈은 무엇으로 모으셨나요?" note="2단계의 ②, ③, ⑤에 적은 돈 가운데 아래 두 가지로 설명되는 금액을 적습니다. 5년보다 오래전에 번 돈도 포함합니다. 모르면 비워 두어도 됩니다. 비워 두면 이 부분은 계산하지 않습니다.">
                    <div className="space-y-5">
                      <MoneyField label="신고된 소득으로 모은 금액" hint="근로, 사업 등 세무서에 신고된 소득으로 모은 돈입니다." placeholder="" value={s.income.earned} onChange={(v) => edit((p) => ({ income: { ...p.income, earned: v } }))} />
                      <MoneyField label="예전에 신고한 증여, 상속이나 판 재산으로 모은 금액" hint="신고한 증여, 상속, 재산을 판 대금이 지금 예금이 되어 있는 경우입니다." placeholder="" value={s.income.past} onChange={(v) => edit((p) => ({ income: { ...p.income, past: v } }))} />
                    </div>
                  </Group>
                  <Group legend={<><No>⑭</No>매도인에게 주는 방식</>}>
                    <div className="space-y-5">
                      {([["transfer", "⑮", "계좌이체로 주는 금액"], ["assume", "⑯", "보증금, 대출을 승계하는 금액"], ["cash", "⑰", "현금 및 그 밖의 방식으로 주는 금액"]] as const).map(([k, no, l]) => (
                        <MoneyField key={k} no={no} label={l} value={s.pay[k]} onChange={(v) => edit((p) => ({ pay: { ...p.pay, [k]: v } }))} />
                      ))}
                      {!!s.pay.cash && <TextField label="현금 등으로 주는 사유" value={s.pay.reason ?? ""} onChange={(v) => edit((p) => ({ pay: { ...p.pay, reason: v } }))} />}
                    </div>
                  </Group>
                  <Group legend={<><No>⑱</No>입주 계획</>} note="계약 뒤 첫 번째로 들어가 사는 사람을 기준으로 고릅니다.">
                    {([["self", "본인이 입주합니다(같은 세대 가족 포함)."], ["family", "세대가 다른 가족이 입주합니다."], ["rent", "임대합니다(전세, 월세)."], ["etc", "그 밖의 경우입니다(재건축 등)."]] as const).map(([v, t]) => (
                      <Choice key={v} type="radio" name="moveIn" checked={s.moveIn === v} onChange={() => edit(() => ({ moveIn: v }))}>{t}</Choice>
                    ))}
                  </Group>
                  <Group legend="취득세, 중개보수, 등기 비용은 무슨 돈으로 내시나요?" note="이 비용은 계획서에 적지 않지만, 낼 돈이 따로 있어야 합니다. 금액은 직접 알아본 값을 넣습니다(선택).">
                    <div className="pb-2"><MoneyField label="예상 부대비용 합계(선택)" value={s.extra.amount} onChange={(v) => edit((p) => ({ extra: { ...p.extra, amount: v } }))} /></div>
                    {([["own", "계획서에 적은 돈과 별도로 가진 내 돈으로 냅니다."], ["loan", "대출금 가운데 매매대금에 쓰고 남는 돈으로 냅니다."], ["family", "가족에게서 받는 돈으로 냅니다."], ["undecided", "아직 정하지 않았습니다."]] as const).map(([v, t]) => (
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
              {step < 5 && !c.price && <button type="button" className={linkBtn} onClick={() => load(samplePlan(), true, 5)}>가상 예시로 결과 먼저 보기</button>}
              <button type="button" className={linkBtn} onClick={() => load(blankPlan(), false, 1)}>모두 지우고 처음부터</button>
              <Link href="/calculator/fund-plan" className={linkBtn}>소개 화면으로</Link>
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
              ) : <p className={note}>숫자를 넣으면 바로 나타납니다. 자세한 설명은 결과에서 보여 드립니다.</p>}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
