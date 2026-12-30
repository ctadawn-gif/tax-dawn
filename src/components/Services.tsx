import DawnMark from "@/components/DawnMark";
import Link from "next/link";
import { serif } from "@/lib/fonts";

// 상속·증여세가 사무소 전문 분야라 맨 앞, PC에서는 넓은 카드
const services = [
  {
    label: "01",
    title: "상속·증여세 계산기",
    description:
      "상속재산 규모, 배우자 유무, 자녀 수만 입력하면 기본적인 공제를 적용해서 예상 세액 범위를 보여드립니다. 증여세도 관계별 공제를 자동 반영합니다.",
    result: "상속세·증여세 탭 전환, 세대생략 할증과세 반영",
    shortDesc: "관계별 공제 자동 반영",
    href: "/calculator/inherit-gift",
  },
  {
    label: "02",
    title: "종합소득세 계산기",
    description:
      "사업소득·근로소득·프리랜서 소득을 입력하면 업종별 경비율을 자동 적용하여 예상 세액을 계산합니다. 3.3% 원천징수 환급액도 바로 확인 가능합니다.",
    result: "업종코드별 경비율 자동 적용, 사업+근로 종합과세 지원",
    shortDesc: "프리랜서·근로·사업 소득 통합 계산",
    href: "/calculator/income-tax",
  },
  {
    label: "03",
    title: "부가가치세 계산기",
    description:
      "일반과세자와 간이과세자 모두 지원합니다. 매출·매입을 입력하면 납부세액을 바로 계산하고, 신용카드 매출세액공제도 자동 반영합니다.",
    result: "일반/간이 탭 전환, 업종별 부가가치율 자동 적용",
    shortDesc: "일반·간이과세자 모두 지원",
    href: "/calculator/vat",
  },
  {
    label: "04",
    title: "취득세 계산기",
    description:
      "주택·농지·토지·상가 취득 시 취득세·지방교육세·농특세를 한번에 계산합니다. 다주택 중과, 조정대상지역, 생애최초 감면까지 반영됩니다.",
    result: "주택 수·조정지역·생애최초 감면 자동 적용",
    shortDesc: "주택 수·조정지역·감면 자동 반영",
    href: "/calculator/acquisition-tax",
  },
  {
    label: "05",
    title: "업무용승용차 비용 계산기",
    description:
      "매입·리스·렌트를 한눈에 비교합니다. 운행일지 작성 여부에 따라 경비 인정 한도가 달라지는 것을 바로 확인할 수 있습니다.",
    result: "매입·리스·렌트 3가지 방식 동시 비교",
    shortDesc: "매입·리스·렌트 동시 비교",
    href: "/calculator/vehicle",
  },
  {
    label: "06",
    title: "4대보험료 계산기",
    description:
      "월 급여와 비과세 항목을 입력하면 국민연금·건강보험·고용보험·산재보험 근로자·사업주 부담분을 자동 계산합니다.",
    result: "비과세 급여 반영, 업종별 산재보험료 포함",
    shortDesc: "근로자·사업주 부담분 분리 계산",
    href: "/calculator/insurance",
  },
  {
    label: "07",
    title: "보유세 계산기",
    description:
      "재산세와 종합부동산세를 합산한 보유세를, 현행과 2026 세제개편안(정부안) 기준으로 연도별 비교합니다. 1세대1주택·다주택, 공시가격·거주·세액공제를 반영합니다.",
    result: "현행·'27·'28 비교, 종부세 세액공제·재산세 합산 (정부안·참고용)",
    shortDesc: "재산세+종부세, 개편안 연도 비교",
    href: "/calculator/holding-tax",
  },
  {
    label: "08",
    title: "유기정기금 증여 계산기",
    description:
      "자녀·조카에게 매달 같은 금액을 주기로 약속했을 때의 증여재산 평가액과 예상 증여세를 계산하고, 평가명세서와 증여계약서를 바로 만듭니다.",
    result: "평가명세서·증여계약서 인쇄",
    shortDesc: "매달 주는 돈의 평가액과 증여세",
    href: "/calculator/annuity-gift",
  },
  // 세금 계산기가 아니라 서류 진단이라 번호와 "8종"에 넣지 않는다
  {
    label: "집을 살 때",
    title: "자금조달계획서 진단",
    description:
      "집 살 돈을 입력하면 합계가 매수가와 맞는지 확인하고, 증여받거나 빌린 돈에 필요한 준비를 알려 드립니다.",
    result: "확인할 점, 첨부서류, 계획서 초안까지 한 번에 정리",
    shortDesc: "자금 합계와 매수가 비교, 필요한 서류 안내",
    href: "/calculator/fund-plan",
  },
];

// 자주 쓰는 두 개(상속·증여, 자금조달계획서 진단)는 크게, 나머지는 목록으로
const FEATURED = ["/calculator/inherit-gift", "/calculator/fund-plan"];
const featured = FEATURED.map((h) => services.find((s) => s.href === h)!);
const rest = services.filter((s) => !FEATURED.includes(s.href));
// 번호("01")는 화면에서 빼고, 뜻이 있는 꼬리표("집을 살 때")만 보여 준다
const tag = (label: string) => (/^\d+$/.test(label) ? null : label);

const Arrow = ({ className = "" }: { className?: string }) => (
  <svg className={`w-5 h-5 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

export default function Services() {
  return (
    <>
      <div id="calculators" className="scroll-mt-16" />
      {/* ── Mobile ─────────────────────────── */}
      <section className="md:hidden bg-[#fbf9f4] px-5 py-14 w-full">
        <div className="mb-8">
          <p className="text-[13px] font-medium text-text-secondary mb-3 flex items-center gap-2"><DawnMark className="text-slate-400" />무료 세금 계산기 8종</p>
          <h2 className={`${serif.className} text-[24px] font-medium text-slate-900 leading-[1.35] tracking-tight`}>
            검색 10번 하는 시간에,
            <br />
            계산 1번이면 끝납니다.
          </h2>
        </div>

        <div className="flex flex-col gap-3">
          {featured.map((s) => (
            <Link key={s.href} href={s.href} className="no-underline bg-white rounded-2xl p-5 border border-ui-border active:bg-slate-50 transition-colors">
              {tag(s.label) && <span className="text-text-secondary text-[12px] mb-1 block">{tag(s.label)}</span>}
              <h3 className="text-[18px] font-semibold text-slate-900 leading-snug mb-1.5">{s.title}</h3>
              <p className="text-[14px] text-slate-500 leading-[1.55] tracking-tight mb-3">{s.description}</p>
              <p className="text-[13px] text-text-primary flex items-start gap-2"><DawnMark className="text-slate-400 mt-[3px]" />{s.result}</p>
            </Link>
          ))}
        </div>

        <ul className="mt-4 border-t border-ui-border" role="list">
          {rest.map((s) => (
            <li key={s.href} className="border-b border-ui-border">
              <Link href={s.href} className="no-underline flex items-center gap-4 py-4 active:bg-slate-50 transition-colors">
                <div className="flex-1 min-w-0">
                  <h3 className="text-[16px] font-semibold text-slate-900 leading-snug mb-0.5">{s.title}</h3>
                  <p className="text-[13px] text-slate-500 leading-[1.45] tracking-tight">{s.shortDesc}</p>
                </div>
                <Arrow className="text-slate-300" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6"><Link href="/updates" className="block text-center text-[14px] text-text-secondary underline underline-offset-4 hover:text-text-primary transition-colors">계산기 업데이트 내역과 근거 법령 보기</Link></div>
      </section>

      {/* ── Desktop: 왼쪽 제목, 오른쪽에 큰 카드 두 개와 나머지 목록 ─────────────────────────── */}
      <section className="hidden md:block pt-24 pb-28 px-6 bg-[#fbf9f4]">
        <div className="max-w-[1200px] mx-auto grid grid-cols-12 gap-10 lg:gap-16">
          <div className="col-span-12 lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="text-[14px] font-medium text-text-secondary mb-4 flex items-center gap-2"><DawnMark className="text-slate-400" />무료 세금 계산기 8종</p>
              <h2 className={`${serif.className} text-[32px] lg:text-[34px] font-medium text-text-primary tracking-tight leading-[1.25]`}>
                검색 10번 하는 시간에,
                <br />
                계산 1번이면 끝납니다
              </h2>
              <Link href="/updates" className="mt-8 inline-block text-[14px] text-text-secondary underline underline-offset-4 hover:text-text-primary transition-colors">계산기 업데이트 내역과 근거 법령 보기</Link>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-8">
            <div className="grid grid-cols-2 gap-5">
              {featured.map((s) => (
                <Link key={s.href} href={s.href} className="no-underline group bg-white rounded-2xl p-7 border border-ui-border hover:border-slate-300 transition-colors flex flex-col">
                  <span className="text-text-secondary text-[13px] mb-2 block min-h-[20px]">{tag(s.label) ?? "상속·증여"}</span>
                  <h3 className="text-[22px] font-semibold text-text-primary leading-snug mb-3 flex items-center justify-between gap-3">
                    {s.title}
                    <Arrow className="text-slate-300 group-hover:text-text-primary transition-colors" />
                  </h3>
                  <p className="text-[15px] leading-relaxed text-text-secondary mb-5 flex-grow">{s.description}</p>
                  <p className="text-[13px] text-text-primary flex items-start gap-2 pt-4 border-t border-ui-border"><DawnMark className="text-slate-400 mt-[3px]" />{s.result}</p>
                </Link>
              ))}
            </div>

            <ul className="mt-8 border-t border-ui-border" role="list">
              {rest.map((s) => (
                <li key={s.href} className="border-b border-ui-border">
                  <Link href={s.href} className="no-underline group grid grid-cols-12 items-center gap-6 py-5 px-2 -mx-2 rounded-lg hover:bg-ui-surface transition-colors">
                    <h3 className="col-span-4 text-[17px] font-semibold text-text-primary leading-snug">{s.title}</h3>
                    <p className="col-span-7 text-[14px] text-text-secondary leading-relaxed">{s.description}</p>
                    <Arrow className="col-span-1 justify-self-end text-slate-300 group-hover:text-text-primary transition-colors" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
