"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import ConsultButton from "@/components/ConsultButton";
import PageHero from "@/components/PageHero";
import CalculatorShareBar from "@/components/CalculatorShareBar";
import RelatedPosts from "@/components/blog/RelatedPosts";
import { formatNumberInput, parseNumberInput } from "@/lib/formatInput";
import { docToPdf, savePdf, copyText, isInAppBrowser } from "@/lib/docToPdf";
import {
  calculateAnnuityGift,
  maxMonthlyWithin,
  addMonths,
  filingDeadline,
  type Giver,
} from "@/lib/annuityGiftCalc";

const won = (v: number) => Math.floor(v).toLocaleString("ko-KR");
const ymd = (d: Date | null) =>
  d ? `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일` : "____년 __월 __일";

const givers: { k: Giver; l: string; sub: string }[] = [
  { k: "parent", l: "부모", sub: "아버지, 어머니" },
  { k: "grandparent", l: "조부모", sub: "할아버지, 할머니" },
  { k: "relative", l: "그 밖의 친족", sub: "삼촌, 이모, 고모 등" },
];

const inputCls =
  "w-full px-4 py-3.5 bg-ui-surface border border-ui-border rounded-xl focus:bg-white focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all text-text-primary text-[16px]";
const labelCls = "block text-[14px] font-bold text-text-secondary mb-2";

type Doc = "result" | "statement" | "contract";

// 연·월·일 세 칸 날짜 입력
type Ymd = { y: string; m: string; d: string };
const emptyYmd: Ymd = { y: "", m: "", d: "" };
const ymdFilled = (v: Ymd) => v.y.length === 4 && v.m !== "" && v.d !== "";
const lastDayOf = (y: number, m: number) => new Date(y, m, 0).getDate();
/** 실제로 있는 날짜일 때만 Date, 아니면 null */
function ymdToDate(v: Ymd): Date | null {
  if (!ymdFilled(v)) return null;
  const y = Number(v.y);
  const m = Number(v.m);
  const d = Number(v.d);
  if (y < 1900 || m < 1 || m > 12 || d < 1 || d > lastDayOf(y, m)) return null;
  return new Date(y, m - 1, d);
}
const ymdText = (v: Ymd) => {
  const d = ymdToDate(v);
  return d ? ymd(d) : "";
};

function YmdInput({ id, value, onChange }: { id: string; value: Ymd; onChange: (v: Ymd) => void }) {
  const mRef = useRef<HTMLInputElement>(null);
  const dRef = useRef<HTMLInputElement>(null);
  const yRef = useRef<HTMLInputElement>(null);
  const digits = (s: string, len: number) => s.replace(/\D/g, "").slice(0, len);

  const onYear = (raw: string) => {
    const y = digits(raw, 4);
    onChange({ ...value, y });
    if (y.length === 4) mRef.current?.focus();
  };
  const onMonth = (raw: string) => {
    const m = digits(raw, 2);
    if (m === "00" || Number(m) > 12) return; // 없는 달은 받지 않는다
    onChange({ ...value, m });
    if (m.length === 2 || (m.length === 1 && Number(m) >= 2)) dRef.current?.focus();
  };
  const onDay = (raw: string) => {
    const d = digits(raw, 2);
    const max = value.y.length === 4 && value.m !== "" && Number(value.m) >= 1 ? lastDayOf(Number(value.y), Number(value.m)) : 31;
    if (d === "00" || Number(d) > max) return; // 그 달에 없는 날은 받지 않는다
    onChange({ ...value, d });
  };
  const back = (e: React.KeyboardEvent<HTMLInputElement>, prev: React.RefObject<HTMLInputElement | null>) => {
    if (e.key === "Backspace" && e.currentTarget.value === "") prev.current?.focus();
  };

  const invalid = ymdFilled(value) && !ymdToDate(value);
  const box = `${inputCls} font-semibold text-right !px-2 !pr-8`;
  const unit = "absolute right-3 top-4 text-text-secondary font-bold text-[14px] pointer-events-none";
  return (
    <div>
      <div className="flex gap-2">
        <div className="relative flex-[1.35]">
          <input id={id} ref={yRef} type="text" inputMode="numeric" autoComplete="off" maxLength={4} placeholder="2026" aria-label="연도" value={value.y} onChange={(e) => onYear(e.target.value)} className={box} />
          <span className={unit}>년</span>
        </div>
        <div className="relative flex-1">
          <input id={`${id}-m`} ref={mRef} type="text" inputMode="numeric" autoComplete="off" maxLength={2} placeholder="1" aria-label="월" value={value.m} onChange={(e) => onMonth(e.target.value)} onKeyDown={(e) => back(e, yRef)} className={box} />
          <span className={unit}>월</span>
        </div>
        <div className="relative flex-1">
          <input id={`${id}-d`} ref={dRef} type="text" inputMode="numeric" autoComplete="off" maxLength={2} placeholder="1" aria-label="일" value={value.d} onChange={(e) => onDay(e.target.value)} onKeyDown={(e) => back(e, mRef)} className={box} />
          <span className={unit}>일</span>
        </div>
      </div>
      {invalid && <p className="text-[13px] font-bold text-red-600 mt-2">없는 날짜입니다. 다시 확인해 주세요.</p>}
    </div>
  );
}

export default function AnnuityGiftCalculator() {
  const [monthly, setMonthly] = useState<number | string>(189000);
  const [years, setYears] = useState(10);
  const [giver, setGiver] = useState<Giver>("parent");
  const [isMinor, setIsMinor] = useState(true);
  const [prior, setPrior] = useState<number | string>("");
  const [startYmd, setStartYmd] = useState<Ymd>(emptyYmd);

  // 서류에 들어갈 내용 (이 브라우저 안에서만 쓰이고 어디에도 보내지 않는다)
  const [giverName, setGiverName] = useState("");
  const [receiverName, setReceiverName] = useState("");
  const [relation, setRelation] = useState("");
  const [account, setAccount] = useState("");
  const [giverBirth, setGiverBirth] = useState<Ymd>(emptyYmd);
  const [giverAddr, setGiverAddr] = useState("");
  const [receiverBirth, setReceiverBirth] = useState<Ymd>(emptyYmd);
  const [receiverAddr, setReceiverAddr] = useState("");
  const [agentName, setAgentName] = useState("");
  const [agentBirth, setAgentBirth] = useState<Ymd>(emptyYmd);
  const [agentAddr, setAgentAddr] = useState("");
  const [printDoc, setPrintDoc] = useState<Doc>("result");
  // 휴대폰에서는 서류 두 장을 접어 두고, 누르면 펼친다 (인쇄할 때는 접혀 있어도 나온다)
  const [openDoc, setOpenDoc] = useState<{ statement: boolean; contract: boolean }>({ statement: false, contract: false });

  const n = (v: number | string) => (v === "" ? 0 : Number(v));

  const r = useMemo(
    () => calculateAnnuityGift({ monthly: n(monthly), years, giver, isMinor, priorGifts: n(prior) }),
    [monthly, years, giver, isMinor, prior],
  );

  // 세금이 나오지 않는 가장 큰 월 금액: 과세표준이 50만원 미만(499,999원 이하)이 되는 평가액까지
  const suggested = useMemo(() => maxMonthlyWithin(r.deductionLeft + 499_999, years), [r.deductionLeft, years]);

  const start = ymdToDate(startYmd);
  const last = start ? addMonths(start, years * 12 - 1) : null;
  const deadline = start ? filingDeadline(start) : null;

  const print = (doc: Doc) => {
    setPrintDoc(doc);
    setTimeout(() => window.print(), 80);
  };
  const hideUnless = (doc: Doc) => (printDoc === doc ? "" : "no-print");

  // PDF 받기: 인쇄 창 없이 이 화면에서 바로 PDF 를 만든다 (휴대폰·앱 안 브라우저용)
  const statementRef = useRef<HTMLDivElement>(null);
  const contractRef = useRef<HTMLDivElement>(null);
  const inApp = useSyncExternalStore(() => () => {}, isInAppBrowser, () => false);
  const [pdfBusy, setPdfBusy] = useState<Doc | null>(null);
  const [pdfNote, setPdfNote] = useState<"" | "done" | "failed">("");
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");

  const getPdf = async (doc: "statement" | "contract") => {
    const el = doc === "statement" ? statementRef.current : contractRef.current;
    if (!el || pdfBusy) return;
    setPdfBusy(doc);
    setPdfNote("");
    try {
      // 휴대폰에서는 서류가 접혀 있으면 칸 너비를 잴 수 없다. 먼저 펼치고 화면에 그려진 뒤에 만든다.
      setOpenDoc((o) => ({ ...o, [doc]: true }));
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      const blob = await docToPdf(el);
      const result = await savePdf(blob, doc === "statement" ? "유기정기금_평가명세서.pdf" : "현금증여계약서.pdf");
      if (result !== "cancelled") setPdfNote("done");
    } catch {
      setPdfNote("failed");
    } finally {
      setPdfBusy(null);
    }
  };
  const copyUrl = async () => setCopied((await copyText(window.location.href)) ? "ok" : "fail");
  const docCls = (doc: "statement" | "contract") =>
    `${hideUnless(doc)} ${openDoc[doc] ? "" : printDoc === doc ? "max-md:hidden print:block!" : "max-md:hidden"}`;
  const docToggle = (doc: "statement" | "contract", name: string) => (
    <button type="button" onClick={() => setOpenDoc((o) => ({ ...o, [doc]: !o[doc] }))} aria-expanded={openDoc[doc]} className="no-print md:hidden w-full flex items-center justify-between gap-3 bg-white rounded-2xl border border-ui-border px-5 py-4 mb-3 text-left">
      <span className="text-[15px] font-bold text-text-primary">{name} 미리 보기</span>
      <span className="text-[13px] font-bold text-text-secondary shrink-0">{openDoc[doc] ? "접기" : "펼치기"}</span>
    </button>
  );

  const giverLabel = givers.find((g) => g.k === giver)?.l ?? "";
  const consultLines =
    n(monthly) > 0
      ? [
          `주는 사람: ${giverLabel} / 받는 사람: ${isMinor ? "미성년자" : "성년"}`,
          `매달 ${won(n(monthly))}원, ${years}년`,
          `평가액 ${won(r.appraised)}원, 예상 세액 ${won(r.taxDue)}원`,
        ]
      : [];

  return (
    <div className="min-h-screen bg-[#f6f2ea] relative">
      <PageHero compact image="/dawn/ko-3-sunrise.jpg" eyebrow="무료 세금 계산기" title="유기정기금 증여 계산기" desc="매달 같은 금액을 주기로 약속하면 앞으로 줄 돈을 연 3%로 할인해 평가합니다." />

      <section className="print-a4-root relative pt-6 md:pt-12 pb-32 px-4 md:px-6">
        <div className="max-w-[880px] w-full mx-auto relative z-10">
          <CalculatorShareBar
            title="유기정기금 증여 계산기"
            description="매달 같은 금액을 주기로 약속했을 때의 증여재산 평가액과 예상 증여세를 계산합니다."
            slug="annuity-gift"
          />

          {/* ── 입력 ── */}
          <div className="no-print bg-white rounded-2xl p-5 md:p-8 border border-ui-border mb-8">
            <h2 className="text-xl font-bold text-text-primary mb-7">증여 조건</h2>

            <div className="space-y-6 md:space-y-8">
              <div>
                <span className={labelCls}>주는 사람</span>
                <div className="grid grid-cols-3 gap-2.5">
                  {givers.map((g) => (
                    <button key={g.k} type="button" onClick={() => setGiver(g.k)} className={`py-3.5 px-2 rounded-xl border text-center transition-all ${giver === g.k ? "border-brand-blue bg-blue-50" : "border-ui-border bg-white"}`}>
                      <span className={`block text-[15px] font-bold ${giver === g.k ? "text-brand-blue" : "text-text-primary"}`}>{g.l}</span>
                      <span className="block text-[11px] md:text-[12px] text-text-secondary mt-0.5 tracking-tight">{g.sub}</span>
                    </button>
                  ))}
                </div>
                {giver === "relative" && (
                  <p className="text-[13px] text-text-secondary mt-2.5 leading-relaxed">4촌 이내의 혈족, 3촌 이내의 인척이 줄 때 공제는 10년 동안 1,000만원입니다. 삼촌·이모·고모가 조카에게 주는 경우가 여기에 들어갑니다.</p>
                )}
                {giver === "grandparent" && (
                  <p className="text-[13px] text-text-secondary mt-2.5 leading-relaxed">조부모가 손주에게 주면 세금이 나올 때 30%가 더해집니다. 공제는 부모가 준 것과 합쳐서 봅니다.</p>
                )}
              </div>

              <div>
                <span className={labelCls}>받는 사람</span>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { v: true, l: "미성년자", sub: "만 19세 미만" },
                    { v: false, l: "성년", sub: "만 19세 이상" },
                  ].map((o) => (
                    <button key={o.l} type="button" onClick={() => setIsMinor(o.v)} className={`py-3.5 px-2 rounded-xl border text-center transition-all ${isMinor === o.v ? "border-brand-blue bg-blue-50" : "border-ui-border bg-white"}`}>
                      <span className={`block text-[15px] font-bold ${isMinor === o.v ? "text-brand-blue" : "text-text-primary"}`}>{o.l}</span>
                      <span className="block text-[12px] text-text-secondary mt-0.5">{o.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelCls} htmlFor="monthly">매달 주는 금액</label>
                  <div className="relative">
                    <input id="monthly" type="text" inputMode="numeric" value={formatNumberInput(monthly)} onChange={(e) => setMonthly(parseNumberInput(e.target.value))} placeholder="0" className={`${inputCls} pr-12 text-right font-semibold text-xl`} />
                    <span className="absolute right-4 top-4 text-text-secondary font-bold">원</span>
                  </div>
                  {suggested > 0 && (
                    <button type="button" onClick={() => setMonthly(suggested)} className="mt-2.5 text-[13px] font-bold text-brand-blue underline underline-offset-2">
                      세금이 나오지 않는 가장 큰 금액 넣기: {won(suggested)}원
                    </button>
                  )}
                  {suggested > 0 && (
                    <p className="text-[13px] text-text-secondary mt-1.5 leading-relaxed">남은 공제에 과세표준 50만원 미만 규정까지 반영한 금액입니다. 10년 안에 다른 증여가 있으면 달라집니다.</p>
                  )}
                </div>
                <div>
                  <label className={labelCls} htmlFor="years">기간</label>
                  <div className="relative">
                    <select id="years" value={years} onChange={(e) => setYears(Number(e.target.value))} className={`${inputCls} appearance-none font-semibold text-xl text-right pr-12`}>
                      {Array.from({ length: 20 }, (_, i) => i + 1).map((y) => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                    <span className="absolute right-4 top-4 text-text-secondary font-bold pointer-events-none">년</span>
                  </div>
                  <p className="text-[13px] text-text-secondary mt-2.5">매달 1회씩 모두 {years * 12}회</p>
                </div>
                <div>
                  <label className={labelCls} htmlFor="prior">최근 10년 안에 이미 받은 증여</label>
                  <div className="relative">
                    <input id="prior" type="text" inputMode="numeric" value={formatNumberInput(prior)} onChange={(e) => setPrior(parseNumberInput(e.target.value))} placeholder="0" className={`${inputCls} pr-12 text-right font-semibold text-xl`} />
                    <span className="absolute right-4 top-4 text-text-secondary font-bold">원</span>
                  </div>
                  <p className="text-[13px] text-text-secondary mt-2.5 leading-relaxed">
                    {giver === "relative" ? "다른 친족에게서 받아 공제받은 금액을 적습니다." : "부모와 조부모에게서 받아 공제받은 금액을 모두 합쳐 적습니다."} 없으면 비워 둡니다.
                  </p>
                </div>
                <div>
                  <label className={labelCls} htmlFor="start">첫 이체일 (증여일)</label>
                  <YmdInput id="start" value={startYmd} onChange={setStartYmd} />
                  <p className="text-[13px] text-text-secondary mt-2.5">숫자만 치면 다음 칸으로 넘어갑니다. 넣으면 신고기한과 마지막 이체일이 나옵니다.</p>
                </div>
              </div>
            </div>
          </div>

          {/* ── 결과 ── */}
          <div className={`${hideUnless("result")} bg-white rounded-2xl border border-ui-border overflow-hidden mb-8`}>
            <div className="p-5 md:p-8">
              <div className="flex items-center justify-between gap-3 mb-6">
                <h2 className="text-xl font-bold text-text-primary">계산 결과</h2>
                <button type="button" onClick={() => print("result")} className="no-print hidden md:inline-flex px-4 py-2 rounded-lg border border-ui-border bg-white text-text-secondary text-[13px] font-bold hover:border-brand-blue hover:text-brand-blue transition-colors">인쇄 / PDF 저장</button>
              </div>

              <div className="rounded-2xl bg-brand-navy text-white p-6 md:p-7 mb-5">
                <p className="text-blue-200 text-sm font-bold mb-2">증여세 신고할 금액 (유기정기금 평가액)</p>
                <p className="flex items-baseline gap-1.5"><span className="text-[34px] md:text-[44px] font-semibold tracking-tight leading-none">{won(r.appraised)}</span><span className="text-lg font-bold text-blue-100">원</span></p>
                <p className="text-blue-100 text-[14px] mt-3">실제로 주는 돈 {won(r.totalPaid)}원에서 {won(r.discountAmount)}원이 줄어든 금액입니다.</p>
              </div>

              <dl className="divide-y divide-slate-100 text-[15px]">
                {[
                  ["실제로 주는 돈", `${won(n(monthly))}원 × ${years * 12}회 = ${won(r.totalPaid)}원`],
                  ["증여재산공제 한도", `${won(r.deductionLimit)}원`],
                  ["남은 공제", `${won(r.deductionLeft)}원`],
                  ["과세표준", `${won(r.taxBase)}원`],
                  ...(r.surcharge > 0 ? [["세대생략 할증", `${won(r.surcharge)}원`]] : []),
                  ...(r.filingCredit > 0 ? [["신고세액공제 (3%)", `- ${won(r.filingCredit)}원`]] : []),
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-3.5">
                    <dt className="text-text-secondary font-medium shrink-0">{k}</dt>
                    <dd className="text-text-primary font-semibold text-right">{v}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-4 py-4">
                  <dt className="text-text-primary font-bold" data-mresult-label>기한 안에 신고할 때 낼 세금</dt>
                  <dd className="text-brand-blue font-bold text-[20px] text-right" data-mresult-value>{won(r.taxDue)}원</dd>
                </div>
              </dl>

              {r.taxBase > 0 && r.belowMinimum && (
                <p className="mt-2 text-[14px] text-text-secondary leading-relaxed">공제를 {won(r.taxBase)}원 넘었지만 과세표준이 50만원 미만이라 증여세가 부과되지 않습니다.</p>
              )}
              {r.appraised === r.cap && r.discounted > r.cap && (
                <p className="mt-2 text-[14px] text-text-secondary leading-relaxed">평가액은 1년분 금액의 20배를 넘을 수 없어 {won(r.cap)}원으로 계산했습니다.</p>
              )}

              {start && deadline && last && (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    ["첫 이체일 (증여일)", ymd(start)],
                    ["신고기한", ymd(deadline.date)],
                    ["마지막 이체일", ymd(last)],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                      <p className="text-[13px] font-bold text-text-secondary mb-1">{k}</p>
                      <p className="text-[16px] font-bold text-text-primary">{v}</p>
                    </div>
                  ))}
                  <p className="md:col-span-3 text-[13px] text-text-secondary leading-relaxed">
                    신고기한은 증여일이 속하는 달의 말일부터 3개월입니다.{deadline.shifted ? " 말일이 쉬는 날이라 다음 평일로 적었습니다." : ""} 설·추석과 대체공휴일은 반영하지 않았으니 달력을 한 번 확인하세요.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ── 서류에 들어갈 내용 ── */}
          <div className="no-print bg-white rounded-2xl p-5 md:p-8 border border-ui-border mb-8">
            <h2 className="text-xl font-bold text-text-primary mb-2">서류 만들기</h2>
            <p className="text-[14px] text-text-secondary leading-relaxed mb-6">아래에 적으면 평가명세서와 증여계약서에 바로 들어갑니다. 적은 내용은 이 화면에서만 쓰이고 어디에도 저장되거나 전송되지 않습니다. 주민등록번호는 받지 않습니다. 입력하고 싶지 않은 칸은 비워 둔 채로 뽑아 손으로 적고 서명하셔도 됩니다.</p>
            <div className="space-y-8">
              <div>
                <h3 className="text-[15px] font-bold text-text-primary mb-3">주는 사람</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div><label className={labelCls} htmlFor="gn">이름</label><input id="gn" value={giverName} onChange={(e) => setGiverName(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls} htmlFor="gb">생년월일</label><YmdInput id="gb" value={giverBirth} onChange={setGiverBirth} /></div>
                  <div className="md:col-span-2"><label className={labelCls} htmlFor="ga">주소</label><input id="ga" value={giverAddr} onChange={(e) => setGiverAddr(e.target.value)} className={inputCls} /></div>
                </div>
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-text-primary mb-3">받는 사람</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div><label className={labelCls} htmlFor="rn">이름</label><input id="rn" value={receiverName} onChange={(e) => setReceiverName(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls} htmlFor="rb">생년월일</label><YmdInput id="rb" value={receiverBirth} onChange={setReceiverBirth} /></div>
                  <div className="md:col-span-2"><label className={labelCls} htmlFor="ra">주소</label><input id="ra" value={receiverAddr} onChange={(e) => setReceiverAddr(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls} htmlFor="rel">주는 사람과의 관계</label><input id="rel" value={relation} onChange={(e) => setRelation(e.target.value)} placeholder="예: 자, 손, 조카" className={inputCls} /></div>
                  <div><label className={labelCls} htmlFor="acc">받는 계좌</label><input id="acc" value={account} onChange={(e) => setAccount(e.target.value)} placeholder="예: ○○은행 000-000-000000" className={inputCls} /></div>
                </div>
              </div>
              {isMinor && (
                <div>
                  <h3 className="text-[15px] font-bold text-text-primary mb-3">받는 사람의 법정대리인</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div><label className={labelCls} htmlFor="an">이름</label><input id="an" value={agentName} onChange={(e) => setAgentName(e.target.value)} className={inputCls} /></div>
                    <div><label className={labelCls} htmlFor="ab">생년월일</label><YmdInput id="ab" value={agentBirth} onChange={setAgentBirth} /></div>
                    <div className="md:col-span-2"><label className={labelCls} htmlFor="aa">주소</label><input id="aa" value={agentAddr} onChange={(e) => setAgentAddr(e.target.value)} className={inputCls} /></div>
                  </div>
                </div>
              )}
              <p className="text-[13px] text-text-secondary leading-relaxed">생년월일과 주소는 이 화면에서 서류를 만드는 데만 쓰이고 저장되거나 전송되지 않습니다.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-7">
              <div>
                <button type="button" onClick={() => getPdf("statement")} disabled={pdfBusy !== null} className="w-full px-6 py-3.5 bg-brand-blue text-white rounded-xl text-[15px] font-bold hover:bg-blue-700 transition-colors disabled:opacity-60">{pdfBusy === "statement" ? "만드는 중..." : "평가명세서 PDF 받기"}</button>
                <button type="button" onClick={() => print("statement")} className="hidden md:block w-full mt-2 text-[13px] font-bold text-text-secondary hover:text-brand-blue underline underline-offset-2">평가명세서 인쇄하기</button>
              </div>
              <div>
                <button type="button" onClick={() => getPdf("contract")} disabled={pdfBusy !== null} className="w-full px-6 py-3.5 bg-white text-text-primary border-2 border-ui-border rounded-xl text-[15px] font-bold hover:border-brand-blue hover:text-brand-blue transition-colors disabled:opacity-60">{pdfBusy === "contract" ? "만드는 중..." : "증여계약서 PDF 받기"}</button>
                <button type="button" onClick={() => print("contract")} className="hidden md:block w-full mt-2 text-[13px] font-bold text-text-secondary hover:text-brand-blue underline underline-offset-2">증여계약서 인쇄하기</button>
              </div>
            </div>
            <p className="text-[13px] text-text-secondary mt-3 leading-relaxed">PDF는 이 화면 안에서 만들어지고, 적은 내용은 어디에도 전송되지 않습니다.</p>
            {pdfNote === "done" && (
              <p className="text-[14px] font-bold text-brand-blue mt-3" role="status">PDF를 만들었습니다. 저장 창이나 내려받은 파일을 확인해 주세요.</p>
            )}
            {pdfNote === "failed" && (
              <p className="text-[14px] font-bold text-red-600 mt-3" role="alert">이 브라우저에서는 PDF를 만들지 못했습니다. 크롬이나 사파리로 열어 다시 눌러 주세요.</p>
            )}
            {(inApp || pdfNote !== "") && (
              <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-4">
                <p className="text-[14px] text-text-primary leading-relaxed">
                  {inApp ? "지금은 앱 안에서 열린 화면입니다. " : ""}파일이 저장되지 않으면 크롬이나 사파리로 열어 주세요. 아래 버튼으로 주소를 복사해 붙여 넣으면 됩니다. 다시 열면 입력한 내용은 새로 적어야 합니다.
                </p>
                <button type="button" onClick={copyUrl} className="mt-3 px-4 py-2.5 rounded-lg border border-ui-border bg-white text-[14px] font-bold text-text-primary hover:border-brand-blue hover:text-brand-blue transition-colors">주소 복사</button>
                {copied === "ok" && <span className="ml-3 text-[13px] font-bold text-brand-blue" role="status">복사했습니다.</span>}
                {copied === "fail" && <span className="ml-3 text-[13px] font-bold text-red-600" role="alert">복사가 막혀 있습니다. 주소창의 주소를 길게 눌러 복사해 주세요.</span>}
              </div>
            )}
          </div>

          {/* ── 평가명세서 ── */}
          {docToggle("statement", "평가명세서")}
          <div className={`${docCls("statement")} print-a4-frame bg-white rounded-2xl border border-ui-border overflow-hidden mb-8`}>
            <div ref={statementRef} className="print-a4 p-6 md:p-10 text-[14px] text-slate-900 leading-relaxed" {...(years > 14 ? { "data-dense": true } : {})}>
              <h2 className="text-center text-[22px] font-bold tracking-wide mb-6">유기정기금 증여재산가액 평가명세서</h2>
              <table className="w-full border-collapse mb-5">
                <tbody>
                  <tr>
                    <th className="border border-slate-400 bg-slate-50 px-2 md:px-3 py-2 text-left w-[18%]">증여자</th>
                    <td className="border border-slate-400 px-2 md:px-3 py-2 w-[32%]">{giverName}</td>
                    <th className="border border-slate-400 bg-slate-50 px-2 md:px-3 py-2 text-left w-[18%]">수증자</th>
                    <td className="border border-slate-400 px-2 md:px-3 py-2">{receiverName}{relation ? ` (${relation})` : ""}</td>
                  </tr>
                  <tr>
                    <th className="border border-slate-400 bg-slate-50 px-2 md:px-3 py-2 text-left">증여자 생년월일</th>
                    <td className="border border-slate-400 px-2 md:px-3 py-2">{ymdText(giverBirth)}</td>
                    <th className="border border-slate-400 bg-slate-50 px-2 md:px-3 py-2 text-left">수증자 생년월일</th>
                    <td className="border border-slate-400 px-2 md:px-3 py-2">{ymdText(receiverBirth)}</td>
                  </tr>
                  <tr>
                    <th className="border border-slate-400 bg-slate-50 px-2 md:px-3 py-2 text-left">평가기준일</th>
                    <td className="border border-slate-400 px-2 md:px-3 py-2">{ymd(start)}</td>
                    <th className="border border-slate-400 bg-slate-50 px-2 md:px-3 py-2 text-left">마지막 지급일</th>
                    <td className="border border-slate-400 px-2 md:px-3 py-2">{ymd(last)}</td>
                  </tr>
                  <tr>
                    <th className="border border-slate-400 bg-slate-50 px-2 md:px-3 py-2 text-left">월 지급액</th>
                    <td className="border border-slate-400 px-2 md:px-3 py-2">{won(n(monthly))}원</td>
                    <th className="border border-slate-400 bg-slate-50 px-2 md:px-3 py-2 text-left">지급 횟수</th>
                    <td className="border border-slate-400 px-2 md:px-3 py-2">{years * 12}회 ({years}년)</td>
                  </tr>
                </tbody>
              </table>

              <div className="overflow-x-auto print:overflow-visible">
              <table className="w-full border-collapse mb-4 text-right text-[11px] md:text-[14px] tracking-tight md:tracking-normal print:text-[10pt] print:tracking-normal">
                <thead>
                  <tr className="bg-slate-50 text-center">
                    <th className="border border-slate-400 px-1 md:px-2 py-2">연차</th>
                    <th className="border border-slate-400 px-1 md:px-2 py-2">경과연수 (n)</th>
                    <th className="border border-slate-400 px-1 md:px-2 py-2">그 해에 받을 금액</th>
                    <th className="border border-slate-400 px-1 md:px-2 py-2">1 ÷ 1.03ⁿ</th>
                    <th className="border border-slate-400 px-1 md:px-2 py-2">평가액</th>
                  </tr>
                </thead>
                <tbody>
                  {r.rows.map((row) => (
                    <tr key={row.year}>
                      <td className="border border-slate-400 px-1 md:px-2 py-1.5 text-center">{row.year}년차</td>
                      <td className="border border-slate-400 px-1 md:px-2 py-1.5 text-center">{row.n}</td>
                      <td className="border border-slate-400 px-1 md:px-2 py-1.5">{won(row.principal)}</td>
                      <td className="border border-slate-400 px-1 md:px-2 py-1.5">{row.factor.toFixed(6)}</td>
                      <td className="border border-slate-400 px-1 md:px-2 py-1.5">{row.value.toLocaleString("ko-KR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="font-bold">
                    <td className="border border-slate-400 px-1 md:px-2 py-2 text-center" colSpan={2}>합계</td>
                    <td className="border border-slate-400 px-1 md:px-2 py-2">{won(r.totalPaid)}</td>
                    <td className="border border-slate-400 px-1 md:px-2 py-2"></td>
                    <td className="border border-slate-400 px-1 md:px-2 py-2">{won(r.discounted)}</td>
                  </tr>
                </tfoot>
              </table>
              </div>

              <table className="w-full border-collapse mb-5">
                <tbody>
                  <tr>
                    <th className="border border-slate-400 bg-slate-50 px-2 md:px-3 py-2 text-left w-[60%]">① 할인한 금액의 합계 (원 미만 버림)</th>
                    <td className="border border-slate-400 px-2 md:px-3 py-2 text-right">{won(r.discounted)}원</td>
                  </tr>
                  <tr>
                    <th className="border border-slate-400 bg-slate-50 px-2 md:px-3 py-2 text-left">② 한도: 1년분 정기금액의 20배</th>
                    <td className="border border-slate-400 px-2 md:px-3 py-2 text-right">{won(r.cap)}원</td>
                  </tr>
                  <tr>
                    <th className="border border-slate-400 bg-slate-50 px-2 md:px-3 py-2 text-left">③ 증여재산가액 (①과 ② 중 작은 금액)</th>
                    <td className="border border-slate-400 px-2 md:px-3 py-2 text-right font-bold">{won(r.appraised)}원</td>
                  </tr>
                </tbody>
              </table>

              <p className="text-[13px] text-slate-700">평가 근거: 상속세 및 증여세법 제65조 제1항, 같은 법 시행령 제62조 제1호, 같은 법 시행규칙 제19조의2 제3항(연 1,000분의 30). 평가기준일부터 12개월씩 묶어 1년차는 할인하지 않고, 2년차부터 경과연수만큼 할인하였습니다.</p>
            </div>
          </div>

          {/* ── 증여계약서 ── */}
          {docToggle("contract", "증여계약서")}
          <div className={`${docCls("contract")} print-a4-frame bg-white rounded-2xl border border-ui-border overflow-hidden mb-8`}>
            <div ref={contractRef} className="print-a4 p-6 md:p-10 text-[14px] text-slate-900 leading-relaxed" data-dense>
              <h2 className="text-center text-[24px] font-bold tracking-[0.3em] mb-7">현금증여계약서</h2>
              <p className="mb-4">증여자 {giverName || "________"}(이하 &quot;갑&quot;)과 수증자 {receiverName || "________"}(이하 &quot;을&quot;)은 아래와 같이 증여계약을 맺는다.</p>

              <h3 className="font-bold mb-1">제1조 (목적)</h3>
              <p className="mb-4">갑은 자신의 현금을 대가 없이 을에게 주기로 하고, 을은 이를 받기로 한다.</p>

              <h3 className="font-bold mb-1">제2조 (증여의 내용)</h3>
              <table className="w-full border-collapse mb-4">
                <tbody>
                  {[
                    ["증여 기간", `${ymd(start)}부터 ${ymd(last)}까지 (${years}년, ${years * 12}회)`],
                    ["지급 방법", `매월 ${start ? `${start.getDate()}일` : "__일"}에 을의 계좌로 이체`],
                    ["매월 지급액", `금 ${won(n(monthly))}원`],
                    ["지급 총액", `금 ${won(r.totalPaid)}원`],
                    ["받는 계좌", account || ""],
                    ["증여재산가액", `금 ${won(r.appraised)}원 (상속세 및 증여세법 시행령 제62조 제1호에 따른 평가액)`],
                  ].map(([k, v]) => (
                    <tr key={k}>
                      <th className="border border-slate-400 bg-slate-50 px-2 md:px-3 py-2 text-left w-[24%]">{k}</th>
                      <td className="border border-slate-400 px-2 md:px-3 py-2">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <h3 className="font-bold mb-1">제3조 (지급 의무)</h3>
              <p className="mb-4">갑은 제2조에서 정한 날에 정한 금액을 빠짐없이 지급한다. 지급일이 은행 휴무일이면 다음 영업일에 지급한다.</p>

              <h3 className="font-bold mb-1">제4조 (세금과 비용)</h3>
              <p className="mb-4">이 증여에 따른 증여세의 신고와 납부는 을이 한다. 갑은 이 증여와 관련하여 을에게 어떠한 대가도 청구하지 않는다.</p>

              <h3 className="font-bold mb-1">제5조 (변경)</h3>
              <p className="mb-4">이 계약의 내용을 바꾸려면 갑과 을이 서면으로 합의하여야 한다.</p>

              <p className="mb-6">이 계약을 증명하기 위하여 계약서 2통을 작성하고 갑과 을이 서명 또는 날인한 뒤 1통씩 보관한다.</p>

              <p className="text-center mb-7">{ymd(start)}</p>

              <table className="w-full border-collapse">
                <tbody>
                  {[
                    ["증여자 (갑)", giverName, ymdText(giverBirth), giverAddr],
                    ["수증자 (을)", receiverName, ymdText(receiverBirth), receiverAddr],
                  ].map(([role, name, birth, addr]) => (
                    <tr key={role}>
                      <th className="border border-slate-400 bg-slate-50 px-2 md:px-3 py-2 text-left w-[18%] align-top">{role}</th>
                      <td className="border border-slate-400 px-2 md:px-3 py-2">
                        <p className="mb-2">주소: {addr}</p>
                        <p className="mb-2">생년월일: {birth}</p>
                        <p>성명: {name} <span className="float-right">(서명 또는 인)</span></p>
                      </td>
                    </tr>
                  ))}
                  {isMinor && (
                    <tr>
                      <th className="border border-slate-400 bg-slate-50 px-2 md:px-3 py-2 text-left align-top">을의 법정대리인</th>
                      <td className="border border-slate-400 px-2 md:px-3 py-2">
                        <p className="mb-2">주소: {agentAddr}</p>
                        <p className="mb-2">생년월일: {ymdText(agentBirth)}</p>
                        <p>성명: {agentName} <span className="float-right">(서명 또는 인)</span></p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── 신고한 뒤 모아 둘 서류 ── */}
          <div className="no-print bg-white rounded-2xl p-5 md:p-8 border border-ui-border mb-8">
            <h2 className="text-xl font-bold text-text-primary mb-2">신고한 뒤 모아 둘 서류</h2>
            <p className="text-[14px] text-text-secondary leading-relaxed mb-4">법으로 정해진 목록은 아니지만, 약속한 대로 주었다는 것을 나중에 보여 줄 수 있도록 함께 보관해 두는 자료입니다.</p>
            <ul className="space-y-2 text-[15px] text-text-primary leading-relaxed pl-5 list-disc">
              <li>증여세 신고서와 접수증</li>
              <li>유기정기금 평가명세서</li>
              <li>현금증여계약서</li>
              <li>매달 이체한 내역 (주는 사람 계좌의 출금 내역, 받는 사람 계좌의 입금 내역)</li>
              <li>가족관계증명서</li>
            </ul>
          </div>

          {/* ── 참고 ── */}
          <div className="no-print bg-white rounded-2xl p-5 md:p-8 border border-ui-border mb-8">
            <h2 className="text-sm font-bold text-text-primary mb-3">알아두세요</h2>
            <ul className="space-y-2 text-[13px] text-text-secondary leading-relaxed pl-5 list-disc">
              <li>유기정기금은 처음에 기간과 금액을 정해 약속하고, 약속한 대로 실제로 이체할 때 인정받는 방식입니다. 약속과 다르게 넣거나 중간에 멈추면 달리 볼 수 있습니다.</li>
              <li>평가액은 상속세 및 증여세법 시행령 제62조 제1호와 시행규칙 제19조의2 제3항(연 3%)에 따라 계산했습니다. 첫 이체일부터 12개월씩 묶어 1년차는 할인하지 않았습니다.</li>
              <li>증여재산공제는 10년 동안 받은 것을 합쳐서 봅니다. 미성년 자녀 2,000만원, 성년 자녀 5,000만원, 4촌 이내 혈족과 3촌 이내 인척 1,000만원입니다. (같은 법 제53조)</li>
              <li>과세표준이 50만원 미만이면 증여세가 부과되지 않습니다. (같은 법 제55조 제2항)</li>
              <li>신고기한은 증여일이 속하는 달의 말일부터 3개월입니다. (같은 법 제68조)</li>
              <li>본 계산 결과는 참고용이며 실제 세액과 다를 수 있습니다. 세무회계 새벽은 본 계산기의 결과에 대해 법적 책임을 지지 않습니다.</li>
            </ul>
          </div>

          <CalculatorShareBar placement="bottom"
            title="유기정기금 증여 계산기"
            description="매달 같은 금액을 주기로 약속했을 때의 증여재산 평가액과 예상 증여세를 계산합니다."
            slug="annuity-gift"
          />
          <RelatedPosts k="annuity-gift" />

          <div className="no-print bg-white rounded-2xl p-5 md:p-8 border border-ui-border shadow-sm text-center">
            <p className="text-[15px] text-text-secondary mb-6">상속세, 증여세, 자금출처조사 관련 문의는 고유빈 세무사에게 말씀 주세요.</p>
            <div className="max-w-[280px] mx-auto">
              <ConsultButton source="유기정기금 증여 계산기" topic="증여세" lines={consultLines} className="block px-6 py-3.5 bg-brand-blue text-white rounded-xl text-[14px] font-bold hover:bg-blue-700 transition-colors text-center no-underline">상담 신청하기</ConsultButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
