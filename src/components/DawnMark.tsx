// 로고의 해와 물결 줄을 줄인 작은 표시. 칸 제목 위 작은 글씨 옆과 요약 줄 앞에만 쓴다.
export default function DawnMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 12" width="16" height="12" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M3.5 6a4.5 4.5 0 0 1 9 0Z" fill="currentColor" />
      <path d="M1 8h14M2.5 10h11M4.5 11.75h7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
