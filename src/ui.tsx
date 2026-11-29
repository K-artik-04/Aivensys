import { createContext, useContext, type ReactNode } from "react";
import logo from "./logo.json";

/* ---------- Links that work at any folder depth ---------- */
export type Route = { path: string; clean: boolean; absolute?: string };
export const RouteContext = createContext<Route>({ path: "", clean: true });

export function useHref() {
  const { path, clean, absolute } = useContext(RouteContext);
  const up = absolute ?? ("../".repeat(path ? path.split("/").length : 0) || "./");
  return (to: string) => {
    const [p, hash] = to.split("#");
    const [route, query] = p.split("?");
    const file = route.includes(".");
    const tail = !route ? (clean ? "" : "index.html") : file ? route : `${route}/${clean ? "" : "index.html"}`;
    return up + tail + (query ? `?${query}` : "") + (hash ? `#${hash}` : "");
  };
}

export function A({ to, children, ...rest }: { to: string; children: ReactNode } & Record<string, unknown>) {
  const href = useHref();
  const current = useContext(RouteContext).path;
  return (
    <a href={href(to)} aria-current={to === current ? "page" : undefined} {...rest}>
      {children}
    </a>
  );
}

/* ---------- Brand ---------- */
type Shape = { w: number; h: number; paths: string[] };
export function Vector({ shape, className, title }: { shape: Shape; className?: string; title?: string }) {
  return (
    <svg viewBox={`0 0 ${shape.w} ${shape.h}`} className={className} fill="currentColor" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false">
      <path fillRule="evenodd" d={shape.paths.join("")} />
    </svg>
  );
}

/** The logo mark as four separate facets, so they can assemble in the hero. */
export function Facets({ className }: { className?: string }) {
  return (
    <svg viewBox={`-2 -2 ${logo.mark.w + 4} ${logo.mark.h + 4}`} className={`facets ${className ?? ""}`} fill="currentColor" aria-hidden="true" focusable="false">
      {logo.mark.paths.map((d, i) => <path key={i} d={d} className={`facet facet-${i}`} />)}
    </svg>
  );
}

export function Brand({ large }: { large?: boolean }) {
  return (
    <span className="flex items-center gap-2 sm:gap-3">
      <Vector shape={logo.mark} className={large ? "h-12 w-auto" : "h-[32px] w-auto sm:h-10"} />
      <span className="flex flex-col gap-1.5">
        <Vector shape={logo.word} className={large ? "h-4 w-auto" : "h-[10px] w-auto sm:h-3.5"} />
        <Vector shape={logo.sub} className={large ? "h-[7px] w-auto self-start" : "hidden h-[6px] w-auto self-start sm:block"} />
      </span>
    </span>
  );
}

/* ---------- Layout pieces ---------- */
export function Section({ id, title, intro, children, tone }: { id?: string; title: string; intro?: ReactNode; children: ReactNode; tone?: "mist" }) {
  return (
    <section id={id} className={`py-16 sm:py-24 ${tone === "mist" ? "bg-mist" : ""}`}>
      <div className="wrap">
        <div className="mb-10 max-w-2xl sm:mb-14">
          <h2 className="h2">{title}</h2>
          {intro && <p className="lead mt-4">{intro}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

export function PageHead({ title, intro, trail, children }: { title: string; intro: string; trail?: [string, string][]; children?: ReactNode }) {
  return (
    <div className="page-head">
      <div className="wrap relative py-14 sm:py-20">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap gap-x-2 text-sm text-soft">
            <li><A to="" className="link">Home</A></li>
            {trail?.map(([label, to]) => <li key={to} className="crumb"><A to={to} className="link">{label}</A></li>)}
            <li className="crumb" aria-current="page">{title}</li>
          </ol>
        </nav>
        <h1 className="h1 max-w-3xl">{title}</h1>
        <p className="lead mt-5 max-w-2xl">{intro}</p>
        {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </div>
    </div>
  );
}

export function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="notch border border-line bg-surface p-8 sm:p-10">
      <h3 className="h3">{title}</h3>
      <div className="mt-3 max-w-xl text-soft">{children}</div>
    </div>
  );
}
