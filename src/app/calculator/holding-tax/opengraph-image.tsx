import { OG_SIZE, OG_CONTENT_TYPE, renderOGImage } from "@/lib/og-template";

export const alt = "보유세 계산기 (재산세+종부세, 2027 개정법) | 세무회계 새벽";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return renderOGImage({
    badge: { emoji: "🏠", text: "2027 개정법 반영", scheme: "blue" },
    headline: {
      line1: "재산세 + 종부세,",
      line1Accent: "연도별 비교.",
      line2: "보유세 계산기",
    },
    subtitle: ["'26 vs '27 vs '28", "1주택·다주택", "개정법 기준"],
  });
}
