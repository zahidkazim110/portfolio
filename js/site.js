"use strict";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- The hand: 21 points, the same ones a hand tracker finds ---------- */
{
  // Order: wrist, then thumb, index, middle, ring, little finger (4 points each).
  const open = [[200,420],[140,378],[98,332],[62,292],[32,254],[136,252],[122,182],[115,140],[109,100],[181,238],[180,162],[180,114],[180,68],[226,246],[236,174],[242,128],[247,86],[266,270],[288,212],[299,176],[308,142]];
  const fold = {
    thumb: [[140,378],[112,336],[148,316],[192,318]],
    index: [[136,252],[130,212],[138,258],[142,284]],
    middle:[[181,238],[179,198],[184,250],[186,280]],
    ring:  [[226,246],[227,208],[228,256],[228,284]],
    little:[[266,270],[270,234],[268,274],[264,296]]
  };
  const names = ["thumb", "index", "middle", "ring", "little"];
  const poses = {
    open:  { folded: [],                                      turn: 0,  colour: "#ffc83d" },
    peace: { folded: ["thumb", "ring", "little"],             turn: -5, colour: "#ff9db3" },
    point: { folded: ["thumb", "middle", "ring", "little"],   turn: 8,  colour: "#c9d4ff" },
    thumb: { folded: ["index", "middle", "ring", "little"],   turn: 82, colour: "#8fe3c4", reach: [[140,378],[102,346],[60,334],[18,324]] }
  };
  const INK = "#231942", NS = "http://www.w3.org/2000/svg", art = $("#handArt");
  const add = (tag, at) => {
    const e = document.createElementNS(NS, tag);
    for (const k in at) e.setAttribute(k, at[k]);
    return art.appendChild(e);
  };
  const line = (w, c) => add("path", { fill: "none", stroke: c, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" });

  add("path", { d: "M205 396V500", stroke: INK, "stroke-width": 134, fill: "none" });
  add("path", { d: "M205 396V493", stroke: "#ff6b8a", "stroke-width": 118, fill: "none" });
  const palmInk = add("path", { fill: INK, stroke: INK, "stroke-width": 56, "stroke-linejoin": "round" });
  const fingerInk = names.map(() => line(54, INK));
  const palm = add("path", { fill: "#fff", stroke: "#fff", "stroke-width": 40, "stroke-linejoin": "round" });
  const finger = names.map(() => line(38, "#fff"));
  // Folded fingers are drawn again on top so they get their own outline. Thumb last.
  const over = [1, 2, 3, 4, 0].map(i => ({ i, ink: line(54, INK), top: line(38, "#fff") }));
  const bones = line(5, "#ff6b8a");
  const dots = open.map((_, i) => add("circle", { r: i % 4 === 0 && i ? 9 : 7, fill: "#ff6b8a", stroke: INK, "stroke-width": 4 }));

  const now = open.map(p => ({ x: p[0], y: p[1], vx: 0, vy: 0 }));
  const bend = names.map(() => ({ v: 0, s: 0 }));
  const turn = { v: 0, s: 0 }, zoom = { v: 1, s: 0 };
  let pose = "open", lean = 0, waveUntil = 0, frame = 0, last = 0;

  const goal = () => {
    const pts = open.map(p => p.slice());
    names.forEach((n, f) => {
      if (poses[pose].folded.includes(n)) fold[n].forEach((p, k) => { pts[1 + f * 4 + k] = p; });
    });
    (poses[pose].reach || []).forEach((p, k) => { pts[1 + k] = p; });
    return pts;
  };
  const P = i => `${now[i].x.toFixed(1)} ${now[i].y.toFixed(1)}`;
  const chain = ids => "M" + ids.map(P).join("L");

  function draw() {
    const box = `M200 400L${P(1)}L${P(5)}L${P(9)}L${P(13)}L${P(17)}L250 400Z`;
    palmInk.setAttribute("d", box); palm.setAttribute("d", box);
    names.forEach((_, f) => {
      const b = 1 + f * 4, d = chain([b, b + 1, b + 2, b + 3]);
      fingerInk[f].setAttribute("d", d); finger[f].setAttribute("d", d);
    });
    over.forEach(o => {
      const b = 1 + o.i * 4, d = chain(o.i ? [b + 1, b + 2, b + 3] : [b + 1, b + 2, b + 3]);
      const a = Math.max(0, Math.min(1, bend[o.i].v));
      o.ink.setAttribute("d", d); o.top.setAttribute("d", d);
      o.ink.style.opacity = o.top.style.opacity = a;
    });
    bones.setAttribute("d", names.map((_, f) => chain([0, 1 + f * 4, 2 + f * 4, 3 + f * 4, 4 + f * 4])).join("") + chain([5, 9, 13, 17, 0]));
    dots.forEach((c, i) => { c.setAttribute("cx", now[i].x); c.setAttribute("cy", now[i].y); });
    art.setAttribute("transform", `translate(200 300) rotate(${turn.v.toFixed(2)}) scale(${zoom.v.toFixed(3)}) translate(-200 -300)`);
  }

  const pull = (o, k, to, stiff, damp, dt, vel) => { o[vel] += ((to - o[k]) * stiff - o[vel] * damp) * dt; o[k] += o[vel] * dt; };

  function step(t) {
    const dt = Math.min(.032, (t - last) / 1000 || .016); last = t;
    const to = goal();
    let moving = t < waveUntil;
    now.forEach((p, i) => {
      const stiff = 230 - (i % 4) * 14;          // fingertips trail a little
      pull(p, "x", to[i][0], stiff, 19, dt, "vx");
      pull(p, "y", to[i][1], stiff, 19, dt, "vy");
      if (Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.x - to[i][0]) + Math.abs(p.y - to[i][1]) > .4) moving = true;
    });
    bend.forEach((b, f) => pull(b, "v", poses[pose].folded.includes(names[f]) ? 1 : 0, 260, 30, dt, "s"));
    const wave = t < waveUntil ? Math.sin((waveUntil - t) / 105) * 11 * Math.min(1, (waveUntil - t) / 600) : 0;
    const want = poses[pose].turn + lean + wave;
    pull(turn, "v", want, 170, 17, dt, "s");
    pull(zoom, "v", 1, 300, 13, dt, "s");
    if (Math.abs(turn.s) + Math.abs(turn.v - want) > .05 || Math.abs(zoom.s) + Math.abs(zoom.v - 1) > .004 || bend.some(b => Math.abs(b.s) > .01)) moving = true;
    draw();
    frame = moving ? requestAnimationFrame(step) : 0;
  }
  function wake() {
    if (calm.matches) {                            // no movement: go straight to the pose
      goal().forEach((p, i) => { now[i].x = p[0]; now[i].y = p[1]; });
      bend.forEach((b, f) => { b.v = poses[pose].folded.includes(names[f]) ? 1 : 0; });
      turn.v = poses[pose].turn; zoom.v = 1; draw(); return;
    }
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
  }

  function setPose(name) {
    pose = name;
    document.documentElement.style.setProperty("--now", poses[name].colour);
    $('meta[name="theme-color"]').content = poses[name].colour;
    $$("[data-set]").forEach(b => b.setAttribute("aria-pressed", b.dataset.set === name));
    wake();
  }
  $$("[data-set]").forEach(b => b.addEventListener("click", () => setPose(b.dataset.set)));

  $("#hand").addEventListener("click", () => {
    if (pose !== "open") setPose("open");
    zoom.s = 5; wake();
    $("#fives").textContent = "High five!";
    dispatchEvent(new Event("highfive"));          // backend.js counts it when Firebase is on
  });

  if (matchMedia("(hover: hover)").matches) {
    $(".hero").addEventListener("pointermove", e => { lean = (e.clientX / innerWidth - .5) * 12; wake(); });
    $(".hero").addEventListener("pointerleave", () => { lean = 0; wake(); });
  }
  draw();
  if (!calm.matches) { waveUntil = performance.now() + 1900; wake(); }
}

/* ---------- The eye on the project card looks at the pointer ---------- */
addEventListener("pointermove", e => {
  if (calm.matches) return;
  $$(".iris").forEach(iris => {
    const r = iris.ownerSVGElement.getBoundingClientRect();
    if (!r.width) return;
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1;
    const far = Math.min(1, d / 300);
    iris.setAttribute("transform", `translate(${(dx / d * 52 * far).toFixed(1)} ${(dy / d * 14 * far).toFixed(1)})`);
  });
}, { passive: true });

/* ---------- Project card grows into its details, and shrinks back ---------- */
{
  const sheet = $("#sheet");
  let card = null, running = null;
  const name = (el, art, on) => { el.style.viewTransitionName = on ? "project" : ""; art.style.viewTransitionName = on ? "project-art" : ""; };

  function morph(from, to, change) {
    running?.skipTransition();
    if (!document.startViewTransition || calm.matches) { change(); return; }
    name(...from(), true);
    const t = running = document.startViewTransition(() => { name(...from(), false); change(); name(...to(), true); });
    t.ready.catch(() => {});
    t.finished.finally(() => { if (running === t) { name(...from(), false); name(...to(), false); } if (running === t) running = null; });
  }
  const cardParts = () => [card, $(".art svg", card)];
  const sheetParts = () => [sheet, $(".sheet-art svg")];

  function openCard(c) {
    card = c;
    const fill = () => {
      sheet.style.setProperty("--c", getComputedStyle(c).getPropertyValue("--c"));
      $(".sheet-art").replaceChildren($(".art svg", c).cloneNode(true));
      $("#sheetTitle").textContent = $("h3", c).textContent;
      $("#sheetText").replaceChildren(...[...$(".more", c).children].map(n => n.cloneNode(true)));
      sheet.showModal(); $(".sheet-in").scrollTop = 0; $("#sheetTitle").focus({ preventScroll: true });
    };
    morph(cardParts, sheetParts, fill);
  }
  function closeCard() {
    if (!sheet.open) return;
    const back = $("h3 button", card);
    morph(sheetParts, cardParts, () => { sheet.close(); back.focus({ preventScroll: true }); });
  }
  $$(".card").forEach(c => $("h3 button", c).addEventListener("click", () => openCard(c)));
  $(".close").addEventListener("click", closeCard);
  sheet.addEventListener("cancel", e => { e.preventDefault(); closeCard(); });
  sheet.addEventListener("click", e => { if (e.target === sheet) closeCard(); });
}

/* ---------- Menu shows where you are ---------- */
{
  const links = $$(".top nav a");
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.hash === "#" + e.target.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main > section").forEach(s => seen.observe(s));
}

/* ---------- Copy email ---------- */
$("#copy").addEventListener("click", async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText("zahidkazim8@gmail.com"); b.textContent = "Copied"; }
  catch { b.textContent = "Press and hold the address to copy"; }
  setTimeout(() => { b.textContent = "Copy"; }, 2500);
});

/* ---------- Contact form ---------- */
{
  const form = $("#form"), note = $("#note"), send = $("button[type=submit]", form);
  const f = n => form.elements.namedItem(n);
  const problems = { name: "Add your name so I know who’s writing.", email: "Check the email address, so I can reply.", message: "Write a message first." };
  const bad = n => !f(n).value.trim() || !f(n).checkValidity();
  form.addEventListener("input", e => { e.target.removeAttribute("aria-invalid"); });
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const wrong = Object.keys(problems).filter(bad);
    Object.keys(problems).forEach(n => wrong.includes(n) ? f(n).setAttribute("aria-invalid", "true") : f(n).removeAttribute("aria-invalid"));
    if (wrong.length) { note.textContent = problems[wrong[0]]; f(wrong[0]).focus(); return; }
    if (f("website").value) return;               // filled in only by bots
    const msg = { name: f("name").value.trim(), email: f("email").value.trim(), message: f("message").value.trim() };

    if (window.portfolioBackend) {
      send.disabled = true; note.textContent = "Sending…";
      try {
        await window.portfolioBackend.sendMessage(msg);
        form.reset(); note.textContent = "Message sent. I’ll reply by email.";
      } catch {
        note.textContent = "The message didn’t send. Try again, or email zahidkazim8@gmail.com.";
      }
      send.disabled = false;
    } else {                                       // Firebase not set up yet: use the visitor's mail app
      location.href = `mailto:zahidkazim8@gmail.com?subject=${encodeURIComponent("Message from " + msg.name)}&body=${encodeURIComponent(msg.message + "\n\n" + msg.name + "\n" + msg.email)}`;
      note.textContent = "Your mail app should open with the message ready to send. If it doesn’t, email zahidkazim8@gmail.com.";
    }
  });
}
