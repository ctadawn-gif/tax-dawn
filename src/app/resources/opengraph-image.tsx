import { OG_SIZE, OG_CONTENT_TYPE, renderOGImage } from "@/lib/og-template";

export const alt = "자료실 | 세무회계 새벽";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return renderOGImage({
    photo: "ko-3-sunrise",
    badge: { emoji: "", text: "세무회계 새벽 · 자료실", scheme: "blue" },
    headline: { line1: "실무에 바로 쓰는", line2: "서식과 계산기" },
    subtitle: ["차용증 자동작성", "증여·차용 혼합 계산기", "대출 계산기"],
  });
}
