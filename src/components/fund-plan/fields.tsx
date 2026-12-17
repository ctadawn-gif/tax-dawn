import { useId, type ReactNode } from "react";
import { formatNumberInput, parseNumberInput } from "@/lib/formatInput";
import { STAGE, type Money, type StageKey } from "@/lib/fundPlan/criteria";

// 원 → "1억 2,345만 6,789원" (반올림하지 않는다)
export function readWon(v: Money | undefined): string {
  const n = Number(v) || 0;
  if (!n) return "";
  const eok = Math.floor(n / 100000000), man = Math.floor((n % 100000000) / 10000), rest = n % 10000;
  return `${[eok && `${eok.toLocaleString("ko-KR")}억`, man && `${man.toLocaleString("ko-KR")}만`, rest && rest.toLocaleString("ko-KR")].filter(Boolean).join(" ")}원`;
}

const box = "w-full bg-ui-surface border border-ui-border rounded-xl text-text-primary focus:bg-white focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-colors";
const lab = "block text-[15px] font-semibold text-text-primary mb-1.5";

export const No = ({ children }: { children: ReactNode }) => <span className="text-brand-blue mr-1">{children}</span>;

export function MoneyField({ label, no, hint, value, onChange, placeholder = "0" }: {
  label: string; no?: string; hint?: string; value: Money | undefined; onChange: (v: Money) => void; placeholder?: string;
}) {
  const id = useId();
  const read = readWon(value);
  return (
    <div>
      <label htmlFor={id} className={lab}>{no && <No>{no}</No>}{label}</label>
      <div className="relative">
        <input id={id} type="text" inputMode="numeric" autoComplete="off" placeholder={placeholder} value={formatNumberInput(value ?? "")}
          aria-describedby={hint ? `${id}-h` : undefined}
          onChange={(e) => onChange(parseNumberInput(e.target.value.slice(0, 20)) as Money)} className={`${box} pl-4 pr-10 py-3 text-right text-[17px] font-semibold tabular-nums`} />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[15px] text-text-secondary">원</span>
      </div>
      {read && <p className="mt-1 text-[14px] font-medium text-brand-blue text-right">{read}</p>}
      {hint && <p id={`${id}-h`} className="mt-1 text-[14px] text-slate-600 leading-relaxed">{hint}</p>}
    </div>
  );
}

/** 지분율. 소수점 아래 두 자리까지만 받는다 */
export function PercentField({ label, hint, value, onChange }: { label: string; hint?: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={lab}>{label}</label>
      <div className="relative">
        <input id={id} type="text" inputMode="decimal" autoComplete="off" placeholder="50" value={value} aria-describedby={hint ? `${id}-h` : undefined}
          onChange={(e) => { const v = e.target.value.replace(/[^0-9.]/g, ""); if (/^\d{0,3}(\.\d{0,2})?$/.test(v) && Number(v || 0) <= 100) onChange(v); }}
          className={`${box} pl-4 pr-10 py-3 text-right text-[17px] font-semibold tabular-nums`} />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[15px] text-text-secondary">%</span>
      </div>
      {hint && <p id={`${id}-h`} className="mt-1 text-[14px] text-slate-600 leading-relaxed">{hint}</p>}
    </div>
  );
}

export function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <label className="block min-w-0">
      <span className={lab}>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${box} px-3 h-[50px] text-[16px]`}>
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  );
}

export function DateField({ label, value, onChange }: { label: string; value?: string; onChange: (v: string) => void }) {
  return (
    <label className="block min-w-0">
      <span className={lab}>{label}</span>
      <input type="date" value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={`${box} px-3 h-[50px] text-[16px] min-w-0 appearance-none`} />
    </label>
  );
}

export function TextField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="block">
      <span className={lab}>{label}</span>
      <input type="text" autoComplete="off" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${box} px-4 py-3 text-[16px]`} />
    </label>
  );
}

export function Choice({ type, name, checked, onChange, children }: { type: "radio" | "checkbox"; name: string; checked: boolean; onChange: (c: boolean) => void; children: ReactNode }) {
  return (
    <label className={`flex items-start gap-3 rounded-xl border px-4 py-3 cursor-pointer text-[16px] leading-relaxed transition-colors ${checked ? "border-brand-blue bg-blue-50 text-text-primary" : "border-ui-border bg-white text-slate-700 hover:border-slate-400"}`}>
      <input type={type} name={name} checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-[5px] w-4 h-4 shrink-0 accent-[#0052FF]" />
      <span className="min-w-0">{children}</span>
    </label>
  );
}

export function Group({ legend, note, children }: { legend: ReactNode; note?: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-[17px] font-semibold text-text-primary mb-2">{legend}</legend>
      {note && <p className="text-[14px] text-slate-600 leading-relaxed mb-3">{note}</p>}
      <div className="space-y-2">{children}</div>
    </fieldset>
  );
}

/** 돈이 들어오는 날과 쓰는 때 */
export function FlowDates({ inDate, stage, hasPre, onChange }: { inDate?: string; stage?: string; hasPre: boolean; onChange: (k: "inDate" | "stage", v: string) => void }) {
  const keys: StageKey[] = hasPre ? ["pre", "deposit", "mid", "balance"] : ["deposit", "mid", "balance"];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <DateField label="들어오는 날" value={inDate} onChange={(v) => onChange("inDate", v)} />
      <SelectField label="어디에 쓰나요?" value={stage ?? ""} onChange={(v) => onChange("stage", v)} options={[["", "선택 안 함"], ...keys.map((k): [string, string] => [k, STAGE[k]])]} />
    </div>
  );
}
