import type { CSSProperties } from "react";
import { about, achievements, clientLogos, faqs, industries, process_, products, projects, reasons, serviceGroups, services, techStack, testimonials } from "../content";
import { Form } from "../forms";
import { Badge, Icon, tone } from "../icons";
import { A, Facets, Section, useHref } from "../ui";

/** Blue, orange, magenta, cyan and violet, in the order of the products. */
const productTone = [4, 0, 3, 1, 2];
const at = (i: number) => ({ "--i": i }) as CSSProperties;

export function ProductPicker() {
  const href = useHref();
  return (
    <div className="picker notch border border-line bg-surface" data-tabs>
      <div role="tablist" aria-label="Choose what you run" className="picker-tabs">
        {products.map((p, i) => (
          <button key={p.slug} type="button" role="tab" id={`tab-${p.slug}`} aria-controls={`panel-${p.slug}`} aria-selected={i === 0} tabIndex={i === 0 ? 0 : -1} className={`picker-tab ${tone(productTone[i])}`}>
            <Icon name={p.name} className="size-6" />{p.runs}
          </button>
        ))}
      </div>
      {products.map((p, i) => (
        <div key={p.slug} role="tabpanel" id={`panel-${p.slug}`} aria-labelledby={`tab-${p.slug}`} className={`picker-panel ${tone(productTone[i])}`} data-hidden={i === 0 ? undefined : ""}>
          <div>
            <img src={href(`assets/${p.image}`)} alt={p.imageAlt} loading={i === 0 ? "eager" : "lazy"} className={`product-art ${p.slug === "newbric" ? "product-art-logo" : ""}`} />
            <Badge name={p.name} large />
            <h3 className="mt-5 font-display text-4xl font-semibold sm:text-5xl">{p.name}</h3>
            <p className="tone-text mt-2 text-lg font-bold">{p.kind}</p>
            <p className="lead mt-4 max-w-md">{p.summary}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <A to={`products/${p.slug}#demo`} className="btn btn-primary">Request a demo</A>
              <A to={`products/${p.slug}`} className="btn btn-quiet">About {p.name}</A>
            </div>
          </div>
          <ul className="grid gap-3 self-center">
            {p.features.map((f, n) => <li key={f} className="feature facet-item" style={{ "--i": n } as CSSProperties}>{f}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function ProcessSteps() {
  return (
    <ol className="steps grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
      {process_.map(([name, text], i) => (
        <li key={name} className={`step card ${tone(i)}`} data-reveal="" style={at(i % 4)}>
          <div className="flex items-center justify-between"><span className="step-number" aria-hidden="true">{i + 1}</span><Icon name={name} className="tone-text size-8" /></div>
          <h3 className="h4 mt-5">{name}</h3>
          <p className="mt-2 text-soft">{text}</p>
        </li>
      ))}
    </ol>
  );
}

export function Reasons() {
  return (
    <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {reasons.map(([t, d], i) => (
        <div key={t} className={`card ${tone(i)}`} data-reveal="" data-tilt="" style={at(i % 3)}>
          <dt><Badge name={t} /><span className="h4 mt-4 block">{t}</span></dt>
          <dd className="mt-2 text-soft">{d}</dd>
        </div>
      ))}
    </dl>
  );
}

export function TechRows() {
  return (
    <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {techStack.map((g, i) => (
        <div key={g.group} className={`card ${tone(i)}`} data-reveal="" style={at(i % 3)}>
          <dt className="h3 tone-text">{g.group}</dt>
          <dd><ul className="mt-4 flex flex-wrap gap-2">{g.items.map((t) => <li key={t} className="chip chip-tone">{t}</li>)}</ul></dd>
        </div>
      ))}
    </dl>
  );
}

/** Scrolling ribbon of technologies. The second copy only exists to make the loop seamless. */
function Ribbon() {
  const items = techStack.flatMap((g) => g.items).filter((t) => !t.startsWith("AI "));
  const list = (copy?: boolean) => (
    <ul className="ribbon-list" aria-hidden={copy || undefined} aria-label={copy ? undefined : "Technologies we use"}>
      {items.map((t, i) => <li key={t} className={tone(i)}>{t}</li>)}
    </ul>
  );
  return <div className="ribbon on-dark"><div className="ribbon-track">{list()}{list(true)}</div></div>;
}

const rotating = ["websites", "mobile apps", "AI solutions", "ERP and CRM systems", "cloud platforms"];

function Stats() {
  const stats: [number, string, string][] = [
    [services.length, "services", "services"], [products.length, "business products", "products"],
    [industries.length, "industries", "industries"], [process_.length, "step working process", "services#process"],
  ];
  return (
    <ul className="wrap stats grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map(([n, label, to], i) => (
        <li key={label} className={tone(i)} data-reveal="" style={at(i)}>
          <A to={to} className="stat"><span className="stat-number" data-count={n}>{n}</span><span className="font-semibold">{label}</span></A>
        </li>
      ))}
    </ul>
  );
}

export function Faqs() {
  return (
    <div className="max-w-3xl border-b border-line">
      {faqs.map(([q, a]) => (
        <details key={q} className="faq border-t border-line">
          <summary>{q}</summary>
          <p className="pr-10 pb-5 text-soft">{a}</p>
        </details>
      ))}
    </div>
  );
}

export default function Home() {
  const href = useHref();
  const floats = ["Web Application Development", "Android App Development", "AI & Machine Learning", "Cloud Solutions"];
  return (
    <>
      <div className="hero" data-parallax="">
        <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
        <canvas className="particles" aria-hidden="true" />
        <div className="wrap relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.3fr_1fr] lg:py-24">
          <div>
            <h1 className="hero-title">Innovate beyond limits</h1>
            <p className="mt-6 font-display text-2xl font-semibold sm:text-3xl">
              <span className="sr-only">We build websites, mobile apps, AI solutions, business systems and cloud platforms.</span>
              <span aria-hidden="true">We build <span className="rotator">{rotating.map((w, i) => <span key={w} className={`${tone(i)} ${i === 0 ? "on" : ""}`}>{w}</span>)}</span></span>
            </p>
            <p className="lead mt-5 max-w-xl">Custom software and ready business products from AIVENSYS, supported after launch.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <A to="contact#consultation" className="btn btn-primary btn-lg">Book a free consultation</A>
              <A to="#products" className="btn btn-quiet btn-lg">Find your product</A>
            </div>
          </div>
          <div className="stage">
            <div className="orbit" aria-hidden="true" /><div className="orbit orbit-2" aria-hidden="true" />
            <Facets className="stage-mark" />
            {floats.map((f, i) => <span key={f} className={`bubble bubble-${i} ${tone([1, 3, 4, 2][i])}`} aria-hidden="true"><Icon name={f} className="size-7" /></span>)}
          </div>
        </div>
        <div className="relative pb-14"><Stats /></div>
      </div>

      <Ribbon />

      <Section id="products" title="What do you run?" intro="Pick the closest match to see the product we make for it.">
        <div data-reveal=""><ProductPicker /></div>
        <p className="mt-6">Something else? <A to="services/custom-software-development" className="link underline">We can build it for you</A>.</p>
      </Section>

      <section className="welcome on-dark py-16 text-band-ink sm:py-24">
        <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
        <div className="wrap relative grid items-center gap-8 lg:grid-cols-[.8fr_1.2fr_1fr]" data-reveal="">
          <h2 className="h2">Welcome to AIVENSYS</h2>
          <div>
            <p className="text-xl leading-relaxed sm:text-2xl">{about.overview}</p>
            <p className="mt-4 max-w-2xl text-band-soft">Whether you need one website or a system that runs your whole operation, we start by understanding the work, then design, build and look after it with you.</p>
            <A to="about" className="btn btn-on-dark mt-7">More about us</A>
          </div>
          <img src={href("assets/Home_Hero.jpg")} alt="Software developers collaborating around computers" loading="lazy" className="welcome-photo" />
        </div>
      </section>

      <Section title="Our services" intro="Our expertise covers planning, design, development, data, cloud and support." tone="mist">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
          {serviceGroups.map((g, i) => (
            <div key={g.title} className={`card group-card ${tone([0, 3, 2, 4, 1][i])} ${i < 3 ? "lg:col-span-2" : "lg:col-span-3"} ${i === 4 ? "md:col-span-2" : ""}`} data-reveal="" data-tilt="" style={at(i % 3)}>
              <h3 className="h3 tone-text">{g.title}</h3><p className="mt-2 text-soft">{g.intro}</p>
              <img src={href(`assets/${g.image}`)} alt={g.imageAlt} loading="lazy" className="service-art" />
              <ul className="mt-4">
                {g.items.map((s) => <li key={s.slug}><A to={`services/${s.slug}`} className="service-link"><Badge name={s.name} />{s.name}</A></li>)}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Industries we serve">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {industries.map((i, n) => (
            <li key={i.name} className={tone(n)} data-reveal="" style={at(n % 5)}>
              <A to={`industries#${i.name.toLowerCase().replace(/[^a-z]+/g, "-")}`} className="tile"><Badge name={i.name} /><span className="h4 mt-4">{i.name}</span><span className="tile-text mt-2">{i.text}</span></A>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Why choose AIVENSYS?" tone="mist"><Reasons /></Section>

      {achievements.length > 0 && (
        <Section title="Our achievements">
          <ul className="grid gap-8 sm:grid-cols-3">{achievements.map((a) => <li key={a.title}><h3 className="h3">{a.title}</h3><p className="mt-2 text-soft">{a.detail}</p></li>)}</ul>
        </Section>
      )}

      <Section title="How we work" intro="Eight stages, from first conversation to long-term support."><ProcessSteps /></Section>

      <Section title="Technology stack" tone="mist"><TechRows /></Section>

      {projects.length > 0 && (
        <Section title="Featured projects">
          <ul className="grid gap-8 md:grid-cols-3">{projects.slice(0, 3).map((p) => <li key={p.title} className="border-t border-line pt-5"><h3 className="h3">{p.title}</h3><p className="mt-2 text-soft">{p.description}</p></li>)}</ul>
          <A to="portfolio" className="btn btn-quiet mt-8">See all projects</A>
        </Section>
      )}

      {testimonials.length > 0 && (
        <Section title="What clients say">
          <ul className="grid gap-8 md:grid-cols-2">{testimonials.map((t) => <li key={t.name}><blockquote className="text-xl">“{t.quote}”</blockquote><p className="mt-3 text-soft">{t.name}, {t.company}</p></li>)}</ul>
        </Section>
      )}

      {clientLogos.length > 0 && (
        <Section title="Our clients">
          <ul className="flex flex-wrap items-center gap-10">{clientLogos.map((c) => <li key={c.name}><img src={c.src} alt={c.name} loading="lazy" className="h-12 w-auto" /></li>)}</ul>
        </Section>
      )}

      <Section title="Frequently asked questions"><Faqs /></Section>

      <section id="enquire" className="welcome on-dark py-16 text-band-ink sm:py-24">
        <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
        <div className="wrap relative grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div data-reveal="">
            <h2 className="h2">Tell us what you want to build</h2>
            <p className="mt-4 max-w-sm text-band-soft">Send an enquiry here, or ask for a detailed quotation.</p>
            <A to="quote" className="btn btn-on-dark mt-7">Get a quotation</A>
          </div>
          <Form kind="contact" />
        </div>
      </section>
    </>
  );
}
