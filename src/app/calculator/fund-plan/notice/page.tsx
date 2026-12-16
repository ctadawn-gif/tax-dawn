import type { Metadata } from "next";
import Link from "next/link";
import PenaltyLookup from "@/components/fund-plan/PenaltyLookup";

export const metadata: Metadata = {
  title: "자금조달 소명 요청을 받았을 때 하는 일의 순서",
  description: "신고관청에서 자금조달 소명 요청을 받았을 때 공문 확인부터 자료 정리, 제출 뒤 보관까지 하는 일을 순서대로 정리했습니다.",
  alternates: { canonical: "/calculator/fund-plan/notice" },
};

const STEPS: [string, string][] = [
  ["공문에서 기한, 요구 항목, 내는 방법을 먼저 적어 둡니다.", "공문이 여러 쪽이면 모든 쪽을 받았는지 확인합니다. 요구하는 자료의 범위와 기간(예: 지급일 앞뒤 몇 주의 거래내역)은 기관마다 다르게 적혀 있습니다. 기한까지 준비가 어렵다면 공문에 적힌 담당자에게 연장이 되는지 묻습니다. 연장 여부는 그 기관이 정합니다."],
  ["낼 것을 세 묶음으로 나눕니다.", "공문에 흔히 적히는 묶음은 매매계약서 사본, 거래대금을 지급한 내역(계약금, 중도금, 잔금이 나간 이체 기록), 자금을 어떻게 마련했는지 보여 주는 자료입니다. 양식과 붙일 서류는 공문이 기준이며 기관마다 다릅니다."],
  ["통장 순서대로 돈의 흐름을 적습니다.", "지급일마다 매도인에게 간 돈이 어느 계좌에서 나갔는지, 그 계좌에 그 돈이 언제 어디서 들어왔는지를 날짜순으로 적습니다. 기억이나 처음 계획이 아니라 통장에 찍힌 숫자를 원 단위까지 그대로 씁니다."],
  ["처음 낸 계획서와 실제가 다르면, 다른 부분과 이유를 사실대로 정리합니다.", "항목마다 계획서 금액, 실제 금액, 차이를 나란히 적고 이유를 적습니다(예: 계획서를 낼 때는 대출 은행과 한도가 정해지지 않았다). 실제와 다르게 맞추어 적지 않습니다."],
  ["가족에게서 온 돈은 증여인지 빌린 돈인지부터 정합니다.", "증여라면 증여세 신고 여부와 기한을 확인합니다. 빌린 돈이라면 빌린 사실과 금액을 보여 줄 자료(입금 내역, 이자와 원금을 갚은 이체 내역, 차용증)를 모읍니다. 날짜를 과거로 적은 서류는 만들지 않습니다."],
  ["자료를 내지 않거나 거짓으로 내면 과태료 대상입니다.", "거래대금 지급을 증명할 수 있는 자료를 내지 않거나 거짓으로 내면 3천만원 이하(법 제28조 제1항 제3호), 그 밖의 자료를 내지 않거나 거짓으로 내면 500만원 이하(같은 조 제2항 제4호)의 과태료 규정이 있습니다. 시행령 별표 3은 앞의 경우를 신고가격 구간별로 정해 두었습니다."],
  ["내고 나서는 받았는지 확인하고, 낸 자료 한 벌을 그대로 보관합니다.", "제출한 계획서는 국세청 등 관계기관에 통보되어 조사의 참고자료로 쓰일 수 있다고 서식 유의사항에 적혀 있습니다. 나중에 같은 설명을 다시 해야 할 수 있으므로 낸 것과 같은 자료를 보관합니다."],
];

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
        <h1 className="text-[26px] md:text-[38px] font-semibold text-text-primary tracking-tight leading-[1.3] mb-4">소명 요청을 받았을 때 하는 일의 순서</h1>
        <p className="text-[16px] text-slate-600 leading-[1.75] mb-10">신고관청은 신고 내용이 사실인지 확인하려고 거래계약서, 거래대금 지급을 증명할 수 있는 자료 등을 내라고 요구할 수 있습니다(부동산 거래신고 등에 관한 법률 제6조 제1항). 아래 순서는 일반적인 안내이며, 실제로 낼 것과 기한은 받으신 공문이 기준입니다.</p>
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
        <div className="flex flex-col sm:flex-row gap-3 mt-10">
          <Link href="/calculator/fund-plan/check" className="no-underline flex items-center justify-center h-[54px] px-8 rounded-xl bg-brand-blue text-white text-[17px] font-semibold hover:bg-blue-700 transition-colors">실제로 치른 내용으로 숫자 넣어 보기</Link>
          <Link href="/calculator/fund-plan" className="no-underline flex items-center justify-center h-[54px] px-8 rounded-xl border border-slate-300 text-text-primary text-[17px] font-semibold hover:border-brand-blue hover:text-brand-blue transition-colors">처음 화면으로</Link>
        </div>
      </main>
    </div>
  );
}
