/**
 * 화면에 보이는 서류(제목·문단·표로만 된 간단한 문서)를 A4 한 장짜리 PDF로 만든다.
 *
 * - 모든 일은 이 브라우저 안에서 일어난다. 입력한 내용을 서버로 보내지 않는다.
 * - 인쇄 창(window.print)에 기대지 않으므로 인스타그램·카카오톡 같은 앱 안 브라우저에서도 만들어진다.
 * - 화면의 글자를 그대로 읽어 캔버스에 다시 그리고, 그 그림 한 장을 PDF에 담는다.
 *   글꼴을 PDF에 심지 않아도 한글이 깨지지 않는다. (대신 PDF 안의 글자는 선택되지 않는다)
 * - 바깥 프로그램(라이브러리)을 쓰지 않는다.
 *
 * 읽을 수 있는 구조: h2(제목), h3(조 제목), p(문단), table(칸 안에는 글자 또는 p 여러 줄).
 * p 안의 span 은 같은 줄 오른쪽 끝에 붙인다. (예: "(서명 또는 인)")
 */

const PAGE_W = 595.28; // A4, pt
const PAGE_H = 841.89;
const MARGIN = 34; // 약 12mm
const SCALE = 3.2; // 캔버스 해상도 배율 (약 230dpi)
const INK = "#0f172a";
const SUB = "#334155";
const LINE = "#94a3b8";
const HEAD_BG = "#f8fafc";

type Align = "left" | "center" | "right";
type CellLine = { left: string; right?: string };
type Cell = { lines: CellLine[]; span: number; head: boolean; bold: boolean; align: Align; top: boolean };
type Block =
  | { kind: "title"; text: string; spaced: boolean }
  | { kind: "h3"; text: string }
  | { kind: "p"; text: string; align: Align; small: boolean }
  | { kind: "table"; cols: number[]; rows: Cell[][] };

const clean = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();

function alignOf(el: Element): Align {
  const a = getComputedStyle(el).textAlign;
  return a === "center" ? "center" : a === "right" || a === "end" ? "right" : "left";
}

/** 화면의 서류를 읽어 그릴 재료로 바꾼다 */
function parse(container: HTMLElement): Block[] {
  const baseSize = parseFloat(getComputedStyle(container).fontSize) || 14;
  const blocks: Block[] = [];
  const walk = (parent: Element) => {
    for (const el of Array.from(parent.children)) {
      const tag = el.tagName;
      if (tag === "H2") {
        blocks.push({ kind: "title", text: clean(el.textContent), spaced: parseFloat(getComputedStyle(el).letterSpacing) > 2 });
      } else if (tag === "H3") {
        blocks.push({ kind: "h3", text: clean(el.textContent) });
      } else if (tag === "P") {
        const size = parseFloat(getComputedStyle(el).fontSize) || baseSize;
        blocks.push({ kind: "p", text: clean(el.textContent), align: alignOf(el), small: size / baseSize < 0.97 });
      } else if (tag === "TABLE") {
        const table = el as HTMLTableElement;
        const trs = Array.from(table.rows);
        // 칸 너비 비율: 합쳐진 칸이 없는 줄 가운데 칸이 가장 많은 줄에서 잰다
        let ref: HTMLTableRowElement | null = null;
        for (const tr of trs) {
          const plain = Array.from(tr.cells).every((c) => c.colSpan === 1);
          if (plain && (!ref || tr.cells.length > ref.cells.length)) ref = tr;
        }
        const measured: number[] = ref ? Array.from(ref.cells).map((c) => c.getBoundingClientRect().width) : [1];
        // 서류가 화면에 그려져 있지 않으면(접혀 있으면) 너비가 0 으로 나온다. 그때는 칸을 똑같이 나눈다
        const widths = measured.every((w) => w === 0) ? measured.map(() => 1) : measured;
        const total = widths.reduce((a, b) => a + b, 0) || 1;
        const rows = trs.map((tr) =>
          Array.from(tr.cells).map((c): Cell => {
            const cs = getComputedStyle(c);
            const ps = Array.from(c.children).filter((x) => x.tagName === "P");
            const lines: CellLine[] = ps.length
              ? ps.map((p) => {
                  const span = p.querySelector("span");
                  const left = Array.from(p.childNodes)
                    .filter((nd) => nd !== span)
                    .map((nd) => nd.textContent ?? "")
                    .join("");
                  return { left: clean(left), right: span ? clean(span.textContent) : undefined };
                })
              : [{ left: clean(c.textContent) }];
            return {
              lines,
              span: c.colSpan || 1,
              head: c.tagName === "TH",
              bold: parseInt(cs.fontWeight, 10) >= 600,
              align: alignOf(c),
              top: cs.verticalAlign === "top",
            };
          }),
        );
        blocks.push({ kind: "table", cols: widths.map((w) => w / total), rows });
      } else {
        walk(el); // 감싸는 칸은 안으로 들어간다
      }
    }
  };
  walk(container);
  return blocks;
}

type Ctx = CanvasRenderingContext2D;

/** 낱말 단위로 줄을 바꾸고, 낱말 하나가 칸보다 길면 글자 단위로 자른다 */
function wrap(ctx: Ctx, text: string, maxW: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ").filter(Boolean)) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width <= maxW) {
      line = trial;
      continue;
    }
    if (line) out.push(line);
    let rest = word;
    while (rest.length > 1 && ctx.measureText(rest).width > maxW) {
      let i = rest.length - 1;
      while (i > 1 && ctx.measureText(rest.slice(0, i)).width > maxW) i--;
      out.push(rest.slice(0, i));
      rest = rest.slice(i);
    }
    line = rest;
  }
  out.push(line);
  return out;
}

/** 재료를 위에서 아래로 놓는다. draw 가 false 면 높이만 잰다. 돌려주는 값은 전체 높이(pt) */
function layout(ctx: Ctx, blocks: Block[], family: string, dense: boolean, draw: boolean): number {
  const W = PAGE_W - MARGIN * 2;
  const F = dense ? 10 : 10.5;
  const LH = dense ? 1.45 : 1.5;
  const padY = dense ? 3.5 : 5;
  const padX = 8;
  const font = (size: number, bold: boolean) => {
    ctx.font = `${bold ? 700 : 400} ${size}px ${family}`;
  };
  const text = (s: string, x: number, y: number, align: Align, color = INK) => {
    if (!draw || !s) return;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(s, x, y);
  };
  const xOf = (x: number, w: number, align: Align) => (align === "center" ? x + w / 2 : align === "right" ? x + w : x);

  let y = 0;
  for (const b of blocks) {
    if (b.kind === "title") {
      const size = dense ? 18 : 20;
      font(size, true);
      const h = size * 1.3;
      if (draw) {
        if (b.spaced) {
          // 글자 사이를 띄운 제목: 한 글자씩 놓는다
          const chars = Array.from(b.text);
          const gap = size * 0.3;
          const widths = chars.map((c) => ctx.measureText(c).width);
          const total = widths.reduce((a, c) => a + c, 0) + gap * (chars.length - 1);
          let x = (W - total) / 2;
          chars.forEach((c, i) => {
            text(c, x, y + h / 2, "left");
            x += widths[i] + gap;
          });
        } else {
          text(b.text, W / 2, y + h / 2, "center");
        }
      }
      y += h + (dense ? 8 : 14);
    } else if (b.kind === "h3") {
      font(11, true);
      text(b.text, 0, y + (11 * LH) / 2, "left");
      y += 11 * LH + 3;
    } else if (b.kind === "p") {
      const size = b.small ? F * 0.93 : F;
      font(size, false);
      for (const ln of wrap(ctx, b.text, W)) {
        text(ln, xOf(0, W, b.align), y + (size * LH) / 2, b.align, b.small ? SUB : INK);
        y += size * LH;
      }
      y += 8;
    } else {
      const lineH = F * LH;
      const pGap = 4; // 한 칸 안의 줄 묶음 사이
      for (const row of b.rows) {
        // 칸 자리
        let ci = 0;
        const placed = row.map((cell) => {
          const x = b.cols.slice(0, ci).reduce((a, c) => a + c, 0) * W;
          const w = b.cols.slice(ci, ci + cell.span).reduce((a, c) => a + c, 0) * W;
          ci += cell.span;
          font(F, cell.bold);
          const groups = cell.lines.map((l) => (l.right !== undefined ? [l.left] : wrap(ctx, l.left, w - padX * 2)));
          const h = groups.reduce((a, g) => a + g.length * lineH, 0) + pGap * (groups.length - 1);
          return { cell, x, w, groups, h };
        });
        const rowH = Math.max(...placed.map((p) => p.h)) + padY * 2;
        for (const p of placed) {
          if (draw) {
            if (p.cell.head) {
              ctx.fillStyle = HEAD_BG;
              ctx.fillRect(p.x, y, p.w, rowH);
            }
            ctx.strokeStyle = LINE;
            ctx.lineWidth = 0.75;
            ctx.strokeRect(p.x, y, p.w, rowH);
          }
          font(F, p.cell.bold);
          let ty = p.cell.top ? y + padY : y + (rowH - p.h) / 2;
          p.groups.forEach((g, gi) => {
            for (const ln of g) {
              text(ln, xOf(p.x + padX, p.w - padX * 2, p.cell.align), ty + lineH / 2, p.cell.align);
              const right = p.cell.lines[gi].right;
              if (right) text(right, p.x + p.w - padX, ty + lineH / 2, "right");
              ty += lineH;
            }
            ty += pGap;
          });
        }
        y += rowH;
      }
      y += dense ? 8 : 10;
    }
  }
  return y;
}

/** 그림(JPEG) 한 장을 A4 한 쪽에 꽉 채운 PDF 로 만든다 */
async function canvasToPdf(canvas: HTMLCanvasElement): Promise<Blob> {
  const jpeg = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("그림을 만들지 못했습니다"))), "image/jpeg", 0.92),
  );
  const img = new Uint8Array(await jpeg.arrayBuffer());
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let len = 0;
  const push = (s: string | Uint8Array) => {
    const bytes = typeof s === "string" ? enc.encode(s) : s;
    parts.push(bytes);
    len += bytes.length;
  };
  const obj = (no: number, body: string) => {
    offsets[no] = len;
    push(`${no} 0 obj\n${body}\nendobj\n`);
  };
  push("%PDF-1.4\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  offsets[4] = len;
  push(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`,
  );
  push(img);
  push("\nendstream\nendobj\n");
  const content = `q ${PAGE_W} 0 0 ${PAGE_H} 0 0 cm /Im0 Do Q`;
  obj(5, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  const xref = len;
  push(
    `xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map((no) => `${String(offsets[no]).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
  );
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}

/** 화면의 서류 한 장을 PDF 로 만든다. 내용이 길면 한 장에 들어가도록 전체를 조금 줄인다 */
export async function docToPdf(container: HTMLElement): Promise<Blob> {
  const family = getComputedStyle(container).fontFamily || "sans-serif";
  try {
    await Promise.all([document.fonts.load(`400 12px ${family}`), document.fonts.load(`700 12px ${family}`)]);
  } catch {
    // 글꼴을 미리 불러오지 못해도 기기 기본 글꼴로 그린다
  }
  const blocks = parse(container);
  const dense = container.hasAttribute("data-dense");
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(PAGE_W * SCALE);
  canvas.height = Math.round(PAGE_H * SCALE);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("이 브라우저에서는 그림을 만들 수 없습니다");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const W = PAGE_W - MARGIN * 2;
  const room = PAGE_H - MARGIN * 2;
  const height = layout(ctx, blocks, family, dense, false);
  const fit = Math.min(1, room / height);
  ctx.setTransform(SCALE * fit, 0, 0, SCALE * fit, SCALE * (MARGIN + (W - W * fit) / 2), SCALE * MARGIN);
  layout(ctx, blocks, family, dense, true);
  return canvasToPdf(canvas);
}

/** 인스타그램·카카오톡 같은 앱 안 브라우저인지 */
export function isInAppBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Instagram|FBAN|FBAV|FB_IAB|KAKAOTALK|NAVER\(inapp|DaumApps|Line\/|; wv\)/i.test(navigator.userAgent);
}

function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export type SaveResult = "shared" | "downloaded" | "cancelled";

/**
 * 만든 PDF 를 기기에 내려 준다.
 * 아이폰과 앱 안 브라우저는 파일 내려받기가 막혀 있는 경우가 많아 공유 창(파일에 저장)을 먼저 쓴다.
 */
export async function savePdf(blob: Blob, filename: string): Promise<SaveResult> {
  if (isIOS() || isInAppBrowser()) {
    try {
      const file = new File([blob], filename, { type: "application/pdf" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: filename });
        return "shared";
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return "cancelled";
      // 공유가 안 되면 아래의 내려받기로 넘어간다
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return "downloaded";
}

/** 주소를 복사한다. 복사가 막힌 브라우저에서는 false */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
