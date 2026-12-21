import Navbar from "@/components/Navbar";
import { serif } from "@/lib/fonts";

// 소개·자료실 같은 안쪽 페이지 머리. 홈 첫 화면과 같은 한국 풍경 사진 위에
// 투명 머리글과 명조 제목을 얹는다.
export default function PageHero({
  image,
  position = "50% 50%",
  eyebrow,
  title,
  desc,
  children,
  compact = false,
}: {
  image: string;
  position?: string;
  eyebrow: string;
  title: React.ReactNode;
  desc?: React.ReactNode;
  children?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <section className="relative overflow-hidden bg-[#0b1326] text-white no-print">
      <img src={image} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: position }} />
      <div className="absolute inset-0 bg-gradient-to-r from-[#060b18]/85 via-[#060b18]/55 to-[#060b18]/25" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#060b18]/60 to-transparent" />
      <div className="relative z-30">
        <Navbar overlay />
      </div>
      <div className={`relative z-10 max-w-[1100px] mx-auto px-6 lg:px-10 ${compact ? "pt-10 pb-14 lg:pt-16 lg:pb-20" : "pt-16 pb-20 lg:pt-28 lg:pb-32"}`}>
        <div className="flex items-center gap-3 mb-5">
          <span className="block w-8 h-px bg-[#d9c39a]" />
          <span className="text-[13px] tracking-[0.08em] text-[#e6d5b3]">{eyebrow}</span>
        </div>
        <h1 className={`${serif.className} ${compact ? "text-[30px] lg:text-[44px]" : "text-[34px] lg:text-[54px]"} font-medium leading-[1.2]`}>{title}</h1>
        {desc && <p className="mt-5 text-[15px] lg:text-[17px] text-white/75 leading-[1.7] max-w-[560px]">{desc}</p>}
        {children}
      </div>
    </section>
  );
}

// 섹션 제목: 번호 + 가는 선 + 명조 제목. dark면 사진 띠 위 흰 글씨용.
export function SectionTitle({ no, title, sub, dark = false }: { no: string; title: string; sub?: string; dark?: boolean }) {
  return (
    <div className="mb-10 lg:mb-12">
      <div className="flex items-center gap-3 mb-4">
        <span className={`${serif.className} text-[15px] ${dark ? "text-[#e6d5b3]" : "text-[#9a7b4f]"}`}>{no}</span>
        <span className={`block w-10 h-px ${dark ? "bg-[#d9c39a]/60" : "bg-[#9a7b4f]/50"}`} />
      </div>
      <h2 className={`${serif.className} text-[26px] lg:text-[36px] font-medium leading-[1.25] ${dark ? "text-white" : "text-[#0b1326]"}`}>{title}</h2>
      {sub && <p className={`mt-3 text-[15px] leading-[1.7] ${dark ? "text-white/70" : "text-[#5b6170]"}`}>{sub}</p>}
    </div>
  );
}

// 은은한 사진 띠: 짙은 남색 위에 풍경 사진을 옅게 깐다.
export function PhotoBand({ image, position = "50% 50%", children, className = "" }: { image: string; position?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`relative overflow-hidden bg-[#0b1326] text-white ${className}`}>
      <img src={image} alt="" aria-hidden loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-35" style={{ objectPosition: position }} />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b1326]/70 via-[#0b1326]/50 to-[#0b1326]/80" />
      <div className="relative z-10">{children}</div>
    </section>
  );
}
