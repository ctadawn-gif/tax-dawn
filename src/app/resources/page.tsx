import Link from "next/link";
import PageHero, { SectionTitle, PhotoBand } from "@/components/PageHero";
import { serif } from "@/lib/fonts";
import Footer from "@/components/Footer";

type Resource = {
  title: string;
  desc: string;
  href?: string;
  icon: string;
  badge?: string;
  cta?: string;
  ready: boolean;
};

const RESOURCES: Resource[] = [
  {
    title: "차용증 자동작성",
    desc: "빈칸만 채우면 금전소비대차 계약서가 완성됩니다. 가족 간 차용 증여세 안전선(4.6%·무이자 2.17억)과 상환계획까지 자동 점검.",
    href: "/loan-agreement",
    icon: "doc",
    ready: true,
  },
  {
    title: "증여·차용 혼합 계산기",
    desc: "받는 돈을 증여와 차용으로 나눴을 때의 증여세, 이자에서 떼는 세금, 건강보험료를 5년·10년·15년으로 견주어 봅니다. 참고용 어림입니다.",
    href: "/office/gift-loan-mix",
    icon: "calc",
    badge: "참고용",
    cta: "계산해 보기 →",
    ready: true,
  },
  {
    title: "대출 계산기",
    desc: "달마다 갚을 돈, 빌릴 수 있는 금액의 어림, DSR·DTI·LTV 비율을 계산합니다. 참고용 어림이며 대출 승인이나 한도를 보장하지 않습니다.",
    href: "/office/loan",
    icon: "bank",
    badge: "참고용",
    cta: "계산해 보기 →",
    ready: true,
  },
];

// 줄 아이콘(굵기 1.5). 이모지 대신 쓴다.
function Icon({ name }: { name: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden>
      {name === "doc" && (<><path {...common} d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path {...common} d="M14 3v5h5M9 13h6M9 17h4" /></>)}
      {name === "calc" && (<><rect {...common} x="5" y="3" width="14" height="18" rx="2" /><path {...common} d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" /></>)}
      {name === "bank" && (<><path {...common} d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" /></>)}
    </svg>
  );
}

export default function ResourcesPage() {
  const ready = RESOURCES.filter((r) => r.ready && r.href);
  return (
    <div className="min-h-screen bg-[#f6f2ea]">
      <PageHero
        image="/dawn/ko-3-sunrise.jpg"
        eyebrow="세무회계 새벽 · 무료 제공"
        title="자료실"
        desc="실무에 바로 쓰는 무료 서식·자료를 모았습니다. 로그인 없이 사용하세요."
      />

      <main className="max-w-[1100px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
        <SectionTitle no="01" title="서식과 계산기" />
        <ul className="border-t border-[#0b1326]/15">
          {ready.map((r, i) => (
            <li key={r.title} className="border-b border-[#0b1326]/10">
              <Link href={r.href!} className="group grid grid-cols-[auto_1fr] md:grid-cols-[64px_56px_1fr_auto] items-start md:items-center gap-x-5 gap-y-2 py-7 lg:py-8 no-underline">
                <span className={`${serif.className} hidden md:block text-[22px] text-[#9a7b4f]`}>{String(i + 1).padStart(2, "0")}</span>
                <span className="w-12 h-12 rounded-full border border-[#0b1326]/15 bg-white flex items-center justify-center text-[#0b1326] group-hover:bg-[#0b1326] group-hover:text-white transition-colors">
                  <Icon name={r.icon} />
                </span>
                <span className="block">
                  <span className="flex items-center gap-3 mb-1.5">
                    <span className={`${serif.className} text-[20px] lg:text-[22px] font-medium text-[#0b1326]`}>{r.title}</span>
                    {r.badge && <span className="text-[12px] text-[#9a7b4f] border border-[#9a7b4f]/40 rounded px-1.5 py-0.5">{r.badge}</span>}
                  </span>
                  <span className="block text-[14px] lg:text-[15px] text-[#5b6170] leading-[1.7] max-w-[640px]">{r.desc}</span>
                </span>
                <span className="col-start-2 md:col-start-auto text-[14px] font-semibold text-[#0b1326] whitespace-nowrap group-hover:underline underline-offset-4">
                  {r.cta ?? "바로 작성하기 →"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>

      <PhotoBand image="/dawn/ko-1-night.jpg">
        <div className="max-w-[1100px] mx-auto px-6 lg:px-10 py-16 lg:py-20 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <p className={`${serif.className} text-[22px] lg:text-[30px] font-medium leading-[1.4]`}>더 궁금하신 내용이 있으신가요?</p>
          <Link href="/#contact" className="shrink-0 px-6 py-3.5 bg-white text-[#0b1326] rounded-lg text-[15px] font-semibold hover:bg-white/90 transition-colors no-underline self-start md:self-auto">
            상담 문의 →
          </Link>
        </div>
      </PhotoBand>

      <Footer />
    </div>
  );
}
