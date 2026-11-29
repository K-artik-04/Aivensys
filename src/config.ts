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
    email: "",            // e.g. "hello@yourdomain.com"
    whatsapp: "",         // digits with country code, e.g. "910000000000"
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
   * Where enquiry forms are sent (HTTPS POST, multipart/form-data).
   * Use a form service or your own API. While empty, forms say they are
   * not connected and nothing is sent.
   */
  formEndpoint: "",

  /** Google Analytics measurement ID, e.g. "G-XXXXXXX". Enables the cookie banner. */
  gaId: "",
  /** Google Search Console verification token. */
  searchConsoleToken: "",
};
