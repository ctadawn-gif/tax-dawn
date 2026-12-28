import type { ReactNode } from "react";
import { won, type Ctx, type Signal } from "@/lib/fundPlan/criteria";
import { verdict } from "@/lib/fundPlan/plan";
import { serif } from "@/lib/fonts";

// 내 돈은 남색 계열, 빌리는 돈은 금색 계열로 나눈다
const COLOR = { own: "#0b1326", gift: "#56627f", bank: "#8a6a3c", lease: "#b89a6a", priv: "#d9c59c" } as const;
const HATCH = "repeating-linear-gradient(45deg, #f3e4de 0 4px, #a8432f 4px 6px)";
const toneText = { "": "text-slate-700", ok: "text-[#2f6b4f]", bad: "text-[#a8432f]" } as const;

export function Verdict({ c, big = false }: { c: Ctx; big?: boolean }) {
  const v = verdict(c);
  const size = v.tone && big ? `${serif.className} text-[27px] md:text-[38px] tracking-tight leading-tight` : v.tone ? "text-[21px] leading-snug" : "text-[16px] leading-relaxed";
  return <p className={`${v.tone && big ? "font-medium" : "font-semibold"} tabular-nums ${size} ${toneText[v.tone]}`}>{v.text}</p>;
}

/** 자금 합계가 매수가를 얼마나 채우는지 보여 주는 막대와 항목별 금액 */
export function FundBar({ c }: { c: Ctx }) {
  if (!c.B && !c.total) return null;
  const max = Math.max(c.B, c.total, 1);
  const gap = c.B > 0 && c.total > 0 && c.diff < 0 ? -c.diff : 0;
  const over = c.B > 0 && c.diff > 0;
  return (
    <div>
      <div className="relative" role="img" aria-label={`매수가 ${won(c.B)}, 자금 합계 ${won(c.total)}`}>
        <div className="flex gap-[2px] h-6 rounded-[3px] overflow-hidden bg-[#ebe4d6]">
          {c.items.map((it) => (
            <span key={it.key} title={`${it.label} ${won(it.amount)}`} style={{ width: `${(it.amount / max) * 100}%`, background: COLOR[it.cls] }} />
          ))}
          {gap > 0 && <span title={`모자라는 금액 ${won(gap)}`} style={{ width: `${(gap / max) * 100}%`, background: HATCH }} />}
        </div>
        {over && <span className="absolute -top-1 -bottom-1 w-[3px] bg-slate-900" style={{ left: `${(c.B / max) * 100}%` }} />}
      </div>
      {over && <p className="mt-2 text-[14px] text-slate-600">검은 선은 매수가를 나타냅니다.</p>}
      <ul className="list-none m-0 mt-3 p-0">
        {c.items.map((it) => <Row key={it.key} mark={COLOR[it.cls]} label={it.label} value={won(it.amount)} />)}
        {gap > 0 && <Row mark={HATCH} label="모자라는 금액" value={won(gap)} />}
      </ul>
    </div>
  );
}

function Row({ mark, label, value }: { mark: string; label: string; value: string }) {
  return (
    <li className="flex items-center gap-2.5 py-1.5 text-[15px]">
      <span className="w-3 h-3 rounded-[2px] shrink-0" style={{ background: mark }} />
      <span className="text-slate-700 min-w-0">{label}</span>
      <span className="ml-auto font-semibold text-text-primary tabular-nums whitespace-nowrap">{value}</span>
    </li>
  );
}

export function SumTable({ c }: { c: Ctx }) {
  const rows: [string, number][] = [[`매수가${c.joint ? "(본인 몫)" : ""}`, c.B], ["⑦ 자기자금 소계", c.own], ["⑫ 차입금 등 소계", c.debt], ["⑬ 합계", c.total]];
  return (
    <dl className="m-0">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-baseline justify-between gap-3 py-2 border-b border-ui-border last:border-b-0">
          <dt className="text-[15px] text-slate-700">{k}</dt>
          <dd className="m-0 text-[16px] font-semibold text-text-primary tabular-nums whitespace-nowrap">{won(v)}</dd>
        </div>
      ))}
    </dl>
  );
}

/** 계약금부터 잔금까지 모두 얼마를 넣어야 하고 얼마가 남았는지 */
export function StageTally({ c }: { c: Ctx }) {
  if (!c.B) return null;
  const left = c.B - c.stageSum;
  const rows: [string, number, string][] = [
    [c.joint ? "본인 몫(모두 입력할 금액)" : "매수가(모두 입력할 금액)", c.B, "text-text-primary"],
    ["지금까지 입력한 금액", c.stageSum, "text-text-primary"],
    left < 0 ? ["더 많이 입력한 금액", -left, "text-red-700"] : ["남은 금액", left, left ? "text-brand-blue" : "text-emerald-700"],
  ];
  return (
    <div className="rounded-xl bg-slate-50 border border-ui-border px-4 py-2" aria-live="polite">
      <dl className="m-0">
        {rows.map(([k, v, tone]) => (
          <div key={k} className="flex flex-wrap items-baseline justify-between gap-x-3 py-2 border-b border-ui-border last:border-b-0">
            <dt className="text-[15px] text-slate-700">{k}</dt>
            <dd className={`m-0 ml-auto text-[17px] font-semibold tabular-nums whitespace-nowrap ${tone}`}>{won(v)}</dd>
          </div>
        ))}
      </dl>
      {left === 0 && <p className="pb-2 text-[14px] text-emerald-700 leading-relaxed">{c.joint ? "본인 몫" : "매수가"}과 딱 맞습니다.</p>}
      {left < 0 && <p className="pb-2 text-[14px] text-red-700 leading-relaxed">{c.joint ? "계약서에 적힌 전체 금액을 입력했다면, 그중 본인이 내는 금액으로 바꿔 주세요." : "매매계약서의 지급 금액과 매수가를 다시 확인해 주세요."}</p>}
    </div>
  );
}

const badge = { check: "bg-red-50 text-red-700", look: "bg-amber-50 text-amber-800", info: "bg-slate-100 text-slate-700" } as const;

export function SignalCard({ s, open = false, extra }: { s: Signal; open?: boolean; extra?: ReactNode }) {
  return (
    <details open={open} className="group rounded-xl border border-ui-border bg-white">
      <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-start gap-3 px-4 md:px-5 py-4">
        <span className={`shrink-0 mt-[1px] rounded-md px-2 py-0.5 text-[13px] font-semibold ${badge[s.level]}`}>{s.levelLabel}</span>
        <span className="flex-1 min-w-0 text-[16px] font-semibold text-text-primary leading-[1.5]">{s.title}</span>
        <svg viewBox="0 0 24 24" aria-hidden className="no-print w-5 h-5 mt-0.5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <div className="px-4 md:px-5 pb-5 text-[15px] leading-[1.7] text-slate-700">
        <p>{s.body}</p>
        <p className="mt-4 mb-1.5 font-semibold text-text-primary">준비할 것</p>
        <ul className="m-0 pl-5 list-disc space-y-1">{s.prepare.map((x) => <li key={x}>{x}</li>)}</ul>
        {extra}
        <details className="mt-4 text-[14px]">
          <summary className="cursor-pointer text-slate-600 underline underline-offset-4">근거 보기</summary>
          <ul className="m-0 mt-2 pl-5 list-disc space-y-1 text-slate-600">{s.basis.map((x) => <li key={x}>{x}</li>)}</ul>
        </details>
      </div>
    </details>
  );
}
