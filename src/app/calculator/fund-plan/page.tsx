import type { Metadata } from "next";
import Landing from "@/components/fund-plan/Landing";

export const metadata: Metadata = {
  title: "자금조달계획서 진단",
  description: "집을 사는 돈을 서식의 칸 순서대로 넣으면 매수가와 합계가 맞는지, 무엇을 미리 준비할지 알려 드립니다. 넣은 숫자는 저장하지 않습니다.",
  alternates: { canonical: "/calculator/fund-plan" },
};

export default function FundPlanPage() {
  return <Landing />;
}
