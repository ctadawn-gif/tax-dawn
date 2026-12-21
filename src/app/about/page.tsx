import AboutClient, { type ColumnItem } from "./AboutClient";
import { getBlogPosts, formatDate } from "@/lib/naverBlog";

// 네이버 블로그 글을 1시간마다 다시 읽어 세무사별 최근 칼럼에 반영
export const revalidate = 3600;

// 글쓴이를 알 수 없는 글은 분류로 담당 세무사를 나눈다
const KIM_CATEGORIES = ["부가가치세", "세무기장", "종합소득세", "원천세", "법인세"];

export default async function AboutPage() {
  const posts = await getBlogPosts();
  const columns: Record<string, ColumnItem[]> = { 고유빈: [], 김근량: [] };
  for (const p of posts) {
    // 글 첫머리에 적힌 글쓴이를 먼저 쓰고, 없을 때만 분류로 나눈다
    const name = p.author ?? (KIM_CATEGORIES.some((k) => p.category.includes(k)) ? "김근량" : "고유빈");
    if (columns[name].length < 4) {
      columns[name].push({ id: p.id, title: p.title, url: p.url, date: formatDate(p.publishedAt), category: p.category });
    }
  }
  return <AboutClient columns={columns} />;
}
