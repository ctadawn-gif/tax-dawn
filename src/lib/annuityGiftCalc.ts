/**
 * 유기정기금 평가 (매달 같은 금액을 일정 기간 주기로 약속한 증여)
 *
 * 근거
 * - 상속세 및 증여세법 시행령 제62조 제1호: 잔존기간에 각 연도에 받을 정기금액을
 *   [각 연도에 받을 정기금액 / (1 + 이자율)^n] 으로 계산한 금액의 합계액.
 *   n = 평가기준일부터의 경과연수. 1년분 정기금액의 20배를 넘을 수 없다.
 * - 같은 법 시행규칙 제19조의2 제3항: 이자율 연 1,000분의 30.
 * - 같은 법 제53조(증여재산공제), 제55조 제2항(과세표준 50만원 미만), 제56조(세율),
 *   제57조(세대생략 할증), 제68조(신고기한), 제69조 제2항(신고세액공제 3%).
 *
 * 계산 방식
 * - 첫 이체일(평가기준일)부터 12개월씩 묶어 1년차는 할인하지 않고(n=0),
 *   2년차부터 1.03의 n제곱으로 나눈다.
 * - 합계에서 원 미만은 버린다.
 */

export const ANNUITY_RATE = 0.03;

export type Giver = "parent" | "grandparent" | "relative";

export interface AnnuityInput {
  monthly: number; // 월 금액(원)
  years: number; // 기간(년)
  giver: Giver;
  isMinor: boolean; // 받는 사람이 미성년자인지
  priorGifts: number; // 최근 10년 안에 같은 공제 그룹에서 이미 공제받은 금액(원)
}

export interface AnnuityYearRow {
  year: number; // 1년차부터
  n: number; // 경과연수
  months: number;
  principal: number; // 그 해에 받을 금액
  factor: number; // 1/(1.03)^n
  value: number; // 할인한 금액(원 미만 포함)
}

export interface AnnuityResult {
  rows: AnnuityYearRow[];
  totalPaid: number;
  discounted: number; // 할인 합계(원 미만 버림)
  cap: number; // 1년분의 20배
  appraised: number; // 평가액 = min(discounted, cap)
  discountAmount: number;
  deductionLimit: number;
  deductionLeft: number;
  taxBase: number;
  belowMinimum: boolean; // 과세표준 50만원 미만
  baseTax: number; // 산출세액
  surcharge: number; // 세대생략 할증
  filingCredit: number; // 신고세액공제
  taxDue: number;
}

export function deductionLimitOf(giver: Giver, isMinor: boolean): number {
  if (giver === "relative") return 10_000_000;
  return isMinor ? 20_000_000 : 50_000_000;
}

function progressiveTax(base: number): number {
  if (base <= 0) return 0;
  if (base <= 100_000_000) return base * 0.1;
  if (base <= 500_000_000) return base * 0.2 - 10_000_000;
  if (base <= 1_000_000_000) return base * 0.3 - 60_000_000;
  if (base <= 3_000_000_000) return base * 0.4 - 160_000_000;
  return base * 0.5 - 460_000_000;
}

export function calculateAnnuityGift(input: AnnuityInput): AnnuityResult {
  const monthly = Math.max(0, Math.floor(input.monthly || 0));
  const years = Math.min(50, Math.max(1, Math.floor(input.years || 1)));

  const rows: AnnuityYearRow[] = [];
  let sum = 0;
  for (let n = 0; n < years; n++) {
    const principal = monthly * 12;
    const factor = 1 / Math.pow(1 + ANNUITY_RATE, n);
    const value = principal * factor;
    sum += value;
    rows.push({ year: n + 1, n, months: 12, principal, factor, value });
  }

  const totalPaid = monthly * 12 * years;
  const discounted = Math.floor(sum + 1e-6);
  const cap = monthly * 12 * 20;
  const appraised = Math.min(discounted, cap);

  const deductionLimit = deductionLimitOf(input.giver, input.isMinor);
  const deductionLeft = Math.max(0, deductionLimit - Math.max(0, input.priorGifts || 0));
  const taxBase = Math.max(0, appraised - deductionLeft);
  const belowMinimum = taxBase < 500_000;

  const baseTax = belowMinimum ? 0 : Math.floor(progressiveTax(taxBase));
  // 세대생략 할증: 조부모가 손주에게 줄 때 30%
  // (받는 사람이 미성년자이고 증여재산가액이 20억원을 넘으면 40%)
  const surchargeRate =
    input.giver === "grandparent" ? (input.isMinor && appraised > 2_000_000_000 ? 0.4 : 0.3) : 0;
  const surcharge = Math.floor(baseTax * surchargeRate);
  const filingCredit = Math.floor((baseTax + surcharge) * 0.03);
  const taxDue = baseTax + surcharge - filingCredit;

  return {
    rows,
    totalPaid,
    discounted,
    cap,
    appraised,
    discountAmount: totalPaid - appraised,
    deductionLimit,
    deductionLeft,
    taxBase,
    belowMinimum,
    baseTax,
    surcharge,
    filingCredit,
    taxDue,
  };
}

/** 평가액이 목표 금액을 넘지 않는 가장 큰 월 금액 (1,000원 단위) */
export function maxMonthlyWithin(target: number, years: number): number {
  if (target <= 0) return 0;
  let lo = 0;
  let hi = Math.ceil(target / 12 / 1000) + 1;
  const appraisedOf = (m: number) =>
    calculateAnnuityGift({ monthly: m * 1000, years, giver: "parent", isMinor: true, priorGifts: 0 }).appraised;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (appraisedOf(mid) <= target) lo = mid;
    else hi = mid - 1;
  }
  return lo * 1000;
}

/** "YYYY-MM-DD" → Date (현지 시각 기준). 형식이 아니면 null */
export function parseDate(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

/** 첫 이체일에서 k개월 뒤 같은 날 (그 달에 그 날이 없으면 말일) */
export function addMonths(d: Date, k: number): Date {
  const y = d.getFullYear();
  const m = d.getMonth() + k;
  const last = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(d.getDate(), last));
}

/**
 * 신고기한: 증여일이 속하는 달의 말일부터 3개월.
 * 토요일·일요일과 날짜가 고정된 1월 1일, 3월 1일, 5월 1일이면 다음 날로 옮긴다.
 * 설·추석·대체공휴일·임시공휴일은 반영하지 않는다.
 */
export function filingDeadline(giftDate: Date): { date: Date; shifted: boolean } {
  let d = new Date(giftDate.getFullYear(), giftDate.getMonth() + 4, 0);
  let shifted = false;
  const off = (x: Date) => {
    const day = x.getDay();
    const md = (x.getMonth() + 1) * 100 + x.getDate();
    return day === 0 || day === 6 || md === 101 || md === 301 || md === 501;
  };
  while (off(d)) {
    d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    shifted = true;
  }
  return { date: d, shifted };
}
