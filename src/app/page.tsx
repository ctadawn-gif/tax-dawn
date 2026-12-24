import type { Metadata } from "next";
import AnnouncementBar from "@/components/AnnouncementBar";
import Navbar from "@/components/Navbar";
import HelpHero from "@/components/HelpHero";
import Problem from "@/components/Problem";
import Services from "@/components/Services";
import Testimonials from "@/components/Testimonials";
import CTA from "@/components/CTA";
import Location from "@/components/Location";
import Footer from "@/components/Footer";
import FadeInOnScroll from "@/components/FadeInOnScroll";
import BlogSection from "@/components/blog/BlogSection";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// 블로그 섹션(네이버 RSS)을 1시간마다 갱신
export const revalidate = 3600;

export default function Home() {
  return (
    <>
      {/* 머리글은 첫 화면 사진 위에 투명하게 얹는다 */}
      <header className="absolute inset-x-0 top-0 z-30">
        <AnnouncementBar overlay />
        <Navbar overlay />
      </header>
      <main>
        <HelpHero />
        {/* 순서: 사람과 상담 → 후기 → 놓치기 쉬운 세금 → 계산기 → 글 → 오시는 길 */}
        <FadeInOnScroll delay={100}>
          <CTA />
        </FadeInOnScroll>
        <FadeInOnScroll delay={100}>
          <Testimonials />
        </FadeInOnScroll>
        <FadeInOnScroll delay={100}>
          <Problem />
        </FadeInOnScroll>
        <FadeInOnScroll delay={100}>
          <Services />
        </FadeInOnScroll>
        <FadeInOnScroll delay={100}>
          <div className="bg-[#f6f2ea]" style={{ backgroundImage: "linear-gradient(rgba(246,242,234,0.84), rgba(246,242,234,0.92)), url(/dawn/ko-2-dawn.jpg)", backgroundSize: "cover", backgroundPosition: "50% 40%" }}>
            <BlogSection />
          </div>
        </FadeInOnScroll>
        <FadeInOnScroll delay={100}>
          <Location />
        </FadeInOnScroll>
      </main>
      <Footer />
    </>
  );
}
