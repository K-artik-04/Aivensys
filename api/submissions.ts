import { config } from "../src/config";

type SubmissionKind = "contact" | "quote" | "consultation";
type Values = Record<string, string>;

const fields: Record<SubmissionKind, Record<string, string>> = {
  contact: {
    name: "Your name",
    email: "Email",
    phone: "Phone number",
    company: "Company or organisation",
    enquiry_type: "Enquiry type",
    message: "Enquiry",
  },
  quote: {
    name: "Your name",
    email: "Email",
    phone: "Phone number",
    company: "Company or organisation",
    service: "Service or product",
    industry: "Industry",
    budget: "Budget range",
    timeline: "When do you need it?",
    message: "Requirements",
  },
  consultation: {
    name: "Your name",
    email: "Email",
    phone: "Phone number",
    company: "Company or organisation",
    preferred_date: "Preferred date",
    preferred_time: "Preferred time",
    message: "What you would like to discuss",
  },
};

const sendJson = (code: number, body: unknown) => new Response(JSON.stringify(body), {
  status: code,
  headers: { "Content-Type": "application/json; charset=utf-8" },
});

function parseValues(body: unknown): Record<string, unknown> | null {
  if (typeof body === "string") {
    try {
      const parsed: unknown = JSON.parse(body);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string, unknown> : null;
    } catch {
      return null;
    }
  }
  return body && typeof body === "object" && !Array.isArray(body) ? body as Record<string, unknown> : null;
}

function cleanSubmission(body: Record<string, unknown>): { kind: SubmissionKind; values: Values } | null {
  if (body.website_url || body.consent !== "on") return null;
  if (body.kind !== "contact" && body.kind !== "quote" && body.kind !== "consultation") return null;

  const kind = body.kind;
  const values: Values = {};
  for (const key of Object.keys(fields[kind])) {
    const raw = body[key];
    if (raw === undefined || raw === "") continue;
    if (typeof raw !== "string") return null;
    const value = raw.trim();
    const maxLength = key === "message" ? 3000 : key === "company" ? 200 : 150;
    if (value.length > maxLength) return null;
    values[key] = value;
    if (key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return null;
    if (key === "phone" && (value.replace(/\D/g, "").length < 7 || value.replace(/\D/g, "").length > 15 || /[^\d\s+()-]/.test(value))) return null;
    if (key === "preferred_date" && value) {
      const parsed = new Date(`${value}T00:00:00Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return null;
    }
  }
  if (!values.name || !values.email || !values.phone || !values.message) return null;
  if (kind === "contact" && !values.enquiry_type) return null;
  if (kind === "quote" && !values.service) return null;
  if (kind === "consultation" && (!values.preferred_date || !values.preferred_time)) return null;
  return { kind, values };
}

function messageFor(kind: SubmissionKind, values: Values): string {
  const subject = kind === "contact" ? "Website enquiry" : kind === "quote" ? "Quotation request" : "Appointment request";
  return `${subject}\n\n${Object.entries(fields[kind])
    .filter(([key]) => values[key])
    .map(([key, label]) => `${label}: ${values[key]}`)
    .join("\n")}`;
}

async function sendEmail(subject: string, text: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.FORM_FROM_EMAIL;
  const to = process.env.FORM_TO_EMAIL;
  if (!apiKey || !from || !to) throw new Error("Email is not configured");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, text }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Email provider returned ${response.status}`);
}

async function sendWhatsApp(text: string): Promise<void> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const template = process.env.WHATSAPP_TEMPLATE_NAME;
  const version = process.env.WHATSAPP_API_VERSION;
  if (!token || !phoneNumberId || !template || !version) throw new Error("WhatsApp is not configured");
  if (!/^v\d+\.\d+$/.test(version) || !/^\d+$/.test(phoneNumberId) || !/^[a-zA-Z0-9_]+$/.test(template)) {
    throw new Error("WhatsApp configuration is invalid");
  }
  const response = await fetch(`https://graph.facebook.com/${version}/${phoneNumberId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: config.contact.whatsapp,
      type: "template",
      template: {
        name: template,
        language: { code: process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en" },
        components: [{ type: "body", parameters: [{ type: "text", text: text.slice(0, 1000) }] }],
      },
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`WhatsApp provider returned ${response.status}`);
}

export default {
  async fetch(req: Request): Promise<Response> {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { Allow: "POST", "Content-Type": "application/json; charset=utf-8" },
      });
    }

    const origin = req.headers.get("origin");
    if (origin) {
      try {
        if (new URL(origin).host !== new URL(req.url).host) {
          return sendJson(403, { error: "Request origin not allowed" });
        }
      } catch {
        return sendJson(403, { error: "Request origin not allowed" });
      }
    }

    if (!req.headers.get("content-type")?.includes("application/json")) {
      return sendJson(415, { error: "Expected a JSON submission" });
    }
    let raw: unknown;
    try {
      raw = await req.json();
    } catch {
      return sendJson(400, { error: "Please check the form details and try again." });
    }
    const body = parseValues(raw);
    const submission = body && cleanSubmission(body);
    if (!submission) {
      return sendJson(400, { error: "Please check the form details and try again." });
    }

    const subject = submission.kind === "contact"
      ? "Website enquiry"
      : submission.kind === "quote" ? "Website quotation request" : "Website appointment request";
    const text = messageFor(submission.kind, submission.values);
    const [email, whatsapp] = await Promise.all([
      sendEmail(subject, text).then(() => true, (error: unknown) => {
        console.error("Form email delivery failed", error instanceof Error ? error.message : "Unknown error");
        return false;
      }),
      sendWhatsApp(text).then(() => true, (error: unknown) => {
        console.error("Form WhatsApp delivery failed", error instanceof Error ? error.message : "Unknown error");
        return false;
      }),
    ]);
    if (!email && !whatsapp) {
      return sendJson(502, { error: "We could not deliver your request. Please try again later." });
    }
    return sendJson(200, { ok: true, channels: { email, whatsapp } });
  },
};
