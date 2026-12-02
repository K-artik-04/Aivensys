/** Small browser script: menu, display preferences, product tabs, forms, consent. */
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));
const root = document.documentElement;
const save = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage may be blocked */ } };
const load = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };

/* Mobile menu */
const menuButton = $<HTMLButtonElement>("[data-menu-button]");
const setMenu = (open: boolean) => {
  menuButton?.setAttribute("aria-expanded", String(open));
  $("#main-nav")?.classList.toggle("open", open);
};
menuButton?.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
$$("#main-nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuButton?.getAttribute("aria-expanded") === "true") { setMenu(false); menuButton.focus(); }
});

/* Theme and text size */
const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
const themeButton = $("[data-theme-toggle]");
themeButton?.setAttribute("aria-pressed", String(isDark()));
themeButton?.addEventListener("click", () => {
  root.dataset.theme = isDark() ? "light" : "dark";
  save("theme", root.dataset.theme);
  themeButton.setAttribute("aria-pressed", String(isDark()));
});
const sizeButton = $("[data-text-size]");
sizeButton?.setAttribute("aria-pressed", String(root.dataset.text === "large"));
sizeButton?.addEventListener("click", () => {
  const large = root.dataset.text !== "large";
  root.dataset.text = large ? "large" : "normal";
  save("text", root.dataset.text);
  sizeButton.setAttribute("aria-pressed", String(large));
});

/* Product picker tabs with arrow-key support */
$$("[data-tabs]").forEach((box) => {
  const tabs = $$<HTMLButtonElement>('[role="tab"]', box);
  const select = (i: number, focus = false) => {
    tabs.forEach((t, n) => {
      t.setAttribute("aria-selected", String(n === i));
      t.tabIndex = n === i ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls")!)!;
      panel.toggleAttribute("data-hidden", n !== i);
    });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(i));
    t.addEventListener("keydown", (e) => {
      const last = tabs.length - 1;
      const next = ({ ArrowRight: i === last ? 0 : i + 1, ArrowDown: i === last ? 0 : i + 1, ArrowLeft: i ? i - 1 : last, ArrowUp: i ? i - 1 : last, Home: 0, End: last } as Record<string, number>)[e.key];
      if (next !== undefined) { e.preventDefault(); select(next, true); }
    });
  });
});

/* Forms */
type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
const MAX_FILE = 3 * 1024 * 1024;

function problem(el: Control): string {
  const label = el.labels?.[0]?.textContent?.replace("(optional)", "").trim() ?? "This field";
  if (el instanceof HTMLInputElement && el.type === "checkbox") return el.required && !el.checked ? "Tick the box so we can reply to you." : "";
  if (el.required && !el.value.trim()) {
    if (el.type === "file") return "Attach your résumé.";
    return el instanceof HTMLSelectElement ? `Choose an option for “${label}”.` : `Enter ${label.toLowerCase().replace(/\?$/, "")}.`;
  }
  if (el.type === "email" && el.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value)) return "Enter an email address like name@company.com.";
  if (el.type === "tel" && el.value && (el.value.replace(/\D/g, "").length < 7 || /[^\d\s+()-]/.test(el.value))) return "Enter a phone number with at least 7 digits.";
  if (el.type === "date" && el.value && el.value < (el as HTMLInputElement).min) return "Choose today or a later date.";
  if (el instanceof HTMLInputElement && el.type === "file" && el.files?.[0]) {
    const f = el.files[0];
    if (!/\.(pdf|docx?)$/i.test(f.name)) return "Attach a PDF or Word file.";
    if (f.size > MAX_FILE) return "This file is over 3 MB. Attach a smaller one.";
  }
  return "";
}

function show(el: Control) {
  const message = problem(el);
  const out = document.getElementById((el.getAttribute("aria-describedby") ?? "").split(" ").find((i) => i.endsWith("-error")) ?? "");
  if (out) { out.textContent = message; out.hidden = !message; }
  el.setAttribute("aria-invalid", String(!!message));
  return !message;
}

const params = new URLSearchParams(location.search);
const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

$$<HTMLFormElement>("form[data-form]").forEach((form) => {
  form.noValidate = true;
  $$<HTMLInputElement>('input[type="date"]', form).forEach((d) => (d.min = today));
  const wanted = params.get("service");
  const service = $<HTMLSelectElement>('select[name="service"]', form);
  if (wanted && service) service.value = wanted;

  const controls = () => $$<Control>("input, select, textarea", form).filter((c) => c.name !== "website_url");
  form.addEventListener("change", (e) => { const c = e.target as Control; if (c.hasAttribute("aria-invalid")) show(c); });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $(".status", form)!;
    const button = $<HTMLButtonElement>('button[type="submit"]', form)!;
    status.replaceChildren(); status.removeAttribute("data-state");
    const invalid = controls().filter((c) => !show(c));
    if (invalid.length) { invalid[0].focus(); return; }
    if ($<HTMLInputElement>('[name="website_url"]', form)!.value) return;

    const say = (state: string, text: string) => {
      status.setAttribute("data-state", state);
      const p = document.createElement("p"); p.textContent = text; status.append(p);
    };
    const data = new FormData(form);
    const websiteUrl = data.get("website_url");
    data.delete("website_url");
    data.set("_subject", form.dataset.subject!);
    const endpoint = form.dataset.endpoint || "/api/submissions";

    if (!endpoint) {
      say("warn", "Nothing was sent: this form is not connected yet.");
      const lines = [...data.entries()].filter(([k, v]) => typeof v === "string" && !k.startsWith("_") && k !== "consent" && v).map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`).join("\n");
      const copy = document.createElement("button");
      copy.type = "button"; copy.className = "btn btn-quiet"; copy.textContent = "Copy my details";
      copy.onclick = async () => {
        try { await navigator.clipboard.writeText(lines); copy.textContent = "Copied"; }
        catch { const box = document.createElement("textarea"); box.className = "input"; box.rows = 6; box.value = lines; box.setAttribute("aria-label", "Your details, ready to copy"); copy.replaceWith(box); box.select(); }
      };
      status.append(copy);
      if (form.dataset.email) {
        const mail = document.createElement("a");
        mail.className = "btn btn-quiet"; mail.textContent = "Open in email";
        mail.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(form.dataset.subject!)}&body=${encodeURIComponent(lines)}`;
        status.append(mail);
      }
      return;
    }

    button.disabled = true;
    const label = button.textContent; button.textContent = "Sending…";
    try {
      const headers: Record<string, string> = { Accept: "application/json" };
      let body: BodyInit = data;
      if (endpoint === "/api/submissions") {
        if (form.dataset.form === "career") {
          data.set("website_url", typeof websiteUrl === "string" ? websiteUrl : "");
          data.delete("_subject");
          body = data;
        } else {
          const fields = Object.fromEntries([...data.entries()].filter((entry): entry is [string, string] => typeof entry[1] === "string"));
          fields.kind = form.dataset.form!;
          fields.website_url = typeof websiteUrl === "string" ? websiteUrl : "";
          delete fields._subject;
          body = JSON.stringify(fields);
          headers["Content-Type"] = "application/json";
        }
      }
      const res = await fetch(endpoint, { method: "POST", body, headers });
      if (!res.ok) {
        let message = "Your details were not sent. Please try again later.";
        if (endpoint === "/api/submissions") {
          const result = await res.json().catch(() => null) as { error?: unknown } | null;
          if (typeof result?.error === "string" && result.error) message = result.error;
        }
        throw new Error(message);
      }
      const result = endpoint === "/api/submissions"
        ? await res.json() as { channels?: { whatsapp?: boolean; email?: boolean } }
        : null;
      form.reset();
      controls().forEach((c) => c.removeAttribute("aria-invalid"));
      const delivered = result?.channels;
      if (delivered?.whatsapp && delivered.email) say("ok", "Sent. We have received your details by WhatsApp and email.");
      else if (delivered?.whatsapp) say("ok", "Sent by WhatsApp. Email delivery did not succeed.");
      else if (delivered?.email) say("ok", delivered.whatsapp === undefined
        ? "Sent by email. We have received your details."
        : "Sent by email. WhatsApp delivery did not succeed.");
      else say("ok", "Sent. We have received your details.");
    } catch (error) {
      say("warn", error instanceof Error ? error.message : "Your details were not sent. Check your connection and try again.");
    } finally {
      button.disabled = false; button.textContent = label;
    }
  });
});

/* Analytics only after consent */
const banner = $("[data-cookie]");
if (banner) {
  const start = () => {
    const id = banner.dataset.ga!;
    const s = document.createElement("script"); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`; document.head.append(s);
    const w = window as unknown as { dataLayer: unknown[] };
    w.dataLayer = w.dataLayer || [];
    function gtag(..._: unknown[]) { w.dataLayer.push(arguments); }
    gtag("js", new Date()); gtag("config", id);
  };
  const choice = load("analytics");
  if (choice === "yes") start(); else if (!choice) banner.hidden = false;
  $$("[data-cookie-choice]", banner).forEach((b) => b.addEventListener("click", () => {
    save("analytics", b.dataset.cookieChoice!); banner.hidden = true;
    if (b.dataset.cookieChoice === "yes") start();
  }));
}

$$("[data-year]").forEach((y) => (y.textContent = String(new Date().getFullYear())));

/* ---------- Animation ---------- */
const moving = () => root.classList.contains("motion");

/* Fade sections in as they arrive. Anything already on screen is shown at once. */
const reveals = $$("[data-reveal]");
if ("IntersectionObserver" in window) {
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  reveals.forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); else seen.observe(el);
    el.addEventListener("focusin", () => el.classList.add("in"));
  });
  root.classList.add("ready");

  /* Count the figures up the first time they are seen. */
  const counter = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    counter.unobserve(e.target);
    const el = e.target as HTMLElement, end = Number(el.dataset.count), start = performance.now();
    const tick = (now: number) => {
      const t = moving() ? Math.min(1, (now - start) / 1400) : 1;
      el.textContent = String(Math.round(end * (1 - (1 - t) ** 3)));
      if (t < 1) requestAnimationFrame(tick);
    };
    if (moving()) requestAnimationFrame(tick);
  }));
  $$("[data-count]").forEach((el) => counter.observe(el));
}

/* Gradient bar showing how far down the page you are. */
const progress = $(".progress");
const onScroll = () => {
  const max = root.scrollHeight - innerHeight;
  progress?.style.setProperty("--p", String(max > 0 ? Math.min(1, scrollY / max) : 0));
};
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
onScroll();

/* Rotating words in the hero. */
const words = $$(".rotator > span");
let word = 0;
setInterval(() => {
  if (!moving() || document.hidden || !words.length) return;
  words[word].classList.remove("on"); words[word].classList.add("off");
  const previous = words[word];
  setTimeout(() => previous.classList.remove("off"), 600);
  word = (word + 1) % words.length;
  words[word].classList.add("on");
}, 2400);

/* Cards tilt towards the pointer, and the hero shifts slightly with it. */
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
if (finePointer) {
  $$("[data-tilt]").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (!moving()) return;
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", `${x * 100}%`); card.style.setProperty("--my", `${y * 100}%`);
      card.style.setProperty("--rx", `${(0.5 - y) * 5}deg`); card.style.setProperty("--ry", `${(x - 0.5) * 5}deg`);
    });
    card.addEventListener("pointerleave", () => { card.style.removeProperty("--rx"); card.style.removeProperty("--ry"); });
  });
  const hero = $("[data-parallax]");
  hero?.addEventListener("pointermove", (e) => {
    if (!moving()) return;
    const r = hero.getBoundingClientRect();
    hero.style.setProperty("--px", String((e.clientX - r.left) / r.width - 0.5));
    hero.style.setProperty("--py", String((e.clientY - r.top) / r.height - 0.5));
  });
}

/* Network of coloured points behind the hero. */
const canvas = $<HTMLCanvasElement>("canvas.particles");
const ctx = canvas?.getContext("2d");
if (canvas && ctx) {
  const colours = ["#00a8f0", "#0b57d0", "#6a14b8", "#e0059f", "#ff6a00"];
  type Dot = { x: number; y: number; vx: number; vy: number; c: string; r: number };
  let dots: Dot[] = [], w = 0, h = 0, frame = 0, visible = true;
  const pointer = { x: -999, y: -999 };
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    dots.forEach((d, i) => {
      for (let j = i + 1; j < dots.length; j++) {
        const o = dots[j], dist = Math.hypot(d.x - o.x, d.y - o.y);
        if (dist < 120) { ctx.globalAlpha = (1 - dist / 120) * 0.35; ctx.strokeStyle = d.c; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(o.x, o.y); ctx.stroke(); }
      }
      const near = Math.hypot(d.x - pointer.x, d.y - pointer.y);
      if (near < 170) { ctx.globalAlpha = (1 - near / 170) * 0.6; ctx.strokeStyle = d.c; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke(); }
      ctx.globalAlpha = 0.75; ctx.fillStyle = d.c; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    });
  };
  const step = () => {
    dots.forEach((d) => {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0 || d.x > w) d.vx *= -1;
      if (d.y < 0 || d.y > h) d.vy *= -1;
    });
    draw();
    frame = requestAnimationFrame(step);
  };
  const run = () => { cancelAnimationFrame(frame); if (moving() && visible) frame = requestAnimationFrame(step); };
  const size = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const nw = canvas.clientWidth, nh = canvas.clientHeight;
    if (nw === w && nh === h) return;
    w = nw; h = nh; canvas.width = w * ratio; canvas.height = h * ratio; ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    dots = Array.from({ length: Math.min(70, Math.round((w * h) / 14000)) }, (_, i) => ({
      x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.5) * 0.45, c: colours[i % colours.length], r: 1.4 + Math.random() * 2,
    }));
    draw(); run();
  };
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(canvas);
  canvas.parentElement!.addEventListener("pointermove", (e) => { const r = canvas.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; });
  canvas.parentElement!.addEventListener("pointerleave", () => { pointer.x = pointer.y = -999; });
}
