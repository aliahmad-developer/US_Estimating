/**
 * PORTFOLIO CONTENT — REPLACE BEFORE PUBLICATION
 *
 * These entries are DESIGN PLACEHOLDERS, not US Estimating project history.
 * The photographs are generated concept imagery, and the project values and
 * service contributions are illustrative. The public page is deliberately
 * styled as a finished portfolio; editorial approval and verified client
 * records are REQUIRED before this route is published as factual case studies.
 *
 * projectValueMillions is TOTAL CONSTRUCTION VALUE, not US Estimating's fee.
 */
export type PortfolioRecord = {
  id: string;
  sector: string;
  kind: string;
  title: string;
  visual: string;
  visualAlt: string;
  projectValueMillions: number;
  headline: string;
  narrative: string;
  contribution: string;
  disciplines: readonly string[];
  sizeLabel: string;
  scopeHeadline: string;
  completed: boolean;
  verified: boolean;
};

export const portfolioRecords: readonly PortfolioRecord[] = [
  {
    id: 'commercial',
    sector: 'Commercial',
    kind: 'Office development',
    title: 'The Landmark Office Campus',
    visual: '/visuals/portfolio-commercial-wide.webp',
    visualAlt: 'Architectural visualization of a contemporary completed glass-and-stone commercial office building',
    projectValueMillions: 42.8,
    headline: 'Space for bigger ideas.',
    narrative: 'An ambitious commercial environment where clarity across structural, exterior and interior scopes helps every project decision move forward.',
    contribution: 'Detailed cost estimating, coordinated quantity takeoffs and bid-stage scope review.',
    disciplines: ['Cost estimating', 'Quantity takeoff', 'Bid support'],
    sizeLabel: 'Multi-storey commercial',
    scopeHeadline: 'Structure, facade and interior assemblies',
    completed: true,
    verified: false,
  },
  {
    id: 'residential',
    sector: 'Residential',
    kind: 'Multi-family housing',
    title: 'The Westhaven Residences',
    visual: '/visuals/portfolio-demo-residential.webp',
    visualAlt: 'Architectural visualization of a completed row of contemporary townhouses with landscaped gardens',
    projectValueMillions: 18.6,
    headline: 'Built around belonging.',
    narrative: 'A considered residential development bringing together practical material planning, measured finishes and coordinated trade quantities.',
    contribution: 'Residential cost breakdowns, architectural takeoffs and material quantity reviews.',
    disciplines: ['Residential estimating', 'Material takeoff', 'Scope planning'],
    sizeLabel: 'Multi-unit residential',
    scopeHeadline: 'Building envelope, framing and finishes',
    completed: true,
    verified: false,
  },
  {
    id: 'industrial',
    sector: 'Industrial',
    kind: 'Logistics facility',
    title: 'The Meridian Distribution Hub',
    visual: '/visuals/portfolio-demo-industrial.webp',
    visualAlt: 'Architectural visualization of a completed distribution warehouse with loading bays and paved service yard',
    projectValueMillions: 68.4,
    headline: 'Scale, without guesswork.',
    narrative: 'A large-scale facility where the numbers behind concrete, steel, sitework and building systems carry real weight.',
    contribution: 'Multi-trade quantity analysis, comprehensive construction estimates and package-level bid review.',
    disciplines: ['Multi-trade estimating', 'Civil takeoff', 'Bid packages'],
    sizeLabel: 'Large-scale industrial',
    scopeHeadline: 'Sitework, shell and building systems',
    completed: true,
    verified: false,
  },
];
