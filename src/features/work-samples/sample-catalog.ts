export type SampleSheet = { id: string; label: string; sourceRows: number };
export type Sample = {
  id: string;
  category: string;
  title: string;
  description: string;
  projectId: string;
  scope: string;
  scopeFromSource: boolean;
  hasSummary: boolean;
  sheets: SampleSheet[];
};
export type CellStyle = {
  color: string;
  background?: string;
  runs?: { text: string; color: string }[];
};
export type PreviewSheet = SampleSheet & {
  columns: string[];
  rows: {
    number: number;
    cells: string[];
    styles?: Record<string, CellStyle>;
  }[];
  header: boolean;
};
export type WorkbookPreview = {
  id: string;
  sheets: PreviewSheet[];
  summary?: PreviewSheet;
};
export const samples: Sample[] = [
  {
    id: "large-project-a",
    category: "Full Projects",
    title: "Large Project Estimate",
    description:
      "Itemized sitework and demolition costs from a 338,700 SF project estimate.",
    sheets: [
      {
        id: "sheet-1",
        label: "Estimate breakdown",
        sourceRows: 10604,
      },
    ],
    projectId: "WS-001",
    scope: "Everything",
    scopeFromSource: true,
    hasSummary: true,
  },
  {
    id: "commercial",
    category: "Full Projects",
    title: "Commercial Estimate",
    description:
      "Concrete, masonry and structural steel quantities, including waste allowances.",
    sheets: [
      {
        id: "sheet-1",
        label: "Estimate",
        sourceRows: 181,
      },
    ],
    projectId: "WS-002",
    scope: "Commercial building — multi-trade takeoff",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "residential",
    category: "Full Projects",
    title: "Residential Estimate",
    description:
      "Foundation and wood framing quantities, including waste allowances.",
    sheets: [
      {
        id: "sheet-1",
        label: "Estimate",
        sourceRows: 152,
      },
    ],
    projectId: "WS-003",
    scope: "Residential building — multi-trade takeoff",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "large-project-b",
    category: "Full Projects",
    title: "Multi-Floor Estimate",
    description:
      "Itemized demolition and sitework costs from a 69,121 SF multi-floor project estimate.",
    sheets: [
      {
        id: "sheet-1",
        label: "Estimate breakdown",
        sourceRows: 4388,
      },
    ],
    projectId: "WS-004",
    scope: "Everything",
    scopeFromSource: true,
    hasSummary: true,
  },
  {
    id: "split-costs",
    category: "Full Projects",
    title: "Cost Breakdown",
    description:
      "Separate material, labor and equipment rates alongside measured quantities.",
    sheets: [
      {
        id: "sheet-1",
        label: "Estimate breakdown",
        sourceRows: 2619,
      },
    ],
    projectId: "WS-005",
    scope: "Everything",
    scopeFromSource: true,
    hasSummary: true,
  },
  {
    id: "detailed-estimate",
    category: "Full Projects",
    title: "Phased Estimate",
    description:
      "Phase-based line items with separate material and labor costs.",
    sheets: [
      {
        id: "sheet-1",
        label: "Estimate Template",
        sourceRows: 627,
      },
    ],
    projectId: "WS-006",
    scope: "Phase-based construction estimate",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "concrete-footings",
    category: "Structure",
    title: "Concrete Footings",
    description:
      "Foundation footings, concrete volumes and reinforcement quantities.",
    sheets: [
      {
        id: "sheet-1",
        label: "Concrete & reinforcement",
        sourceRows: 330,
      },
    ],
    projectId: "WS-007",
    scope: "Concrete & Reinforcement",
    scopeFromSource: true,
    hasSummary: true,
  },
  {
    id: "concrete-mat",
    category: "Structure",
    title: "Mat Foundations",
    description:
      "Concrete and reinforcement quantities for basement mat foundations and elevator pits.",
    sheets: [
      {
        id: "sheet-1",
        label: "Concrete & reinforcement",
        sourceRows: 695,
      },
    ],
    projectId: "WS-008",
    scope: "Concrete & Reinforcement",
    scopeFromSource: true,
    hasSummary: true,
  },
  {
    id: "masonry",
    category: "Structure",
    title: "Masonry Estimate",
    description: "Concrete masonry unit walls by floor and wall type.",
    sheets: [
      {
        id: "sheet-1",
        label: "Masonry Estimate",
        sourceRows: 53,
      },
    ],
    projectId: "WS-009",
    scope: "Masonry walls and related quantities",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "steel",
    category: "Structure",
    title: "Structural Steel",
    description:
      "Member lengths, weight per foot, counts and total steel weight.",
    sheets: [
      {
        id: "sheet-1",
        label: "Structural Calculations",
        sourceRows: 374,
      },
    ],
    projectId: "WS-010",
    scope: "Structural steel weight calculations",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "framing",
    category: "Structure",
    title: "Framing Takeoff",
    description: "Metal connectors, wood columns and framing quantities.",
    sheets: [
      {
        id: "sheet-1",
        label: "Framing Work Sheet",
        sourceRows: 195,
      },
    ],
    projectId: "WS-011",
    scope: "Wood framing and metal connectors",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "framing-hardware",
    category: "Structure",
    title: "Framing Hardware",
    description: "Anchor bolts, washers and structural framing connections.",
    sheets: [
      {
        id: "sheet-1",
        label: "Framing Hardware Takeoff",
        sourceRows: 334,
      },
    ],
    projectId: "WS-012",
    scope: "Hardware",
    scopeFromSource: true,
    hasSummary: true,
  },
  {
    id: "lumber",
    category: "Structure",
    title: "Lumber Takeoff",
    description:
      "Wood framing quantities and metal connectors organized by level.",
    sheets: [
      {
        id: "sheet-1",
        label: "Lumber Quantities",
        sourceRows: 230,
      },
    ],
    projectId: "WS-013",
    scope: "Lumber and framing connectors",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "roofing",
    category: "Exterior & Roofing",
    title: "Roofing & Framing",
    description:
      "Roof framing and roofing quantities from the original estimate.",
    sheets: [
      {
        id: "sheet-1",
        label: "Roofing & Framing",
        sourceRows: 190,
      },
    ],
    projectId: "WS-014",
    scope: "Framing and Roofing",
    scopeFromSource: true,
    hasSummary: true,
  },
  {
    id: "exterior",
    category: "Exterior & Roofing",
    title: "Exterior Finishes",
    description: "Exterior wall panels, timber posts, siding and trim.",
    sheets: [
      {
        id: "sheet-1",
        label: "Exterior Scope Estimate",
        sourceRows: 42,
      },
    ],
    projectId: "WS-015",
    scope: "Exterior siding, trim and posts",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "carpentry-a",
    category: "Interiors & Finishes",
    title: "Carpentry By Floor",
    description:
      "Door and frame installation quantities organized by building level.",
    sheets: [
      {
        id: "sheet-1",
        label: "Segment 3 — carpentry",
        sourceRows: 3082,
      },
    ],
    projectId: "WS-016",
    scope: "Carpentry",
    scopeFromSource: true,
    hasSummary: true,
  },
  {
    id: "carpentry-b",
    category: "Interiors & Finishes",
    title: "Doors & Frames",
    description:
      "Carpentry, door and frame installation quantities with itemized cost columns.",
    sheets: [
      {
        id: "sheet-1",
        label: "Estimate breakdown",
        sourceRows: 412,
      },
    ],
    projectId: "WS-017",
    scope: "Carpentry",
    scopeFromSource: true,
    hasSummary: true,
  },
  {
    id: "bathroom",
    category: "Interiors & Finishes",
    title: "Bathroom Renovation",
    description:
      "Demolition, electrical and renovation scope in a single worksheet.",
    sheets: [
      {
        id: "sheet-1",
        label: "Bathrooms Estimate",
        sourceRows: 152,
      },
    ],
    projectId: "WS-018",
    scope: "Bathroom renovation",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "drywall",
    category: "Interiors & Finishes",
    title: "Drywall Takeoff",
    description: "Wall-type measurements and floor-by-floor calculations.",
    sheets: [
      {
        id: "sheet-1",
        label: "Calculations",
        sourceRows: 512,
      },
    ],
    projectId: "WS-019",
    scope: "Drywall and finish quantities",
    scopeFromSource: false,
    hasSummary: false,
  },
  {
    id: "drywall-framing-paint",
    category: "Interiors & Finishes",
    title: "Drywall, Framing & Paint",
    description:
      "Combined drywall, metal and wood framing, openings and paint scope.",
    sheets: [
      {
        id: "sheet-1",
        label: "Drywall-Framing-Paint Estimate",
        sourceRows: 202,
      },
    ],
    projectId: "WS-020",
    scope: "Drywall, Framing and Paint",
    scopeFromSource: true,
    hasSummary: true,
  },
  {
    id: "finishes",
    category: "Interiors & Finishes",
    title: "Interior Finishes",
    description: "Wall panels, gypsum board and other finish quantities.",
    sheets: [
      {
        id: "sheet-1",
        label: "Finishes Scope Estimate",
        sourceRows: 85,
      },
    ],
    projectId: "WS-021",
    scope: "Interior finishes",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "painting",
    category: "Interiors & Finishes",
    title: "Painting Estimate",
    description:
      "Pavement markings and specified interior wall paint quantities.",
    sheets: [
      {
        id: "sheet-1",
        label: "Paint Estimate",
        sourceRows: 70,
      },
    ],
    projectId: "WS-022",
    scope: "Painting and pavement markings",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "wall-covering",
    category: "Interiors & Finishes",
    title: "Paint & Wall Coverings",
    description: "Wall and ceiling finishes organized by building level.",
    sheets: [
      {
        id: "sheet-1",
        label: "Paint & Wall Covering",
        sourceRows: 78,
      },
    ],
    projectId: "WS-023",
    scope: "Paint and wall coverings",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "electrical",
    category: "MEP Systems",
    title: "Electrical Fixtures",
    description: "Electrical scope by level, wiring devices and fixtures.",
    sheets: [
      {
        id: "sheet-1",
        label: "Electric Scope Estimate",
        sourceRows: 188,
      },
    ],
    projectId: "WS-024",
    scope: "Electrical devices and fixtures",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "electrical-site",
    category: "MEP Systems",
    title: "Electrical Distribution",
    description: "Site conduit, metering, panels and electrical distribution.",
    sheets: [
      {
        id: "sheet-1",
        label: "Electric Scope Estimate",
        sourceRows: 83,
      },
    ],
    projectId: "WS-025",
    scope: "Electrical service and distribution",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "hvac",
    category: "MEP Systems",
    title: "HVAC Takeoff",
    description: "Ductwork, insulation, fittings, dampers and equipment.",
    sheets: [
      {
        id: "sheet-1",
        label: "HVAC Quantities Takeoff",
        sourceRows: 596,
      },
    ],
    projectId: "WS-026",
    scope: "HVAC equipment and ductwork",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "plumbing",
    category: "MEP Systems",
    title: "Plumbing Takeoff",
    description:
      "Water, waste and vent piping with quantities organized by area.",
    sheets: [
      {
        id: "sheet-1",
        label: "Plumbing Quantities",
        sourceRows: 984,
      },
    ],
    projectId: "WS-027",
    scope: "Plumbing piping and fittings",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "earthwork",
    category: "Sitework",
    title: "Earthwork Takeoff",
    description: "Cut, fill and excavation support quantities.",
    sheets: [
      {
        id: "sheet-1",
        label: "Earth Work Quantities Takeoff",
        sourceRows: 56,
      },
    ],
    projectId: "WS-028",
    scope: "Earthwork and excavation",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "grading",
    category: "Sitework",
    title: "Grading Calculations",
    description: "Cut and fill calculations for a representative grading zone.",
    sheets: [
      {
        id: "sheet-1",
        label: "5C",
        sourceRows: 34,
      },
    ],
    projectId: "WS-029",
    scope: "Cut and fill calculations",
    scopeFromSource: false,
    hasSummary: true,
  },
  {
    id: "sitework",
    category: "Sitework",
    title: "Sitework & Paving",
    description: "Sidewalks, asphalt paving, curbs and site improvements.",
    sheets: [
      {
        id: "sheet-1",
        label: "Sitework Estimate",
        sourceRows: 45,
      },
    ],
    projectId: "WS-030",
    scope: "Sitework and paving",
    scopeFromSource: false,
    hasSummary: true,
  },
];

export function filterSamples(category: string, query: string): Sample[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return samples.filter((sample) => {
    const text =
      `${sample.title} ${sample.projectId} ${sample.scope} ${sample.description} ${sample.category} ${sample.sheets.map((sheet) => sheet.label).join(" ")}`.toLowerCase();
    return (
      (category === "All samples" || sample.category === category) &&
      terms.every((term) => text.includes(term))
    );
  });
}
