// 세금 질문과 답(/cases) 글 데이터 다루기
// - 글은 src/content/cases/ 아래 파일 하나가 한 편. index.ts 에 모아 둔다.
// - 예약 공개: publishAt(한국 날짜) 오전 7시가 지나야 목록·본문·사이트맵에 나온다.
//   화면은 1시간마다 다시 만들어지므로(revalidate) 새로 올리지 않아도 그날 아침에 열린다.

import { ALL_CASES } from "@/content/cases";

export const CASES_REVALIDATE = 3600;
const PUBLISH_HOUR_KST = "07:00:00";

export interface CaseSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
}

export interface CaseBasis {
  label: string; // 예: 상속세 및 증여세법 제53조
  note?: string; // 그 조문이 정한 내용 한 줄
  url?: string;
}

export interface CasePost {
  slug: string; // 주소에 쓰는 영문
  title: string;
  publishAt: string; // "2026-12-10" (한국 날짜)
  category: "상속세" | "증여세" | "양도소득세" | "자금출처" | "부가가치세" | "종합소득세";
  summary: string; // 목록·검색 설명에 나오는 두세 문장
  situation: string[]; // 가정한 상황 (실제 의뢰인 사례 아님)
  conclusion: string; // 결론 한두 문장
  sections: CaseSection[];
  basis: CaseBasis[]; // 근거 조문·예규
  checkedOn: string; // 근거를 확인한 날 "2026-12-08"
  author: "고유빈" | "김근량";
}

// 내 컴퓨터에서 미리 볼 때만: CASES_PREVIEW_NOW=2027-01-10 처럼 날짜를 주면 그날 기준으로 보인다.
// 실제 홈페이지(production)에서는 무시한다.
function currentTime(): Date {
  const preview = process.env.NODE_ENV !== "production" ? process.env.CASES_PREVIEW_NOW : undefined;
  return preview ? new Date(`${preview}T12:00:00+09:00`) : new Date();
}

export function publishTime(post: CasePost): Date {
  return new Date(`${post.publishAt}T${PUBLISH_HOUR_KST}+09:00`);
}

export function isPublished(post: CasePost, now: Date = currentTime()): boolean {
  return now.getTime() >= publishTime(post).getTime();
}

/** 공개된 글만, 최신순 */
export function getPublishedCases(now: Date = currentTime()): CasePost[] {
  return ALL_CASES.filter((p) => isPublished(p, now)).sort(
    (a, b) => publishTime(b).getTime() - publishTime(a).getTime(),
  );
}

/** 공개된 글 한 편. 아직 공개 전이거나 없으면 null */
export function getPublishedCase(slug: string, now: Date = currentTime()): CasePost | null {
  const post = ALL_CASES.find((p) => p.slug === slug);
  return post && isPublished(post, now) ? post : null;
}

export function formatKoreanDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}
