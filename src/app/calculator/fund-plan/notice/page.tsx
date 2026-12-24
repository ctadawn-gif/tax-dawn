import type { Metadata } from "next";
import Link from "next/link";
import PenaltyLookup from "@/components/fund-plan/PenaltyLookup";

export const metadata: Metadata = {
  title: "자금조달 소명 요청을 받았을 때 준비하는 순서",
  description: "자금조달 소명 요청을 받으셨나요? 공문 확인부터 자료 정리, 제출한 뒤 보관까지 순서대로 정리했습니다.",
  alternates: { canonical: "/calculator/fund-plan/notice" },
};

const STEPS: [string, string][] = [
  ["공문에서 제출 기한, 요구 자료, 제출 방법부터 확인하세요.", "공문이 여러 장이면 빠진 장이 없는지 확인하세요. 요구하는 자료의 범위와 기간(예: 지급일 전후 몇 주의 거래내역)은 기관마다 다릅니다. 기한까지 준비하기 어려우면 공문에 적힌 담당자에게 연장할 수 있는지 문의하세요. 연장 여부는 해당 기관이 정합니다."],
  ["제출할 자료를 세 가지로 나누세요.", "보통 매매계약서 사본, 거래대금을 지급한 내역(계약금, 중도금, 잔금 이체 기록), 자금을 어떻게 마련했는지 보여 주는 자료를 요구합니다. 양식과 첨부서류는 기관마다 다르므로 받으신 공문을 기준으로 준비하세요."],
  ["통장을 보며 돈의 흐름을 정리하세요.", "매도인에게 보낸 돈이 어느 계좌에서 나갔는지, 그 계좌에는 언제 어디서 들어온 돈인지 날짜순으로 적으세요. 기억이나 처음 계획이 아니라 통장에 찍힌 금액을 원 단위까지 그대로 적어야 합니다."],
  ["처음 낸 계획서와 실제가 다르면, 달라진 내용과 이유를 사실대로 적으세요.", "항목별로 계획서 금액, 실제 금액, 차액을 나란히 적고 이유를 쓰세요(예: 계획서를 낼 때는 대출 은행과 한도가 정해지지 않았음). 계획서에 맞추려고 사실과 다르게 적으면 안 됩니다."],
  ["가족에게 받은 돈은 증여인지 빌린 돈인지부터 확인하세요.", "증여라면 증여세를 신고했는지, 기한이 남았는지 확인하세요. 빌린 돈이라면 그 사실과 금액을 보여 줄 자료(입금 내역, 이자와 원금을 갚은 이체 내역, 차용증)를 모으세요. 작성일을 과거 날짜로 적은 서류를 만들면 안 됩니다."],
  ["자료를 내지 않거나 거짓으로 내면 과태료 대상입니다.", "거래대금 지급을 증명할 자료를 내지 않거나 거짓으로 내면 3천만원 이하(법 제28조 제1항 제3호), 그 밖의 자료를 내지 않거나 거짓으로 내면 500만원 이하(같은 조 제2항 제4호)의 과태료가 부과될 수 있습니다. 거래대금 증명 자료에 대한 과태료는 시행령 별표 3에 신고가격 구간별로 정해져 있습니다."],
  ["제출한 뒤에는 접수됐는지 확인하고, 같은 자료를 한 부 보관하세요.", "계획서 유의사항에는 제출한 계획서가 국세청 등 관계기관에 통보되어 조사 참고자료로 쓰일 수 있다고 적혀 있습니다. 나중에 같은 내용을 다시 설명해야 할 수 있으니 제출한 자료를 그대로 보관하세요."],
];

// 자주 묻는 질문. 답은 위 준비 순서(STEPS)의 문장을 그대로 쓴다. 새 세법 사실을 여기서 따로 적지 않는다.
const FAQ: [string, string][] = [
  ["소명 요청 공문을 받으면 무엇부터 해야 하나요?", `${STEPS[0][0]} ${STEPS[0][1]}`],
  ["어떤 자료를 내야 하나요?", STEPS[1][1]],
  ["처음 낸 자금조달계획서와 실제 금액이 다르면 어떻게 하나요?", `${STEPS[3][0]} ${STEPS[3][1]}`],
  ["가족에게 받은 돈은 어떻게 설명해야 하나요?", `${STEPS[4][0]} ${STEPS[4][1]}`],
  ["자료를 내지 않으면 어떻게 되나요?", STEPS[5][1]],
  ["진단에 입력한 금액은 저장되나요?", "입력하신 금액은 저장되지 않으며, 화면을 닫으면 사라집니다."],
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

export default function FundPlanNoticePage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky md:static top-0 z-50 flex items-center justify-between h-[48px] md:h-auto px-5 lg:px-20 md:py-5 max-w-[1440px] mx-auto bg-white border-b border-slate-100 md:border-0">
        <Link href="/" className="no-underline text-[14px] font-medium text-slate-800 tracking-tight">
          <span className="md:hidden">세무회계 새벽</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="세무회계 새벽" className="hidden md:block h-12 w-auto" />
        </Link>
        <Link href="/contact" className="no-underline px-3 md:px-4 py-1.5 md:py-2.5 rounded-lg bg-brand-blue text-white text-[12px] md:text-sm font-bold md:font-semibold">상담 문의</Link>
      </header>
      <main className="max-w-[760px] mx-auto px-5 pt-8 md:pt-14 pb-24">
        <h1 className="text-[26px] md:text-[38px] font-semibold text-text-primary tracking-tight leading-[1.3] mb-4">소명 요청을 받았을 때 준비하는 순서</h1>
        <p className="text-[16px] text-slate-600 leading-[1.75] mb-10">신고관청은 신고 내용이 사실인지 확인하기 위해 거래계약서, 거래대금 지급을 증명할 자료 등을 요구할 수 있습니다(부동산 거래신고 등에 관한 법률 제6조 제1항). 아래는 일반적인 안내이며, 제출할 자료와 기한은 받으신 공문을 기준으로 확인하세요.</p>
        <ol className="list-none m-0 p-0 border-t border-ui-border">
          {STEPS.map(([title, body], i) => (
            <li key={title} className="flex gap-4 py-6 border-b border-ui-border">
              <span className="shrink-0 w-7 text-[20px] font-semibold text-brand-blue tabular-nums leading-[1.45]">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <h2 className="text-[18px] md:text-[20px] font-semibold text-text-primary leading-[1.45] mb-2">{title}</h2>
                <p className="text-[16px] text-slate-700 leading-[1.75]">{body}</p>
                {i === 5 && <PenaltyLookup />}
              </div>
            </li>
          ))}
        </ol>
        <section className="mt-14">
          <h2 className="text-[22px] md:text-[26px] font-semibold text-text-primary tracking-tight mb-4">자주 묻는 질문</h2>
          <div className="border-t border-ui-border">
            {FAQ.map(([q, a]) => (
              <details key={q} className="border-b border-ui-border group">
                <summary className="cursor-pointer list-none py-5 flex items-start justify-between gap-4 text-[17px] font-semibold text-text-primary leading-[1.5]">
                  <span>{q}</span>
                  <span aria-hidden className="shrink-0 text-[#9a7b4f] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="pb-6 text-[16px] text-slate-700 leading-[1.75]">{a}</p>
              </details>
            ))}
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
        </section>
        <div className="flex flex-col sm:flex-row gap-3 mt-10">
          <Link href="/calculator/fund-plan/check" className="no-underline flex items-center justify-center h-[54px] px-8 rounded-xl bg-brand-blue text-white text-[17px] font-semibold hover:bg-blue-700 transition-colors">실제 지급한 금액으로 진단해 보기</Link>
          <Link href="/calculator/fund-plan" className="no-underline flex items-center justify-center h-[54px] px-8 rounded-xl border border-slate-300 text-text-primary text-[17px] font-semibold hover:border-brand-blue hover:text-brand-blue transition-colors">첫 화면으로</Link>
        </div>
      </main>
    </div>
  );
}
