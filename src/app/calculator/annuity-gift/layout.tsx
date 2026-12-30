import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "유기정기금 증여 계산기",
  description:
    "자녀·조카에게 매달 같은 금액을 주기로 약속했을 때의 증여재산 평가액과 예상 증여세를 계산하고, 평가명세서와 증여계약서를 바로 만듭니다.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
