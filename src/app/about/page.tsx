import AboutClient, { type ColumnItem } from "./AboutClient";
import { getBlogPosts, formatDate } from "@/lib/naverBlog";

// 네이버 블로그 글을 1시간마다 다시 읽어 세무사별 최근 칼럼에 반영
export const revalidate = 3600;

// 블로그 글에는 글쓴이 표시가 없어, 글의 분류로 담당 세무사를 나눈다
const KIM_CATEGORIES = ["부가가치세", "세무기장", "종합소득세", "원천세", "법인세"];

export default async function AboutPage() {
  const posts = await getBlogPosts();
  const columns: Record<string, ColumnItem[]> = { 고유빈: [], 김근량: [] };
  for (const p of posts) {
    const name = KIM_CATEGORIES.some((k) => p.category.includes(k)) ? "김근량" : "고유빈";
    if (columns[name].length < 4) {
      columns[name].push({ id: p.id, title: p.title, url: p.url, date: formatDate(p.publishedAt), category: p.category });
    }
  }
  return <AboutClient columns={columns} />;
}
