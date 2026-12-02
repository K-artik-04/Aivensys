# AIVENSYS website

React 19, TypeScript, Tailwind CSS 4 and esbuild. Every page is pre-rendered to static HTML.
React is used at build time; a small TypeScript file (`src/client.ts`) runs the menu, tabs,
display settings and forms in the browser.

## Run it

Needs Node.js 20 or newer.

    npm install
    npm run build       # creates dist/
    npm run preview     # http://localhost:4173

To test form email locally before deployment:

1. Copy `.env.example` to `.env.local` and add your Resend API key. The example sender
   (`onboarding@resend.dev`) is for testing to the Resend account owner; use a verified sender
   address for production. `FORM_TO_EMAIL` is optional and defaults to the contact email in
   `src/config.ts`.
2. Run `npm run dev` and open http://localhost:4174. This builds the site and serves the real
   `/api/submissions` handler locally. Submitting a form sends a real email through Resend; use
   your own test details and check the inbox configured above. `.env.local` is ignored by Git.

To put it online, upload the contents of `dist/` to any static host (Netlify, Vercel,
Cloudflare Pages, AWS S3 + CloudFront, cPanel). Turn on HTTPS, and set `404.html` as the
error page. `dist/` in this download is already built with placeholder settings.

## Git pushes to Vercel

Edit the source in `src/` (and images in `static/assets/`), not the generated HTML in `dist/`.
The `dist/` directory is ignored by Git and recreated by `npm run build`. `vercel.json` runs
that build and deploys its output. Connect this GitHub repository to Vercel, make sure the
branch you push to matches Vercel's Production Branch, then check the deployment's build logs.
Changes pushed to another branch create a Preview deployment instead of updating production.

## Before launch

1. In `src/config.ts` set your domain (`siteUrl`, currently `https://www.example.com`),
   address, phone, email, WhatsApp number, map search and social links.
2. All five forms (contact, quote, consultation, product demo and career application) use the
   Vercel function at `/api/submissions` by default. Career applications include the résumé
   attachment (PDF or Word, up to 3 MB). Configure these Vercel environment variables before
   deployment:
   - `RESEND_API_KEY` and `FORM_FROM_EMAIL` (a sender address verified with Resend) for email
     notifications. `FORM_TO_EMAIL` is optional; when omitted, submissions go to the contact
     email in `src/config.ts`.
   - `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_API_VERSION` and
     `WHATSAPP_TEMPLATE_NAME` for WhatsApp Cloud API notifications. `WHATSAPP_TEMPLATE_LANGUAGE`
     is optional and defaults to `en`. The approved WhatsApp template must have one body
     placeholder (`{{1}}`) to receive contact, quote and consultation summaries.
   Keep API tokens in Vercel environment variables, never in `src/config.ts`. WhatsApp
   notifications require an approved template. `formEndpoint` can override the default endpoint
   for all forms; the site itself has a hidden-field spam trap.
3. In `src/content.ts` review all wording. In particular:
   - Vision, mission, values, goals, culture, FAQs and service descriptions are drafts.
   - Confirm claims such as "Experienced development team", "Affordable pricing" and
     "On-time delivery", and that the five products are ready to demonstrate.
   - Budget ranges in the quotation form are examples (`src/forms.tsx`).
4. Have the Privacy Policy, Terms and Cookie Policy (in `src/pages/index.tsx`) reviewed,
   then remove the "Draft" notice.
5. Optional: `gaId` for Google Analytics (shows a consent banner) and `searchConsoleToken`.

Run `npm run build` again after every change.

## Add content later

These lists in `src/content.ts` are empty. Their sections appear once you add genuine entries:
`team`, `achievements`, `testimonials`, `clientLogos`, `projects`, `jobs`, `posts`,
plus `about.story`, `about.whyWeStarted` and `about.roadmap`.
Put images in `static/assets/` and refer to them with a full path such as `/assets/photo.jpg`.

## Checklist coverage

| Your document | Status |
|---|---|
| 1 Header, 2 Homepage, 18 Footer | Built. Achievements, projects, testimonials and logos wait for real entries |
| 3 About | Built. Story, roadmap and profiles wait for your details |
| 4 Services, 5 Products, 6 Industries, 7 Technology | Built |
| 8 Portfolio, 11 Careers, 12 Blog | Layouts built, no entries yet. Content is edited in code. Application status not built |
| 9 Why choose us, 10 Process | Built |
| 13 Contact | Built. Details, map and WhatsApp appear after configuration |
| 14 Admin panel | Not built (Stage 2, needs a backend and database) |
| 15 Client portal | Not built (Stage 3). The Login button opens a "not open yet" page |
| 16 Integrations | Prepared: WhatsApp, Analytics, Search Console, Maps, social links, form endpoint. Not built: reCAPTCHA, CRM, live chat, payments. Email notifications depend on your form service |
| 17 Security and technical | Built: responsive, clean URLs, accessibility features, policies (draft), sitemap, robots, 404. Host provides HTTPS and firewall. Not applicable yet: authentication, roles, database backup. Not set up: error monitoring |
| 19 Conversion features | Built: consultation, product demo and quotation request forms. Not built: AI chatbot, lead CRM |

## Suggested next stage

A Node.js API with PostgreSQL for form storage, secure sign-in with roles, an admin panel
(content, enquiries, leads, careers, blog) and later the client portal.

## Colour and animation

Colours are set at the top of `src/styles.css`, taken from the logo. Animations only run while
the page has the `motion` class: visitors can pause them with the button at the bottom left, and
they start paused for people who ask their device to reduce motion.

## Licences

Montserrat and Source Sans 3 are included under the SIL Open Font License (see `static/assets/`).
Icons come from Lucide through `react-icons`.
The mark is cut from the logo image you supplied and the lettering is traced from it. Use your
designer's original vector files if you have them.
