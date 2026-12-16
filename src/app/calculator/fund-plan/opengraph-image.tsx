import { OG_SIZE, OG_CONTENT_TYPE, renderOGImage } from "@/lib/og-template";

export const alt = "자금조달계획서 진단 | 세무회계 새벽";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return renderOGImage({
    badge: { emoji: "🏠", text: "집 살 때 내는 서류", scheme: "blue" },
    headline: { line1: "자금조달계획서", line2: "진단" },
    subtitle: ["계획서 순서대로 입력", "매수가와 비교", "필요한 서류 안내"],
  });
}
