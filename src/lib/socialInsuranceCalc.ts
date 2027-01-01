// 4대보험료 계산 로직
// 2027년 기준 요율 (law.go.kr 조문·고시 확인 2027-01-01)
import { calcMonthlyIncomeTaxFromTable } from "./incomeTaxTable";

// === 국민연금 ===
// 국민연금법 부칙(법률 제20903호) 제4조: 2027년 사업장가입자 기여금·부담금 각 1만분의 500
const NPS_RATE = 0.1;
// 기준소득월액 상·하한 (2026.7.1~2027.6.30, 보건복지부 고시 — A값 변동률 3.4% 반영)
const NPS_MIN = 410000;
const NPS_MAX = 6590000;

// === 건강보험 ===
const HI_RATE = 0.0719;
// 상·하한은 보수월액이 아니라 보험료액으로 정해져 있다
// (월별 건강보험료액의 상한과 하한에 관한 고시, 보건복지부고시 제2026-280호, 2027.1.1. 시행: 보수월액보험료 상한 9,431,580원 / 하한 20,160원)
const HI_PREMIUM_MIN_HALF = 10080;
const HI_PREMIUM_MAX_HALF = 4715790;

// === 장기요양보험 ===
// 노인장기요양보험법 제9조 제1항(2026.5.26. 개정): 건강보험료율 대비 장기요양보험료율의 비율은
// 소수점 이하 다섯째 자리에서 반올림. 2027년: 시행령 제4조 100만분의 9,994(0.9994%) / 7.19% = 0.13899861… → 0.1390
const LTC_RATE_OVER_HI = 0.139;

// === 고용보험 ===
// 고용산재보험료징수법 시행령 제12조①2호(대통령령 제37053호, 2027.1.1. 시행): 실업급여 1천분의 20 → 근로자·사업주 각 1.0%
const EI_UNEMPLOYMENT_RATE = 0.01;
const EI_STABILITY_RATES: Record<string, number> = {
  under150: 0.0025,
  over150priority: 0.0045,
  "150to1000": 0.0065,
  over1000: 0.0085,
};

// === 산재보험 (업종별 요율, 천분율 ‰) ===
export type IndustryType =
  | "office"
  | "retail"
  | "manufacturing_light"
  | "manufacturing_heavy"
  | "construction"
  | "it"
  | "finance"
  | "transport"
  | "warehouse"
  | "telecom"
  | "education"
  | "health";

export const INDUSTRY_LABELS: Record<IndustryType, string> = {
  office: "그 밖의 사업 (기타의 각종사업)",
  retail: "도소매·음식·숙박업",
  manufacturing_light: "제조업 (전기·전자제품)",
  manufacturing_heavy: "제조업 (기계·금속·화학)",
  construction: "건설업",
  it: "IT·소프트웨어",
  finance: "금융 및 보험업",
  transport: "육상·수상 운수업",
  warehouse: "창고·철도·항공·운수 관련 서비스",
  telecom: "통신업",
  education: "교육서비스업",
  health: "보건·사회복지",
};

// 산재보험료율 (‰, 천분율) + 출퇴근재해 0.6‰
const INDUSTRIAL_ACCIDENT_RATES: Record<IndustryType, number> = {
  office: 8,      // 기타의 각종사업 8‰
  retail: 8,      // 도소매·음식·숙박업 8‰
  manufacturing_light: 6,  // 전기기계기구·정밀기구·전자제품 제조업 6‰
  manufacturing_heavy: 13, // 기계·금속 13‰
  construction: 35,        // 건설업 35‰
  it: 6,                   // 전문·보건·교육·여가관련 서비스업 6‰
  finance: 5,              // 금융·보험 5‰
  transport: 18,           // 육상 및 수상운수업 18‰
  warehouse: 8,            // 철도·항공·창고·운수관련서비스업 8‰
  telecom: 9,              // 통신업 9‰
  education: 6,            // 전문·보건·교육·여가관련 서비스업 6‰
  health: 6,               // 전문·보건·교육·여가관련 서비스업 6‰
};
const COMMUTE_ACCIDENT_RATE = 0.6; // 출퇴근재해 ‰

export type CompanySize = "under150" | "over150priority" | "150to1000" | "over1000";

export const COMPANY_SIZE_LABELS: Record<CompanySize, string> = {
  under150: "150인 미만",
  over150priority: "150인 이상 (우선지원)",
  "150to1000": "150 ~ 1,000인 미만",
  over1000: "1,000인 이상 / 공공기관",
};

export interface SocialInsuranceInput {
  monthlySalary: number;     // 월 총 급여 (원)
  taxFreeMeal: number;       // 비과세 식대 (원)
  taxFreeCarAllowance: number; // 비과세 차량유지비 (원)
  taxFreeChildcare: number;  // 비과세 출산보육수당 (원)
  taxFreeOther: number;      // 기타 비과세 (원)
  companySize: CompanySize;
  industryType: IndustryType;
  dependents: number;        // 공제대상가족 수 (본인 + 배우자 + 부양가족, 본인 포함)
  childrenCount?: number;    // 8세~20세 자녀 수 (자녀세액공제용, 기본 0)
}

export interface InsuranceItem {
  name: string;
  total: number;
  employee: number;
  employer: number;
}

export interface SocialInsuranceResult {
  grossSalary: number;
  totalTaxFree: number;
  taxableSalary: number;
  items: InsuranceItem[];
  totalEmployee: number;
  totalEmployer: number;
  grandTotal: number;
  incomeTax: number;       // 소득세 원천징수 (근로자)
  localIncomeTax: number;  // 지방소득세 원천징수 (근로자)
  totalWithholding: number; // 근로자 총 공제액 (4대보험 + 소득세 + 지방소득세)
  netPay: number;           // 실수령액
}

function floor(v: number): number {
  return Math.floor(v);
}

/** 원단위 절사 — 4대보험·세금 실제 납부 단위(10원), 부동소수점 보정 */
function floor10(v: number): number {
  // 27000 × 0.009 = 26999.999... 같은 부동소수점 오차 보정
  return Math.floor((v + 1e-6) / 10) * 10;
}

// === 소득세 간이세액 계산 (간이세액표 기반 간편 계산) ===
// 월 급여 → 연간 환산 → 근로소득공제 → 인적공제 → 세율 적용 → 월 환산
const TAX_BRACKETS = [
  { limit: 14000000, rate: 0.06, deduction: 0 },
  { limit: 50000000, rate: 0.15, deduction: 1260000 },
  { limit: 88000000, rate: 0.24, deduction: 5760000 },
  { limit: 150000000, rate: 0.35, deduction: 15440000 },
  { limit: 300000000, rate: 0.38, deduction: 19940000 },
  { limit: 500000000, rate: 0.40, deduction: 25940000 },
  { limit: 1000000000, rate: 0.42, deduction: 35940000 },
  { limit: Infinity, rate: 0.45, deduction: 65940000 },
];

function calcEarnedIncomeDeduction(annualSalary: number): number {
  if (annualSalary <= 5000000) return annualSalary * 0.7;
  if (annualSalary <= 15000000) return 3500000 + (annualSalary - 5000000) * 0.4;
  if (annualSalary <= 45000000) return 7500000 + (annualSalary - 15000000) * 0.15;
  if (annualSalary <= 100000000) return 12000000 + (annualSalary - 45000000) * 0.05;
  return Math.min(20000000, 14750000 + (annualSalary - 100000000) * 0.02);
}

function calcMonthlyIncomeTax(monthlySalary: number, taxFreeSalary: number, dependents: number): number {
  const taxableMonthly = Math.max(0, monthlySalary - taxFreeSalary);
  if (taxableMonthly === 0) return 0;

  const annualSalary = taxableMonthly * 12;
  const earnedDeduction = calcEarnedIncomeDeduction(annualSalary);
  const incomeAmount = Math.max(0, annualSalary - earnedDeduction);

  // 인적공제: 부양가족 수 × 150만원
  const personalDeduction = dependents * 1500000;
  // 국민연금 공제 — 간이세액표 추정 방식: 총 월급여 기준 NPS 가정
  // (비과세 차감 전 monthlySalary 사용 → 공식 간이세액표 값과 일치)
  const npsBasis = Math.max(NPS_MIN, Math.min(NPS_MAX, monthlySalary));
  const npsDeduction = floor(npsBasis * NPS_RATE / 2) * 12;

  const taxableIncome = Math.max(0, incomeAmount - personalDeduction - npsDeduction);

  // 산출세액
  let computedTax = 0;
  for (const bracket of TAX_BRACKETS) {
    if (taxableIncome <= bracket.limit) {
      computedTax = taxableIncome * bracket.rate - bracket.deduction;
      break;
    }
  }
  computedTax = Math.max(0, computedTax);

  // 근로소득세액공제
  let taxCredit: number;
  if (computedTax <= 1300000) {
    taxCredit = computedTax * 0.55;
  } else {
    taxCredit = 715000 + (computedTax - 1300000) * 0.3;
  }
  let creditLimit: number;
  if (annualSalary <= 33000000) creditLimit = 740000;
  else if (annualSalary <= 70000000) creditLimit = Math.max(660000, 740000 - (annualSalary - 33000000) * 0.008);
  else if (annualSalary <= 120000000) creditLimit = Math.max(500000, 660000 - (annualSalary - 70000000) * 0.005);
  else creditLimit = 500000;
  taxCredit = Math.min(taxCredit, creditLimit);

  const determinedTax = Math.max(0, computedTax - taxCredit);
  return floor10(determinedTax / 12);
}

export function calculateSocialInsurance(input: SocialInsuranceInput): SocialInsuranceResult {
  const {
    monthlySalary,
    taxFreeMeal,
    taxFreeCarAllowance,
    taxFreeChildcare,
    taxFreeOther,
    companySize,
    industryType,
    dependents,
    childrenCount = 0,
  } = input;

  const totalTaxFree = taxFreeMeal + taxFreeCarAllowance + taxFreeChildcare + taxFreeOther;
  const taxableSalary = Math.max(0, monthlySalary - totalTaxFree);

  const items: InsuranceItem[] = [];

  // 급여를 넣지 않았으면 하한 보험료가 찍히지 않도록 전부 0원으로 돌려준다
  if (monthlySalary <= 0) {
    for (const name of ["국민연금", "건강보험", "장기요양보험", "고용보험", "산재보험"]) {
      items.push({ name, total: 0, employee: 0, employer: 0 });
    }
    return {
      grossSalary: 0, totalTaxFree, taxableSalary: 0, items,
      totalEmployee: 0, totalEmployer: 0, grandTotal: 0,
      incomeTax: 0, localIncomeTax: 0, totalWithholding: 0, netPay: 0,
    };
  }

  // 1. 국민연금 — 기준소득월액은 천원 미만을 버린 뒤 상·하한 적용, 보험료는 10원 단위 절사
  const npsBasis = Math.max(NPS_MIN, Math.min(NPS_MAX, Math.floor(taxableSalary / 1000) * 1000));
  const npsEmployee = floor10(npsBasis * NPS_RATE / 2);
  const npsEmployer = floor10(npsBasis * NPS_RATE / 2);
  const npsTotal = npsEmployee + npsEmployer;
  items.push({ name: "국민연금", total: npsTotal, employee: npsEmployee, employer: npsEmployer });

  // 2. 건강보험 — 10원 단위 절사
  const hiHalf = Math.max(HI_PREMIUM_MIN_HALF, Math.min(HI_PREMIUM_MAX_HALF, floor10(taxableSalary * HI_RATE / 2)));
  const hiEmployee = hiHalf;
  const hiEmployer = hiHalf;
  const hiTotal = hiEmployee + hiEmployer;
  items.push({ name: "건강보험", total: hiTotal, employee: hiEmployee, employer: hiEmployer });

  // 3. 장기요양보험 — 10원 단위 절사
  const ltcTotalRaw = hiTotal * LTC_RATE_OVER_HI;
  const ltcEmployee = floor10(ltcTotalRaw / 2);
  const ltcEmployer = floor10(ltcTotalRaw / 2);
  const ltcTotal = ltcEmployee + ltcEmployer;
  items.push({ name: "장기요양보험", total: ltcTotal, employee: ltcEmployee, employer: ltcEmployer });

  // 4. 고용보험 — 10원 단위 절사
  const eiEmployeeRate = EI_UNEMPLOYMENT_RATE;
  const eiEmployerRate = EI_UNEMPLOYMENT_RATE + EI_STABILITY_RATES[companySize];
  const eiEmployee = floor10(taxableSalary * eiEmployeeRate);
  const eiEmployer = floor10(taxableSalary * eiEmployerRate);
  const eiTotal = eiEmployee + eiEmployer;
  items.push({ name: "고용보험", total: eiTotal, employee: eiEmployee, employer: eiEmployer });

  // 5. 산재보험 (사업주 전액 부담) — 10원 단위 절사
  const wiRate = (INDUSTRIAL_ACCIDENT_RATES[industryType] + COMMUTE_ACCIDENT_RATE) / 1000;
  const wiEmployer = floor10(taxableSalary * wiRate);
  items.push({ name: "산재보험", total: wiEmployer, employee: 0, employer: wiEmployer });

  const totalEmployee = items.reduce((s, i) => s + i.employee, 0);
  const totalEmployer = items.reduce((s, i) => s + i.employer, 0);
  const grandTotal = totalEmployee + totalEmployer;

  // 6. 소득세·지방소득세 — 공식 근로소득 간이세액표 (2026 개정) lookup
  // 비과세 제외한 월급여 기준
  const taxableMonthlyForTax = Math.max(0, monthlySalary - totalTaxFree);
  const incomeTax = calcMonthlyIncomeTaxFromTable(taxableMonthlyForTax, dependents, childrenCount);
  const localIncomeTax = floor10(incomeTax * 0.1);
  const totalWithholding = totalEmployee + incomeTax + localIncomeTax;
  const netPay = Math.max(0, monthlySalary - totalWithholding);

  return {
    grossSalary: monthlySalary,
    totalTaxFree,
    taxableSalary,
    items,
    totalEmployee,
    totalEmployer,
    grandTotal,
    incomeTax,
    localIncomeTax,
    totalWithholding,
    netPay,
  };
}
