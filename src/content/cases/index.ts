// 세금 질문과 답 글 모음. 새 묶음 파일을 만들면 여기에 추가한다.
import type { CasePost } from "@/lib/cases";
import { BATCH1 } from "./batch1";
import { BATCH2 } from "./batch2";
import { BATCH3 } from "./batch3";
import { BATCH4 } from "./batch4";
import { BATCH5 } from "./batch5";

export const ALL_CASES: CasePost[] = [...BATCH1, ...BATCH2, ...BATCH3, ...BATCH4, ...BATCH5];
