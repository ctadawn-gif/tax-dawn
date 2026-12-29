"use client";

import { useEffect, useRef, useState } from "react";

/*
  휴대폰에서만 보이는 결과 줄. 계산기는 입력 칸이 길어 결과가 화면 한참 아래에 있으므로,
  결과 칸이 아직 화면 아래에 있는 동안 핵심 숫자 하나를 화면 맨 아래에 붙여 보여 준다.
  각 계산기의 최종 결과 칸에 data-mresult-label, data-mresult-value 를 달아 두면 그 글자를 그대로 읽어 온다.
  표시가 없는 화면(업무용 차량, 자금조달 진단)에서는 아무것도 그리지 않는다.
*/
export default function MobileResultBar() {
  const [label, setLabel] = useState("");
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  const target = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const v = document.querySelector<HTMLElement>("[data-mresult-value]");
      const l = document.querySelector<HTMLElement>("[data-mresult-label]");
      target.current = v;
      if (!v) { setShow(false); return; }
      setValue((v.textContent || "").replace(/\s+/g, " ").trim());
      setLabel((l?.textContent || "").trim());
      setShow(v.getBoundingClientRect().top > window.innerHeight - 24);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    const mo = new MutationObserver(queue);
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      mo.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      if (raf) cancelAnimationFrame(raf);
      delete document.documentElement.dataset.mbar;
    };
  }, []);

  useEffect(() => {
    if (show) document.documentElement.dataset.mbar = "1";
    else delete document.documentElement.dataset.mbar;
  }, [show]);

  if (!show) return null;
  return (
    <div className="no-print md:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-ui-border shadow-[0_-4px_16px_rgba(11,19,38,0.08)] px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[12px] text-text-secondary truncate">{label}</div>
        <div className="text-[19px] font-semibold text-[#0b1326] tabular-nums leading-tight truncate">{value}</div>
      </div>
      <button type="button"
        onClick={() => target.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
        className="shrink-0 h-11 px-4 rounded-md bg-[#0b1326] text-white text-[14px] font-semibold">
        자세히 보기
      </button>
    </div>
  );
}
