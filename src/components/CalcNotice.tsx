import type { ReactNode } from "react";

/** 계산기에서 "이 계산이 다루지 못하는 부분"을 알리는 안내 상자 */
export default function CalcNotice({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-[13px] text-amber-800 leading-relaxed ${className}`}>
      <svg className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div className="min-w-0">
        {title && <p className="font-bold text-amber-900 mb-1">{title}</p>}
        <div className="space-y-1">{children}</div>
      </div>
    </div>
  );
}
