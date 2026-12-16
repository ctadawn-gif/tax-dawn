import type { Metadata } from "next";
import Landing from "@/components/fund-plan/Landing";

export const metadata: Metadata = {
  title: "자금조달계획서 진단",
  description: "집 살 돈을 입력하면 합계가 매수가와 맞는지, 무엇을 준비해야 하는지 알려 드립니다. 입력하신 금액은 저장되지 않습니다.",
  alternates: { canonical: "/calculator/fund-plan" },
};

export default function FundPlanPage() {
  return <Landing />;
}
