import PageHero from "@/components/PageHero";
import { serif } from "@/lib/fonts";
import Footer from "@/components/Footer";
import ContactForm from "@/components/income-tax/ContactForm";
import { getVatSeason } from "@/lib/season";

// 다음 신고기(1기 7월 / 2기 1월)와 마감일을 날짜로 자동 계산 (하루 1회 갱신)
export const revalidate = 86400;

const FEES = [
  { type: "일반과세자", price: "11만원" },
  { type: "간이과세자", price: "8.8만원" },
];

const INCLUDED = [
  "매출·매입 자료 정리 및 검토",
  "신용카드·현금영수증 매입세액공제 반영",
  "부가가치세 신고서 작성 및 홈택스 전자신고",
  "대표세무사 2인 크로스체크 후 제출",
];

export default function VatPage() {
  const vat = getVatSeason();
  return (
    <div className="min-h-screen bg-[#f6f2ea]">
      <PageHero
        compact
        image="/dawn/ko-3-sunrise.jpg"
        eyebrow={`${vat.period} · ${vat.isOpen ? "접수 중" : "사전 접수 중"}`}
        title={<>부가가치세 신고,<br />세무사가 직접 접수합니다</>}
        desc={
          <>
            <span className="sm:hidden">
              <b className="text-white">대표세무사 2인</b>이 크로스체크합니다.
              <br />
              신고기한은 <b className="text-white">{vat.label}</b>.
              <br />
              연락처만 남기면 24시간 내 연락.
            </span>
            <span className="hidden sm:inline">
              복잡한 매입·매출, <b className="text-white">대표세무사 2인이 크로스체크</b>로 정확하게.
              <br />
              신고기한 <b className="text-white">{vat.label}</b> — 이름·연락처만 남기면 24시간 내 연락드립니다.
            </span>
          </>
        }
      >
        <a
          href="#inquiry-form"
          className="inline-flex items-center gap-2 mt-8 px-6 py-3.5 rounded-lg bg-white text-[#0b1326] text-[15px] font-semibold hover:bg-[#e6d5b3] transition-colors no-underline"
        >
          지금 신고 접수하기 →
        </a>
      </PageHero>
      <main>
        <section className="border-b border-[#0b1326]/10">
          <div className="max-w-[900px] mx-auto px-5 py-14 lg:py-20 text-center">
            <h2 className={`${serif.className} text-[24px] lg:text-[32px] font-medium text-[#0b1326] mb-2`}>신고대행 수수료</h2>
            {/* 요금 카드 */}
            <div className="grid sm:grid-cols-2 gap-4 max-w-[560px] mx-auto mt-8">
              {FEES.map((f) => (
                <div
                  key={f.type}
                  className="rounded-2xl border border-ui-border bg-white p-6 shadow-sm"
                >
                  <div className="text-[14px] font-bold text-text-secondary mb-1.5">{f.type}</div>
                  <div className={`${serif.className} text-[36px] font-medium text-[#0b1326] leading-none tabular-nums`}>
                    {f.price}
                    <span className="text-[22px] text-[#9a7b4f] align-top">~</span>
                  </div>
                  <div className="text-[12px] text-slate-500 mt-2">부가세 포함 · 부터</div>
                </div>
              ))}
            </div>
            <p className="text-[12.5px] text-slate-500 mt-3">
              ※ 기본 수수료 기준이며, 매출·업종 규모에 따라 달라질 수 있습니다.
            </p>

          </div>
        </section>

        {/* 포함 내역 */}
        <section className="max-w-[900px] mx-auto px-5 py-14 lg:py-20">
          <h2 className={`${serif.className} text-[24px] lg:text-[32px] font-medium text-[#0b1326] text-center mb-8`}>
            접수하면 이렇게 진행됩니다
          </h2>
          <div className="grid sm:grid-cols-2 gap-3 max-w-[640px] mx-auto">
            {INCLUDED.map((it, i) => (
              <div
                key={i}
                className="flex items-start gap-3 rounded-xl border border-[#0b1326]/10 bg-white p-4"
              >
                <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-[#0b1326] text-white flex items-center justify-center text-[11px] font-bold">
                  ✓
                </span>
                <span className="text-[14px] text-text-primary font-medium leading-snug">{it}</span>
              </div>
            ))}
          </div>
          <p className="text-center text-[13px] text-text-secondary mt-6">
            ※ 자료가 준비되지 않으셨어도 접수 후 안내해 드립니다. 기한후신고도 가능합니다.
          </p>
        </section>

        {/* 접수 폼 */}
        <div className="border-t border-ui-border bg-white">
          <ContactForm variant="vat" />
        </div>
      </main>
      <Footer />
    </div>
  );
}
