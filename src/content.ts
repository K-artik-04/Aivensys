/** All website copy lives here. Edit text without touching the page layouts. */

export const slug = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/* ---------- Services ---------- */
export type Service = { name: string; slug: string; summary: string; includes: string[] };
const s = (name: string, summary: string, includes: string[]): Service => ({ name, slug: slug(name), summary, includes });

export const serviceGroups: { title: string; intro: string; image: string; imageAlt: string; items: Service[] }[] = [
  {
    title: "Software and platforms",
    intro: "Systems shaped around the way your business works.",
    image: "CRM_ERP.jpg",
    imageAlt: "Business software and connected systems",
    items: [
      s("Custom Software Development", "Software designed around your own processes when off-the-shelf tools do not fit.", ["Workflow study and written scope", "Application and database design", "Reports and user roles", "Training and handover"]),
      s("Web Application Development", "Browser-based applications your team and customers can use from anywhere.", ["Dashboards and portals", "Secure sign-in and permissions", "Third-party integrations", "Hosting and deployment setup"]),
      s("API Development & Integration", "Connect your systems so data is entered once and shared everywhere it is needed.", ["API design and documentation", "Payment, messaging and CRM connections", "Authentication and rate limits", "Logging and error monitoring"]),
      s("E-commerce Development", "Online stores with a clear path from browsing to payment.", ["Product catalogue and search", "Cart, checkout and payment gateway", "Order and inventory management", "Customer notifications"]),
    ],
  },
  {
    title: "Websites, apps and design",
    intro: "What your customers see and touch, on every screen size.",
    image: "UI_UX.jpg",
    imageAlt: "User interface and experience design",
    items: [
      s("Website Development", "Fast, mobile-friendly websites that are easy to find and easy to update.", ["Responsive page design", "Search engine basics", "Enquiry forms", "Analytics setup"]),
      s("Android App Development", "Android apps for your customers or field staff, ready for Google Play.", ["App design and prototype", "Development and device testing", "Notifications", "Play Store submission support"]),
      s("iOS App Development", "iPhone and iPad apps built to Apple’s design and review guidelines.", ["App design and prototype", "Development and device testing", "Notifications", "App Store submission support"]),
      s("UI/UX Designing", "Screens planned around real tasks, tested before development starts.", ["User journeys", "Wireframes and clickable prototypes", "Visual design system", "Accessibility review"]),
    ],
  },
  {
    title: "Data and AI",
    intro: "Turn the records you already keep into answers.",
    image: "Ai_Analysis.jpg",
    imageAlt: "Artificial intelligence and data analysis",
    items: [
      s("AI & Machine Learning", "Practical AI features such as prediction, classification and assistants.", ["Use-case and data review", "Proof of concept", "Model integration", "Monitoring and improvement"]),
      s("Data Analytics", "Clean, combine and study your data to see what is changing and why.", ["Data audit and cleaning", "Analysis and findings", "Automated data pipelines", "Plain-language reporting"]),
      s("Business Intelligence", "Live dashboards that put key business numbers in one place.", ["Metric definitions", "Data model", "Interactive dashboards", "Scheduled reports"]),
    ],
  },
  {
    title: "Business systems",
    intro: "Run operations, sales and people from connected tools.",
    image: "business-systems.svg",
    imageAlt: "Integrated ERP and CRM business systems dashboard",
    items: [
      s("ERP Development", "One system for purchasing, stock, production, accounts and more.", ["Process mapping", "Modules built in stages", "Data migration", "Role-based access"]),
      s("CRM Development", "Track every lead, follow-up and customer conversation.", ["Lead capture and pipeline", "Follow-up reminders", "Sales reports", "Email and messaging integration"]),
      s("HRMS Solutions", "Employee records, attendance, leave and payroll in one place.", ["Employee database", "Attendance and leave", "Payroll processing", "HR reports"]),
      s("Digital Transformation", "A step-by-step plan to move paper and spreadsheet work into reliable software.", ["Current process review", "Prioritised roadmap", "Phased rollout", "Staff training"]),
    ],
  },
  {
    title: "Cloud and ongoing care",
    intro: "Keep what you run secure, available and up to date.",
    image: "Cloud.jpg",
    imageAlt: "Cloud infrastructure and services",
    items: [
      s("Cloud Solutions", "Plan, move and manage applications on cloud infrastructure.", ["Architecture planning", "Migration", "Backups and recovery", "Cost and performance review"]),
      s("Software Maintenance", "Fixes, updates and improvements after your software goes live.", ["Bug fixes", "Security updates", "Performance tuning", "Small enhancements"]),
      s("Technical Support", "A defined way to report problems and get help.", ["Issue tracking", "Remote troubleshooting", "User guidance", "Agreed response targets"]),
    ],
  },
];
export const services = serviceGroups.flatMap((g) => g.items);

/* ---------- Products ---------- */
export type Product = { name: string; slug: string; kind: string; runs: string; summary: string; features: string[]; image: string; imageAlt: string };
const p = (name: string, kind: string, runs: string, summary: string, features: string[], image: string, imageAlt: string): Product => ({ name, slug: slug(name), kind, runs, summary, features, image, imageAlt });

export const products: Product[] = [
  p("Restrosoft", "Restaurant management", "A restaurant", "Take orders, send them to the kitchen, bill guests and keep stock in step.", ["POS and billing", "KOT and kitchen", "Inventory", "Table and QR management", "Sales reports"], "Restro.jpg", "Restaurant software for orders and billing"),
  p("Newbric", "Society and property management", "A housing society", "Manage residents, properties, maintenance bills and complaints in one place.", ["Society management", "Property management", "Maintenance billing", "Resident management", "Complaint management"], "Newbic.png", "Newbric society management product"),
  p("Solansuite", "Salon and spa management", "A salon or spa", "Book appointments, look after customers, bill services and organise staff.", ["Salon management", "Appointment booking", "Customer management", "Billing", "Staff management"], "Salonsuite.jpg", "Salon and spa management software"),
  p("Medidesk", "Hospital management", "A hospital", "Keep patient records, doctor schedules, appointments and billing together.", ["Hospital management", "Patient records", "Doctor management", "Appointments", "Billing"], "medidesk.jpg", "Hospital management software"),
  p("HR Portal", "HR and employee management", "A team of employees", "Handle attendance, leave, payroll and HR reports for your people.", ["Employee management", "Attendance", "Payroll", "Leave management", "HR reports"], "HR_portal.jpg", "Employee and HR management portal"),
];

/* ---------- Industries ---------- */
export const industries: { name: string; text: string; product?: string; services: string[]; image: string; imageAlt: string }[] = [
  { name: "Restaurant & Hospitality", text: "Ordering, billing, kitchen flow and guest experience.", product: "Restrosoft", services: ["Website Development", "Android App Development"], image: "Restro.jpg", imageAlt: "Restaurant point-of-sale and hospitality operations" },
  { name: "Healthcare & Hospitals", text: "Patient records, appointments and billing handled with care.", product: "Medidesk", services: ["Custom Software Development", "Cloud Solutions"], image: "medidesk.jpg", imageAlt: "Healthcare staff using a hospital management system" },
  { name: "Real Estate", text: "Property records, enquiries and follow-ups.", product: "Newbric", services: ["CRM Development", "Website Development"], image: "Newbic.png", imageAlt: "Property manager reviewing buildings and property records" },
  { name: "Housing Societies", text: "Resident services, maintenance billing and complaints.", product: "Newbric", services: ["Web Application Development", "Android App Development"], image: "housing-society.svg", imageAlt: "Apartment community with resident services and maintenance management" },
  { name: "Education & Coaching", text: "Admissions, class schedules, fees and student portals.", services: ["Web Application Development", "CRM Development"], image: "UI_UX.jpg", imageAlt: "Digital interface design for online learning and student portals" },
  { name: "Salon & Spa", text: "Bookings, repeat customers, billing and staff schedules.", product: "Solansuite", services: ["Website Development", "iOS App Development"], image: "Salonsuite.jpg", imageAlt: "Salon and spa booking and customer management" },
  { name: "Retail & E-commerce", text: "Online selling, stock and order management.", services: ["E-commerce Development", "Data Analytics"], image: "CRM_ERP.jpg", imageAlt: "Retail sales and inventory management on a business system" },
  { name: "Manufacturing", text: "Purchasing, production, inventory and reporting.", services: ["ERP Development", "Business Intelligence"], image: "Manufacturing.jpg", imageAlt: "Manufacturing floor and production operations" },
  { name: "Corporate & Enterprises", text: "Connected internal systems with controlled access.", product: "HR Portal", services: ["Digital Transformation", "API Development & Integration"], image: "Cloud.jpg", imageAlt: "Enterprise cloud infrastructure and connected systems" },
  { name: "Small & Medium Businesses", text: "Right-sized tools that can grow with you.", product: "HR Portal", services: ["Custom Software Development", "Technical Support"], image: "Our_Team.jpg", imageAlt: "Small business team collaborating at work" },
];

/* ---------- Technology, process, reasons ---------- */
export const techStack: { group: string; items: string[] }[] = [
  { group: "Web", items: ["HTML5", "CSS3", "JavaScript", "TypeScript", "React.js", "Next.js"] },
  { group: "Server", items: ["Node.js", "Python"] },
  { group: "Mobile", items: ["Flutter", "React Native"] },
  { group: "Databases", items: ["PostgreSQL", "MySQL", "MongoDB"] },
  { group: "Cloud and tooling", items: ["AWS", "Google Cloud", "Docker", "Git & GitHub"] },
  { group: "Intelligence", items: ["AI & Machine Learning technologies"] },
];

export const process_: [string, string][] = [
  ["Requirement analysis", "We listen, ask questions and write down what success looks like."],
  ["Planning", "Scope, milestones, timeline and cost are agreed."],
  ["UI/UX design", "You review screens and prototypes before they are built."],
  ["Development", "Work is built in stages that you can see."],
  ["Testing", "We check features, devices, speed and security."],
  ["Deployment", "The product goes live with backups in place."],
  ["Training", "Your team learns how to use it."],
  ["Maintenance and support", "We fix, update and improve after launch."],
];

export const reasons: [string, string][] = [
  ["Experienced development team", "People who build web, mobile and business software."],
  ["Customized solutions", "Scope follows your process and priorities."],
  ["Modern technologies", "Widely supported tools that are easy to maintain."],
  ["Affordable pricing", "Clear estimates and phased options to suit your budget."],
  ["On-time delivery", "Agreed milestones with regular progress updates."],
  ["Data security", "Access control, backups and secure practices from the start."],
  ["Dedicated support", "A clear point of contact after launch."],
  ["Scalable solutions", "Designed so users and features can be added."],
  ["Long-term partnership", "We stay involved as your needs change."],
];

export const faqs: [string, string][] = [
  ["What does AIVENSYS do?", "We develop custom software, websites, web and mobile apps, data and AI solutions, and our own business products."],
  ["How do I get a quotation?", "Fill in the quotation form with what you need, your rough budget and timing. The more detail you give, the more useful the estimate."],
  ["Can I see a product before deciding?", "Yes. Each product page has a demo request form."],
  ["How long will my project take?", "It depends on the scope. We agree milestones and a timeline during planning, before development starts."],
  ["Can you work with software we already use?", "Often, yes. If your current system offers an API or data export, we can look at connecting it."],
  ["What happens after launch?", "We offer training, maintenance and technical support. The terms are agreed as part of your project."],
];

/* ---------- About (draft wording: review and approve) ---------- */
export const about = {
  overview: "AIVENSYS Software Solutions is a technology company that builds custom software, websites, mobile apps and business products for growing organisations.",
  vision: "To be a trusted technology partner that helps businesses move beyond the limits of manual and disconnected work.",
  mission: "To build dependable, easy-to-use software that solves real problems, and to support the people who use it.",
  values: [
    ["Clarity", "We explain options, costs and progress in plain language."],
    ["Responsibility", "We look after the data and deadlines entrusted to us."],
    ["Curiosity", "We keep learning and question the first answer."],
    ["Partnership", "We measure our work by whether it helps you."],
  ] as [string, string][],
  goals: ["Deliver software that people find simple to use", "Grow a product family for everyday business operations", "Build long-term client relationships"],
  culture: "We aim for a team where people share knowledge openly, own their work and treat accessibility and security as part of the job.",
  /* Fill these with your real history. Empty entries are hidden. */
  story: "",
  whyWeStarted: "",
  roadmap: [] as { when: string; what: string }[],
};

/* ---------- Genuine proof only. Sections stay hidden until you add entries. ---------- */
export const team: { name: string; role: string; group: "Director" | "Leadership" | "Team"; bio: string; photo?: string }[] = [];
export const achievements: { title: string; detail: string }[] = [];
export const testimonials: { quote: string; name: string; company: string }[] = [];
export const clientLogos: { name: string; src: string }[] = [];
export const projects: { title: string; industry: string; description: string; technologies: string[]; result?: string; review?: string; demoUrl?: string; caseStudyUrl?: string; screenshot?: string }[] = [];
export const jobs: { title: string; type: "Job" | "Internship"; location: string; experience: string; skills: string[]; salary?: string; description: string }[] = [];
export const blogCategories = ["Technology News", "AI Updates", "Software Development", "Business Automation", "Product Updates", "Industry Insights", "Tutorials", "Company Announcements"];
export const posts: { title: string; date: string; category: string; summary: string; body: string[] }[] = [];
