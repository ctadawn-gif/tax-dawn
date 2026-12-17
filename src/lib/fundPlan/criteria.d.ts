// criteria.js 의 모양만 적어 둔 파일 (계산은 criteria.js 에 있다)
export type Money = number | "";
export type Rel = "spouse" | "parent" | "grand" | "child" | "kin" | "other";
export type StageKey = "pre" | "deposit" | "mid" | "balance";
export type Level = "check" | "look" | "info";
export type ZoneKey = "tugi" | "jojeong" | "heoga" | "none" | "unknown";

export type Gift = {
  kind: "gift" | "inherit"; rel: Rel; amount: Money; reported: "y" | "n"; prior10: Money; marriage: boolean;
  inDate: string; stage: "" | StageKey;
};
export type PrivLoan = { rel: Rel; amount: Money; rate: string; note: "y" | "n"; inDate: string; stage: "" | StageKey };
export type FundDate = { inDate?: string; stage?: "" | StageKey };

export type PlanState = {
  propType: "house" | "officetel" | "commercial";
  buyerType: "solo" | "joint" | "corp";
  price: Money; myShare: Money; sharePct?: string;
  zone: Partial<Record<ZoneKey, boolean>>;
  region: { sido: string; area: string } | null;
  dates: {
    hasPre?: boolean; pre?: string; contract?: string; mid?: string; balance?: string;
    preAmt?: Money; depositAmt?: Money; midAmt?: Money; balanceAmt?: Money;
  };
  funds: Partial<Record<"deposit" | "stock" | "crypto" | "cash" | "otherAsset" | "saleHouse" | "leaseBack" | "saleOther", Money>>;
  fundDates: Record<string, FundDate>;
  gifts: Gift[];
  loans: Partial<Record<"mortgage" | "credit" | "biz" | "overseas" | "otherLoan" | "leaseDeposit" | "company" | "sachae", Money>>;
  privLoans: PrivLoan[];
  income: { earned: Money; past: Money };
  pay: { transfer?: Money; assume?: Money; cash?: Money; reason?: string };
  moveIn: "" | "self" | "family" | "rent" | "etc";
  extra: { amount?: Money; source?: "" | "own" | "loan" | "family" | "undecided" };
};

export type CtxGift = { kind: "gift" | "inherit"; rel: Rel; amount: number; reported: boolean; prior10: number };
export type Ctx = {
  price: number; propType: string; house: boolean; joint: boolean; corp: boolean; B: number;
  zone: Record<ZoneKey, boolean>; zoneAnswered: boolean;
  evidenceRequired: "yes" | "no" | "unknown" | "na";
  gifts: CtxGift[]; inherits: CtxGift[]; giftSum: number; inheritSum: number;
  f: Record<"deposit" | "stock" | "crypto" | "cash" | "otherAsset" | "saleHouse" | "leaseBack" | "saleOther", number>;
  l: Record<"mortgage" | "credit" | "biz" | "overseas" | "otherLoan" | "leaseDeposit" | "company" | "sachae", number>;
  priv: { rel: Rel; amount: number; rate: number; note: boolean }[];
  n2: number; n3: number; n4: number; n5: number; n6: number; n8: number; n9: number; n10: number; n11: number;
  own: number; debt: number; total: number; diff: number; hasMoney: boolean;
  pay: { transfer: number; assume: number; cash: number; reason: string }; paySum: number; moveIn: PlanState["moveIn"];
  incomeEntered: boolean; hasPre: boolean;
  d: { pre: string; contract: string; mid: string; balance: string; preAmt: number; depositAmt: number; midAmt: number; balanceAmt: number };
  stageSum: number;
  extra: { amount: number; source: string };
  items: { key: string; label: string; amount: number; cls: "own" | "gift" | "bank" | "lease" | "priv" }[];
};
export type Signal = { id: string; group: string; level: Level; levelLabel: string; title: string; body: string; prepare: string[]; basis: string[] };
export type Result = { ctx: Ctx; signals: Signal[]; evidence: { item: string; doc: string; where: string }[] };

export const CHECKED_ON: string;
export const REL: Record<Rel, { label: string; ded: string }>;
export const STAGE: Record<StageKey, string>;
export const SIGNALS: unknown[];
export const REGION: { checkedOn: string; sido: string[]; allDesignated: string[]; areas: Record<string, string[]> };
export function dt(iso: string): string;
export function won(v: number): string;
export function regionInfo(sido: string, area: string): { designated: boolean; name: string; note: string } | null;
export function evaluate(state: PlanState): Result;
export function penaltyFor(price: Money): number | null;
