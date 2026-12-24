import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { serif } from "@/lib/fonts";
import Footer from "@/components/Footer";
import { formatKoreanDate, getPublishedCases } from "@/lib/cases";

// 예약 공개: 1시간마다 다시 만들어 공개 날짜가 된 글을 반영
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "세금 Q&A — 조문으로 확인한 답",
  description:
    "상속세와 증여세에 관해 자주 나오는 질문을 가정한 상황으로 풀고, 근거 조문을 함께 적었습니다.",
  alternates: { canonical: "/cases" },
};

export default function CasesPage() {
  const posts = getPublishedCases();

  return (
    <div className="min-h-screen bg-[#f6f2ea] relative">
      <PageHero
        compact
        image="/dawn/ko-3-sunrise.jpg"
        eyebrow="조문으로 확인한 답"
        title={<>세금 Q<span className="text-[#e6d5b3]">&amp;</span>A</>}
        desc="자주 나오는 질문을 가정한 상황으로 풀고, 근거 조문을 함께 적습니다."
      />

      <main className="max-w-[820px] mx-auto px-5 lg:px-10 py-12 lg:py-16">
        {posts.length > 0 ? (
          <ul className="list-none p-0 m-0 border-t border-[#0b1326]/15">
            {posts.map((post) => (
              <li key={post.slug} className="border-b border-[#0b1326]/15">
                <Link href={`/cases/${post.slug}`} className="block py-6 no-underline group">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-text-secondary mb-2">
                    <span className="text-[#9a7b4f]">{post.category}</span>
                    <span aria-hidden>·</span>
                    <time dateTime={post.publishAt}>{formatKoreanDate(post.publishAt)}</time>
                  </div>
                  <h2 className={`${serif.className} text-[19px] lg:text-[23px] font-medium text-[#0b1326] leading-snug group-hover:text-[#9a7b4f] transition-colors`}>
                    {post.title}
                  </h2>
                  <p className="mt-2 text-[15px] text-text-secondary leading-relaxed">{post.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-24 text-center text-[15px] text-text-secondary">곧 첫 글이 올라옵니다.</p>
        )}

        <p className="mt-10 text-[13px] text-text-secondary leading-relaxed">
          이곳의 글은 가정한 상황을 놓고 법령과 예규를 설명한 것입니다. 실제 세금은 사실관계에 따라 달라지므로, 신고 전에는 본인 자료로 다시 확인해야 합니다.
        </p>
      </main>

      <Footer />
    </div>
  );
}
