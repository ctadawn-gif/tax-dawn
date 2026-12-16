import type { Metadata } from "next";
import Link from "next/link";
import CalculatorShareBar from "@/components/CalculatorShareBar";
import RelatedPosts from "@/components/blog/RelatedPosts";
import Diagnosis from "@/components/fund-plan/Diagnosis";
import { CHECKED_ON, SIGNALS, dt } from "@/lib/fundPlan/criteria";

export const metadata: Metadata = {
  title: "자금조달계획서 진단하기",
  description: "집을 사는 돈을 서식의 칸 순서대로 넣으면 매수가와 합계가 맞는지, 무엇을 미리 준비할지 알려 드립니다. 넣은 숫자는 저장하지 않습니다.",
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
              집을 사는 돈을 서식의 칸 순서대로 넣으면 <br className="hidden md:block" />
              매수가와 맞는지, 무엇을 미리 준비할지 보여 드립니다.
            </p>
            <p className="mt-3 text-[15px] text-slate-600">살펴보는 항목은 {SIGNALS.length}가지이고, 넣으신 숫자는 저장하지 않습니다.</p>
          </div>

          <Diagnosis key={String(example)} example={example} />

          <section className="no-print bg-slate-50 rounded-xl p-5 md:p-6 border border-ui-border mt-10 mb-8">
            <h2 className="text-[16px] font-semibold text-text-primary mb-3">꼭 읽어 주세요</h2>
            <ul className="space-y-2 text-[15px] text-slate-700 leading-relaxed pl-5 list-disc">
              <li>이 화면은 법령에 적힌 기준으로 계산한 일반적인 안내입니다. 개별 사실관계에 따라 결론이 달라집니다.</li>
              <li>확인할 점이 나왔다고 해서 과세나 과태료가 정해지는 것이 아니며, 확인할 점이 없다고 해서 문제가 없다는 뜻도 아닙니다. 어떤 결과도 보장하지 않습니다.</li>
              <li>넣으신 숫자는 이 화면 안에서만 계산되고, 화면을 닫거나 새로 고치면 사라집니다. 상담 신청서에 함께 담겠다고 고르신 때에만 요약이 신청 화면으로 넘어갑니다.</li>
              <li>이름, 주민등록번호, 계좌번호, 주소는 받지 않습니다. 넣지 마세요.</li>
              <li>투기과열지구와 조정대상지역은 대조한 날 기준의 지정 발표를 옮겨 보여 드리는 것이며, 그 뒤에 바뀌었을 수 있습니다. 토지거래허가구역은 정부 발표에 나온 범위와 기간만 안내하며, 주소로 판정하지 않습니다. 관할 신고관청에 확인하세요.</li>
              <li>판정 기준을 법령 원문과 대조한 날은 {dt(CHECKED_ON)}입니다. 그 뒤에 법이 바뀌었을 수 있습니다.</li>
            </ul>
          </section>

          <CalculatorShareBar title="자금조달계획서 진단" description="집 사는 돈을 칸 순서대로 넣고 매수가와 맞는지 확인해 보세요." slug="fund-plan" />
          <RelatedPosts k="fund-plan" />
        </div>
      </main>
    </div>
  );
}
