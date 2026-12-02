import { config as siteConfig } from "../src/config";

type SubmissionKind = "contact" | "quote" | "consultation" | "demo" | "career";
type Values = Record<string, string>;
type Submission = { kind: SubmissionKind; values: Values; resume?: File };

const MAX_RESUME_SIZE = 3 * 1024 * 1024;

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
  demo: {
    name: "Your name",
    email: "Email",
    phone: "Phone number",
    company: "Company or organisation",
    product: "Product",
    preferred_date: "Preferred date",
    message: "Anything you want to see?",
  },
  career: {
    name: "Your name",
    email: "Email",
    phone: "Phone number",
    applying_for: "Applying for",
    role: "Role you are interested in",
    experience: "Experience",
    message: "Tell us about your work",
  },
};

const sendJson = (code: number, body: unknown) => new Response(JSON.stringify(body), {
  status: code,
  headers: { "Content-Type": "application/json; charset=utf-8" },
});

function parseValues(body: unknown): Record<string, unknown> | null {
  return body && typeof body === "object" && !Array.isArray(body) ? body as Record<string, unknown> : null;
}

function isUploadedFile(value: unknown): value is File {
  return typeof value === "object" && value !== null
    && "name" in value && typeof value.name === "string"
    && "size" in value && typeof value.size === "number"
    && "arrayBuffer" in value && typeof value.arrayBuffer === "function";
}

function cleanSubmission(body: Record<string, unknown>): Submission | null {
  if (body.website_url || body.consent !== "on") return null;
  if (body.kind !== "contact" && body.kind !== "quote" && body.kind !== "consultation"
    && body.kind !== "demo" && body.kind !== "career") return null;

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
  if (!values.name || !values.email || !values.phone) return null;
  if (kind === "contact" && (!values.enquiry_type || !values.message)) return null;
  if (kind === "quote" && (!values.service || !values.message)) return null;
  if (kind === "consultation" && (!values.preferred_date || !values.preferred_time || !values.message)) return null;
  if (kind === "demo" && !values.product) return null;
  if (kind === "career" && (!values.applying_for || !values.role || !values.experience)) return null;

  let resume: File | undefined;
  if (kind === "career") {
    const upload = body.resume;
    if (!isUploadedFile(upload) || upload.size === 0 || upload.size > MAX_RESUME_SIZE
      || !/\.(pdf|docx?)$/i.test(upload.name)) return null;
    resume = upload;
  }
  return { kind, values, ...(resume ? { resume } : {}) };
}

function safeFileName(name: string): string {
  return name.replace(/[\\/\r\n"]/g, "_").slice(0, 180) || "resume";
}

function messageFor(submission: Submission): string {
  const { kind, values, resume } = submission;
  const subject = kind === "contact" ? "Website enquiry"
    : kind === "quote" ? "Quotation request"
      : kind === "consultation" ? "Appointment request"
        : kind === "demo" ? "Product demo request" : "Job application";
  const lines = Object.entries(fields[kind])
    .filter(([key]) => values[key])
    .map(([key, label]) => `${label}: ${values[key]}`);
  if (resume) lines.push(`Résumé attachment: ${safeFileName(resume.name)}`);
  lines.push("Consent to respond: Yes");
  return `${subject}\n\n${lines.join("\n")}`;
}

function base64(bytes: Uint8Array): string {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

async function sendEmail(submission: Submission, text: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.FORM_FROM_EMAIL;
  const to = process.env.FORM_TO_EMAIL || siteConfig.contact.email;
  if (!apiKey || !from || !to) throw new Error("Email is not configured");

  const extension = submission.resume?.name.toLowerCase().split(".").pop();
  const attachments = submission.resume ? [{
    filename: safeFileName(submission.resume.name),
    content: base64(new Uint8Array(await submission.resume.arrayBuffer())),
    content_type: extension === "pdf" ? "application/pdf"
      : extension === "doc" ? "application/msword"
        : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  }] : undefined;
  const subject = submission.kind === "contact" ? "Website enquiry"
    : submission.kind === "quote" ? "Website quotation request"
      : submission.kind === "consultation" ? "Website appointment request"
        : submission.kind === "demo" ? "Product demo request" : "Job application";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, text, ...(attachments ? { attachments } : {}) }),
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
      to: siteConfig.contact.whatsapp,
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

export const config = { runtime: "edge" };

export default async function handler(req: Request): Promise<Response> {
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

  const contentType = req.headers.get("content-type")?.split(";", 1)[0].trim();
  if (contentType !== "application/json" && contentType !== "multipart/form-data") {
    return sendJson(415, { error: "Expected a JSON or multipart form submission" });
  }
  let body: Record<string, unknown> | null;
  try {
    const raw = contentType === "application/json"
      ? await req.json()
      : Object.fromEntries((await req.formData()).entries());
    body = parseValues(raw);
  } catch {
    return sendJson(400, { error: "Please check the form details and try again." });
  }
  const submission = body && cleanSubmission(body);
  if (!submission) {
    return sendJson(400, { error: "Please check the form details and try again." });
  }

  const text = messageFor(submission);
  const [email, whatsapp] = await Promise.all([
    sendEmail(submission, text).then(() => true, (error: unknown) => {
      console.error("Form email delivery failed", error instanceof Error ? error.message : "Unknown error");
      return false;
    }),
    submission.kind === "contact" || submission.kind === "quote" || submission.kind === "consultation"
      ? sendWhatsApp(text).then(() => true, (error: unknown) => {
        console.error("Form WhatsApp delivery failed", error instanceof Error ? error.message : "Unknown error");
        return false;
      })
      : Promise.resolve(undefined),
  ]);
  if (!email && !whatsapp) {
    return sendJson(502, { error: "We could not deliver your request. Please try again later." });
  }
  return sendJson(200, {
    ok: true,
    channels: { email, ...(whatsapp === undefined ? {} : { whatsapp }) },
  });
}
