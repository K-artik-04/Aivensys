import type { ReactNode } from "react";
import { config } from "./config";
import { products, services, industries } from "./content";
import { A } from "./ui";

export type Field = {
  name: string; label: string;
  type?: "text" | "email" | "tel" | "date" | "select" | "textarea" | "file";
  required?: boolean; options?: string[]; wide?: boolean; autoComplete?: string; hint?: string; value?: string;
};

const person: Field[] = [
  { name: "name", label: "Your name", required: true, autoComplete: "name" },
  { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
  { name: "phone", label: "Phone number", type: "tel", required: true, autoComplete: "tel" },
  { name: "company", label: "Company or organisation", autoComplete: "organization" },
];

export const forms = {
  contact: {
    subject: "Website enquiry", button: "Send enquiry",
    fields: [...person,
      { name: "enquiry_type", label: "Enquiry type", type: "select", required: true, options: ["Business enquiry", "Sales enquiry", "Support enquiry"], wide: true },
      { name: "message", label: "How can we help?", type: "textarea", required: true, wide: true },
    ] as Field[],
  },
  consultation: {
    subject: "Free consultation request", button: "Request consultation",
    fields: [...person,
      { name: "preferred_date", label: "Preferred date", type: "date", required: true },
      { name: "preferred_time", label: "Preferred time", type: "select", required: true, options: ["Morning", "Afternoon", "Evening"] },
      { name: "message", label: "What would you like to discuss?", type: "textarea", required: true, wide: true },
    ] as Field[],
  },
  quote: {
    subject: "Quotation request", button: "Request quotation",
    fields: [...person,
      { name: "service", label: "Service or product", type: "select", required: true, options: [...services.map((s) => s.name), ...products.map((p) => p.name), "Not sure yet"] },
      { name: "industry", label: "Industry", type: "select", options: [...industries.map((i) => i.name), "Other"] },
      { name: "budget", label: "Budget range", type: "select", options: ["Under ₹50,000", "₹50,000 to ₹2 lakh", "₹2 lakh to ₹10 lakh", "Above ₹10 lakh", "Not decided"] },
      { name: "timeline", label: "When do you need it?", type: "select", options: ["Within 1 month", "1 to 3 months", "3 to 6 months", "Flexible"] },
      { name: "message", label: "Describe what you need", type: "textarea", required: true, wide: true, hint: "Who will use it, the main tasks, and any systems it should connect to." },
    ] as Field[],
  },
  demo: {
    subject: "Product demo request", button: "Request demo",
    fields: [...person,
      { name: "product", label: "Product", type: "select", required: true, options: products.map((p) => p.name) },
      { name: "preferred_date", label: "Preferred date", type: "date" },
      { name: "message", label: "Anything you want to see?", type: "textarea", wide: true },
    ] as Field[],
  },
  career: {
    subject: "Job application", button: "Send application",
    fields: [...person.slice(0, 3),
      { name: "applying_for", label: "Applying for", type: "select", required: true, options: ["Job", "Internship"] },
      { name: "role", label: "Role you are interested in", required: true },
      { name: "experience", label: "Experience", type: "select", required: true, options: ["Student or fresher", "Under 2 years", "2 to 5 years", "More than 5 years"] },
      { name: "resume", label: "Résumé", type: "file", required: true, wide: true, hint: "PDF or Word file, up to 5 MB." },
      { name: "message", label: "Tell us about your work", type: "textarea", wide: true },
    ] as Field[],
  },
};

export function Form({ kind, preset, heading }: { kind: keyof typeof forms; preset?: Record<string, string>; heading?: ReactNode }) {
  const form = forms[kind];
  const endpoint = config.formEndpoint || (
    kind === "contact" || kind === "quote" || kind === "consultation"
      ? "/api/submissions"
      : ""
  );
  const id = (n: string) => `${kind}-${n}`;
  return (
    <form className="notch border border-line bg-surface p-6 text-ink sm:p-8" data-form={kind} data-subject={form.subject} data-endpoint={endpoint} data-email={config.contact.email} action={config.formEndpoint || undefined} method="post" encType="multipart/form-data">
      {heading}
      <p className="mb-6 text-sm text-soft">Fields are required unless marked optional.</p>
      <div className="grid gap-5 sm:grid-cols-2">
        {form.fields.map((f) => {
          const common = {
            id: id(f.name), name: f.name, required: f.required, className: "input",
            "aria-describedby": [f.hint ? id(f.name) + "-hint" : "", id(f.name) + "-error"].filter(Boolean).join(" "),
          };
          const value = preset?.[f.name] ?? "";
          return (
            <div key={f.name} className={f.wide ? "sm:col-span-2" : ""}>
              <label htmlFor={id(f.name)} className="mb-1.5 block font-semibold">
                {f.label} {!f.required && <span className="font-normal text-soft">(optional)</span>}
              </label>
              {f.type === "textarea" ? <textarea {...common} rows={5} />
                : f.type === "select" ? (
                  <select {...common} defaultValue={value}>
                    <option value="">Choose one</option>
                    {f.options!.map((o) => <option key={o}>{o}</option>)}
                  </select>
                ) : <input {...common} type={f.type ?? "text"} autoComplete={f.autoComplete} accept={f.type === "file" ? ".pdf,.doc,.docx" : undefined} />}
              {f.hint && <p id={id(f.name) + "-hint"} className="mt-1.5 text-sm text-soft">{f.hint}</p>}
              <p id={id(f.name) + "-error"} className="error" hidden />
            </div>
          );
        })}
      </div>
      {/* Spam trap: people never see this field, automated bots tend to fill it. */}
      <div className="trap" aria-hidden="true"><label>Leave this empty<input name="website_url" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="mt-6 flex items-start gap-3">
        <input type="checkbox" name="consent" required className="mt-1 size-5 shrink-0 accent-(--accent)" aria-describedby={id("consent") + "-error"} />
        <span>I agree that my details may be used to reply to me, as described in the <A to="privacy-policy" className="link underline">Privacy Policy</A>.</span>
      </label>
      <p id={id("consent") + "-error"} className="error" hidden />
      <button type="submit" className="btn btn-primary mt-6">{form.button}</button>
      <div className="status" role="status" aria-live="polite" />
      <noscript><p className="mt-4 text-soft">Turn on JavaScript for form checks and confirmation messages.</p></noscript>
    </form>
  );
}
