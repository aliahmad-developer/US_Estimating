/** Trade coverage carried forward from the approved 20-division directory.
 *  This is navigation data, not a project estimate or a priced scope. */
export type TradeGroupId =
  | "general"
  | "site"
  | "structure"
  | "envelope"
  | "interiors"
  | "systems";

export type TradeGroup = {
  id: TradeGroupId;
  label: string;
  short: string;
  description: string;
};
export const tradeGroups: readonly TradeGroup[] = [
  {
    id: "structure",
    label: "Structure",
    short: "Frame & foundation",
    description:
      "The core assembly of the build: foundations, structural materials and framing.",
  },
  {
    id: "envelope",
    label: "Envelope",
    short: "Exterior protection",
    description: "The outside layers that protect and finish a building.",
  },
  {
    id: "interiors",
    label: "Interiors",
    short: "Spaces & finishes",
    description: "Surfaces, fittings and the details that make rooms usable.",
  },
  {
    id: "systems",
    label: "Building systems",
    short: "MEP & equipment",
    description:
      "Services, equipment and systems required to run the building.",
  },
  {
    id: "site",
    label: "Sitework",
    short: "Ground & preparation",
    description: "Early site activities, site construction and removal works.",
  },
  {
    id: "general",
    label: "Project-wide",
    short: "Specialist scopes",
    description:
      "Overarching requirements and less-common specialist construction.",
  },
];

export type Trade = {
  slug: string;
  name: string;
  group: TradeGroupId;
  detail: string;
  keywords: string;
};
export const trades: readonly Trade[] = [
  {
    slug: "general-requirements",
    name: "General Requirements",
    group: "general",
    detail: "Sitewide requirements and general scope allowances",
    keywords: "preliminaries mobilization general conditions",
  },
  {
    slug: "site-construction",
    name: "Site Construction",
    group: "site",
    detail: "Grading, external work and site development",
    keywords: "earthwork drainage utilities sitework",
  },
  {
    slug: "concrete-construction",
    name: "Concrete Construction",
    group: "structure",
    detail: "Slabs, footings and cast-in-place concrete",
    keywords: "concrete slab foundation volume rebar",
  },
  {
    slug: "masonry",
    name: "Masonry",
    group: "structure",
    detail: "CMU, block and brick assemblies",
    keywords: "brick wall block cmu",
  },
  {
    slug: "metals",
    name: "Metals",
    group: "structure",
    detail: "Metal components and supporting assemblies",
    keywords: "fabrication rails supports",
  },
  {
    slug: "thermal-and-moisture-protection",
    name: "Thermal & Moisture Protection",
    group: "envelope",
    detail: "Roofing, waterproofing and insulation layers",
    keywords: "thermal insulation waterproofing roofing",
  },
  {
    slug: "wood-and-plastics",
    name: "Wood & Plastics",
    group: "structure",
    detail: "Framing, carpentry and composite materials",
    keywords: "lumber timber carpentry framing",
  },
  {
    slug: "doors-and-windows",
    name: "Doors & Windows",
    group: "envelope",
    detail: "Openings, frames and glazing systems",
    keywords: "glass glazing doors windows",
  },
  {
    slug: "finishes",
    name: "Finishes",
    group: "interiors",
    detail: "Walls, floors, ceilings and coatings",
    keywords: "flooring drywall paint plaster tiles",
  },
  {
    slug: "specialties",
    name: "Specialties",
    group: "interiors",
    detail: "Specialty fixtures and fit-out elements",
    keywords: "interior specialty accessories",
  },
  {
    slug: "equipment",
    name: "Equipment",
    group: "systems",
    detail: "Installed equipment and associated scope",
    keywords: "equipment installation mechanical",
  },
  {
    slug: "furnishings",
    name: "Furnishings",
    group: "interiors",
    detail: "Fixed furnishings and room fittings",
    keywords: "fixtures cabinets furnishings",
  },
  {
    slug: "special-construction",
    name: "Special Construction",
    group: "general",
    detail: "Special construction and nonstandard scopes",
    keywords: "specialist unique construction",
  },
  {
    slug: "conveying-systems",
    name: "Conveying Systems",
    group: "systems",
    detail: "Elevators, lifts and conveyance systems",
    keywords: "lift elevator escalator",
  },
  {
    slug: "mechanical",
    name: "Mechanical",
    group: "systems",
    detail: "HVAC, piping and mechanical services",
    keywords: "hvac plumbing piping ventilation",
  },
  {
    slug: "electrical",
    name: "Electrical",
    group: "systems",
    detail: "Power, lighting and electrical distribution",
    keywords: "wiring fixtures switchgear conduit lighting",
  },
  {
    slug: "restoration",
    name: "Restoration",
    group: "envelope",
    detail: "Repair, renewal and restoration activities",
    keywords: "repair historic restoration renovation",
  },
  {
    slug: "steel",
    name: "Steel",
    group: "structure",
    detail: "Structural steel and related fabrication",
    keywords: "steel beams columns connections",
  },
  {
    slug: "facade",
    name: "Façade",
    group: "envelope",
    detail: "External cladding and façade systems",
    keywords: "curtainwall rainscreen cladding exterior",
  },
  {
    slug: "demolition",
    name: "Demolition",
    group: "site",
    detail: "Selective removal and demolition scope",
    keywords: "remove dismantle demolition",
  },
];

export const tradeHref = (trade: Trade) => `/trades/${trade.slug}/`;
