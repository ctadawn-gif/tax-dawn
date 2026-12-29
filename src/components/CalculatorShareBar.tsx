"use client";

import ShareButton from "@/components/ShareButton";

/**
 * 계산기 공유 바.
 * 공유되는 것은 "계산 결과"가 아니라 "계산기 링크"이므로,
 * 결과 카드 헤더가 아니라 입력 영역 위에 둔다.
 * 휴대폰에서는 입력 칸이 먼저 보이도록 위쪽 것은 숨기고, 결과 아래에 같은 것을 한 번 더 둔다(placement="bottom").
 */
const PLACE = {
  top: "hidden md:flex mb-4",
  bottom: "flex md:hidden mb-8",
  always: "flex mb-4",
} as const;

export default function CalculatorShareBar({
  title,
  description,
  slug,
  placement = "top",
}: {
  title: string;
  description: string;
  /** /api/kakao-image?c=<slug> 의 슬러그 */
  slug: string;
  /** top: 입력 칸 위(PC에서만 보임). bottom: 결과 아래(휴대폰에서만 보임). always: 어디서나 보임. */
  placement?: keyof typeof PLACE;
}) {
  return (
    <div className={`no-print max-w-[700px] mx-auto items-center justify-between gap-3 rounded-xl border border-ui-border bg-ui-surface px-4 py-3 ${PLACE[placement]}`}>
      <span className="text-[13px] text-text-secondary leading-snug">
        이 계산기가 <b className="text-text-primary">필요한 분께 공유</b>해보세요
      </span>
      <ShareButton
        title={title}
        description={description}
        imageUrl={`/api/kakao-image?c=${slug}`}
        buttonLabel="계산해보기"
      />
    </div>
  );
}
