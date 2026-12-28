import Link from "next/link";
import Footer from "@/components/Footer";
import PageHero, { PhotoBand, SectionTitle } from "@/components/PageHero";
import { serif } from "@/lib/fonts";
import { CHECKED_ON, dt, evaluate } from "@/lib/fundPlan/criteria";
import { samplePlan } from "@/lib/fundPlan/plan";
import { FundBar, Verdict } from "./Summary";

/*
  자금조달계획서 진단의 소개 화면. 홈페이지의 다른 안쪽 화면과 같은 짜임(풍경 머리, 종이색, 명조 제목)이다.
  예시 결과는 가상 예시(samplePlan)를 실제 판정 기준으로 계산해 보여 준다. 숫자를 따로 적어 두지 않는다.
  이전의 움직이는 첫 화면은 Landing.tsx, StageMotion.tsx, landing.css 에 그대로 보관되어 있다(쓰지 않음).
*/
const STEPS: [string, string][] = [
  ["살 집", "매수가와 지역, 명의를 입력합니다."],
  ["마련한 돈", "예금, 증여와 상속, 대출, 가족에게 빌리는 돈처럼 큰 항목만 입력합니다."],
  ["결과", "합계가 매수가와 맞는지, 어디를 확인해야 하는지 보여 드립니다."],
];
const LEVEL_COLOR = { check: "text-[#a8432f]", look: "text-[#8a6a3c]", info: "text-slate-600" } as const;
const btn = "inline-flex items-center justify-center h-[52px] px-8 rounded-md text-[16px] font-semibold no-underline transition-colors";

export default function Intro() {
  const res = evaluate(samplePlan());
  const c = res.ctx;
  return (
    <div className="min-h-screen bg-[#f6f2ea]">
      <PageHero image="/dawn/ko-3-sunrise.jpg" eyebrow="자금조달계획서 진단"
        title={<>자금조달계획서,<br />내기 전에 금액부터 맞춰 보세요.</>}
        desc="계획서를 내기 전에 한 번 맞춰 보세요. 금액이 맞는지, 미리 살펴볼 곳은 없는지 확인할 수 있습니다.">
        <div className="mt-9 flex flex-col sm:flex-row gap-3">
          <Link href="/calculator/fund-plan/check" className={`${btn} bg-white text-[#0b1326] hover:bg-white/90`}>진단 시작하기</Link>
          <Link href="/calculator/fund-plan/notice" className={`${btn} border border-white/50 text-white hover:bg-white/10`}>소명 요청을 받으셨나요?</Link>
        </div>
        <p className="mt-6 text-[14px] text-white/65">입력하신 금액은 저장되지 않습니다.</p>
      </PageHero>

      <section className="max-w-[1100px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
        <SectionTitle no="01" title="두 가지만 입력하면 됩니다" />
        <ol className="list-none m-0 p-0 grid md:grid-cols-3 gap-0 border-t border-[#0b1326]">
          {STEPS.map(([name, body], i) => (
            <li key={name} className="py-7 md:py-9 md:pr-10 border-b border-ui-border md:border-b-0">
              <span className={`${serif.className} block text-[15px] text-[#9a7b4f] mb-3`}>{String(i + 1).padStart(2, "0")}</span>
              <h3 className={`${serif.className} text-[22px] font-medium text-[#0b1326] mb-2`}>{name}</h3>
              <p className="text-[15px] text-[#5b6170] leading-[1.75]">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-[#fbf9f4] border-y border-ui-border">
        <div className="max-w-[1100px] mx-auto px-6 lg:px-10 py-16 lg:py-24 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-10 lg:gap-16 items-start">
          <div>
            <SectionTitle no="02" title="어디를 먼저 봐야 하는지 짚어 드립니다" />
            <p className="text-[16px] text-[#5b6170] leading-[1.8]">증여받은 돈, 가족에게 빌린 돈처럼 계획서를 내기 전에 살펴볼 곳을 찾아 드립니다. 어떻게 준비할지는 상담에서 통장과 서류를 보고 함께 정리합니다.</p>
            <Link href="/calculator/fund-plan/check?example=1" className="inline-block mt-7 text-[15px] font-semibold text-[#8a6a3c] underline underline-offset-4 hover:text-[#0b1326]">예시 결과 전체 보기</Link>
          </div>
          <div className="bg-white border border-ui-border rounded-lg p-6 md:p-9">
            <p className="text-[13px] tracking-[0.18em] text-[#8a6a3c] mb-3">가상 예시입니다</p>
            <Verdict c={c} big />
            <div className="mt-6"><FundBar c={c} /></div>
            <ul className="list-none m-0 mt-6 p-0 border-t border-ui-border">
              {res.signals.filter((x) => x.level !== "info").slice(0, 3).map((x) => (
                <li key={x.id} className="py-3.5 border-b border-ui-border">
                  <span className={`block text-[13px] font-semibold mb-0.5 ${LEVEL_COLOR[x.level]}`}>{x.levelLabel}</span>
                  <span className="text-[15px] md:text-[16px] font-medium text-text-primary leading-[1.6]">{x.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <PhotoBand image="/dawn/ko-4-morning.jpg">
        <div className="max-w-[1100px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
          <h2 className={`${serif.className} text-[26px] lg:text-[36px] font-medium leading-[1.3]`}>지금 아는 금액만 입력해 보셔도 됩니다.</h2>
          <p className="mt-4 text-[15px] lg:text-[16px] text-white/75 leading-[1.8] max-w-[620px]">입력하신 금액은 저장되지 않으며, 화면을 닫으면 사라집니다. 이름과 주민등록번호는 입력받지 않습니다.</p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Link href="/calculator/fund-plan/check" className={`${btn} bg-[#e6d5b3] text-[#0b1326] hover:bg-white`}>진단 시작하기</Link>
            <Link href="/calculator/fund-plan/check?example=1" className={`${btn} border border-white/50 text-white hover:bg-white/10`}>예시 결과 보기</Link>
          </div>
          <p className="mt-8 text-[13px] text-white/55 leading-[1.7]">법령을 마지막으로 확인한 날은 {dt(CHECKED_ON)}입니다. 이후 법령이나 규제지역이 바뀌었을 수 있습니다.</p>
        </div>
      </PhotoBand>

      <Footer />
    </div>
  );
}
