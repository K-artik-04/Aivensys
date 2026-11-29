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
const MAX_FILE = 5 * 1024 * 1024;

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
    if (f.size > MAX_FILE) return "This file is over 5 MB. Attach a smaller one.";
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
    data.delete("website_url");
    data.set("_subject", form.dataset.subject!);
    const endpoint = form.dataset.endpoint;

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
      const res = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      controls().forEach((c) => c.removeAttribute("aria-invalid"));
      say("ok", "Sent. We have received your details.");
    } catch {
      say("warn", "Your details were not sent. Check your connection and try again.");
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
