"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import ConsultButton from "@/components/ConsultButton";
import PrintButton, { PrintHeader } from "@/components/PrintButton";
import { CHECKED_ON, REL, dt, won, type Ctx, type Level, type Rel, type Result } from "@/lib/fundPlan/criteria";
import { briefText, consultLines, missingList } from "@/lib/fundPlan/plan";
import { FundBar, SignalCard, SumTable, Verdict } from "./Summary";

const card = "bg-white rounded-2xl border border-ui-border p-5 md:p-8";
const h3 = "text-[20px] md:text-[22px] font-semibold text-text-primary tracking-tight mb-4";
const LEVELS: [Level, string, string][] = [
  ["check", "먼저 확인할 것", "text-red-700"],
  ["look", "살펴볼 것", "text-amber-800"],
  ["info", "안내", "text-slate-700"],
];
// 진단에서 바로 이어 쓸 수 있는 기존 페이지. 금액은 주소에 싣지 않는다.
const NEXT: Record<string, { href: string; label: string }> = {
  L01: { href: "/loan-agreement", label: "차용증 자동작성 열기" },
  L02: { href: "/loan-agreement", label: "차용증 자동작성 열기" },
};

export default function ResultView({ res, sample }: { res: Result; sample: boolean }) {
  const c = res.ctx;
  const miss = missingList(c);
  const brief = briefText(res, sample);
  const lines = consultLines(res, sample);
  const [attach, setAttach] = useState(false);
  const [copied, setCopied] = useState("");

  // 인쇄하는 동안만 접힌 부분을 모두 펼친다(접힌 채로는 인쇄물에서 빠진다)
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let opened: HTMLDetailsElement[] = [];
    const before = () => {
      opened = [...(root.current?.querySelectorAll<HTMLDetailsElement>("details:not([open])") ?? [])];
      opened.forEach((d) => { d.open = true; });
    };
    const after = () => { opened.forEach((d) => { d.open = false; }); opened = []; };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(brief);
      setCopied("복사했습니다.");
    } catch {
      setCopied("복사하지 못했습니다. 글을 직접 선택해 복사해 주세요.");
    }
  };

  return (
    <div id="result-section" ref={root} className="space-y-5">
      <PrintHeader title="자금조달계획서 진단 결과" />
      {sample && <p className="rounded-xl bg-amber-50 text-amber-900 px-5 py-3.5 text-[15px] font-medium">이해를 돕기 위한 가상 예시이며, 실제 사례가 아닙니다.</p>}

      <section className={card}>
        <div className="flex items-start justify-between gap-4 mb-1">
          <h2 className="text-[16px] font-medium text-slate-600">합계와 매수가</h2>
          <PrintButton />
        </div>
        <Verdict c={c} big />
        <dl className="grid grid-cols-3 gap-2 md:gap-3 my-6">
          {LEVELS.map(([lv, name, color]) => (
            <div key={lv} className="rounded-xl bg-ui-surface px-3 md:px-5 py-4 flex flex-col-reverse justify-end">
              <dt className="text-[14px] text-slate-700">{name}</dt>
              <dd className={`m-0 text-[26px] font-semibold tabular-nums leading-tight ${color}`}>{res.signals.filter((s) => s.level === lv).length}</dd>
            </div>
          ))}
        </dl>
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          <FundBar c={c} />
          <SumTable c={c} />
        </div>
      </section>

      <section className={card}>
        <h3 className={h3}>확인할 점 {res.signals.length}가지</h3>
        {!res.signals.length && <p className="text-[16px] text-slate-700">입력하신 내용에서는 확인할 점이 나오지 않았습니다. 비워 둔 칸과 관련된 내용은 확인하지 않았습니다.</p>}
        {LEVELS.map(([lv, name]) => {
          const list = res.signals.filter((s) => s.level === lv);
          if (!list.length) return null;
          return (
            <div key={lv} className="mb-7 last:mb-0">
              <h4 className="text-[16px] font-semibold text-text-primary mb-3">{name} {list.length}가지</h4>
              <div className="space-y-3">
                {list.map((s) => (
                  <SignalCard key={s.id} s={s} open={lv === "check"}
                    extra={NEXT[s.id] && <Link href={NEXT[s.id].href} target="_blank" className="no-print inline-block mt-4 font-semibold text-brand-blue">{NEXT[s.id].label} →</Link>} />
                ))}
              </div>
            </div>
          );
        })}
      </section>

      <section className={card}>
        <h3 className={h3}>계획서 첨부서류</h3>
        <Evidence res={res} />
      </section>

      <section className={card}>
        <h3 className={h3}>계획서 검토용 초안</h3>
        <p className="text-[15px] text-slate-600 leading-relaxed mb-4">
          실제 계획서(별지 제1호의3서식)와 같은 번호로 정리했습니다. 옮겨 적기 전에 통장 금액과 한 번 더 비교해 보세요. 이름, 주민등록번호, 주소, 금융기관명은 직접 적으셔야 합니다.
        </p>
        <Draft c={c} />
      </section>

      {miss.length > 0 && (
        <section className={card}>
          <h3 className={h3}>입력하지 않아 확인하지 못한 내용</h3>
          <ul className="m-0 pl-5 list-disc space-y-1.5 text-[16px] text-slate-700">{miss.map((m) => <li key={m}>{m}</li>)}</ul>
        </section>
      )}

      <section className={`no-print ${card}`}>
        <h3 className={h3}>상담용 요약</h3>
        <p className="text-[15px] text-slate-600 leading-relaxed mb-4">상담받을 때 보여 주거나 붙여 넣을 수 있도록 정리한 글입니다. 이름과 연락처는 들어 있지 않습니다.</p>
        <details className="rounded-xl border border-ui-border">
          <summary className="cursor-pointer px-5 py-3.5 text-[15px] font-semibold text-text-primary">요약 보기</summary>
          <pre className="m-0 px-5 pb-5 text-[14px] leading-[1.7] text-slate-700 whitespace-pre-wrap font-sans">{brief}</pre>
        </details>
        <div className="flex flex-wrap items-center gap-3 mt-4">
          <button type="button" onClick={copy} className="px-5 h-[48px] rounded-xl border border-slate-300 bg-white text-[15px] font-semibold text-text-primary hover:border-brand-blue hover:text-brand-blue transition-colors cursor-pointer">요약 복사하기</button>
          <span aria-live="polite" className="text-[15px] text-slate-700">{copied}</span>
        </div>
      </section>

      <section className={`no-print ${card}`}>
        <h3 className={h3}>세무사 상담이 필요하신가요?</h3>
        <p className="text-[16px] text-slate-700 leading-relaxed">이 결과를 바탕으로 상담을 신청하실 수 있습니다. 상담에서는 통장과 서류를 확인하고 개별 사정에 맞게 다시 검토합니다.</p>
        {lines.length > 0 && (
          <label className="flex items-start gap-3 mt-5 text-[16px] text-text-primary leading-relaxed cursor-pointer">
            <input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} className="mt-[5px] w-4 h-4 shrink-0 accent-[#0052FF]" />
            <span>진단 요약(매수가, 자금 합계, 확인할 점)을 상담 신청서에 함께 담겠습니다. 보내기 전에 내용을 확인하고 뺄 수 있습니다.</span>
          </label>
        )}
        <ConsultButton source="자금조달계획서 진단" topic="기타 (자금조달계획서 등)" lines={attach ? lines : []}
          className="mt-5 inline-flex items-center justify-center w-full sm:w-auto h-[54px] px-10 rounded-xl bg-brand-blue text-white text-[17px] font-semibold hover:bg-blue-700 transition-colors no-underline">
          상담 신청하기
        </ConsultButton>
      </section>

      <p className="text-[14px] text-slate-600 leading-relaxed px-1">
        이 결과는 입력하신 금액과 법령 기준으로 계산한 일반적인 안내입니다. 실제 사정에 따라 달라질 수 있으며 어떤 결과도 보장하지 않습니다. 법령을 마지막으로 확인한 날은 {dt(CHECKED_ON)}입니다.
      </p>
    </div>
  );
}

function Evidence({ res }: { res: Result }) {
  const c = res.ctx;
  const need = c.evidenceRequired;
  const p = "text-[16px] text-slate-700 leading-relaxed";
  if (need === "unknown") return <p className={p}>규제지역인지 확인해야 알 수 있습니다. 투기과열지구의 주택이거나 토지거래허가를 받아 사는 주택이면 항목별 증빙서류를 첨부해야 합니다.</p>;
  if (need === "no") return <p className={p}>입력하신 내용대로라면 계획서에 증빙서류를 첨부하지 않아도 되는 거래입니다. 다만 신고관청이 신고 내용을 확인하려고 자료를 요구할 수 있습니다(법 제6조 제1항).</p>;
  if (need === "na") return <p className={p}>{!c.price ? "매수가를 입력하면 알려 드립니다." : c.corp ? "법인의 첨부서류는 이 진단에서 안내하지 않습니다." : "주택이 아닌 부동산은 이 계획서를 내는 대상이 아니므로 첨부서류를 안내하지 않습니다."}</p>;
  return (
    <>
      <p className={p}>입력하신 내용대로라면 증빙서류를 함께 내야 하는 거래입니다. 입력하신 항목에 필요한 서류만 모았습니다(시행규칙 제2조 제7항).</p>
      {res.evidence.length ? (
        <ul className="list-none m-0 mt-4 p-0 border-t border-ui-border">
          {res.evidence.map((e) => (
            <li key={e.item} className="py-4 border-b border-ui-border text-[16px] leading-relaxed">
              <p className="font-semibold text-text-primary">{e.item}</p>
              <p className="text-slate-700">{e.doc}</p>
              <p className="text-[15px] text-slate-600">서류 구하는 곳: {e.where}</p>
            </li>
          ))}
        </ul>
      ) : <p className={`${p} mt-3`}>아직 금액을 입력한 항목이 없습니다.</p>}
      <p className="mt-4 text-[15px] text-slate-600 leading-relaxed">계획서를 낼 때까지 대출이 실행되지 않았거나 본인 부동산의 매매계약이 체결되지 않아 증빙하기 어려운 항목은 사유서를 첨부하세요. 서류 구하는 곳은 일반적인 안내이며 기관마다 다를 수 있습니다.</p>
    </>
  );
}

const mark = (b: boolean) => (b ? "[√]" : "[ ]");
function relMarks(list: { rel: Rel }[]): string {
  const li = list.filter((x) => ["parent", "grand", "child"].includes(x.rel));
  const names = [...new Set(li.map((x) => REL[x.rel].label))];
  return `${mark(list.some((x) => x.rel === "spouse"))} 부부  ${mark(li.length > 0)} 직계존비속${names.length ? `(관계: ${names.join(", ")})` : ""}  ${mark(list.some((x) => x.rel === "kin" || x.rel === "other"))} 그 밖의 관계`;
}
function reportedText(list: { reported: boolean }[]): string {
  const y = list.filter((g) => g.reported).length;
  return y === list.length ? "[√] 신고  [ ] 미신고" : y === 0 ? "[ ] 신고  [√] 미신고" : `건마다 다름(신고 ${y}건, 미신고 ${list.length - y}건)`;
}
const MOVE = { self: "본인입주", family: "본인 외 가족입주", rent: "임대(전세, 월세)", etc: "그 밖의 경우", "": "고르지 않음" } as const;

type DraftRow = { k: "head" | "main" | "sub" | "sum"; l: string; v?: ReactNode };
const rowStyle = { head: "bg-slate-100 font-semibold text-text-primary", main: "font-medium text-text-primary", sub: "text-slate-600", sum: "bg-ui-surface font-semibold text-text-primary" };
const main = (l: string, v: number): DraftRow => ({ k: "main", l, v: won(v) });
const sub = (l: string, v: number | string): DraftRow => ({ k: "sub", l, v: typeof v === "number" ? won(v) : v });
const ck = (n: number, l: string): DraftRow => sub(`${mark(n > 0)} ${l}`, n);

function Draft({ c }: { c: Ctx }) {
  const rows: (DraftRow | false)[] = [
    { k: "head", l: "자기자금" },
    main("② 금융기관 예금액", c.n2),
    main("③ 주식, 채권, 가상화폐 매각대금", c.n3), ck(c.f.stock, "주식, 채권 매각대금"), ck(c.f.crypto, "가상화폐 매각대금"),
    main("④ 증여, 상속", c.n4), ck(c.giftSum, "증여"), c.gifts.length > 0 && sub("증여세 신고 여부", reportedText(c.gifts)),
    ck(c.inheritSum, "상속"), c.inherits.length > 0 && sub("상속세 신고 여부", reportedText(c.inherits)),
    c.n4 > 0 && sub("자금을 준 사람", relMarks([...c.gifts, ...c.inherits])),
    main("⑤ 현금 등 그 밖의 자금", c.n5), ck(c.f.cash, "보유 현금"), ck(c.f.otherAsset, "그 밖의 자산(종류는 직접 적음)"),
    main("⑥ 부동산 처분대금 등", c.n6), ck(c.f.saleHouse, "주택, 토지"), ck(c.f.leaseBack, "임대보증금(취득주택 외)"), ck(c.f.saleOther, "기타(종류는 직접 적음)"),
    { k: "sum", l: "⑦ 소계", v: won(c.own) },
    { k: "head", l: "차입금 등" },
    main("⑧ 금융기관 대출액 합계", c.n8), sub("주택담보대출(금융기관명은 직접 적음)", c.l.mortgage), sub("신용대출", c.l.credit), sub("사업자대출", c.l.biz),
    sub("해외 금융기관 대출", c.l.overseas), sub("그 밖의 대출(대출 종류는 직접 적음)", c.l.otherLoan),
    c.l.mortgage > 0 && sub("기존 주택 보유 여부", "주택담보대출이 있으므로 직접 표시"),
    main("⑨ 취득주택의 임대보증금", c.n9),
    main("⑩ 회사지원금, 사채", c.n10), ck(c.l.company, "회사지원금"), ck(c.l.sachae, "사채"),
    main("⑪ 그 밖의 차입금", c.n11), c.n11 > 0 && sub("자금을 준 사람", relMarks(c.priv)),
    { k: "sum", l: "⑫ 소계", v: won(c.debt) },
    { k: "sum", l: "⑬ 합계", v: won(c.total) },
    { k: "head", l: "조달자금 지급방식" },
    main("⑭ 총 거래금액", c.B), main("⑮ 계좌이체 금액", c.pay.transfer), main("⑯ 보증금, 대출 승계 금액", c.pay.assume), main("⑰ 현금 및 그 밖의 지급방식 금액", c.pay.cash),
    c.pay.cash > 0 && sub("지급 사유", c.pay.reason || "적지 않음"),
    { k: "head", l: "입주 계획" },
    { k: "main", l: "⑱ 입주 계획", v: MOVE[c.moveIn || ""] },
  ];
  return (
    <details className="rounded-xl border border-ui-border overflow-hidden">
      <summary className="cursor-pointer px-5 py-3.5 text-[16px] font-semibold text-text-primary">주택취득자금 조달 및 입주계획서 초안 보기</summary>
      <table className="w-full border-collapse text-[14px] md:text-[15px] border-t border-ui-border">
        <tbody>
          {rows.filter((r): r is DraftRow => !!r).map((r, i) => (
            <tr key={i} className={`border-b border-ui-border last:border-b-0 ${rowStyle[r.k]}`}>
              <th scope="row" colSpan={r.k === "head" ? 2 : 1} className={`text-left [font-weight:inherit] py-2.5 pr-2 ${r.k === "sub" ? "pl-7 md:pl-10" : "pl-4 md:pl-5"}`}>{r.l}</th>
              {r.k !== "head" && <td className="text-right py-2.5 pr-4 md:pr-5 tabular-nums whitespace-pre-wrap">{r.v}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
