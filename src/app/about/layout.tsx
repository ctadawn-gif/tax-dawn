import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "세무사 소개 · 오시는 길",
  description:
    "세무회계 새벽 대표세무사 2인 소개와 업무 분야, 업무 사례, 사무실 위치 안내.",
  alternates: { canonical: "/about" },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
