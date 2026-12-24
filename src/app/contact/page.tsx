import type { Metadata } from "next";
import AnnouncementBar from "@/components/AnnouncementBar";
import PageHero from "@/components/PageHero";
import Footer from "@/components/Footer";
import ContactForm from "@/components/income-tax/ContactForm";

export const metadata: Metadata = {
  title: "상담 신청",
  description:
    "종합소득세, 부가세, 상속·증여세, 양도세, 자금조달 등 세무 업무 전반에 대해 상담을 신청하세요. 대표세무사 2인이 직접 답변드립니다.",
  alternates: { canonical: "/contact" },
};

// 상단 안내 바(시즌 문구)를 날짜 기준으로 갱신
export const revalidate = 86400;

export default function ContactPage() {
  return (
    <>
      <AnnouncementBar />
      <PageHero
        compact
        image="/dawn/ko-4-morning.jpg"
        eyebrow="상담 안내"
        title="상담 신청"
        desc={<>번호를 남겨주시면 구체적인 사안 파악을 위해 세무사가 먼저 문자를 보내드립니다.<br />영업시간 평일 09:00 ~ 19:00 (주말·공휴일 휴무)</>}
      />
      <main className="bg-[#f6f2ea]">
        {/* 상단 안내·빠른 연락 카드 없이 간편 상담 신청 폼만 노출 */}
        <ContactForm variant="general" />
        <p className="max-w-[640px] mx-auto px-5 pt-12 pb-20 text-center text-[14px] text-slate-600 leading-relaxed">영업시간 평일 09:00 ~ 19:00 (주말·공휴일 휴무)<br />시간 외 문의는 문자나 이메일(<a href="mailto:cta.dawn@gmail.com" className="underline underline-offset-2">cta.dawn@gmail.com</a>)로 남겨 주시면 확인 후 답변드립니다.</p>
      </main>
      <Footer />
    </>
  );
}
