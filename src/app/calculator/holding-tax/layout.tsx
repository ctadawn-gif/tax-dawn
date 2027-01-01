import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "보유세 계산기 (재산세+종부세, 2027 개정법)",
  description:
    "재산세·종합부동산세를 합산한 보유세를 2026년과 2027년 시행 개정법으로 연도별 비교. 1세대1주택·다주택, 공시가격·거주·세액공제 반영. 로그인 없이 무료. (참고용)",
  alternates: { canonical: "/calculator/holding-tax" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
