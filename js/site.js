"use strict";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Headings rise word by word ---------- */
$$("[data-words]").forEach(h => {
  const words = h.textContent.trim().split(/\s+/);
  const read = document.createElement("span"); read.className = "read"; read.textContent = words.join(" ");
  const show = document.createElement("span"); show.setAttribute("aria-hidden", "true");
  words.forEach((w, i) => {
    const mask = document.createElement("span"), word = document.createElement("span");
    mask.className = "w"; word.textContent = w; word.style.setProperty("--i", i);
    mask.append(word); show.append(mask, " ");
  });
  h.replaceChildren(read, show);
});
{
  const seen = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle("in", e.isIntersecting)), { threshold: .2 });
  $$("[data-words],.pop").forEach(e => seen.observe(e));
}

/* ---------- Full screen menu on phones ---------- */
{
  const menu = $("#menu"), open = $("#open");
  open.addEventListener("click", () => menu.showModal());
  $("#shut").addEventListener("click", () => menu.close());
}

/* ---------- The WhatsApp button steps aside for forms ---------- */
{
  const near = new Set(), seen = new IntersectionObserver(l => { l.forEach(e => e.isIntersecting ? near.add(e.target) : near.delete(e.target)); $(".chat").classList.toggle("off", near.size > 0); });
  $$("form,.tiles").forEach(f => seen.observe(f));
}

/* ---------- Skill rows slide as you scroll ---------- */
{
  const rows = $$(".slide");
  if (rows.length && !calm.matches) {
    const move = () => rows.forEach((r, i) => {
      const at = r.getBoundingClientRect().top / innerHeight, room = r.scrollWidth - r.clientWidth;
      const p = Math.max(0, Math.min(1, 1 - at));
      r.firstElementChild.style.transform = `translateX(${-(i % 2 ? 1 - p : p) * room}px)`;
    });
    addEventListener("scroll", move, { passive: true }); addEventListener("resize", move); move();
  }
}

/* ---------- SmartBot, a small version for the browser ---------- */
if ($("#bot")) {
  const log = $("#log"), form = $("#bot"), box = $("#ask");
  const say = (text, who) => { const p = document.createElement("p"); p.className = who; p.textContent = text; log.append(p); log.scrollTop = log.scrollHeight; };
  const quotes = ["Small steps every day still get you there.", "Done today beats perfect someday.", "Every expert started with a bug they couldn’t explain."];
  function answer(q) {
    const s = q.toLowerCase(), m = s.replace(/plus/g, "+").replace(/minus/g, "-").replace(/times|multiplied by/g, "*").replace(/divided by|over/g, "/").match(/(-?\d+(?:\.\d+)?)\s*([+\-*/x×÷])\s*(-?\d+(?:\.\d+)?)/);
    if (m) {
      const a = +m[1], b = +m[3], op = m[2];
      if ("/÷".includes(op) && b === 0) return "I can’t divide by zero.";
      const r = op === "+" ? a + b : op === "-" ? a - b : "/÷".includes(op) ? a / b : a * b;
      return `That’s ${+r.toFixed(6)}`;
    }
    if (/time/.test(s)) return "It’s " + new Date().toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" });
    if (/date|day|today/.test(s)) return "Today is " + new Date().toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    if (/quote|motivat/.test(s)) return quotes[Math.random() * quotes.length | 0];
    if (/python/.test(s)) return "Python is the language I’m written in. It’s easy to read and popular for AI.";
    if (/\bai\b|artificial/.test(s)) return "AI is software that does things that usually need a person’s thinking. I’m a simple kind: I follow rules.";
    if (/how are you/.test(s)) return "Running smoothly. How about you?";
    if (/who|your name/.test(s)) return "I’m SmartBot. Zahid built me during his DecodeLabs internship.";
    if (/\b(hi|hello|hey|salam|assalam)/.test(s)) return "Hello! Give me a sum, or ask the time.";
    if (/bye|thank/.test(s)) return "Any time. See you!";
    return "I don’t know that one. Try “12 x 8”, “what time is it” or “give me a quote”.";
  }
  const ask = q => { say(q, "you"); setTimeout(() => say(answer(q), "bot"), calm.matches ? 0 : 420); };
  form.addEventListener("submit", e => { e.preventDefault(); const q = box.value.trim(); if (!q) return; box.value = ""; ask(q); });
  $$("[data-ask]").forEach(b => b.addEventListener("click", () => ask(b.dataset.ask)));
}

/* ---------- Contact form ---------- */
if ($("#form")) {
  const WHATSAPP = "923487066481", EMAIL = "zahidkazim8@gmail.com";
  const form = $("#form"), note = $("#note");
  const f = n => form.elements.namedItem(n);
  const problems = { name: "Add your name so I know who’s writing.", email: "Check the email address, so I can reply.", message: "Write a message first." };
  form.addEventListener("input", e => e.target.removeAttribute("aria-invalid"));
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const byEmail = e.submitter?.value === "email";
    const bad = n => n === "email" ? (byEmail && !f(n).value.trim()) || !f(n).checkValidity() : !f(n).value.trim();
    const wrong = Object.keys(problems).filter(bad);
    Object.keys(problems).forEach(n => wrong.includes(n) ? f(n).setAttribute("aria-invalid", "true") : f(n).removeAttribute("aria-invalid"));
    if (wrong.length) { note.textContent = problems[wrong[0]]; f(wrong[0]).focus(); return; }
    if (f("website").value) return;               // filled in only by bots
    const msg = { name: f("name").value.trim(), email: f("email").value.trim(), message: f("message").value.trim() };

    window.dotsBurst?.();
    if (!byEmail) {
      const text = `Hi Zahid, I’m ${msg.name}.\n\n${msg.message}` + (msg.email ? `\n\n${msg.email}` : "");
      note.textContent = "WhatsApp should open with your message. Press send there.";
      location.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
    } else if (window.portfolioBackend) {
      e.submitter.disabled = true; note.textContent = "Sending…";
      try {
        await window.portfolioBackend.sendMessage(msg);
        form.reset(); note.textContent = "Message sent. I’ll reply by email.";
      } catch { note.textContent = `The message didn’t send. Try again, or email ${EMAIL}.`; }
      e.submitter.disabled = false;
    } else {                                       // Firebase not set up yet: use the visitor's mail app
      note.textContent = `Your mail app should open with the message ready. If it doesn’t, email ${EMAIL}.`;
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Message from " + msg.name)}&body=${encodeURIComponent(msg.message + "\n\n" + msg.name + "\n" + msg.email)}`;
    }
  });
}
