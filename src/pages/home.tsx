import { about, achievements, clientLogos, faqs, industries, process_, products, projects, reasons, serviceGroups, techStack, testimonials } from "../content";
import { Form } from "../forms";
import { A, Facets, Section } from "../ui";

export function ProductPicker() {
  return (
    <div className="picker notch border border-line bg-surface" data-tabs>
      <div role="tablist" aria-label="Choose what you run" className="picker-tabs">
        {products.map((p, i) => (
          <button key={p.slug} type="button" role="tab" id={`tab-${p.slug}`} aria-controls={`panel-${p.slug}`} aria-selected={i === 0} tabIndex={i === 0 ? 0 : -1} className="picker-tab">
            {p.runs}
          </button>
        ))}
      </div>
      {products.map((p, i) => (
        <div key={p.slug} role="tabpanel" id={`panel-${p.slug}`} aria-labelledby={`tab-${p.slug}`} className="picker-panel" data-hidden={i === 0 ? undefined : ""}>
          <div>
            <h3 className="font-display text-4xl font-light sm:text-5xl">{p.name}</h3>
            <p className="mt-2 font-semibold text-accent">{p.kind}</p>
            <p className="lead mt-4 max-w-md">{p.summary}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <A to={`products/${p.slug}#demo`} className="btn btn-primary">Request a demo</A>
              <A to={`products/${p.slug}`} className="btn btn-quiet">About {p.name}</A>
            </div>
          </div>
          <ul className="self-center">
            {p.features.map((f) => <li key={f} className="facet-item border-b border-line py-3.5 text-lg last:border-b-0">{f}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function ProcessSteps() {
  return (
    <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {process_.map(([name, text], i) => (
        <li key={name} className="step">
          <span className="step-number" aria-hidden="true">{i + 1}</span>
          <h3 className="h4 mt-4">{name}</h3>
          <p className="mt-2 text-soft">{text}</p>
        </li>
      ))}
    </ol>
  );
}

export function Reasons() {
  return (
    <dl className="grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
      {reasons.map(([t, d]) => (
        <div key={t} className="border-t border-line py-6">
          <dt className="h4 facet-item">{t}</dt>
          <dd className="mt-2 pl-7 text-soft">{d}</dd>
        </div>
      ))}
    </dl>
  );
}

export function TechRows() {
  return (
    <dl className="border-b border-line">
      {techStack.map((g) => (
        <div key={g.group} className="grid gap-3 border-t border-line py-5 sm:grid-cols-[14rem_1fr]">
          <dt className="h4">{g.group}</dt>
          <dd><ul className="flex flex-wrap gap-2">{g.items.map((t) => <li key={t} className="chip">{t}</li>)}</ul></dd>
        </div>
      ))}
    </dl>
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
  return (
    <>
      <div className="hero overflow-hidden">
        <div className="wrap grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.35fr_1fr] lg:py-28">
          <div>
            <h1 className="hero-title">Innovate beyond limits</h1>
            <p className="lead mt-7 max-w-xl">AIVENSYS builds custom software, websites, mobile apps and ready business products, and supports them after launch.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <A to="contact#consultation" className="btn btn-primary btn-lg">Book a free consultation</A>
              <A to="#products" className="btn btn-quiet btn-lg">Find your product</A>
            </div>
          </div>
          <Facets className="mx-auto w-48 text-brand sm:w-64 lg:w-full lg:max-w-md" />
        </div>
      </div>

      <section className="on-dark bg-band py-14 text-band-ink sm:py-20">
        <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.5fr]">
          <h2 className="h2">Welcome to AIVENSYS</h2>
          <div>
            <p className="text-xl leading-relaxed sm:text-2xl">{about.overview}</p>
            <p className="mt-4 max-w-2xl text-band-soft">Whether you need one website or a system that runs your whole operation, we start by understanding the work, then design, build and look after it with you.</p>
            <A to="about" className="btn btn-on-dark mt-7">More about us</A>
          </div>
        </div>
      </section>

      <Section id="products" title="What do you run?" intro="Pick the closest match to see the product we make for it.">
        <ProductPicker />
        <p className="mt-6">Something else? <A to="services/custom-software-development" className="link underline">We can build it for you</A>.</p>
      </Section>

      <Section title="Our services" intro="Our expertise covers planning, design, development, data, cloud and support." tone="mist">
        <div className="border-b border-line">
          {serviceGroups.map((g) => (
            <div key={g.title} className="grid gap-4 border-t border-line py-8 lg:grid-cols-[1fr_1.6fr]">
              <div><h3 className="h3">{g.title}</h3><p className="mt-2 max-w-sm text-soft">{g.intro}</p></div>
              <ul className="grid content-start gap-x-6 sm:grid-cols-2">
                {g.items.map((s) => <li key={s.slug}><A to={`services/${s.slug}`} className="row-link">{s.name}</A></li>)}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Industries we serve">
        <ul className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
          {industries.map((i) => (
            <li key={i.name} className="bg-bg">
              <A to={`industries#${i.name.toLowerCase().replace(/[^a-z]+/g, "-")}`} className="tile"><span className="h4">{i.name}</span><span className="mt-2 text-soft">{i.text}</span></A>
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

      <section id="enquire" className="on-dark bg-band py-16 text-band-ink sm:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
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
