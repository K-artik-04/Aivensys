import type { ReactNode } from "react";
import { config } from "../config";
import * as C from "../content";
import { Form } from "../forms";
import { socials } from "../layout";
import { Badge, tone } from "../icons";
import { A, Empty, PageHead, Section, useHref } from "../ui";
import Home, { Faqs, ProcessSteps, ProductPicker, Reasons, TechRows } from "./home";

export type Page = { path: string; title: string; description: string; body: ReactNode };
const anchor = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, "-");

function Cta({ title = "Ready to talk it through?" }: { title?: string }) {
  return (
    <section className="welcome on-dark py-14 text-band-ink">
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <div className="wrap relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center" data-reveal="">
        <h2 className="h2">{title}</h2>
        <div className="flex flex-wrap gap-3">
          <A to="contact#consultation" className="btn btn-on-dark-solid">Book a free consultation</A>
          <A to="quote" className="btn btn-on-dark">Get a quote</A>
        </div>
      </div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return <ul className="grid max-w-3xl gap-3 sm:grid-cols-2">{items.map((i, n) => <li key={i} className={`feature facet-item ${tone(n)}`} data-reveal="">{i}</li>)}</ul>;
}

function About() {
  const href = useHref();
  const a = C.about;
  const groups = ["Director", "Leadership", "Team"] as const;
  const headings = { Director: "Directors", Leadership: "Leadership team", Team: "Our team" };
  return (
    <>
      <PageHead title="About Us" intro={a.overview} />
      <Section title="Company profile">
        <div className="grid items-center gap-8 lg:grid-cols-[1.3fr_1fr]">
          <dl className="border-b border-line">
            {[["Name", config.name], ["Tagline", config.tagline], ["What we do", "Software development, websites, mobile apps, data and AI, business products and support"], ["Products", C.products.map((p) => p.name).join(", ")]].map(([k, v]) => (
              <div key={k} className="grid gap-1 border-t border-line py-4 sm:grid-cols-[12rem_1fr]"><dt className="font-semibold">{k}</dt><dd className="text-soft">{v}</dd></div>
            ))}
          </dl>
          <img src={href("assets/Our_Team.jpg")} alt="A team collaborating in an office" loading="lazy" className="team-photo" />
        </div>
      </Section>
      {(a.story || a.whyWeStarted) && (
        <Section title="Our story">
          {a.story && <p className="lead max-w-2xl">{a.story}</p>}
          {a.whyWeStarted && <><h3 className="h3 mt-8">Why we started</h3><p className="mt-3 max-w-2xl text-soft">{a.whyWeStarted}</p></>}
        </Section>
      )}
      <Section title="Vision and mission" tone="mist">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="card tone-blue" data-reveal=""><h3 className="h3 tone-text">Vision</h3><p className="lead mt-3">{a.vision}</p></div>
          <div className="card tone-magenta" data-reveal=""><h3 className="h3 tone-text">Mission</h3><p className="lead mt-3">{a.mission}</p></div>
        </div>
      </Section>
      <Section title="Core values">
        <dl className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{a.values.map(([t, d], n) => <div key={t} className={`card ${tone(n)}`} data-reveal="" data-tilt=""><dt className="h3 tone-text">{t}</dt><dd className="mt-2 text-soft">{d}</dd></div>)}</dl>
      </Section>
      <Section title="Company goals" tone="mist"><Bullets items={a.goals} /></Section>
      <Section title="Company culture"><p className="lead max-w-2xl">{a.culture}</p><A to="careers" className="btn btn-quiet mt-7">Careers at AIVENSYS</A></Section>
      {C.team.length > 0 ? groups.map((g) => {
        const people = C.team.filter((m) => m.group === g);
        return people.length > 0 && (
          <Section key={g} title={headings[g]}>
            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {people.map((m) => <li key={m.name}>{m.photo && <img src={m.photo} alt="" loading="lazy" className="notch mb-4 h-auto w-full" />}<h3 className="h3">{m.name}</h3><p className="font-semibold text-accent">{m.role}</p><p className="mt-2 text-soft">{m.bio}</p></li>)}
            </ul>
          </Section>
        );
      }) : (
        <Section title="Directors, leadership and team"><Empty title="Profiles are on the way"><p>We are preparing introductions to the people behind AIVENSYS.</p></Empty></Section>
      )}
      {a.roadmap.length > 0 && <Section title="Future roadmap"><ol className="max-w-2xl">{a.roadmap.map((r) => <li key={r.what} className="border-t border-line py-4"><strong>{r.when}:</strong> {r.what}</li>)}</ol></Section>}
      <Cta />
    </>
  );
}

function Services() {
  const href = useHref();
  return (
    <>
      <PageHead title="Services" intro="Eighteen services across software, apps, data, business systems and support." />
      {C.serviceGroups.map((g, n) => (
        <Section key={g.title} title={g.title} intro={g.intro} tone={n % 2 ? "mist" : undefined}>
          <img src={href(`assets/${g.image}`)} alt={g.imageAlt} loading="lazy" className="service-category-art" />
          <ul className="grid gap-5 md:grid-cols-2">
            {g.items.map((s, i) => (
              <li key={s.slug} className={`card linked ${tone(n + i)}`} data-reveal="" data-tilt="">
                <Badge name={s.name} />
                <h3 className="h3 mt-4"><A to={`services/${s.slug}`} className="stretched">{s.name}</A></h3>
                <p className="mt-2 max-w-lg text-soft">{s.summary}</p>
              </li>
            ))}
          </ul>
        </Section>
      ))}
      <Section id="process" title="Our working process"><ProcessSteps /></Section>
      <Cta />
    </>
  );
}

function ServicePage({ s }: { s: C.Service }) {
  const group = C.serviceGroups.find((g) => g.items.includes(s))!;
  return (
    <>
      <PageHead title={s.name} intro={s.summary} trail={[["Services", "services"]]}>
        <A to={`quote?service=${encodeURIComponent(s.name)}`} className="btn btn-primary">Get a quote</A>
        <A to="contact#consultation" className="btn btn-quiet">Book a free consultation</A>
      </PageHead>
      <Section title="What this can include" intro="The final scope is agreed with you before work begins."><Bullets items={s.includes} /></Section>
      <Section title="How the work moves" tone="mist"><ProcessSteps /></Section>
      <Section title="Related services">
        <ul className="grid max-w-3xl gap-x-6 sm:grid-cols-2">{group.items.filter((x) => x !== s).map((x) => <li key={x.slug}><A to={`services/${x.slug}`} className="row-link">{x.name}</A></li>)}</ul>
      </Section>
      <Cta />
    </>
  );
}

function ProductPage({ p }: { p: C.Product }) {
  const href = useHref();
  return (
    <>
      <PageHead title={p.name} intro={`${p.kind}. ${p.summary}`} trail={[["Products", "products"]]}>
        <A to={`products/${p.slug}#demo`} className="btn btn-primary">Request a demo</A>
        <A to={`quote?service=${encodeURIComponent(p.name)}`} className="btn btn-quiet">Get a quote</A>
      </PageHead>
      <Section title="What it covers">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <img src={href(`assets/${p.image}`)} alt={p.imageAlt} loading="lazy" className={`product-detail-art ${p.slug === "newbric" ? "product-art-logo" : ""}`} />
          <Bullets items={p.features} />
        </div>
      </Section>
      <Section id="demo" title={`See ${p.name} in a demo`} intro="Tell us a little about your business and when suits you." tone="mist">
        <div className="max-w-3xl"><Form kind="demo" preset={{ product: p.name }} /></div>
      </Section>
    </>
  );
}

function IndustriesPage() {
  const href = useHref();
  return (
    <>
      <PageHead title="Industries" intro="Different work needs different software. Here is where we focus." />
      <div className="wrap py-14">
        {C.industries.map((i, n) => (
          <section key={i.name} id={anchor(i.name)} className={`card mb-5 grid items-center gap-6 md:grid-cols-[1fr_1.4fr] ${tone(n)}`} data-reveal="">
            <div>
              <img src={href(`assets/${i.image}`)} alt={i.imageAlt} loading="lazy" className="industry-image" />
              <Badge name={i.name} />
              <h2 className="h3 mt-4">{i.name}</h2>
            </div>
            <div>
              <p className="text-lg">{i.text}</p>
              <ul className="mt-4 flex flex-wrap gap-x-6">
                {i.product && <li><A to={`products/${C.slug(i.product)}`} className="link inline-block py-2 font-semibold underline">{i.product}</A></li>}
                {i.services.map((s) => <li key={s}><A to={`services/${C.slug(s)}`} className="link inline-block py-2 underline">{s}</A></li>)}
              </ul>
            </div>
          </section>
        ))}
      </div>
      <Cta />
    </>
  );
}

function Portfolio() {
  return (
    <>
      <PageHead title="Portfolio" intro="Projects, case studies and results, published only with accurate details and client permission." />
      <Section title="Completed projects">
        {C.projects.length === 0 ? (
          <Empty title="Our first case studies are being prepared">
            <p>Meanwhile, ask us for a walkthrough of a product, or tell us about your project.</p>
            <div className="mt-6 flex flex-wrap gap-3"><A to="products" className="btn btn-primary">Explore products</A><A to="contact" className="btn btn-quiet">Contact us</A></div>
          </Empty>
        ) : (
          <ul className="grid gap-10 md:grid-cols-2">
            {C.projects.map((p) => (
              <li key={p.title} className="notch border border-line bg-surface p-6">
                {p.screenshot && <img src={p.screenshot} alt={`Screenshot of ${p.title}`} loading="lazy" className="mb-5 w-full" />}
                <h3 className="h3">{p.title}</h3>
                <p className="mt-1 font-semibold text-accent">{p.industry}</p>
                <p className="mt-3 text-soft">{p.description}</p>
                <ul className="mt-4 flex flex-wrap gap-2">{p.technologies.map((t) => <li key={t} className="chip">{t}</li>)}</ul>
                {p.result && <p className="mt-4"><strong>Result:</strong> {p.result}</p>}
                {p.review && <blockquote className="mt-4">“{p.review}”</blockquote>}
                <div className="mt-4 flex gap-5">{p.demoUrl && <a className="link underline" href={p.demoUrl}>Live demo</a>}{p.caseStudyUrl && <a className="link underline" href={p.caseStudyUrl}>Case study</a>}</div>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <Cta />
    </>
  );
}

function Careers() {
  return (
    <>
      <PageHead title="Careers" intro="Join us in building software that people find useful.">
        <A to="careers#apply" className="btn btn-primary">Apply online</A>
      </PageHead>
      <Section title="Current openings">
        {C.jobs.length === 0 ? (
          <Empty title="No openings are listed right now"><p>You can still send your résumé below for future jobs and internships.</p></Empty>
        ) : (
          <ul>{C.jobs.map((j) => (
            <li key={j.title} className="border-t border-line py-6">
              <h3 className="h3">{j.title} <span className="chip ml-2 align-middle">{j.type}</span></h3>
              <dl className="mt-3 grid gap-x-8 gap-y-1 sm:grid-cols-3">
                <div><dt className="font-semibold">Location</dt><dd>{j.location}</dd></div>
                <div><dt className="font-semibold">Experience</dt><dd>{j.experience}</dd></div>
                {j.salary && <div><dt className="font-semibold">Salary / CTC</dt><dd>{j.salary}</dd></div>}
              </dl>
              <p className="mt-3 max-w-2xl text-soft">{j.description}</p>
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Skills required">{j.skills.map((s) => <li key={s} className="chip">{s}</li>)}</ul>
            </li>
          ))}</ul>
        )}
      </Section>
      <Section title="Internships" tone="mist" intro="Students and recent graduates can apply for internship opportunities. Choose “Internship” in the form."><span /></Section>
      <Section id="apply" title="Apply online"><div className="max-w-3xl"><Form kind="career" /></div></Section>
    </>
  );
}

function Blog() {
  return (
    <>
      <PageHead title="Blog" intro="News, tutorials and insights on software, AI and business automation." />
      <Section title="Latest articles">
        <ul className="mb-10 flex flex-wrap gap-2" aria-label="Topics">{C.blogCategories.map((c) => <li key={c} className="chip">{c}</li>)}</ul>
        {C.posts.length === 0 ? (
          <Empty title="The first article is not published yet"><p>Have a topic you would like us to cover? <A to="contact" className="link underline">Tell us</A>.</p></Empty>
        ) : (
          <ul className="max-w-3xl">{C.posts.map((p) => <li key={p.title} className="border-t border-line py-6"><h3 className="h3"><A to={`blog/${C.slug(p.title)}`} className="link">{p.title}</A></h3><p className="text-sm text-soft">{p.category}, {p.date}</p><p className="mt-2">{p.summary}</p></li>)}</ul>
        )}
      </Section>
    </>
  );
}

function Contact() {
  const c = config.contact;
  const rows: [string, ReactNode][] = [];
  if (c.address) rows.push(["Address", c.address]);
  if (c.phone) rows.push(["Phone", <a className="link underline" href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phone}</a>]);
  if (c.email) rows.push(["Email", <a className="link underline" href={`mailto:${c.email}`}>{c.email}</a>]);
  if (c.whatsapp) rows.push(["WhatsApp", <a className="link underline" href={`https://wa.me/${c.whatsapp}`}>Start a chat</a>]);
  return (
    <>
      <PageHead title="Contact Us" intro="Send a business, sales or support enquiry, or book a free consultation.">
        <A to="contact#enquiry" className="btn btn-primary">Send an enquiry</A>
        <A to="contact#consultation" className="btn btn-quiet">Book a free consultation</A>
      </PageHead>
      <Section id="enquiry" title="Send an enquiry">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <Form kind="contact" />
          <div>
            <h3 className="h3">Reach us</h3>
            {rows.length === 0 ? <p className="mt-3 text-soft">Address and phone details will be published soon.</p> : (
              <dl className="mt-3">{rows.map(([k, v]) => <div key={k} className="border-t border-line py-3"><dt className="font-semibold">{k}</dt><dd>{v}</dd></div>)}</dl>
            )}
            {socials.length > 0 && <ul className="mt-5 flex flex-wrap gap-4">{socials.map(([n, u]) => <li key={n}><a className="link underline" href={u} rel="noopener">{n}</a></li>)}</ul>}
            {c.mapsQuery && <iframe title="Map showing our office" className="mt-6 aspect-video w-full border-0" loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(c.mapsQuery)}&output=embed`} />}
          </div>
        </div>
      </Section>
      <Section id="consultation" title="Book a free consultation" intro="Suggest a date and time. The meeting is booked once we confirm it." tone="mist">
        <div className="max-w-3xl"><Form kind="consultation" /></div>
      </Section>
      <Section title="Common questions"><Faqs /></Section>
    </>
  );
}

function Legal({ title, intro, parts }: { title: string; intro: string; parts: [string, string][] }) {
  return (
    <>
      <PageHead title={title} intro={intro} />
      <div className="wrap py-14">
        <div className="max-w-2xl">
          <p className="notch mb-10 border border-line bg-mist p-5"><strong>Draft.</strong> This text is a starting point and should be reviewed by a legal adviser before launch.</p>
          {parts.map(([h, t]) => <section key={h} className="mb-8"><h2 className="h3">{h}</h2><p className="mt-3 text-soft">{t}</p></section>)}
        </div>
      </div>
    </>
  );
}

export const pages: Page[] = [
  { path: "", title: `${config.name} | ${config.tagline}`, description: C.about.overview, body: <Home /> },
  { path: "about", title: "About Us", description: C.about.overview, body: <About /> },
  { path: "services", title: "Services", description: "Custom software, web and mobile apps, AI, data, ERP, CRM, cloud and support services.", body: <Services /> },
  ...C.services.map((s) => ({ path: `services/${s.slug}`, title: s.name, description: s.summary, body: <ServicePage s={s} /> })),
  { path: "products", title: "Products", description: "Business products for restaurants, housing societies, salons, hospitals and HR teams.", body: (
    <>
      <PageHead title="Products" intro="Five products for everyday business operations. Pick the one that matches what you run." />
      <Section title="What do you run?"><ProductPicker /></Section>
      <Section title="All products" tone="mist">
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{C.products.map((p, n) => <li key={p.slug} className={`card linked ${tone([4, 0, 3, 1, 2][n])}`} data-reveal="" data-tilt=""><Badge name={p.name} large /><h3 className="h3 mt-4"><A to={`products/${p.slug}`} className="stretched">{p.name}</A></h3><p className="tone-text font-bold">{p.kind}</p><p className="mt-2 text-soft">{p.features.join(", ")}</p></li>)}</ul>
      </Section>
      <Cta />
    </>
  ) },
  ...C.products.map((p) => ({ path: `products/${p.slug}`, title: `${p.name}: ${p.kind}`, description: p.summary, body: <ProductPage p={p} /> })),
  { path: "industries", title: "Industries We Serve", description: "Software for hospitality, healthcare, real estate, education, retail, manufacturing and more.", body: <IndustriesPage /> },
  { path: "portfolio", title: "Portfolio", description: "AIVENSYS projects and case studies.", body: <Portfolio /> },
  { path: "technologies", title: "Technologies", description: "The web, mobile, database, cloud and AI technologies we work with.", body: (
    <><PageHead title="Technologies" intro="We choose tools that suit the job and can be maintained for years." /><Section title="Our technology stack"><TechRows /></Section><Section title="Why choose AIVENSYS?" tone="mist"><Reasons /></Section><Cta /></>
  ) },
  { path: "careers", title: "Careers", description: "Jobs and internships at AIVENSYS. Apply online with your résumé.", body: <Careers /> },
  { path: "blog", title: "Blog", description: "Technology news, AI updates, tutorials and company announcements.", body: <Blog /> },
  ...C.posts.map((p) => ({ path: `blog/${C.slug(p.title)}`, title: p.title, description: p.summary, body: <><PageHead title={p.title} intro={p.summary} trail={[["Blog", "blog"]]} /><article className="wrap py-14"><div className="max-w-2xl space-y-5 text-lg">{p.body.map((t) => <p key={t}>{t}</p>)}</div></article></> })),
  { path: "contact", title: "Contact Us", description: "Contact AIVENSYS or book a free consultation.", body: <Contact /> },
  { path: "quote", title: "Get a Quote", description: "Request a quotation for your software, website or app.", body: (
    <><PageHead title="Get a quotation" intro="Share your requirements. A clear description helps us give a useful estimate." /><div className="wrap py-14"><div className="max-w-3xl"><Form kind="quote" /></div></div></>
  ) },
  { path: "login", title: "Client Login", description: "AIVENSYS client portal.", body: (
    <><PageHead title="Client login" intro="The client portal is not open yet." /><div className="wrap py-14"><Empty title="Need help with a current project?"><p>Send a support enquiry and choose “Support enquiry” as the type.</p><A to="contact#enquiry" className="btn btn-primary mt-6">Contact support</A></Empty></div></>
  ) },
  { path: "privacy-policy", title: "Privacy Policy", description: "How AIVENSYS handles personal information.", body: <Legal title="Privacy Policy" intro="How we handle the information you share with us." parts={[
    ["What we collect", "Details you enter in our forms, such as your name, email, phone number, company, message and any résumé you upload."],
    ["Why we use it", "To reply to enquiries, prepare quotations, arrange demos and consultations, and assess job applications."],
    ["Sharing", "We do not sell personal information. Service providers that deliver our forms, email or hosting may process it on our behalf."],
    ["Retention and security", "We keep information only as long as needed for the purpose above or as the law requires, and restrict who can access it."],
    ["Your choices", "You may ask to see, correct or delete your information by contacting us through the Contact Us page."],
  ]} /> },
  { path: "terms-and-conditions", title: "Terms & Conditions", description: "Terms for using the AIVENSYS website.", body: <Legal title="Terms & Conditions" intro="Terms for using this website." parts={[
    ["Website information", "Content is provided for general information. Product features and services may change."],
    ["Quotations and projects", "A form submission does not create a contract. Scope, price and timelines apply only once agreed in writing."],
    ["Intellectual property", "The AIVENSYS name, logo and site content may not be reused without permission."],
    ["Acceptable use", "Do not attempt to disrupt the site, gain unauthorised access or submit harmful files."],
    ["Governing law", "The applicable law and jurisdiction should be confirmed by your legal adviser before launch."],
  ]} /> },
  { path: "cookie-policy", title: "Cookie Policy", description: "How this website uses cookies and browser storage.", body: <Legal title="Cookie Policy" intro="What this website stores in your browser." parts={[
    ["Display preferences", "If you change the theme or text size, your choice is saved in your browser so it stays on your next visit."],
    ["Analytics", "Analytics cookies are used only if analytics is enabled on this site and you choose to allow it."],
    ["Third-party content", "An embedded map or similar service may set its own cookies."],
    ["Your control", "You can clear or block stored data in your browser settings."],
  ]} /> },
];

export const notFound: Page = {
  path: "404", title: "Page not found", description: "This page does not exist.",
  body: <><PageHead title="Page not found" intro="The address may be mistyped, or the page may have moved."><A to="" className="btn btn-primary">Go to the home page</A><A to="contact" className="btn btn-quiet">Contact us</A></PageHead></>,
};
