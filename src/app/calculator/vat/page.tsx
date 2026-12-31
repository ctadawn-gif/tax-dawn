"use client";

import { useState, useMemo } from "react";
import PageHero from "@/components/PageHero";
import Link from "next/link";
import ConsultButton from "@/components/ConsultButton";
import { manKo } from "@/lib/calcSummary";
import {
  calculateVat,
  SIMPLIFIED_INDUSTRY_LABELS,
  type TaxpayerType,
  type SimplifiedIndustry,
} from "@/lib/vatCalc";
import PrintButton, { PrintHeader } from "@/components/PrintButton";
import CalculatorShareBar from "@/components/CalculatorShareBar";
import { formatNumberInput, parseNumberInput } from "@/lib/formatInput";
import RelatedPosts from "@/components/blog/RelatedPosts";
import CalcNotice from "@/components/CalcNotice";

const fmt = (v: number) => Math.round(v).toLocaleString("ko-KR");
const fmtW = (v: number) => Math.round(v * 10000).toLocaleString("ko-KR");

const simplifiedIndustries: { k: SimplifiedIndustry; l: string; rate: string }[] = [
  { k: "retail", l: "소매업", rate: "15%" },
  { k: "restaurant", l: "음식점업", rate: "15%" },
  { k: "lodging", l: "숙박업", rate: "25%" },
  { k: "manufacturing", l: "제조업·농림어업", rate: "20%" },
  { k: "construction", l: "건설·운수·정보통신", rate: "30%" },
  { k: "realestate", l: "부동산임대업", rate: "40%" },
  { k: "service", l: "기타 서비스업", rate: "30%" },
  { k: "finance", l: "금융·보험·전문서비스", rate: "40%" },
];

export default function VatCalculator() {
  const [taxpayerType, setTaxpayerType] = useState<TaxpayerType>("general");

  // 일반과세자
  const [sales, setSales] = useState<number | string>("");
  const [cardSales, setCardSales] = useState<number | string>("");
  const [purchase, setPurchase] = useState<number | string>("");
  const [cardPurchase, setCardPurchase] = useState<number | string>("");
  const [isIndividual, setIsIndividual] = useState(true);

  // 간이과세자
  const [sIndustry, setSIndustry] = useState<SimplifiedIndustry>("retail");
  const [sSales, setSSales] = useState<number | string>("");
  const [sPurchase, setSPurchase] = useState<number | string>("");
  const [sCardSales, setSCardSales] = useState<number | string>("");
  const [sMonths, setSMonths] = useState(12);

  const n = (v: number | string) => (v === "" ? 0 : Number(v));

  const result = useMemo(() => calculateVat({
    taxpayerType,
    salesAmount: n(sales),
    cardSalesAmount: n(cardSales),
    purchaseAmount: n(purchase),
    cardPurchaseAmount: n(cardPurchase),
    isIndividual,
    simplifiedIndustry: sIndustry,
    simplifiedSales: n(sSales),
    simplifiedPurchase: n(sPurchase),
    simplifiedCardSales: n(sCardSales),
    simplifiedMonths: sMonths,
  }), [taxpayerType, sales, cardSales, purchase, cardPurchase, isIndividual, sIndustry, sSales, sPurchase, sCardSales, sMonths]);

  // 상담 신청 시 함께 보낼 계산 요약
  const vatSales = taxpayerType === "general" ? n(sales) : n(sSales);
  const consultLines = vatSales > 0 ? [
    `과세 유형: ${taxpayerType === "general" ? "일반과세자" : `간이과세자 (${simplifiedIndustries.find((i) => i.k === sIndustry)?.l})`}`,
    `매출: ${manKo(vatSales)}`,
    `${taxpayerType === "general" && result.vatPayable < 0 ? "예상 환급세액" : "예상 납부세액"}: ${manKo(Math.abs(taxpayerType === "general" ? result.vatPayable : result.simplifiedPayable))}${taxpayerType === "simplified" && result.isExempt ? " (납부의무 면제)" : ""}`,
  ] : [];

  return (
    <div className="min-h-screen bg-[#f6f2ea] relative">
      <PageHero compact image="/dawn/ko-2-dawn.jpg" eyebrow="무료 세금 계산기" title="부가가치세 계산기" desc="일반과세자·간이과세자 부가세 납부세액을 간편하게 확인하세요" />




      <section className="relative pt-6 md:pt-12 pb-32 px-4 md:px-6 overflow-hidden">
        <div className="max-w-[1000px] w-full mx-auto relative z-10">

          <CalculatorShareBar
            title="부가가치세 계산기"
            description="일반·간이과세자 모두 지원. 매출·매입만 넣으면 납부세액과 신용카드 공제까지 자동 계산."
            slug="vat"
          />

          <CalcNotice className="no-print max-w-[800px] mx-auto mb-8" title="입력하기 전에 확인하세요">
            <p>일반과세자의 매출액과 매입액은 부가세를 뺀 금액(공급가액)으로 넣습니다. 부가세가 포함된 금액을 그대로 넣으면 세액이 실제보다 크게 나옵니다.</p>
            <p>간이과세자는 반대로 부가세를 포함한 금액(공급대가)으로 넣습니다.</p>
            <p>의제매입세액공제, 예정고지로 이미 낸 세액, 가산세는 계산에 들어 있지 않습니다.</p>
          </CalcNotice>

          {/* 탭 */}
          <div className="no-print flex justify-center mb-10">
            <div className="inline-flex bg-ui-surface p-1.5 rounded-2xl border border-ui-border shadow-sm">
              {(["general", "simplified"] as TaxpayerType[]).map((t) => (
                <button key={t} onClick={() => setTaxpayerType(t)} className={`px-10 py-3 rounded-xl text-[16px] font-bold transition-all ${taxpayerType === t ? "bg-white text-text-primary shadow-[0_1px_3px_rgba(0,0,0,0.1)]" : "text-text-secondary"}`}>
                  {t === "general" ? "일반과세자" : "간이과세자"}
                </button>
              ))}
            </div>
          </div>

          {/* ========== 일반과세자 ========== */}
          {taxpayerType === "general" && (
            <>
              <div className="no-print bg-white rounded-2xl p-5 md:p-8 border border-ui-border mb-12">
                <div className="flex items-center gap-3 mb-8">
                  <h3 className="text-xl font-bold text-text-primary">매출/매입 정보 입력</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                  {/* 매출 */}
                  <div className="space-y-6">
                    <h4 className="text-[16px] font-semibold text-brand-blue flex items-center gap-2 mb-4">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                      매출 내역
                    </h4>
                    <div>
                      <label className="block text-[14px] font-bold text-text-secondary mb-2">과세 매출액 <span className="text-xs font-normal text-slate-400">(공급가액, 부가세를 뺀 금액)</span></label>
                      <div className="relative">
                        <input type="text" inputMode="numeric" value={formatNumberInput(sales)} onChange={(e) => setSales(parseNumberInput(e.target.value))} placeholder="0" className="w-full pl-4 pr-16 py-4 bg-ui-surface border border-ui-border rounded-xl focus:bg-white focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all text-right font-semibold text-text-primary text-xl" />
                        <span className="absolute right-4 top-4 text-text-secondary text-base font-bold mt-0.5">만원</span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[14px] font-bold text-text-secondary mb-2">그 중 신용카드/현금영수증 매출액</label>
                      <div className="relative">
                        <input type="text" inputMode="numeric" value={formatNumberInput(cardSales)} onChange={(e) => setCardSales(parseNumberInput(e.target.value))} placeholder="0" className="w-full pl-4 pr-16 py-4 bg-ui-surface border border-ui-border rounded-xl focus:bg-white focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all text-right font-semibold text-text-primary text-xl" />
                        <span className="absolute right-4 top-4 text-text-secondary text-base font-bold mt-0.5">만원</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-2 ml-1">* 발행세액공제 계산용입니다. 이 칸만 부가세를 포함한 금액(공급대가)으로 넣습니다.</p>
                    </div>
                    <div className="w-full h-px bg-slate-100 my-4" />
                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex flex-col">
                        <span className="text-[15px] font-bold text-text-primary">개인사업자 여부</span>
                        <span className="text-[12px] text-text-secondary">신용카드 매출전표 발행세액공제 (1.3%) 적용</span>
                      </div>
                      <button onClick={() => setIsIndividual(!isIndividual)} className={`relative inline-block w-11 h-6 rounded-full before:absolute before:-inset-3 cursor-pointer transition-colors duration-200 ${isIndividual ? "bg-brand-blue" : "bg-slate-300"}`}>
                        <div className={`absolute w-5 h-5 rounded-full bg-white top-[2px] shadow transition-all duration-200 ${isIndividual ? "left-[22px]" : "left-[2px]"}`} />
                      </button>
                    </label>
                  </div>

                  {/* 매입 */}
                  <div className="space-y-6">
                    <h4 className="text-[16px] font-semibold text-slate-600 flex items-center gap-2 mb-4">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" /></svg>
                      매입 내역
                    </h4>
                    <div>
                      <label className="block text-[14px] font-bold text-text-secondary mb-2">매입액 - 세금계산서 수취분 (공급가액)</label>
                      <div className="relative">
                        <input type="text" inputMode="numeric" value={formatNumberInput(purchase)} onChange={(e) => setPurchase(parseNumberInput(e.target.value))} placeholder="0" className="w-full pl-4 pr-16 py-4 bg-ui-surface border border-ui-border rounded-xl focus:bg-white focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all text-right font-semibold text-text-primary text-xl" />
                        <span className="absolute right-4 top-4 text-text-secondary text-base font-bold mt-0.5">만원</span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[14px] font-bold text-text-secondary mb-2">매입액 - 신용카드/현금영수증 수취분</label>
                      <div className="relative">
                        <input type="text" inputMode="numeric" value={formatNumberInput(cardPurchase)} onChange={(e) => setCardPurchase(parseNumberInput(e.target.value))} placeholder="0" className="w-full pl-4 pr-16 py-4 bg-ui-surface border border-ui-border rounded-xl focus:bg-white focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all text-right font-semibold text-text-primary text-xl" />
                        <span className="absolute right-4 top-4 text-text-secondary text-base font-bold mt-0.5">만원</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-2 ml-1">* 공제 대상에 한함 (공급가액 기준 입력)</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 일반 결과 */}
              <div className="print-area bg-white rounded-2xl border border-ui-border overflow-hidden relative">
                <PrintHeader title="부가가치세 (일반과세자) 계산 결과" />
                <div className="mx-6 md:mx-8 mt-5 mb-3 flex items-center justify-between gap-3">
                  <h4 className="text-base md:text-lg font-bold text-text-primary">계산 결과</h4>
                  <PrintButton />
                </div>
                <div className="mx-6 md:mx-8 mt-2 mb-0 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2 text-[12px] text-amber-700 leading-relaxed"><svg className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg><span>본 계산 결과는 참고용이며, 실제 세액과 다를 수 있습니다. 세무회계 새벽은 본 계산기의 결과에 대해 법적 책임을 지지 않습니다.</span></div>
                <div className="p-6 md:p-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-sm font-bold text-text-secondary">매출세액</span>
                        <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">10%</span>
                      </div>
                      <div className="flex items-baseline gap-1.5 text-text-primary">
                        <span className="text-2xl font-semibold tracking-tight">{fmtW(result.salesTax)}</span>
                        <span className="text-sm font-bold">원</span>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-sm font-bold text-text-secondary">매입세액 합계</span>
                      </div>
                      <div className="flex items-baseline gap-1.5 text-slate-600">
                        <span className="text-2xl font-semibold tracking-tight">- {fmtW(result.totalPurchaseTax)}</span>
                        <span className="text-sm font-bold">원</span>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-sm font-bold text-text-secondary">경감·공제세액</span>
                        {result.cardSalesCredit > 0 && <span className="text-[11px] font-bold text-brand-blue bg-blue-50 border border-blue-100 px-2 py-0.5 rounded">카드 1.3%</span>}
                      </div>
                      <div className="flex items-baseline gap-1.5 text-brand-blue">
                        <span className="text-2xl font-semibold tracking-tight">- {fmtW(result.totalCredit)}</span>
                        <span className="text-sm font-bold">원</span>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-brand-navy to-[#0f172a] rounded-2xl p-6 text-white relative overflow-hidden flex flex-col justify-between">
                      <div className="relative z-10 mb-2"><span className="text-blue-200 text-sm font-bold" data-mresult-label>{result.vatPayable < 0 ? "환급받을 세액" : "최종 납부세액"}</span></div>
                      <div data-mresult-value className="flex items-baseline gap-1.5 relative z-10">
                        <span className="text-3xl lg:text-4xl font-semibold tracking-tight">{fmtW(Math.abs(result.vatPayable))}</span>
                        <span className="text-base text-blue-100 font-bold">원</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ========== 간이과세자 ========== */}
          {taxpayerType === "simplified" && (
            <>
              <div className="no-print bg-white rounded-2xl p-5 md:p-8 border border-ui-border mb-12">
                <div className="flex items-center gap-3 mb-8">
                  <h3 className="text-xl font-bold text-text-primary">업종 및 매출/매입 정보</h3>
                </div>

                <div className="space-y-10 max-w-[800px] mx-auto w-full">
                  <div>
                    <label className="block text-[15px] font-bold text-text-primary mb-4">업종 선택 <span className="text-text-secondary text-sm font-normal ml-2">(부가가치율)</span></label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {simplifiedIndustries.map((ind) => (
                        <button key={ind.k} onClick={() => setSIndustry(ind.k)} className={`flex flex-col items-center justify-center text-center py-4 px-2 rounded-xl border transition-all shadow-sm min-h-[72px] ${sIndustry === ind.k ? "border-brand-blue bg-blue-50" : "border-ui-border bg-white"}`}>
                          <span className={`text-[14px] font-bold mb-1 ${sIndustry === ind.k ? "text-brand-blue" : "text-text-secondary"}`}>{ind.l}</span>
                          <span className={`text-[12px] font-medium ${sIndustry === ind.k ? "text-blue-500" : "text-slate-400"}`}>{ind.rate}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="w-full h-px bg-slate-100" />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <label className="block text-[14px] font-bold text-text-secondary mb-2">해당 과세기간 매출액 <span className="text-xs font-normal text-slate-400">(공급대가)</span></label>
                      <div className="relative">
                        <input type="text" inputMode="numeric" value={formatNumberInput(sSales)} onChange={(e) => setSSales(parseNumberInput(e.target.value))} placeholder="0" className="w-full pl-4 pr-16 py-4 bg-ui-surface border border-ui-border rounded-xl focus:bg-white focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all text-right font-semibold text-text-primary text-xl" />
                        <span className="absolute right-4 top-4 text-text-secondary text-base font-bold mt-0.5">만원</span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[14px] font-bold text-text-secondary mb-2">매입액 - 세금계산서 등 수취분 <span className="text-xs font-normal text-slate-400">(공급대가, 부가세 포함)</span></label>
                      <div className="relative">
                        <input type="text" inputMode="numeric" value={formatNumberInput(sPurchase)} onChange={(e) => setSPurchase(parseNumberInput(e.target.value))} placeholder="0" className="w-full pl-4 pr-16 py-4 bg-ui-surface border border-ui-border rounded-xl focus:bg-white focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all text-right font-semibold text-text-primary text-xl" />
                        <span className="absolute right-4 top-4 text-text-secondary text-base font-bold mt-0.5">만원</span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[14px] font-bold text-text-secondary mb-2">그 중 신용카드/현금영수증 매출액</label>
                      <div className="relative">
                        <input type="text" inputMode="numeric" value={formatNumberInput(sCardSales)} onChange={(e) => setSCardSales(parseNumberInput(e.target.value))} placeholder="0" className="w-full pl-4 pr-16 py-4 bg-ui-surface border border-ui-border rounded-xl focus:bg-white focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all text-right font-semibold text-text-primary text-xl" />
                        <span className="absolute right-4 top-4 text-text-secondary text-base font-bold mt-0.5">만원</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-2 ml-1">* 신용카드 발행세액공제 1.3% 적용 (연간 1,000만원 한도)</p>
                    </div>
                    <div>
                      <label className="block text-[14px] font-bold text-text-secondary mb-2">해당 과세기간 사업 개월 수 <span className="text-xs font-normal text-slate-400">(납부면제 월할 계산용)</span></label>
                      <div className="flex items-center gap-3">
                        <button onClick={() => setSMonths(Math.max(1, sMonths - 1))} className="w-10 h-10 md:w-8 md:h-8 rounded-lg bg-white border border-ui-border flex items-center justify-center text-text-secondary hover:text-brand-blue hover:border-brand-blue transition-colors shadow-sm">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12" /></svg>
                        </button>
                        <span className="font-bold text-text-primary w-6 text-center text-lg">{sMonths}</span>
                        <button onClick={() => setSMonths(Math.min(12, sMonths + 1))} className="w-10 h-10 md:w-8 md:h-8 rounded-lg bg-white border border-ui-border flex items-center justify-center text-text-secondary hover:text-brand-blue hover:border-brand-blue transition-colors shadow-sm">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                        </button>
                        <span className="text-[13px] text-text-secondary">개월</span>
                      </div>
                      {n(sSales) > 0 && sMonths < 12 && (
                        <p className="text-xs text-brand-blue mt-2 ml-1">환산 연매출: {fmt(result.annualizedSales)}만원</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 간이 결과 */}
              <div className="print-area bg-white rounded-2xl border border-ui-border overflow-hidden relative">
                <PrintHeader title="부가가치세 (간이과세자) 계산 결과" />
                <div className="mx-6 md:mx-8 mt-5 mb-3 flex items-center justify-between gap-3">
                  <h4 className="text-base md:text-lg font-bold text-text-primary">계산 결과</h4>
                  <PrintButton />
                </div>
                <div className="mx-6 md:mx-8 mt-2 mb-0 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2 text-[12px] text-amber-700 leading-relaxed"><svg className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg><span>본 계산 결과는 참고용이며, 실제 세액과 다를 수 있습니다. 세무회계 새벽은 본 계산기의 결과에 대해 법적 책임을 지지 않습니다.</span></div>
                <div className="p-6 md:p-8">
                  {result.isExempt && n(sSales) > 0 && (
                    <div className="bg-blue-50 border border-brand-blue/30 rounded-xl p-4 mb-6 flex items-center justify-center gap-3 shadow-sm">
                      <div className="w-8 h-8 rounded-full bg-brand-blue text-white flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                      </div>
                      <div className="text-center md:text-left">
                        <p className="text-brand-blue font-semibold text-[16px]">연 매출 4,800만원 미만 — 납부면제 대상입니다.</p>
                        <p className="text-[13px] text-blue-600/80 font-medium mt-0.5">부가가치세 납부의무가 면제됩니다. (단, 신고의무는 있습니다)</p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className={`bg-slate-50 rounded-2xl p-6 border border-slate-200 shadow-sm ${result.isExempt ? "opacity-60" : ""}`}>
                      <div className="flex justify-between items-start mb-4"><span className="text-sm font-bold text-text-secondary">납부세액 (차감전)</span></div>
                      <div className={`flex items-baseline gap-1.5 text-text-primary ${result.isExempt ? "line-through text-slate-500" : ""}`}>
                        <span className="text-2xl font-semibold tracking-tight">{fmtW(result.simplifiedSalesTax)}</span>
                        <span className="text-sm font-bold">원</span>
                      </div>
                    </div>

                    <div className={`bg-slate-50 rounded-2xl p-6 border border-slate-200 shadow-sm ${result.isExempt ? "opacity-60" : ""}`}>
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-sm font-bold text-text-secondary">매입세액공제</span>
                        <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">0.5%</span>
                      </div>
                      <div className={`flex items-baseline gap-1.5 text-slate-600 ${result.isExempt ? "line-through text-slate-500" : ""}`}>
                        <span className="text-2xl font-semibold tracking-tight">- {fmtW(result.simplifiedPurchaseCredit)}</span>
                        <span className="text-sm font-bold">원</span>
                      </div>
                    </div>

                    <div className={`bg-slate-50 rounded-2xl p-6 border border-slate-200 shadow-sm ${result.isExempt ? "opacity-60" : ""}`}>
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-sm font-bold text-text-secondary">카드 발행세액공제</span>
                        <span className="text-xs font-bold text-brand-blue bg-blue-50 border border-blue-100 px-2 py-0.5 rounded">1.3%</span>
                      </div>
                      <div className={`flex items-baseline gap-1.5 text-brand-blue ${result.isExempt ? "line-through text-slate-500" : ""}`}>
                        <span className="text-2xl font-semibold tracking-tight">- {fmtW(result.simplifiedCardCredit)}</span>
                        <span className="text-sm font-bold">원</span>
                      </div>
                    </div>

                    <div className={`rounded-2xl p-6 text-white relative overflow-hidden flex flex-col justify-between ${result.isExempt ? "bg-gradient-to-br from-brand-blue to-blue-700" : "bg-gradient-to-br from-brand-navy to-[#0f172a]"} lg:col-span-1`}>
                      <div className="relative z-10 mb-2"><span className="text-blue-200 text-sm font-bold" data-mresult-label>최종 납부세액</span></div>
                      <div data-mresult-value className="flex items-baseline gap-1.5 relative z-10">
                        <span className="text-3xl lg:text-4xl font-semibold tracking-tight">{fmtW(result.simplifiedPayable)}</span>
                        <span className="text-base text-blue-100 font-bold">원</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* 참고사항 */}
          <div className="bg-slate-50 rounded-xl p-6 border border-ui-border mt-10 mb-8">
            <h5 className="text-sm font-bold text-text-primary mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>
              알아두세요 (참고사항)
            </h5>
            <ul className="space-y-2 text-[13px] text-text-secondary leading-relaxed pl-5 list-disc">
              <li>본 계산기는 입력된 정보를 바탕으로 산출된 <strong className="text-text-primary">개략적인 예상 세액</strong>이며, 실제 납부 금액과 차이가 발생할 수 있습니다.</li>
              <li><strong className="text-text-primary font-bold">신용카드 발행세액공제:</strong> 일반과세자·간이과세자 모두 신용카드/현금영수증 매출전표 발행금액의 1.3%가 공제됩니다. 연간 1,000만원 한도이며, 공제액이 납부할 세액보다 크면 넘는 부분은 공제되지 않습니다. 일반과세자는 주로 소비자를 상대하는 업종(소매·음식·숙박 등)의 개인사업자가 대상입니다. 법인사업자 및 직전연도 공급가액 10억원 초과 개인사업자는 제외됩니다. (부가가치세법 제46조)</li>
              <li><strong className="text-text-primary font-bold">간이과세자 기준:</strong> 직전 연도 공급대가 합계액이 1억 400만원 미만인 개인사업자입니다.</li>
              <li><strong className="text-text-primary font-bold">납부의무 면제:</strong> 해당 과세기간의 공급대가를 사업 영위 개월 수로 환산한 연매출이 4,800만원 미만인 경우 납부의무가 면제됩니다. (신고의무는 있음)</li>
              <li><strong className="text-text-primary font-bold">간이과세자 업종별 부가가치율:</strong> 소매업·음식점업 15%, 제조업 등 20%, 숙박업 25%, 건설·운수·정보통신·그 밖의 서비스업 30%, 금융·전문서비스·부동산임대업 40%입니다.</li>
              <li>의제매입세액공제, 대손세액공제, 전자신고세액공제, 예정고지·예정부과로 이미 낸 세액은 본 계산기에 반영되어 있지 않습니다.</li>
              <li>정확한 세액 산출 및 신고는 반드시 기한 내에 세무 전문가와 상담하시기 바랍니다.</li>
            </ul>
          </div>

          <CalculatorShareBar placement="bottom"
            title="부가가치세 계산기"
            description="일반·간이과세자 모두 지원. 매출·매입만 넣으면 납부세액과 신용카드 공제까지 자동 계산."
            slug="vat"
          />
          <RelatedPosts k="vat" />

          {/* CTA */}
          <div className="bg-white rounded-2xl p-5 md:p-8 border border-ui-border shadow-sm text-center">
            <p className="text-[15px] text-text-secondary mb-6">부가세 신고·기장대리가 필요하시면 편하게 연락주세요.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-[480px] mx-auto">
              <ConsultButton source="부가가치세 계산기" topic="부가가치세" lines={consultLines} className="flex-1 px-6 py-3.5 bg-brand-blue text-white rounded-xl text-[14px] font-bold hover:bg-blue-700 transition-colors text-center no-underline">상담 신청하기</ConsultButton>
              <a href="https://blog.naver.com/tax_dawn" target="_blank" rel="noopener noreferrer" className="flex-1 px-6 py-3.5 bg-white text-text-primary border-2 border-ui-border rounded-xl text-[14px] font-bold hover:border-brand-blue hover:text-brand-blue transition-colors text-center">블로그에서 사례 보기</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
