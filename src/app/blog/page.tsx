import Link from "next/link";
import PageHero from "@/components/PageHero";
import { serif } from "@/lib/fonts";
import Footer from "@/components/Footer";
import BlogExplorer from "@/components/blog/BlogExplorer";
import { BLOG_URL, getBlogPosts } from "@/lib/naverBlog";

// 네이버 블로그 RSS를 1시간마다 다시 읽어 새 글을 반영
export const revalidate = 3600;

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <div className="min-h-screen bg-[#f6f2ea] relative">
      <PageHero
        compact
        image="/dawn/ko-2-dawn.jpg"
        eyebrow="세무회계 새벽 블로그"
        title="세무 블로그"
        desc={<>대표세무사 2인이 직접 씁니다.<br className="md:hidden" /> 실제 상담에서 나온 이야기만.</>}
      >
        <div className="mt-7">
          <a
            href={BLOG_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/40 text-white text-[14px] font-semibold hover:bg-white hover:text-[#0b1326] transition-colors no-underline"
          >
            네이버 블로그 이웃추가 →
          </a>
        </div>
      </PageHero>

      <main className="max-w-[1100px] mx-auto px-5 lg:px-10 py-12 lg:py-16">
        {posts.length > 0 ? (
          <BlogExplorer posts={posts} />
        ) : (
          <div className="py-24 text-center">
            <p className="text-[15px] text-text-secondary mb-4">글을 불러오지 못했습니다.</p>
            <a href={BLOG_URL} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-blue">
              네이버 블로그에서 보기 →
            </a>
          </div>
        )}

        <div className="mt-20 rounded-2xl bg-[#0b1326] px-6 py-10 md:px-12 md:py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className={`${serif.className} text-white text-[20px] md:text-[24px] font-medium`}>
              내 상황은 어떨까요?
            </p>
            <p className="text-white/60 text-[14px] md:text-[15px] mt-1.5">
              글로 다 못 담은 건 상담에서.
            </p>
          </div>
          <div className="flex gap-2.5">
            <Link
              href="/#calculators"
              className="flex-1 md:flex-none text-center px-5 py-3 rounded-xl bg-white/10 text-white text-[14px] font-bold hover:bg-white/20 transition-colors no-underline"
            >
              계산기 써보기
            </Link>
            <Link
              href="/contact"
              className="flex-1 md:flex-none text-center px-5 py-3 rounded-xl bg-white text-[#0b1326] text-[14px] font-bold hover:bg-[#e6d5b3] transition-colors no-underline"
            >
              상담 문의
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
