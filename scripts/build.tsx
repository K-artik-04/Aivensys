/**
 * Builds the static website into dist/.
 *   npm run build            clean URLs, for a web host
 *   npm run build -- --files links end in index.html, so pages open without a server
 */
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import * as esbuild from "esbuild";
import { renderToStaticMarkup } from "react-dom/server";
import { compile } from "tailwindcss";
import { config } from "../src/config";
import { Shell } from "../src/layout";
import { notFound, pages, type Page } from "../src/pages";
import { RouteContext, useHref } from "../src/ui";

const require = createRequire(import.meta.url);
const out = "dist";
const clean = !process.argv.includes("--files");
rmSync(out, { recursive: true, force: true });
cpSync("static", out, { recursive: true });

const boot = `(function(d){d.classList.add("js");try{var t=localStorage.getItem("theme"),s=localStorage.getItem("text"),m=localStorage.getItem("motion");if(m?m==="on":!matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("motion");if(t)d.dataset.theme=t;if(s)d.dataset.text=s}catch(e){if(!matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("motion")}})(document.documentElement)`;

function Document({ page }: { page: Page }) {
  const href = useHref();
  const title = page.path ? `${page.title} | ${config.shortName}` : page.title;
  const url = `${config.siteUrl}/${page.path ? page.path + "/" : ""}`;
  const org = { "@context": "https://schema.org", "@type": "Organization", name: config.name, slogan: config.tagline, url: config.siteUrl, logo: `${config.siteUrl}/assets/aivensys-logo.jpg` };
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <meta name="description" content={page.description} />
        {page.path === "404" ? <meta name="robots" content="noindex" /> : <link rel="canonical" href={url} />}
        <meta property="og:title" content={title} />
        <meta property="og:description" content={page.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        {config.searchConsoleToken && <meta name="google-site-verification" content={config.searchConsoleToken} />}
        <link rel="icon" href={href("assets/favicon.png")} type="image/png" />
        <link rel="apple-touch-icon" href={href("assets/favicon.png")} />
        <meta property="og:image" content={`${config.siteUrl}/assets/aivensys-logo.jpg`} />
        <link rel="preload" href={href("assets/montserrat.woff")} as="font" type="font/woff" crossOrigin="anonymous" />
        <link rel="stylesheet" href={href("assets/site.css")} />
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        {!page.path && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />}
        <script src={href("assets/site.js")} defer />
      </head>
      <body><Shell>{page.body}</Shell></body>
    </html>
  );
}

const render = (page: Page, file: string, absolute?: string) => {
  const html = "<!doctype html>" + renderToStaticMarkup(
    <RouteContext.Provider value={{ path: page.path, clean, absolute }}><Document page={page} /></RouteContext.Provider>,
  );
  mkdirSync(dirname(join(out, file)), { recursive: true });
  writeFileSync(join(out, file), html);
};
for (const page of pages) render(page, join(page.path, "index.html"));
render(notFound, "404.html", config.basePath);

/* Styles: Tailwind generates only the classes that appear in the source. */
const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);
const candidates = new Set(walk("src").filter((f) => /\.tsx?$/.test(f)).flatMap((f) => readFileSync(f, "utf8").split(/[\s"'`{}<>;=]+/)));
const compiler = await compile(readFileSync("src/styles.css", "utf8"), {
  base: resolve("src"),
  loadStylesheet: async (id: string, base: string) => {
    const path = id === "tailwindcss" ? require.resolve("tailwindcss/index.css") : resolve(base, id);
    return { path, base: dirname(path), content: readFileSync(path, "utf8") };
  },
});
const css = await esbuild.transform(compiler.build([...candidates]), { loader: "css", minify: true });
writeFileSync(join(out, "assets/site.css"), css.code);
await esbuild.build({ entryPoints: ["src/client.ts"], bundle: true, minify: true, target: "es2020", outfile: join(out, "assets/site.js") });

writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter((p) => p.path !== "login").map((p) => `  <url><loc>${config.siteUrl}/${p.path ? p.path + "/" : ""}</loc></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${config.siteUrl}/sitemap.xml\n`);
console.log(`Built ${pages.length + 1} pages into ${out}/`);
