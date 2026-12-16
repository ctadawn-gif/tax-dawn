"use client";

import { useEffect } from "react";
import { mountStage } from "@/lib/fundPlan/stage";

const SRC = "/fund-plan/three.min.js";
type W = Window & { THREE?: unknown };

// 입체 그림 도구는 첫 화면에서만 한 번 불러온다. 불러오지 못하면 납작한 그림으로 움직인다.
let loading: Promise<unknown> | null = null;
function loadThree(): Promise<unknown> {
  loading ??= new Promise((done) => {
    const s = document.createElement("script");
    s.src = SRC;
    s.onload = () => done((window as W).THREE);
    s.onerror = () => { loading = null; done(undefined); };
    document.head.appendChild(s);
  });
  return loading;
}

export default function StageMotion() {
  useEffect(() => {
    const root = document.getElementById("fundLanding");
    if (!root) return;
    let gone = false;
    let stop: (() => void) | undefined;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (still ? Promise.resolve(undefined) : loadThree()).then((three) => {
      if (!gone) stop = mountStage(root, three);
    });
    return () => { gone = true; stop?.(); };
  }, []);
  return null;
}
