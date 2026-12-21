import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

type BadgeScheme = "red" | "blue";
export type OGPhoto = "ko-1-night" | "ko-2-dawn" | "ko-3-sunrise" | "ko-4-morning";

export type OGContent = {
  /** emoji는 예전 디자인용으로 남겨 둔 칸이고 그림에는 쓰지 않는다 */
  badge: { emoji: string; text: string; scheme: BadgeScheme };
  headline: {
    line1: string;
    /** 선택: line1 뒤에 붙는 강조 글자 */
    line1Accent?: string;
    line2: string;
  };
  /** 점 구분자로 이어지는 작은 글 */
  subtitle: string[];
  /** 바탕 사진(홈 첫 화면과 같은 한국 풍경). 기본은 새벽 사진 */
  photo?: OGPhoto;
};

// 글꼴은 사이트 안(assets/og-fonts)에 넣어 두고 읽는다. 빌드 때마다 인터넷에서 받으면 가끔 깨져서 빌드가 멈춘다.
// Noto Serif KR, Pretendard 모두 무료 글꼴(SIL OFL)이다.
async function loadFont(name: string): Promise<Buffer> {
  return readFile(join(process.cwd(), "assets", "og-fonts", name));
}

async function dataUrl(rel: string, mime: string) {
  const buf = await readFile(join(process.cwd(), "public", rel));
  return `data:${mime};base64,${buf.toString("base64")}`;
}

export async function renderOGImage(content: OGContent): Promise<ImageResponse> {
  const [serifKo, serifLatin, sansMedium, sansBold, photo, logo] = await Promise.all([
    loadFont("serif-ko-500.woff"),
    loadFont("serif-latin-500.woff"),
    loadFont("pretendard-500.otf"),
    loadFont("pretendard-600.otf"),
    dataUrl(`og/${content.photo ?? "ko-2-dawn"}.jpg`, "image/jpeg"),
    dataUrl("logo-white.png", "image/png"),
  ]);

  const accent = content.badge.scheme === "red" ? "#ffb4a2" : "#e6d5b3";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#0b1326", fontFamily: "Sans" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} width={1200} height={630} style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630, objectFit: "cover" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630, display: "flex", background: "linear-gradient(90deg, rgba(6,11,24,0.88) 0%, rgba(6,11,24,0.62) 55%, rgba(6,11,24,0.25) 100%)" }} />

        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "56px 72px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} height={64} width={214} style={{ height: 64, width: 214 }} />

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 26 }}>
              <div style={{ width: 44, height: 2, background: accent, display: "flex" }} />
              <span style={{ fontSize: 28, color: accent, fontWeight: 500 }}>{content.badge.text}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", fontFamily: "SerifKo", fontSize: 76, fontWeight: 500, lineHeight: 1.22, color: "white" }}>
              <div style={{ display: "flex", flexWrap: "wrap" }}>
                <span>{content.headline.line1}</span>
                {content.headline.line1Accent && <span style={{ color: accent }}>{`\u00A0${content.headline.line1Accent.trim()}`}</span>}
              </div>
              <div style={{ display: "flex" }}>{content.headline.line2}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 28, fontSize: 30, color: "rgba(255,255,255,0.78)", fontWeight: 500 }}>
              {content.subtitle.flatMap((item, i) => {
                const els = [] as React.ReactNode[];
                if (i > 0) els.push(<span key={`d${i}`} style={{ color: "rgba(255,255,255,0.4)" }}>·</span>);
                els.push(<span key={`t${i}`}>{item}</span>);
                return els;
              })}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", fontSize: 26, color: "rgba(255,255,255,0.7)", fontWeight: 600, letterSpacing: "0.02em" }}>dawntax.com</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Serif", data: serifLatin, weight: 500, style: "normal" },
        { name: "SerifKo", data: serifKo, weight: 500, style: "normal" },
        { name: "Sans", data: sansMedium, weight: 500, style: "normal" },
        { name: "Sans", data: sansBold, weight: 600, style: "normal" },
      ],
    },
  );
}
