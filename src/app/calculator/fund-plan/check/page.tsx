import type { Metadata } from "next";
import Link from "next/link";
import CalculatorShareBar from "@/components/CalculatorShareBar";
import RelatedPosts from "@/components/blog/RelatedPosts";
import Diagnosis from "@/components/fund-plan/Diagnosis";
import { CHECKED_ON, SIGNALS, dt } from "@/lib/fundPlan/criteria";

export const metadata: Metadata = {
  title: "자금조달계획서 진단하기",
  description: "집 살 돈을 입력하면 합계가 매수가와 맞는지, 무엇을 준비해야 하는지 알려 드립니다. 입력하신 금액은 저장되지 않습니다.",
  alternates: { canonical: "/calculator/fund-plan" },
};

export default async function FundPlanCheckPage({ searchParams }: { searchParams: Promise<{ example?: string }> }) {
  const example = (await searchParams).example === "1"; // 가상 예시 보기. 손님이 넣은 값은 주소에 싣지 않는다.
  return (
    <div className="min-h-screen bg-white">
      <header className="md:hidden sticky top-0 z-50 flex items-center justify-between h-[48px] px-5 bg-white border-b border-slate-100">
        <Link href="/" className="no-underline text-[14px] font-medium text-slate-800 tracking-tight">세무회계 새벽</Link>
        <Link href="/contact" className="no-underline px-3 py-1.5 rounded-lg bg-brand-blue text-white text-[12px] font-bold tracking-tight">상담하기 →</Link>
      </header>
      <nav className="hidden md:flex justify-between items-center px-6 lg:px-20 py-5 max-w-[1440px] mx-auto bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Link href="/" className="no-underline"><img src="/logo.png" alt="세무회계 새벽" className="h-10 md:h-12 w-auto" /></Link>
        <Link href="/contact" className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-brand-blue text-white hover:bg-blue-700 transition-colors no-underline">상담 문의</Link>
      </nav>

      <main className="px-4 md:px-6 pt-8 md:pt-12 pb-24 md:pb-32">
        <div className="max-w-[1200px] mx-auto">
          <div className="no-print text-center mb-8 md:mb-12">
            <h1 className="text-[28px] md:text-5xl font-semibold text-text-primary tracking-tight leading-tight mb-4">자금조달계획서 진단</h1>
            <p className="text-[16px] md:text-lg text-slate-600 leading-relaxed">
              집 살 돈을 계획서 순서대로 입력해 보세요. <br className="hidden md:block" />
              합계가 매수가와 맞는지, 무엇을 준비해야 하는지 알려 드립니다.
            </p>
            <p className="mt-3 text-[15px] text-slate-600">모두 {SIGNALS.length}가지 항목을 확인하며, 입력하신 금액은 저장되지 않습니다.</p>
          </div>

          <Diagnosis key={String(example)} example={example} />

          <section className="no-print bg-slate-50 rounded-xl p-5 md:p-6 border border-ui-border mt-10 mb-8">
            <h2 className="text-[16px] font-semibold text-text-primary mb-3">꼭 읽어 주세요</h2>
            <ul className="space-y-2 text-[15px] text-slate-700 leading-relaxed pl-5 list-disc">
              <li>이 진단은 법령 기준에 따른 일반적인 안내입니다. 실제 사정에 따라 결론이 달라질 수 있습니다.</li>
              <li>확인할 점이 나왔다고 세금이나 과태료가 확정되는 것은 아닙니다. 반대로 확인할 점이 없다고 문제가 없다는 뜻도 아닙니다. 어떤 결과도 보장하지 않습니다.</li>
              <li>입력하신 금액은 저장되지 않으며, 화면을 닫거나 새로 고치면 사라집니다. 상담 신청서에 함께 담기를 선택하신 경우에만 요약이 신청 화면으로 넘어갑니다.</li>
              <li>이름, 주민등록번호, 계좌번호, 주소는 필요하지 않으니 입력하지 마세요.</li>
              <li>투기과열지구와 조정대상지역은 아래 확인일까지 발표된 내용을 기준으로 안내하며, 이후 바뀌었을 수 있습니다. 토지거래허가구역은 정부가 발표한 범위와 기간만 안내할 뿐, 주소별로 해당 여부를 확인해 드리지는 않습니다. 정확한 내용은 관할 시청, 군청, 구청에 확인하세요.</li>
              <li>법령을 마지막으로 확인한 날은 {dt(CHECKED_ON)}입니다. 이후 법이 바뀌었을 수 있습니다.</li>
            </ul>
          </section>

          <CalculatorShareBar title="자금조달계획서 진단" description="집 살 돈을 입력하고 매수가와 맞는지 확인해 보세요." slug="fund-plan" />
          <RelatedPosts k="fund-plan" />
        </div>
      </main>
    </div>
  );
}
