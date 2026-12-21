import Image from "next/image";
import Link from "next/link";
import DawnMark from "@/components/DawnMark";
import { serif } from "@/lib/fonts";
const BLOG_URL = "https://blog.naver.com/tax_dawn";

export default function CTA() {
  return (
    <>
      <div id="contact" className="scroll-mt-16" />
      {/* ── Mobile ─────────────────────────── */}
      <section className="md:hidden bg-[#0b1326] py-16 px-5 w-full" style={{ backgroundImage: "linear-gradient(rgba(11,19,38,0.52), rgba(11,19,38,0.72)), url(/dawn/ko-3-sunrise.jpg)", backgroundSize: "cover", backgroundPosition: "50% 50%" }}>
        <div className="mb-10">
          <p className="text-[13px] font-medium text-[#e6d5b3] mb-3 flex items-center gap-2"><DawnMark className="text-[#e6d5b3]" />상담 안내</p>
          <h2 className={`${serif.className} text-[26px] font-medium text-white leading-[1.35] mb-4 tracking-tight`}>
            대표세무사 2인이
            <br />
            직접 상담합니다
          </h2>
          <p className="text-[15px] font-medium text-white/75 leading-[1.6] tracking-tight">
            집을 살 때의 자금조달과 소명, 증여와 상속,
            <br />
            사업자의 부가가치세와 종합소득세까지.
            <br />
            상담한 세무사가 신고까지 맡습니다.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {/* 김근량 */}
          <article className="bg-white rounded-2xl border border-ui-border p-5 flex flex-col w-full">
            <div className="flex items-start gap-4 mb-4">
              <Link href="/about#profile-김근량" aria-label="김근량 세무사 세무사 소개 보기" className="block relative w-[88px] h-[88px] rounded-full overflow-hidden shrink-0 bg-slate-100">
                <Image
                  src="/kim.jpg"
                  alt="김근량 대표세무사"
                  width={88}
                  height={88}
                  className="w-full h-full object-cover"
                />
              </Link>
              <div className="flex flex-col pt-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[20px] font-bold text-slate-900 tracking-tight">김근량</span>
                  <span className="bg-slate-900 text-white rounded-[6px] px-2 py-[3px] text-[12px] font-semibold tracking-tight">
                    대표세무사
                  </span>
                </div>
                <a
                  href="tel:01032623295"
                  className="no-underline inline-flex items-center text-[18px] font-semibold text-slate-900 tabular-nums w-fit"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-4 h-4 mr-1.5"
                  >
                    <path
                      fillRule="evenodd"
                      d="M1.5 4.5a3 3 0 013-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 01-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 006.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 011.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 01-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5z"
                      clipRule="evenodd"
                    />
                  </svg>
                  010-3262-3295
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-x-2 gap-y-1 mb-5 text-[13px] text-text-secondary">
              <span className="after:content-['·'] after:ml-2 last:after:content-none">
                종합소득세
              </span>
              <span className="after:content-['·'] after:ml-2 last:after:content-none">
                부가가치세
              </span>
              <span className="after:content-['·'] after:ml-2 last:after:content-none">
                기장대행
              </span>
            </div>

            <Link
              href="/contact"
              className="no-underline flex items-center justify-center w-full h-11 border border-slate-200 bg-white text-slate-700 rounded-[12px] text-[14px] font-bold active:bg-slate-100 transition-colors tracking-tight"
            >
              상담 신청하기
            </Link>
          </article>

          {/* 고유빈 */}
          <article className="bg-white rounded-2xl border border-ui-border p-5 flex flex-col w-full">
            <div className="flex items-start gap-4 mb-4">
              <Link href="/about#profile-고유빈" aria-label="고유빈 세무사 세무사 소개 보기" className="block relative w-[88px] h-[88px] rounded-full overflow-hidden shrink-0 bg-slate-100">
                <Image
                  src="/ko.jpg"
                  alt="고유빈 대표세무사"
                  width={88}
                  height={88}
                  className="w-full h-full object-cover"
                  style={{ objectPosition: "top" }}
                />
              </Link>
              <div className="flex flex-col pt-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[20px] font-bold text-slate-900 tracking-tight">고유빈</span>
                  <span className="bg-slate-900 text-white rounded-[6px] px-2 py-[3px] text-[12px] font-semibold tracking-tight">
                    대표세무사
                  </span>
                </div>
                <a
                  href="tel:01093744916"
                  className="no-underline inline-flex items-center text-[18px] font-semibold text-slate-900 tabular-nums w-fit"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-4 h-4 mr-1.5"
                  >
                    <path
                      fillRule="evenodd"
                      d="M1.5 4.5a3 3 0 013-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 01-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 006.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 011.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 01-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5z"
                      clipRule="evenodd"
                    />
                  </svg>
                  010-9374-4916
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-x-2 gap-y-1 mb-5 text-[13px] text-text-secondary">
              <span className="after:content-['·'] after:ml-2 last:after:content-none">
                상속세
              </span>
              <span className="after:content-['·'] after:ml-2 last:after:content-none">
                증여세
              </span>
              <span className="after:content-['·'] after:ml-2 last:after:content-none">
                자금조달·출처소명
              </span>
              <span className="after:content-['·'] after:ml-2 last:after:content-none">
                양도세
              </span>
            </div>

            <Link
              href="/contact"
              className="no-underline flex items-center justify-center w-full h-11 border border-slate-200 bg-white text-slate-700 rounded-[12px] text-[14px] font-bold active:bg-slate-100 transition-colors tracking-tight"
            >
              상담 신청하기
            </Link>
          </article>
        </div>

        {/* 유료 상담 안내 */}
        <div className="mt-8 bg-[#f6f0e4] border border-[#dccdb0] rounded-xl p-4 flex items-start gap-2.5">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-5 h-5 text-[#9a7b4f] shrink-0 mt-[1px]"
          >
            <path
              fillRule="evenodd"
              d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z"
              clipRule="evenodd"
            />
          </svg>
          <p className="text-[13px] text-[#2a3040] leading-[1.6] tracking-tight">
            상속·증여·양도세 및 기타 세무 컨설팅 상담은 유료로 진행됩니다.
            <br />
            상담은 1차 번호 남겨주시면 세무사가 문자로 먼저 연락드립니다.
          </p>
        </div>

        {/* 메인 CTA */}
        <Link
          href="/contact"
          className="no-underline mt-8 flex items-center justify-center w-full h-14 bg-white text-[#0b1326] rounded-[14px] text-[16px] font-semibold active:bg-slate-100 transition-colors tracking-tight"
        >
          상담 신청하기
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.5}
            stroke="currentColor"
            className="w-4 h-4 ml-1.5"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </Link>

        {/* 서브 링크 */}
        <div className="mt-4 flex flex-col gap-3">
          <a
            href={BLOG_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="no-underline flex items-center justify-center w-full h-12 border border-slate-200 bg-white text-slate-700 rounded-[12px] text-[15px] font-semibold active:bg-slate-100 transition-colors tracking-tight"
          >
            블로그에서 절세 사례 보기
          </a>
          <a
            href="#location"
            className="no-underline flex items-center justify-center w-full h-12 border border-slate-200 bg-white text-slate-700 rounded-[12px] text-[15px] font-semibold active:bg-slate-100 transition-colors tracking-tight"
          >
            오시는 길
          </a>
          <Link href="/about" className="no-underline flex items-center justify-center w-full h-12 border border-slate-200 bg-white text-slate-700 rounded-[12px] text-[15px] font-semibold active:bg-slate-100 transition-colors tracking-tight">
            세무사 소개 자세히 보기
          </Link>
        </div>
      </section>

      {/* ── Desktop: 왼쪽 안내와 상담 신청, 오른쪽에 두 세무사 사진 ─────────────────────────── */}
      <section className="hidden md:block pt-24 pb-28 px-6 bg-[#0b1326]" style={{ backgroundImage: "linear-gradient(rgba(11,19,38,0.52), rgba(11,19,38,0.72)), url(/dawn/ko-3-sunrise.jpg)", backgroundSize: "cover", backgroundPosition: "50% 50%" }}>
        <div className="max-w-[1200px] mx-auto grid grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="col-span-12 lg:col-span-5">
            <p className="text-[14px] font-medium text-[#e6d5b3] mb-4 flex items-center gap-2"><DawnMark className="text-[#e6d5b3]" />상담 안내</p>
            <h2 className={`${serif.className} text-[32px] lg:text-[34px] font-medium text-white tracking-tight leading-[1.25] mb-6`}>
              대표세무사 2인이
              <br />
              직접 상담합니다
            </h2>
            <p className="text-[17px] text-white/70 leading-[1.7] mb-10">
              집을 살 때의 자금조달계획서와 소명, 가족 간 증여와 상속, 사업자의
              부가가치세와 종합소득세까지. 상담한 세무사가 신고까지 맡습니다.
              혼자 고민하지 마시고 편하게 연락 주세요.
            </p>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-7 py-4 bg-white text-[#0b1326] rounded-xl font-semibold text-[16px] hover:bg-[#e6d5b3] transition-colors no-underline"
            >
              상담 신청하기
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
            <p className="mt-4 text-[13px] text-white/70 leading-relaxed">
              번호를 남겨주시면 구체적인 사안 파악을 위해 세무사가 먼저 문자를 보내드립니다.<br />
              상속·증여·양도세 및 기타 세무 컨설팅 상담은 유료로 진행됩니다.
            </p>

            <div className="mt-10 pt-6 border-t border-white/20 flex flex-wrap gap-x-6 gap-y-3 text-[15px]">
              <a href={BLOG_URL} target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors">
                블로그에서 절세 사례 보기
              </a>
              <a href="#location" className="text-white underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors">
                오시는 길
              </a>
              <Link href="/about" className="text-white underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors">
                세무사 소개 자세히 보기
              </Link>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-7">
            <div className="grid grid-cols-2 gap-5">
              {[
                { name: "김근량 세무사", work: "/about#profile-김근량", img: "/kim.jpg", pos: "50% 20%", zoom: 1, tel: "010-3262-3295", telHref: "tel:01032623295", areas: "종합소득세 · 부가가치세 · 사업자 기장대행" },
                { name: "고유빈 세무사", work: "/about#profile-고유빈", img: "/ko.jpg", pos: "50% 0%", zoom: 1.3, tel: "010-9374-4916", telHref: "tel:01093744916", areas: "상속·증여세 · 자금조달계획서 · 자금출처 소명" },
              ].map((t) => (
                <figure key={t.name} className="m-0">
                  <Link href={t.work} aria-label={`${t.name} 세무사 소개 보기`} className="group relative block aspect-[4/5] rounded-2xl overflow-hidden bg-slate-200">
                    <Image src={t.img} alt={t.name} fill sizes="(min-width: 1200px) 340px, 40vw" className="object-cover" style={{ objectPosition: t.pos, transform: `scale(${t.zoom})`, transformOrigin: "50% 0%" }} />
                    <span className="absolute inset-x-0 bottom-0 px-5 py-4 bg-gradient-to-t from-[#0b1326]/75 to-transparent text-white text-[14px] font-medium opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">세무사 소개 보기 →</span>
                  </Link>
                  <figcaption className="pt-5">
                    <p className="text-[19px] font-semibold text-white">{t.name}</p>
                    <a href={t.telHref} className="mt-1 inline-block text-[17px] text-white tabular-nums no-underline hover:underline underline-offset-4">{t.tel}</a>
                    <p className="mt-2 text-[14px] text-white/70 leading-snug">{t.areas}</p>
                    <Link href="/contact" className="mt-3 inline-block text-[14px] text-white underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors">
                      상담 신청하기
                    </Link>
                    <Link href={t.work} className="mt-3 ml-5 inline-block text-[14px] text-white/70 underline underline-offset-4 decoration-white/40 hover:text-white hover:decoration-white transition-colors">
                      세무사 소개 보기
                    </Link>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
