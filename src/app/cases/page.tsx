import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { formatKoreanDate, getPublishedCases } from "@/lib/cases";

// 예약 공개: 1시간마다 다시 만들어 공개 날짜가 된 글을 반영
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "세금 질문과 답 — 조문으로 확인한 답",
  description:
    "상속세와 증여세에 관해 자주 나오는 질문을 가정한 상황으로 풀고, 근거 조문을 함께 적었습니다.",
  alternates: { canonical: "/cases" },
};

export default function CasesPage() {
  const posts = getPublishedCases();

  return (
    <div className="min-h-screen bg-white relative">
      <Navbar />

      <main className="max-w-[820px] mx-auto px-5 lg:px-10 py-10 lg:py-14">
        <header className="mb-10">
          <h1 className="text-[30px] lg:text-[42px] font-extrabold text-text-primary tracking-tight leading-tight">
            세금 질문과 답
          </h1>
          <p className="mt-3 text-[15px] lg:text-[17px] text-text-secondary font-medium leading-relaxed">
            자주 나오는 질문을 가정한 상황으로 풀고, 근거 조문을 함께 적습니다.
          </p>
        </header>

        {posts.length > 0 ? (
          <ul className="list-none p-0 m-0 border-t border-ui-border">
            {posts.map((post) => (
              <li key={post.slug} className="border-b border-ui-border">
                <Link href={`/cases/${post.slug}`} className="block py-6 no-underline group">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-text-secondary mb-2">
                    <span className="text-brand-blue">{post.category}</span>
                    <span aria-hidden>·</span>
                    <time dateTime={post.publishAt}>{formatKoreanDate(post.publishAt)}</time>
                  </div>
                  <h2 className="text-[19px] lg:text-[22px] font-extrabold text-text-primary tracking-tight leading-snug group-hover:text-brand-blue transition-colors">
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
