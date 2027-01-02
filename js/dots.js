"use strict";
/* The dots. Every shape is drawn once off screen, turned into points, and the
   dots fly to those points. A section picks its shape with data-shape. */
(() => {
  const canvas = document.getElementById("dots");
  if (!canvas) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const ctx = canvas.getContext("2d");
  const BLUE = "#0a66c2", DEEP = "#083b75", SKY = "#7fbcf5", SUN = "#ffc933", CORAL = "#ff6f61", WHITE = "#ffffff";

  /* ---------- Shapes, drawn in a 400 by 400 square ---------- */
  const line = (g, d, w, c) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(new Path2D(d)); };
  const fill = (g, d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); };
  const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const word = (g, s, x, y, size, c) => { g.font = `800 ${size}px Gabarito, sans-serif`; g.fillStyle = c; g.fillText(s, x, y); };

  // The 21 points a hand tracker finds: wrist, then 4 for each finger.
  const palm = [[200,420],[140,378],[98,332],[62,292],[32,254],[136,252],[122,182],[115,140],[109,100],[181,238],[180,162],[180,114],[180,68],[226,246],[236,174],[242,128],[247,86],[266,270],[288,212],[299,176],[308,142]];
  const bent = { 0: [[140,378],[112,336],[148,316],[192,318]], 1: [[136,252],[130,212],[138,258],[142,284]], 2: [[181,238],[179,198],[184,250],[186,280]], 3: [[226,246],[227,208],[228,256],[228,284]], 4: [[266,270],[270,234],[268,274],[264,296]] };
  const hand = (folded, turn = 0, reach) => g => {
    const p = palm.map(q => q.slice());
    folded.forEach(f => bent[f].forEach((q, k) => { p[1 + f * 4 + k] = q; }));
    if (reach) reach.forEach((q, k) => { p[1 + k] = q; });
    const path = ids => "M" + ids.map(i => p[i].join(" ")).join("L");
    g.translate(200, 205); g.rotate(turn); g.scale(.82, .82); g.translate(-185, -275);
    line(g, "M205 410V506", 116, SUN);
    const body = `M200 400L${[1, 5, 9, 13, 17].map(i => p[i].join(" ")).join("L")}L250 400Z`;
    fill(g, body, BLUE); line(g, body, 46, BLUE);
    for (let f = 0; f < 5; f++) line(g, path([1, 2, 3, 4].map(k => f * 4 + k)), 46, BLUE);
    [1, 2, 3, 4, 0].filter(f => folded.includes(f)).forEach(f => { const d = path([2, 3, 4].map(k => f * 4 + k)); line(g, d, 56, SKY); line(g, d, 36, BLUE); });
    for (let f = 0; f < 5; f++) line(g, path([0, 1, 2, 3, 4].map(k => k ? f * 4 + k : 0)), 6, SKY);
    p.forEach(q => disc(g, q[0], q[1], 11, SUN));
  };
  const text = (s, c) => g => {
    g.textAlign = "center"; g.textBaseline = "middle";
    let size = 200; g.font = `800 ${size}px Gabarito, sans-serif`;
    size *= Math.min(1.3, 392 / g.measureText(s).width);
    word(g, s, 200, 205, size, c);
  };
  const shapes = {
    hand: hand([]),
    peace: hand([0, 3, 4], -.08),
    thumb: hand([1, 2, 3, 4], 1.45, [[140,378],[102,346],[60,334],[18,324]]),
    eye: g => {
      fill(g, "M8 200Q200 -10 392 200Q200 410 8 200Z", WHITE);
      disc(g, 200, 200, 84, SUN); disc(g, 200, 200, 40, DEEP); disc(g, 224, 176, 13, WHITE);
      line(g, "M58 92L34 62M128 50L114 14M200 34V-4M272 50L286 14M342 92L366 62", 13, SKY);
    },
    net: g => {
      line(g, "M92 74C210 74 190 200 262 200M92 200H262M92 326C210 326 190 200 262 200", 11, DEEP);
      disc(g, 62, 74, 48, BLUE); box(g, 16, 154, 92, 92, 18, WHITE); fill(g, "M62 272L116 370H8Z", CORAL);
      disc(g, 298, 200, 98, BLUE); g.textAlign = "center"; word(g, "87%", 298, 222, 74, WHITE);
    },
    chat: g => {
      box(g, 6, 40, 270, 128, 40, WHITE); fill(g, "M50 150V214L112 160Z", WHITE);
      box(g, 178, 214, 214, 122, 40, BLUE); fill(g, "M350 318V384L290 328Z", BLUE);
      g.textAlign = "center"; word(g, "12 × 8?", 141, 126, 70, DEEP); word(g, "96", 285, 304, 84, WHITE);
    },
    phone: g => {
      g.translate(200, 200); g.rotate(-.12); g.translate(-200, -200);
      box(g, 94, 2, 212, 396, 40, BLUE); box(g, 110, 24, 180, 352, 26, "#cfe6ff");
      fill(g, "M200 66L262 118V196H138V118Z", BLUE); box(g, 182, 146, 36, 50, 16, SUN);
      line(g, "M136 236H234M136 266H204", 15, BLUE); box(g, 132, 304, 136, 44, 22, CORAL);
    },
    form: g => {
      box(g, 74, 30, 252, 340, 24, WHITE);
      line(g, "M104 78H200M104 112H176", 15, BLUE); box(g, 226, 58, 72, 88, 12, SKY); disc(g, 262, 90, 17, BLUE); fill(g, "M234 146Q236 112 262 112Q288 112 290 146Z", BLUE);
      line(g, "M104 182H296M104 216H296M104 250H236", 13, SKY);
      line(g, "M176 324C196 276 214 288 206 316S240 292 246 310S276 312 296 300", 12, DEEP);
      line(g, "M14 74V10H78M322 10H386V74M386 326V390H322M78 390H14V326", 20, SUN);
    },
    result: g => {
      box(g, 54, 14, 268, 372, 24, WHITE);
      line(g, "M92 66H220M92 102H174", 16, DEEP);
      line(g, "M92 166H284M92 222H284M92 278H284", 24, "#cfe6ff");
      line(g, "M92 166H270M92 222H206M92 278H248", 24, BLUE);
      disc(g, 292, 316, 74, CORAL); g.textAlign = "center"; word(g, "A", 292, 354, 108, WHITE);
    },
    printer: g => {
      box(g, 40, 14, 320, 372, 30, BLUE); box(g, 72, 84, 256, 232, 14, WHITE);
      box(g, 72, 116, 256, 20, 4, DEEP); box(g, 168, 100, 64, 56, 10, CORAL); fill(g, "M184 156H216L200 184Z", DEEP);
      fill(g, "M200 190L254 220V272L200 300L146 272V220Z", SUN); line(g, "M146 220L200 248L254 220M200 248V300", 9, DEEP);
      box(g, 96, 300, 208, 16, 4, DEEP); box(g, 72, 40, 92, 24, 8, SKY); disc(g, 310, 52, 14, SUN);
    },
    plane: g => {
      fill(g, "M390 40L20 176L130 226Z", WHITE); fill(g, "M390 40L130 226L150 340L212 262Z", SKY); fill(g, "M390 40L186 246L300 314Z", WHITE);
      line(g, "M96 292L60 322M112 350L52 396M44 262L8 290", 13, SUN);
    },
    cap: g => {
      fill(g, "M200 70L396 156L200 242L4 156Z", BLUE); fill(g, "M92 212V282Q200 350 308 282V212L200 260Z", SKY);
      line(g, "M200 156L348 188V286", 10, SUN); disc(g, 348, 304, 22, SUN);
    },
    zk: text("ZK", WHITE), y2026: text("2026", WHITE), y2024: text("2024", BLUE), y2023: text("2023", BLUE)
  };

  /* ---------- From drawing to points ---------- */
  let W, H, N, small, cache = {};
  function points(name) {
    if (cache[name]) return cache[name];
    const S = 480, c = document.createElement("canvas"); c.width = c.height = S;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.scale(S / 440, S / 440); g.translate(20, 20); g.lineCap = g.lineJoin = "round";
    shapes[name](g);
    const px = g.getImageData(0, 0, S, S).data;
    let area = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 140) area++;
    const gap = Math.sqrt(area / N * 1.12), out = [];
    for (let y = gap / 2, r = 0; y < S; y += gap * .9, r++) for (let x = (r % 2 ? gap : gap / 2); x < S; x += gap) {
      const i = ((y | 0) * S + (x | 0)) * 4;
      if (px[i + 3] > 140) out.push({ x: x / S - .5, y: y / S - .5, c: "#" + [0, 1, 2].map(k => px[i + k].toString(16).padStart(2, "0")).join("") });
    }
    // Snap edge pixels to the nearest real colour.
    const real = [BLUE, DEEP, SKY, SUN, CORAL, WHITE, "#cfe6ff"], rgb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
    const table = real.map(rgb), memo = {};
    out.forEach(p => { p.c = memo[p.c] ??= real[table.map((t, k) => [t.reduce((s, v, j) => s + (v - rgb(p.c)[j]) ** 2, 0), k]).sort((a, b) => a[0] - b[0]).find(([d, k]) => real[k] !== CORAL || d < 900)[1]]; });
    for (let i = out.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [out[i], out[j]] = [out[j], out[i]]; }
    return cache[name] = { list: out, gap: gap / S };
  }

  /* ---------- The dots themselves ---------- */
  let dots = [], shape = "", place = { x: .72, y: .52, s: 500 }, side = "right", gap = 4, changed = 0;
  const mouse = { x: -9999, y: -9999, tx: 0, ty: 0, lx: 0, ly: 0 };

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    const n = w < 900 ? 1500 : 2300;
    canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    W = w; H = h; small = w < 900;
    if (n !== N) {
      N = n; cache = {};
      dots = Array.from({ length: Math.ceil(N * 1.1) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, z: Math.random() - .5, k: Math.random(), hx: 0, hy: 0, c: BLUE, r: 0, on: 0 }));
    }
    if (shape) { const s = shape; shape = ""; go(s, side, true); }
  }
  function go(name, where, keep) {
    if (!shapes[name] || (name === shape && where === side)) return;
    const same = name === shape;
    shape = name; side = where;
    place = { x: .5, y: .315, s: Math.min(W * .92, H * .46) };   // same place on phones and computers
    const p = points(name); gap = p.gap;
    if (!same) dots.forEach((d, i) => { const q = p.list[i]; d.on = q ? 1 : 0; const t = q || p.list[i % p.list.length]; d.nx = t.x; d.ny = t.y; d.nc = t.c; });
    if (!keep) changed = performance.now();
    if (calm.matches) { dots.forEach(d => { d.hx = d.nx; d.hy = d.ny; d.c = d.nc; }); still(); } else if (!frame) start();
  }

  // Small movements that keep a shape alive.
  function alive(d, t) {
    let x = d.hx, y = d.hy, r = 1, c = d.c;
    if (shape === "hand" || shape === "peace") { const a = Math.sin(t * 2.4) * .11 * (.5 - y), c = Math.cos(a), s = Math.sin(a); [x, y] = [x * c - (y - .5) * s, x * s + (y - .5) * c + .5]; }
    else if (shape === "eye") {
      // The dots stay put and change colour, so the iris can move without leaving a hole.
      if (c !== SKY) {
        const ex = x - mouse.lx * .13, ey = y - mouse.ly * .06, m = Math.hypot(ex, ey);
        c = Math.hypot(ex - .054, ey + .054) < .034 ? WHITE : m < .092 ? DEEP : m < .192 ? SUN : WHITE;
      }
      const b = t % 4.6; if (b < .26) y *= Math.abs(b / .13 - 1) * .9 + .1;
    }
    else if (shape === "net") r = 1 + .55 * Math.max(0, Math.sin(x * 7 - t * 3.4));
    else if (shape === "chat") y += Math.sin(t * 2 + (d.y > place.y * H ? 2.2 : 0)) * .014;
    else if (shape === "phone") { const a = Math.sin(t * 1.3) * .05; [x, y] = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }
    else if (shape === "plane") { x += Math.sin(t * 1.1) * .03; y += Math.cos(t * 1.7) * .025; }
    else y += Math.sin(x * 9 + t * 2) * .018;
    return [x, y, r, c];
  }
  let frame = 0, last = 0;
  function step(now) {
    frame = requestAnimationFrame(step);
    const dt = Math.min(.05, (now - last) / 1000 || .016), t = now / 1000; last = now;
    mouse.lx += (mouse.tx - mouse.lx) * Math.min(1, dt * 6); mouse.ly += (mouse.ty - mouse.ly) * Math.min(1, dt * 6);
    const turn = mouse.lx * .3 + Math.sin(t * .6) * .06, cos = Math.cos(turn), sin = Math.sin(turn);
    const cx = place.x * W, cy = place.y * H, reach = small ? 60 : 95, since = (now - changed) / 1000;
    const deep = /net|chat|y20|zk/.test(shape) ? .02 : .12;   // shapes with letters stay flat, so they can be read
    const groups = new Map();
    for (const d of dots) {
      if (since > d.k * .5) { d.hx = d.nx; d.hy = d.ny; d.c = d.nc; }
      const [ax, ay, ar, ac] = alive(d, t);
      const gx = cx + (ax * cos + d.z * deep * sin) * place.s, gy = cy + ay * place.s;
      const dx = gx - d.x, dy = gy - d.y, far = Math.hypot(dx, dy), swirl = far > 60 ? 26 * (d.k - .3) : 0;
      d.vx += (dx * 62 - dy * swirl - d.vx * 10.5) * dt; d.vy += (dy * 62 + dx * swirl - d.vy * 10.5) * dt;
      const mx = d.x - mouse.x, my = d.y - mouse.y, m = Math.hypot(mx, my);
      if (m < reach && m > .1) { const f = (1 - m / reach) * 5200 * dt; d.vx += mx / m * f; d.vy += my / m * f; }
      d.x += d.vx * dt; d.y += d.vy * dt;
      d.r += ((d.on ? ar : 0) - d.r) * Math.min(1, dt * 7);
      if (d.r > .03) { let a = groups.get(ac); if (!a) groups.set(ac, a = []); a.push(d); }
    }
    paint(groups);
  }
  function paint(groups) {
    ctx.clearRect(0, 0, W, H);
    const base = gap * place.s * .41;
    groups.forEach((list, c) => {
      ctx.fillStyle = c; ctx.beginPath();
      for (const d of list) { const r = base * d.r * (1 + d.z * .3); ctx.moveTo(d.x + r, d.y); ctx.arc(d.x, d.y, r, 0, 6.2832); }
      ctx.fill();
    });
  }
  function still() {
    const groups = new Map();
    dots.forEach(d => { if (!d.on) return; d.x = place.x * W + d.hx * place.s; d.y = place.y * H + d.hy * place.s; d.r = 1; (groups.get(d.c) || groups.set(d.c, []).get(d.c)).push(d); });
    paint(groups);
  }
  const start = () => { last = performance.now(); frame = requestAnimationFrame(step); };
  const stop = () => { cancelAnimationFrame(frame); frame = 0; };
  function burst(x, y, power = 1) {
    if (calm.matches) return;
    dots.forEach(d => { const dx = d.x - x, dy = d.y - y, m = Math.hypot(dx, dy) || 1, f = power * (500 + 1500 * d.k) * Math.max(.25, 1 - m / 700); d.vx += dx / m * f; d.vy += dy / m * f; });
  }

  /* ---------- Which section is on screen decides shape and colours ---------- */
  const scenes = [...document.querySelectorAll("[data-shape]")];
  let current = null, held = null;
  function show(el) {
    if (el === current) return; current = el;
    scenes.forEach(s => s.classList.toggle("on", s === el));
    document.body.dataset.tone = el.dataset.tone || "pale";
    go(el.dataset.shape, el.dataset.side || "right");
  }
  function pick() {
    const covered = document.querySelector(".solid")?.getBoundingClientRect().top < 0;
    canvas.style.visibility = covered ? "hidden" : "";
    if (!calm.matches) covered || document.hidden ? stop() : frame || start();
    if (held) return show(held);
    let best, near = 1e9;
    scenes.forEach(s => { const r = s.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight / 2); if (d < near) { near = d; best = s; } });
    if (best) show(best);
  }
  // A list of links: pointing at one shows its shape.
  scenes.filter(s => s.matches("a")).forEach(a => {
    a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { held = a; pick(); } });
    a.addEventListener("focus", () => { held = a; pick(); });
    a.addEventListener("blur", () => { held = null; pick(); });
  });
  addEventListener("scroll", () => { if (held && !held.matches(":focus-visible")) held = null; pick(); }, { passive: true });
  document.addEventListener("visibilitychange", pick);

  addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.tx = e.clientX / W * 2 - 1; mouse.ty = e.clientY / H * 2 - 1; }, { passive: true });
  const away = () => { mouse.x = mouse.y = -9999; };
  addEventListener("pointerup", e => { if (e.pointerType !== "mouse") { away(); mouse.tx = mouse.ty = 0; } });
  addEventListener("pointercancel", away); document.addEventListener("pointerleave", away);
  addEventListener("click", e => { if (!e.target.closest("a,button,input,textarea,label,dialog,form,.solid")) burst(e.clientX, e.clientY); });

  // High five: the hand bursts and comes back as the next gesture.
  const hero = document.getElementById("hero"), five = document.getElementById("five"), poses = ["peace", "thumb", "hand"];
  let turnNo = 0;
  // The home page plays through once: see, think, answer, then back to the hand.
  const show1 = [["eye", "blue"], ["net", "sun"], ["chat", "sky"], ["phone", "white"], ["hand", "pale"]];
  let at = 0, timer = 0;
  const stopShow = () => clearInterval(timer);
  if (five && !calm.matches) timer = setInterval(() => {
    if (current !== hero || scrollY > innerHeight * .3 || document.hidden) return;
    const [s, tone] = show1[at++];
    hero.dataset.shape = s; hero.dataset.tone = document.body.dataset.tone = tone; go(s, "middle");
    if (at === show1.length) stopShow();
  }, 3200);
  five?.addEventListener("click", () => {
    stopShow();
    const next = poses[turnNo++ % 3];
    hero.dataset.tone = document.body.dataset.tone = "pale";
    burst(place.x * W, place.y * H, 1.5);
    hero.dataset.shape = next;
    setTimeout(() => { if (current === hero) go(next, hero.dataset.side || "right"); }, calm.matches ? 0 : 260);
    document.getElementById("fives").textContent = "High five!";
    dispatchEvent(new Event("highfive"));
  });

  window.dotsBurst = () => burst(place.x * W - 100, place.y * H + 100, 2.2);
  addEventListener("resize", () => { size(); pick(); });
  size(); pick();
  // Shapes with letters need the font, so draw those again once it is here.
  document.fonts?.load("800 100px Gabarito", "ZK0").then(() => { cache = {}; const s = shape; shape = ""; go(s, side, true); });
})();
