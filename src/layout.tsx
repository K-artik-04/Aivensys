import type { ReactNode } from "react";
import { config } from "./config";
import { products, services } from "./content";
import { A, Brand } from "./ui";

export const nav: [string, string][] = [
  ["Home", ""], ["About Us", "about"], ["Services", "services"], ["Products", "products"], ["Industries", "industries"],
  ["Portfolio", "portfolio"], ["Technologies", "technologies"], ["Careers", "careers"], ["Blog", "blog"], ["Contact Us", "contact"],
];

const socialNames: Record<string, string> = { linkedin: "LinkedIn", instagram: "Instagram", facebook: "Facebook", x: "X", youtube: "YouTube", github: "GitHub" };
export const socials = Object.entries(config.social).filter(([, url]) => url).map(([k, url]) => [socialNames[k], url]);

function Tools() {
  return (
    <>
      <button type="button" className="tool" data-text-size aria-pressed="false" aria-label="Larger text" title="Larger text">
        <span aria-hidden="true" className="font-display text-[15px] font-semibold">A<span className="text-[11px]">A</span></span>
      </button>
      <button type="button" className="tool" data-theme-toggle aria-pressed="false" aria-label="Dark theme" title="Dark theme">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17Z" fill="currentColor" /></svg>
      </button>
    </>
  );
}

export function Header() {
  return (
    <header className="site-header sticky top-0 z-40">
      <div className="progress" aria-hidden="true" />
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <A to="" aria-label={`${config.name}, home`} className="shrink-0 text-brand"><Brand /></A>
        <div className="flex items-center gap-1 sm:gap-2">
          <Tools />
          <A to="login" className="btn btn-quiet hidden! sm:inline-flex!">Login</A>
          <A to="quote" className="btn btn-primary hidden! sm:inline-flex!">Get a quote</A>
          <button type="button" className="tool xl:hidden!" data-menu-button aria-expanded="false" aria-controls="main-nav" aria-label="Menu">
            <svg viewBox="0 0 24 24" className="size-6" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
        </div>
      </div>
      <nav id="main-nav" aria-label="Main" className="main-nav">
        <ul className="wrap flex flex-col py-2 xl:flex-row xl:justify-between xl:py-0">
          {nav.map(([label, to]) => <li key={to}><A to={to} className="nav-link">{label}</A></li>)}
          <li className="mt-3 flex gap-3 pb-3 sm:hidden">
            <A to="login" className="btn btn-quiet flex-1">Login</A>
            <A to="quote" className="btn btn-primary flex-1">Get a quote</A>
          </li>
        </ul>
      </nav>
    </header>
  );
}

function Column({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h2 className="mb-3 font-display text-base font-semibold">{title}</h2>
      <ul className="space-y-1">{links.map(([l, to]) => <li key={l}><A to={to} className="footer-link">{l}</A></li>)}</ul>
    </div>
  );
}

export function Footer() {
  const c = config.contact;
  const featured = ["Custom Software Development", "Website Development", "Web Application Development", "AI & Machine Learning", "Cloud Solutions"];
  return (
    <footer className="site-footer on-dark text-band-ink">
      <div className="wrap grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1fr_1.2fr]">
        <div>
          <Brand large />
          <p className="mt-5 max-w-xs text-band-soft">Custom software, websites, apps and business products. Innovate beyond limits.</p>
        </div>
        <Column title="Quick links" links={[["About Us", "about"], ["Industries", "industries"], ["Portfolio", "portfolio"], ["Careers", "careers"], ["Blog", "blog"], ["Contact Us", "contact"]]} />
        <Column title="Our services" links={[...services.filter((s) => featured.includes(s.name)).map((s) => [s.name, `services/${s.slug}`] as [string, string]), ["All services", "services"]]} />
        <Column title="Our products" links={products.map((p) => [p.name, `products/${p.slug}`])} />
        <div>
          <h2 className="mb-3 font-display text-base font-semibold">Contact</h2>
          <ul className="space-y-2 text-band-soft">
            {c.address && <li>{c.address}</li>}
            {c.phone && <li><a className="footer-link" href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phone}</a></li>}
            {c.email && <li><a className="footer-link" href={`mailto:${c.email}`}>{c.email}</a></li>}
            <li><A to="contact" className="footer-link">Send an enquiry</A></li>
            <li><A to="contact#consultation" className="footer-link">Book a free consultation</A></li>
          </ul>
          {socials.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-x-4" aria-label="Social media">
              {socials.map(([n, u]) => <li key={n}><a className="footer-link underline" href={u} rel="noopener">{n}</a></li>)}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-col gap-3 pt-6 pb-24 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>© <span data-year>{new Date().getFullYear()}</span> {config.name}. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-5">
            <li><A to="privacy-policy" className="footer-link">Privacy Policy</A></li>
            <li><A to="terms-and-conditions" className="footer-link">Terms &amp; Conditions</A></li>
            <li><A to="cookie-policy" className="footer-link">Cookie Policy</A></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const wa = config.contact.whatsapp;
  return (
    <>
      <a href="#content" className="skip">Skip to content</a>
      <Header />
      <main id="content" tabIndex={-1}>{children}</main>
      <Footer />
      <button type="button" className="motion-toggle" data-motion-toggle hidden>
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true"><path className="icon-pause" d="M7 5h4v14H7zM13 5h4v14h-4z" /><path className="icon-play" d="M8 5l11 7-11 7z" /></svg>
        <span className="motion-label">Pause animations</span>
      </button>
      {wa && (
        <a className="btn btn-whatsapp fixed right-4 bottom-4 z-30" href={`https://wa.me/${wa}`} rel="noopener">Chat on WhatsApp</a>
      )}
      {config.gaId && (
        <div className="cookie" data-cookie data-ga={config.gaId} hidden role="region" aria-label="Cookie choice">
          <p>We would like to use analytics cookies to learn how this site is used. <A to="cookie-policy" className="link underline">Cookie Policy</A></p>
          <div className="mt-3 flex gap-3">
            <button type="button" className="btn btn-primary" data-cookie-choice="yes">Allow analytics</button>
            <button type="button" className="btn btn-quiet" data-cookie-choice="no">Decline</button>
          </div>
        </div>
      )}
    </>
  );
}
