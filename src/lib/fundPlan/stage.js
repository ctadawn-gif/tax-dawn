/* 첫 화면 무대: 스크롤하면 흩어진 입체 조각이 스스로 끝까지 모여 고리가 되고, 모자란 자리가 드러난다.
   "자금조달 진단 사이트/js/stage.js" 를 옮겼다. 금액은 지어낸 가상 예시이다. 저장하거나 보내는 것은 없다.
   입체 그림을 그리지 못하는 기기에서는 화면 안의 납작한 고리 그림(SVG)을 그대로 쓴다. */
export function mountStage(root, T) {
  var stage = root.querySelector('#stage');
  if (!stage) return function () {};
  var off = new AbortController(), on = { signal: off.signal }, raf = 0;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PRICE = 780, PAD = 0.018, TAU = Math.PI * 2;
  /* d: 흩어졌을 때의 자리(x, y, z), r: 흩어졌을 때의 기울기 */
  var M = [
    { k: 'own', v: 150, c: 0x00866c, d: [.5, .5, .4], r: [.5, -.35, .25] },
    { k: 'gift', v: 100, c: 0x5bbb8d, d: [.62, -.3, .7], r: [-.6, .5, -.3] },
    { k: 'bank', v: 300, c: 0x4163e0, d: [-.12, -.72, .25], r: [.35, .2, .12] },
    { k: 'priv', v: 200, c: 0x8c60d2, d: [-.3, .5, .3], r: [-.25, -.2, .16] }
  ];
  var pin = stage.querySelector('.stage-pin'), copy = stage.querySelector('.st-copy'), end = stage.querySelector('.st-end'),
      ring = stage.querySelector('.st-ring'), foot = stage.querySelector('.st-foot'), list = stage.querySelector('.st-list'),
      num = stage.querySelector('#stNum'), center = stage.querySelector('.st-num'), gap = stage.querySelector('.sg-gap'), canvas = stage.querySelector('#stCanvas'), photo = stage.querySelector('.st-photo');
  M.forEach(function (m) {
    m.sg = stage.querySelector('.sg-' + m.k); m.tag = stage.querySelector('.tg-' + m.k); m.row = stage.querySelector('.ls-' + m.k);
  });
  function cut(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { x = cut(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function comma(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function arc(el, from, len) { el.style.strokeDasharray = Math.max(len, 0) + ' 2000'; el.style.strokeDashoffset = -from; el.style.opacity = len > .3 ? 1 : 0; }

  /* ---------- 입체 그림 ---------- */
  var gl = null, scene, cam, group, gapMesh, gapEdge, W = 0, H = 0, cx = 0, cy = 0, dia = 0, wide = 1, aim = [0, 0], lean = [0, 0];

  function sector(from, to, inner, outer, depth) {
    var a = Math.PI / 2 - (from / PRICE * TAU + PAD), b = Math.PI / 2 - (to / PRICE * TAU - PAD), s = new T.Shape();
    s.absarc(0, 0, outer, a, b, true); s.absarc(0, 0, inner, b, a, false); s.closePath();
    var g = new T.ExtrudeGeometry(s, { depth: depth, bevelEnabled: true, bevelThickness: .045, bevelSize: .045, bevelSegments: 5, curveSegments: 72 });
    g.translate(0, 0, -depth / 2);
    return g;
  }
  function stripes() {
    /* 빈자리에 입히는 주홍 빗금 */
    var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 64;
    x.fillStyle = 'rgba(255,90,50,.16)'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#ff7a57'; x.lineWidth = 15;
    for (var i = -64; i <= 128; i += 64) { x.beginPath(); x.moveTo(i - 8, 72); x.lineTo(i + 72, -8); x.stroke(); }
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(6, 6); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  function studio(r) {
    /* 사진관처럼 큰 조명판 몇 장을 둔 방. 조각 표면에 비치는 빛이 여기서 나온다. */
    var room = new T.Scene(); room.background = new T.Color(0x11191b);
    function panel(x, y, z, w, h, power, tint) {
      var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(tint).multiplyScalar(power), side: T.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
    }
    panel(0, 9, 3, 12, 5, 4, 0xfff6ea); panel(-9, 2, 4, 3, 9, 4, 0xdcefff); panel(9, 1, 2, 2.2, 8, 5, 0xffffff); panel(2, -8, 5, 9, 2, 1.2, 0xbfe6da); panel(0, 1, 10, 7, 1.2, 2.2, 0xffffff);
    var p = new T.PMREMGenerator(r), tex = p.fromScene(room, .035).texture; p.dispose(); return tex;
  }
  function build() {
    if (!T || !canvas || still) return;
    try { gl = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { gl = null; return; }
    gl.outputColorSpace = T.SRGBColorSpace; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12;
    gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene(); scene.environment = studio(gl);
    cam = new T.PerspectiveCamera(26, 1, .1, 60);
    var sun = new T.DirectionalLight(0xfff4e6, 2.1); sun.position.set(-3.5, 6, 6); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
    var sc = sun.shadow.camera; sc.left = sc.bottom = -4; sc.right = sc.top = 4; sc.near = 1; sc.far = 20;
    scene.add(sun);
    group = new T.Group(); scene.add(group);
    var acc = 0;
    M.forEach(function (m) {
      var mid = Math.PI / 2 - (acc + m.v / 2) / PRICE * TAU, px = Math.cos(mid) * 1.45, py = Math.sin(mid) * 1.45;
      var g = sector(acc, acc + m.v, 1.12, 1.78, .62); g.translate(-px, -py, 0);
      m.mesh = new T.Mesh(g, new T.MeshPhysicalMaterial({ color: m.c, roughness: .46, metalness: 0, clearcoat: .45, clearcoatRoughness: .3, envMapIntensity: .72 }));
      m.mesh.castShadow = m.mesh.receiveShadow = true; m.home = [px, py]; group.add(m.mesh); acc += m.v;
    });
    var gg = sector(750, PRICE, 1.12, 1.78, .62);
    gapMesh = new T.Mesh(gg, new T.MeshBasicMaterial({ map: stripes(), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    gapEdge = new T.LineSegments(new T.EdgesGeometry(gg, 40), new T.LineBasicMaterial({ color: 0xff8a6b, transparent: true, opacity: 0, toneMapped: false }));
    group.add(gapMesh); group.add(gapEdge);
    stage.classList.add('gl');
  }
  function measure() {
    W = pin.clientWidth; H = pin.clientHeight;
    var small = W <= 880;
    wide = small ? .5 : 1;
    dia = small ? Math.min(W * .62, H * .31) : Math.min(H * .62, W * .4);
    cx = small ? W / 2 : W * .72; cy = small ? 104 + dia * .56 : H * .53;
    ring.style.left = cx + 'px'; ring.style.top = cy + 'px'; ring.style.width = dia + 'px';
    center.style.fontSize = dia * (small ? .042 : .034) + 'px';
    if (!gl) return;
    gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2)); gl.setSize(W, H, false);
    cam.aspect = W / H; cam.position.set(0, 0, 3.65 / (2 * Math.tan(13 * Math.PI / 180) * (dia / H)));
    cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H); cam.updateProjectionMatrix();
  }

  /* ---------- 장면 진행 ----------
     스크롤은 "어느 장면까지 갈지"만 정하고, 그 장면까지는 시간에 따라 스스로 움직인다.
     그래서 어디에서 멈춰도 조각이 흩어진 채로 남지 않는다.
     장면: 0 첫 화면, 1 고리 완성(목록), 2 모자란 금액 */
  var REST = [0, .7, .88], part = 0, shown = -1, last = 0;
  function goal(s) {
    if (part === 0 ? s >= .1 : s >= .06) part = (part === 2 ? s >= .48 : s >= .55) ? 2 : 1; else part = 0;
    return part ? REST[part] : Math.min(s, .1) * .4;
  }
  function step(s, now) {
    var to = goal(s), dt = Math.max(0, Math.min((now - last) / 1000, .1)); last = now;
    if (shown < 0) { shown = to; return; }          // 처음 열 때나 뒤로 왔을 때는 바로 그 장면
    var v = shown < .2 ? .36 : shown < .7 ? .25 : .2;
    if (part === 2 && shown < .7) v *= 1.6;         // 빨리 내리면 빨리 따라간다
    if (to < shown) v *= 2.2;                       // 되돌아갈 때는 짧게
    shown = to > shown ? Math.min(to, shown + v * dt) : Math.max(to, shown - v * dt);
  }

  /* ---------- 그리기 ---------- */
  var vec = T ? new T.Vector3() : null;
  function draw(now) {
    var box = stage.getBoundingClientRect();
    root.classList.toggle('on-dark', box.bottom > 70);
    if (still) return false;
    now = typeof now === 'number' ? now : performance.now();
    if (box.bottom < 0) { shown = -1; return false; }
    step(cut(-box.top / Math.max(box.height - window.innerHeight, 1)), now);
    var p = shown, t = now / 1000;
    var out = ease((p - .05) / .13);
    copy.style.opacity = 1 - out; copy.style.transform = 'translateY(' + (-48 * out) + 'px)'; copy.style.visibility = out > .98 ? 'hidden' : 'visible';
    foot.style.opacity = 1 - ease(p / .1);
    var dusk = ease((p - .03) / .17), open = wide * (1 + (1 - ease((p - .05) / .2)) * .8);
    photo.style.opacity = 1 - dusk; photo.style.visibility = dusk > .995 ? 'hidden' : 'visible'; photo.style.transform = 'scale(' + (1 + p * .5) + ')';
    canvas.style.opacity = ease((p - .07) / .12);
    var face = ease((p - .2) / .5), acc = 0, sum = 0;
    if (gl) group.rotation.set(mix(-.5, -.2, face) + lean[1] * .16, mix(-.42, .2, face) + lean[0] * .26, 0);
    M.forEach(function (m, n) {
      var q = ease((p - .25 - n * .085) / .18), r = 1 - q, g = ease((p - .36 - n * .085) / .07);
      if (gl) {
        var bob = Math.sin(t * .7 + n * 1.7) * .035 * r;
        m.mesh.position.set(m.home[0] + m.d[0] * r * open, m.home[1] + m.d[1] * r * open + bob, m.d[2] * r * open);
        m.mesh.rotation.set(m.r[0] * r + bob, m.r[1] * r + Math.cos(t * .5 + n) * .05 * r, m.r[2] * r);
      }
      arc(m.sg, acc, m.v * g - (g > .9 ? 2.5 : 0)); acc += m.v; sum += m.v * g;
      m.row.classList.toggle('on', g > .5);
    });
    num.textContent = comma(Math.round(sum) * 1000000);
    center.style.opacity = ease((p - .28) / .08);
    var li = ease((p - .19) / .08) * (1 - ease((p - .7) / .08));
    list.style.opacity = li; list.style.visibility = li < .02 ? 'hidden' : 'visible';
    var e = ease((p - .72) / .14);
    arc(gap, 750, (PRICE - 750) * e);
    end.style.opacity = cut((e - .3) / .7); end.style.transform = 'translateY(' + 32 * (1 - e) + 'px)'; end.style.visibility = e < .31 ? 'hidden' : 'visible';
    if (gl) {
      gapMesh.material.opacity = e; gapEdge.material.opacity = e;
      gl.render(scene, cam);
      var fade = ease((p - .15) / .05) * (1 - ease((p - .3) / .07));
      M.forEach(function (m) {
        vec.set(0, 0, .42); m.mesh.localToWorld(vec); vec.project(cam);
        m.tag.style.transform = 'translate(-50%,-50%) translate(' + ((vec.x + 1) / 2 * W).toFixed(1) + 'px,' + ((1 - vec.y) / 2 * H).toFixed(1) + 'px)'; m.tag.style.opacity = fade;
      });
    }
    return true;
  }
  function loop(now) {
    lean[0] += (aim[0] - lean[0]) * .06; lean[1] += (aim[1] - lean[1]) * .06;
    if (!document.hidden) draw(now);
    raf = requestAnimationFrame(loop);
  }
  function fit() { measure(); draw(); }

  if (still) stage.classList.add('still'); else { build(); measure(); }
  if (still) window.addEventListener('scroll', draw, { passive: true, signal: off.signal });
  window.addEventListener('resize', fit, on);
  if (gl) {
    canvas.addEventListener('webglcontextlost', function () { gl = null; stage.classList.remove('gl'); draw(); }, on);
    if (matchMedia('(hover: hover)').matches) stage.addEventListener('pointermove', function (ev) { aim = [ev.clientX / window.innerWidth - .5, ev.clientY / window.innerHeight - .5]; }, on);
  }
  if (!still) raf = requestAnimationFrame(loop);
  draw();
  /* 준비가 끝난 뒤에만 동그라미를 보여 준다. 그 전에는 완성된 그림이 잠깐 비치지 않게 숨겨 둔다 */
  stage.classList.add('ready');
  /* 다른 페이지로 넘어갈 때 그리기를 멈추고 그림 장치를 돌려준다 */
  return function () {
    off.abort(); cancelAnimationFrame(raf);
    if (gl) { gl.dispose(); gl = null; }
  };
}
