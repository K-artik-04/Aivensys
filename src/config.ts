/**
 * Company settings. Fill these in with GENUINE details, then run `npm run build`.
 * Anything left empty is hidden on the website, so nothing fake is ever shown.
 */
export const config = {
  name: "AIVENSYS Software Solutions",
  shortName: "AIVENSYS",
  tagline: "Innovate beyond limits",

  /** Your live domain, without a trailing slash. Used by sitemap.xml and robots.txt. */
  siteUrl: "https://www.example.com",
  /** "/" for a domain root. Only the 404 page needs this. */
  basePath: "/",

  contact: {
    address: "",
    phone: "",            // e.g. "+91 00000 00000"
    email: "kartiksingh54331@gmail.com",
    whatsapp: "919997281767",
    mapsQuery: "",        // address or place name for the Google Map
  },

  social: {
    linkedin: "",
    instagram: "",
    facebook: "",
    x: "",
    youtube: "",
    github: "",
  },

  /**
   * Optional external endpoint for forms other than contact, quote and consultation.
   * Those forms use the Vercel API at /api/submissions by default.
   */
  formEndpoint: "",

  /** Google Analytics measurement ID, e.g. "G-XXXXXXX". Enables the cookie banner. */
  gaId: "",
  /** Google Search Console verification token. */
  searchConsoleToken: "",
};
