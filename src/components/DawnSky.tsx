"use client";

import { useEffect, useRef } from "react";

// 첫 화면 뒤 새벽 하늘. 그림 파일이 아니라 화면에서 직접 그린다(WebGL).
// 들어오면 해가 5초쯤 걸려 떠오르고, 그 뒤로는 구름과 물결만 아주 천천히 움직인다.
// 화면 밖으로 스크롤되거나 탭이 숨으면 멈추고, '움직임 줄이기' 설정이면 다 뜬 모습 한 장만 그린다.

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uRise;
uniform float uSunX;
uniform float uHorizon;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}

// uv.x: 가로(화면 높이 기준), uv.y: 수평선 위 높이
vec3 sky(vec2 uv, vec2 sun, float rise, float withDisc){
  float y = max(uv.y, 0.0);
  vec3 top = vec3(0.027, 0.047, 0.110);
  vec3 mid = vec3(0.090, 0.125, 0.270);
  vec3 low = mix(vec3(0.200, 0.170, 0.300), vec3(0.880, 0.520, 0.360), rise);
  vec3 c = mix(low, mid, smoothstep(0.0, 0.32, y));
  c = mix(c, top, smoothstep(0.28, 0.95, y));

  vec2 dv = (uv - sun) * vec2(0.55, 1.0);
  float d = length(dv);
  c += vec3(1.00, 0.55, 0.30) * exp(-d * 2.6) * 0.42 * rise;
  c += vec3(1.00, 0.78, 0.52) * exp(-d * 9.0) * 0.55 * rise;

  // 수평선 근처의 가는 구름결
  vec2 cp = vec2(uv.x * 1.1 + uTime * 0.006, y * 7.0);
  float cl = fbm(cp * vec2(1.4, 1.0) + vec2(0.0, uTime * 0.002));
  cl = smoothstep(0.52, 0.78, cl) * smoothstep(0.03, 0.14, y) * (1.0 - smoothstep(0.36, 0.62, y));
  float lit = exp(-length((uv - sun) * vec2(0.35, 1.0)) * 2.2) * rise;
  vec3 cloud = mix(vec3(0.120, 0.130, 0.240), vec3(0.980, 0.600, 0.460), lit * 0.9 + 0.12 * rise);
  c = mix(c, cloud, cl * 0.7);

  // 해
  float r = length(uv - sun);
  float disc = 1.0 - smoothstep(0.046, 0.050, r);
  c = mix(c, vec3(1.00, 0.94, 0.82), disc * smoothstep(0.0, 0.25, rise) * withDisc);

  // 해가 뜨면 옅어지는 별
  float st = step(0.9965, hash(floor(uv * 260.0)));
  c += vec3(st) * 0.45 * smoothstep(0.35, 0.9, y) * (1.0 - rise * 0.8);
  return c;
}

void main(){
  float aspect = uRes.x / uRes.y;
  vec2 f = gl_FragCoord.xy / uRes.y;
  float h = uHorizon;
  vec2 sun = vec2(uSunX * aspect, mix(-0.07, 0.085, uRise));
  vec3 col;

  if (f.y >= h) {
    col = sky(vec2(f.x, f.y - h), sun, uRise, 1.0);
  } else {
    float depth = h - f.y;
    float persp = 1.0 / (depth * 9.0 + 0.25);
    float w = fbm(vec2(f.x * 10.0 * persp, depth * 55.0 * persp - uTime * 0.35));
    float w2 = noise(vec2(f.x * 3.0 * persp + uTime * 0.05, depth * 140.0 * persp));
    vec2 ruv = vec2(f.x + (w - 0.5) * 0.09 * (depth * 3.0 + 0.15), depth * 1.15 + (w2 - 0.5) * 0.02);
    vec3 refl = sky(ruv, sun, uRise, 0.0);
    vec3 deep = vec3(0.020, 0.035, 0.085);
    col = mix(refl * 0.7, deep, smoothstep(0.0, h * 1.1, depth) * 0.5);
    // 해가 물에 비친 반짝이는 길: 해 아래로 좁게, 물결 마루에서만 빛난다
    float spread = 0.025 + depth * 0.55;
    float path = exp(-pow((f.x - sun.x) / spread, 2.0));
    float crest = pow(smoothstep(0.45, 0.85, w + (w2 - 0.5) * 0.6), 2.0);
    col += vec3(1.00, 0.78, 0.50) * path * crest * 1.3 * uRise * smoothstep(-0.02, 0.06, sun.y);
    col += vec3(1.00, 0.70, 0.45) * path * 0.10 * uRise;
    // 로고의 물결 줄처럼 가는 결
    float lines = smoothstep(0.93, 1.0, sin(depth * 60.0 / (depth * 4.0 + 0.2) + w * 6.0));
    col += lines * 0.025 * (0.4 + uRise);
    // 수평선 바로 아래의 얇은 빛 띠
    col += vec3(1.0, 0.7, 0.45) * exp(-depth * 90.0) * 0.25 * uRise;
  }

  // 가장자리를 살짝 어둡게, 미세한 결로 띠 무늬 방지
  vec2 q = gl_FragCoord.xy / uRes;
  col *= 0.86 + 0.14 * smoothstep(1.15, 0.25, length(q - vec2(0.55, 0.45)));
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
  return s;
}

export default function DawnSky({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return; // 그리지 못하면 뒤의 남색 배경만 보인다

    let prog: WebGLProgram;
    try {
      prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    } catch {
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = {
      res: gl.getUniformLocation(prog, "uRes"),
      time: gl.getUniformLocation(prog, "uTime"),
      rise: gl.getUniformLocation(prog, "uRise"),
      sunX: gl.getUniformLocation(prog, "uSunX"),
      horizon: gl.getUniformLocation(prog, "uHorizon"),
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let wide = false;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      wide = w >= 1024;
    };
    resize();
    const ro = new ResizeObserver(() => { resize(); if (still) draw(5000); });
    ro.observe(canvas);

    const start = performance.now();
    const draw = (ms: number) => {
      const t = ms / 1000;
      const k = Math.min(1, t / 5.5);
      const rise = 1 - Math.pow(1 - k, 3);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform1f(u.time, t);
      gl.uniform1f(u.rise, rise);
      gl.uniform1f(u.sunX, wide ? 0.72 : 0.5);
      gl.uniform1f(u.horizon, wide ? 0.24 : 0.2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    if (still) {
      draw(5000);
      return () => ro.disconnect();
    }

    let raf = 0, onScreen = true;
    const loop = () => {
      if (onScreen && !document.hidden) draw(performance.now() - start);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; });
    io.observe(canvas);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
