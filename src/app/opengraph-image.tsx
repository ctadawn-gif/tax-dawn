import { OG_SIZE, OG_CONTENT_TYPE, renderOGImage } from "@/lib/og-template";

export const alt = "어두운 밤을 지나 밝은 아침이 오기까지, 세무회계 새벽이 함께합니다";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return renderOGImage({
    photo: "ko-2-dawn",
    badge: { emoji: "💡", text: "자금조달 · 상속 · 증여 · 사업자 세무", scheme: "blue" },
    headline: {
      line1: "어두운 밤을 지나",
      line2: "밝은 아침이 오기까지,",
    },
    subtitle: ["세무회계 새벽이 함께합니다"],
  });
}
