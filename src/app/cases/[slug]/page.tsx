import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { formatKoreanDate, getPublishedCase, getPublishedCases } from "@/lib/cases";

// 예약 공개: 공개 날짜 전에는 404, 1시간마다 다시 확인해 그날 아침부터 열린다
export const revalidate = 3600;

// 빌드 때 미리 만들지 않고 처음 열릴 때 만든다(공개 전 글이 미리 만들어지지 않게)
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPublishedCase(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/cases/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.summary,
      type: "article",
      publishedTime: `${post.publishAt}T07:00:00+09:00`,
    },
  };
}

export default async function CasePage({ params }: Props) {
  const { slug } = await params;
  const post = getPublishedCase(slug);
  if (!post) notFound();

  const others = getPublishedCases()
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.summary,
    datePublished: `${post.publishAt}T07:00:00+09:00`,
    author: { "@type": "Person", name: `${post.author} 세무사` },
    publisher: { "@type": "Organization", name: "세무회계 새벽", url: "https://www.dawntax.com" },
    mainEntityOfPage: `https://www.dawntax.com/cases/${post.slug}`,
  };

  return (
    <div className="min-h-screen bg-white relative">
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <main className="max-w-[760px] mx-auto px-5 lg:px-10 py-10 lg:py-14">
        <nav className="mb-6 text-[13px] font-semibold">
          <Link href="/cases" className="text-text-secondary hover:text-brand-blue no-underline">
            ← 세금 질문과 답
          </Link>
        </nav>

        <article>
          <header className="mb-8">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-text-secondary mb-3">
              <span className="text-brand-blue">{post.category}</span>
              <span aria-hidden>·</span>
              <time dateTime={post.publishAt}>{formatKoreanDate(post.publishAt)}</time>
              <span aria-hidden>·</span>
              <span>{post.author} 세무사</span>
            </div>
            <h1 className="text-[26px] lg:text-[34px] font-extrabold text-text-primary tracking-tight leading-tight">
              {post.title}
            </h1>
          </header>

          <section className="rounded-2xl bg-ui-surface border border-ui-border p-5 lg:p-7 mb-6">
            <h2 className="text-[14px] font-bold text-text-secondary mb-3">가정한 상황</h2>
            {post.situation.map((line, i) => (
              <p key={i} className="text-[16px] text-text-primary leading-relaxed mb-2 last:mb-0">
                {line}
              </p>
            ))}
          </section>

          <section className="rounded-2xl border-2 border-brand-blue/20 p-5 lg:p-7 mb-10">
            <h2 className="text-[14px] font-bold text-brand-blue mb-3">결론</h2>
            <p className="text-[17px] font-semibold text-text-primary leading-relaxed">{post.conclusion}</p>
          </section>

          {post.sections.map((section) => (
            <section key={section.heading} className="mb-9">
              <h2 className="text-[20px] lg:text-[22px] font-extrabold text-text-primary tracking-tight mb-3">
                {section.heading}
              </h2>
              {section.paragraphs.map((para, i) => (
                <p key={i} className="text-[16px] text-text-primary leading-[1.85] mb-3">
                  {para}
                </p>
              ))}
              {section.list && (
                <ul className="mt-1 pl-5 text-[16px] text-text-primary leading-[1.85] list-disc">
                  {section.list.map((item, i) => (
                    <li key={i} className="mb-1">
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section className="mt-12 pt-8 border-t border-ui-border">
            <h2 className="text-[16px] font-extrabold text-text-primary mb-3">근거</h2>
            <ul className="list-none p-0 m-0">
              {post.basis.map((b) => (
                <li key={b.label} className="text-[14px] text-text-primary leading-relaxed mb-2">
                  {b.url ? (
                    <a href={b.url} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-blue">
                      {b.label}
                    </a>
                  ) : (
                    <span className="font-bold">{b.label}</span>
                  )}
                  {b.note && <span className="text-text-secondary"> {b.note}</span>}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[13px] text-text-secondary leading-relaxed">
              {formatKoreanDate(post.checkedOn)}에 시행 중인 법령을 기준으로 확인했습니다. 가정한 상황을 놓고 법령을 설명한 글이며, 실제 세금은 사실관계에 따라 달라집니다. 이후 법이 바뀌면 내용이 달라질 수 있습니다.
            </p>
          </section>
        </article>

        {others.length > 0 && (
          <aside className="mt-14">
            <h2 className="text-[16px] font-extrabold text-text-primary mb-2">다른 질문</h2>
            <ul className="list-none p-0 m-0 border-t border-ui-border">
              {others.map((p) => (
                <li key={p.slug} className="border-b border-ui-border">
                  <Link
                    href={`/cases/${p.slug}`}
                    className="block py-4 text-[15px] font-bold text-text-primary hover:text-brand-blue no-underline"
                  >
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}

        <div className="mt-14 rounded-3xl bg-brand-navy px-6 py-9 md:px-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <p className="text-white text-[18px] md:text-[20px] font-extrabold tracking-tight">
            내 상황으로 확인하고 싶다면
          </p>
          <Link
            href="/contact"
            className="text-center px-5 py-3 rounded-xl bg-brand-blue text-white text-[14px] font-bold hover:bg-blue-700 transition-colors no-underline"
          >
            상담 문의
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
