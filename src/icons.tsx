/** One icon and one logo colour for each service, product, industry, reason and step. */
import type { IconType } from "react-icons";
import * as L from "react-icons/lu";
import { slug } from "./content";

export const tones = ["blue", "cyan", "violet", "magenta", "orange"] as const;
export const tone = (i: number) => `tone-${tones[((i % tones.length) + tones.length) % tones.length]}`;

const map: Record<string, IconType> = {
  /* services */
  "custom-software-development": L.LuCodeXml, "web-application-development": L.LuAppWindow, "api-development-and-integration": L.LuPlug,
  "e-commerce-development": L.LuShoppingCart, "website-development": L.LuGlobe, "android-app-development": L.LuSmartphone,
  "ios-app-development": L.LuTabletSmartphone, "ui-ux-designing": L.LuPenTool, "ai-and-machine-learning": L.LuBrainCircuit,
  "data-analytics": L.LuChartLine, "business-intelligence": L.LuChartPie, "erp-development": L.LuBoxes, "crm-development": L.LuHandshake,
  "hrms-solutions": L.LuIdCard, "digital-transformation": L.LuRefreshCw, "cloud-solutions": L.LuCloud,
  "software-maintenance": L.LuWrench, "technical-support": L.LuHeadset,
  /* products */
  restrosoft: L.LuUtensils, newbric: L.LuBuilding2, solansuite: L.LuScissors, medidesk: L.LuStethoscope, "hr-portal": L.LuUsers,
  /* industries */
  "restaurant-and-hospitality": L.LuUtensils, "healthcare-and-hospitals": L.LuHeartPulse, "real-estate": L.LuKeyRound,
  "housing-societies": L.LuBuilding2, "education-and-coaching": L.LuGraduationCap, "salon-and-spa": L.LuScissors,
  "retail-and-e-commerce": L.LuStore, manufacturing: L.LuFactory, "corporate-and-enterprises": L.LuBriefcase, "small-and-medium-businesses": L.LuRocket,
  /* reasons */
  "experienced-development-team": L.LuUsers, "customized-solutions": L.LuSlidersHorizontal, "modern-technologies": L.LuCpu,
  "affordable-pricing": L.LuWallet, "on-time-delivery": L.LuClock, "data-security": L.LuShieldCheck, "dedicated-support": L.LuHeadset,
  "scalable-solutions": L.LuTrendingUp, "long-term-partnership": L.LuHandshake,
  /* process */
  "requirement-analysis": L.LuSearch, planning: L.LuMap, "ui-ux-design": L.LuPenTool, development: L.LuCodeXml, testing: L.LuFlaskConical,
  deployment: L.LuRocket, training: L.LuGraduationCap, "maintenance-and-support": L.LuLifeBuoy,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const Glyph = map[slug(name)] ?? L.LuSparkles;
  return <Glyph className={className} aria-hidden="true" focusable="false" />;
}

/** Icon on a gradient tile in the current tone. */
export function Badge({ name, large }: { name: string; large?: boolean }) {
  return <span className={`badge ${large ? "badge-lg" : ""}`}><Icon name={name} /></span>;
}
