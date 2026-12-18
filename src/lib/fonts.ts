import { Noto_Serif_KR } from "next/font/google";

// 큰 제목에만 쓰는 명조체(본명조). 본문은 기존 글꼴 그대로 둔다.
// 빌드할 때 한 번 받아 사이트 안에 넣으므로 방문자는 구글에 접속하지 않는다.
export const serif = Noto_Serif_KR({
  weight: ["500", "600"],
  subsets: ["latin"],
  preload: false,
  display: "swap",
});
