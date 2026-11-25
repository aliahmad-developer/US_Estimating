export type ServiceArtworkKind = "cost" | "planning" | "quantity" | "schedule";

export type ServiceDefinition = {
  slug: string;
  title: string;
  shortTitle: string;
  metaDescription: string;
  heading: { lead: string; emphasis: string };
  heroDescription: string;
  overview: string;
  outputs: readonly string[];
  steps: readonly { title: string; description: string }[];
  related: readonly { label: string; href: string }[];
  artwork: {
    kind: ServiceArtworkKind;
    ariaLabel: string;
    label: string;
    baseline: string;
    note: string;
  };
  showcase: {
    action: string;
    purpose: string;
    description: string;
    image: string;
    alt: string;
  };
};

export const serviceDefinitions = [
  {
    slug: "construction-cost-estimating",
    title: "Construction Cost Estimating",
    shortTitle: "Cost Estimating",
    metaDescription:
      "Construction cost estimating support for preliminary budgets, contractor bids, and project cost planning.",
    heading: { lead: "Know the cost ", emphasis: "before the commitment." },
    heroDescription:
      "A structured view of expected construction costs based on project drawings, specifications and the level of design detail available.",
    overview:
      "From early project budgets to more detailed contractor bid estimates, this discipline organizes scope, quantities and pricing assumptions into a document the project team can review and use. The detail is matched to the stage of the project.",
    outputs: [
      "Conceptual and preliminary estimates",
      "Detailed bid and contractor estimates",
      "Budget and cost-control benchmarks",
    ],
    steps: [
      {
        title: "Review the documents",
        description:
          "Identify the drawing set, specification coverage and estimating assumptions.",
      },
      {
        title: "Measure the scope",
        description:
          "Organize the components and quantities relevant to the requested estimate.",
      },
      {
        title: "Build the cost picture",
        description:
          "Structure quantities and pricing categories in a usable estimate format.",
      },
      {
        title: "Clarify the output",
        description:
          "Document scope qualifications and deliverables for review.",
      },
    ],
    related: [
      { label: "Concrete", href: "/trades" },
      { label: "Mechanical", href: "/trades" },
      { label: "Electrical", href: "/trades" },
    ],
    artwork: {
      kind: "cost",
      ariaLabel: "Illustrative Construction Cost Estimating document diagram",
      label: "COST BREAKDOWN / DIAGRAM",
      baseline: "DIVISION / QUANTITY / COST",
      note: "COST MODEL / ILLUSTRATIVE ONLY",
    },
    showcase: {
      action: "Explore cost estimating",
      purpose: "Understand expected construction costs",
      description:
        "From early budgets to contractor bid estimates, turn drawing quantities and pricing assumptions into a practical cost picture.",
      image: "/visuals/service-construction-cost-estimating-hero.webp",
      alt: "Construction cost estimate on a clipboard beside a calculator, safety helmet, and structural blueprint",
    },
  },
  {
    slug: "quantity-takeoff",
    title: "Quantity & Material Takeoffs",
    shortTitle: "Quantity Takeoffs",
    metaDescription:
      "Measured material quantities and trade-by-trade takeoffs from construction drawings and specifications.",
    heading: { lead: "Every quantity ", emphasis: "has a place." },
    heroDescription:
      "Measured items, quantities and material lists organized by the actual construction scope.",
    overview:
      "We work from the available plans and specifications to identify countable items and measurable assemblies. The resulting takeoff is organized so construction teams can price, procure or compare trade-specific scopes more efficiently.",
    outputs: [
      "Trade-by-trade measured quantities",
      "Material lists and scope breakdowns",
      "Marked-up drawings when included in the agreed scope",
    ],
    steps: [
      {
        title: "Identify trade coverage",
        description:
          "Confirm which construction divisions and assemblies belong in the takeoff.",
      },
      {
        title: "Read the drawings",
        description: "Review dimensions, schedules and written specifications.",
      },
      {
        title: "Measure consistently",
        description:
          "Organize quantities using relevant measurement units and scope labels.",
      },
      {
        title: "Present the worksheet",
        description:
          "Provide a usable summary with clear references and qualifications.",
      },
    ],
    related: [
      { label: "Masonry", href: "/trades" },
      { label: "Steel", href: "/trades" },
      { label: "Thermal & Moisture", href: "/trades" },
    ],
    artwork: {
      kind: "quantity",
      ariaLabel: "Illustrative Quantity & Material Takeoffs document diagram",
      label: "QUANTITY REGISTER / DIAGRAM",
      baseline: "ASSEMBLIES / UNITS / MEASUREMENT",
      note: "MEASURED PLAN / ILLUSTRATIVE ONLY",
    },
    showcase: {
      action: "Explore quantity takeoffs",
      purpose: "Measure materials and assemblies",
      description:
        "Measure items from project drawings and organize trade quantities so teams can price and procure with greater clarity.",
      image: "/visuals/service-quantity-takeoff-hero.webp",
      alt: "Measured architectural floor plan with dimension lines, measuring tape, and drafting tools",
    },
  },
  {
    slug: "construction-scheduling",
    title: "Construction Scheduling",
    shortTitle: "Construction Scheduling",
    metaDescription:
      "Construction sequencing, dependencies, activity schedules, and project milestone planning support.",
    heading: { lead: "Turn activities ", emphasis: "into a clear sequence." },
    heroDescription:
      "Activity schedules that help construction teams visualize sequence, duration, dependencies and the milestones that affect delivery.",
    overview:
      "Construction scheduling translates a proposed scope into a practical timeline. Depending on project requirements, it can include activity sequencing, critical-path considerations, dependencies and schedule-review support.",
    outputs: [
      "Construction activity schedules",
      "Milestone and dependency planning",
      "Critical-path and schedule-review support",
    ],
    steps: [
      {
        title: "Define the activities",
        description: "Break the described work into manageable stages.",
      },
      {
        title: "Set dependencies",
        description:
          "Identify work that must happen before other activities can begin.",
      },
      {
        title: "Review the timeline",
        description:
          "Organize durations, milestones and sequencing assumptions.",
      },
      {
        title: "Prepare the schedule",
        description:
          "Present the agreed schedule structure for project review.",
      },
    ],
    related: [
      { label: "Planning", href: "/services/construction-planning" },
      {
        label: "Cost Estimating",
        href: "/services/construction-cost-estimating",
      },
    ],
    artwork: {
      kind: "schedule",
      ariaLabel: "Illustrative Construction Scheduling document diagram",
      label: "PROJECT SEQUENCE / DIAGRAM",
      baseline: "ACTIVITY / SEQUENCE / MILESTONE",
      note: "SEQUENCING MAP / ILLUSTRATIVE ONLY",
    },
    showcase: {
      action: "Explore construction scheduling",
      purpose: "Make sequence and milestones visible",
      description:
        "Organize project activities into a readable timeline that shows duration, dependencies, and delivery milestones.",
      image: "/visuals/service-construction-scheduling-hero.webp",
      alt: "Construction site and blueprint with a clipboard displaying a four-phase project schedule",
    },
  },
  {
    slug: "construction-planning",
    title: "Construction Planning",
    shortTitle: "Project Planning",
    metaDescription:
      "Scope, resources, sequencing, and construction execution planning support for project teams.",
    heading: { lead: "A considered plan ", emphasis: "for what comes next." },
    heroDescription:
      "Planning support that connects scope, time, resources and cost considerations before and during project preparation.",
    overview:
      "Construction planning examines the approach to delivery: how a project may be organized, which resources are likely to matter and what assumptions affect its schedule and budget. The final planning scope depends on the project and available information.",
    outputs: [
      "Concept and execution planning support",
      "Schedule and budget coordination",
      "Project options and resource considerations",
    ],
    steps: [
      {
        title: "Clarify the objective",
        description:
          "Understand project scope, constraints and available information.",
      },
      {
        title: "Map the dependencies",
        description:
          "Identify relationships between activities and resources.",
      },
      {
        title: "Review the options",
        description: "Consider reasonable approaches and their tradeoffs.",
      },
      {
        title: "Document the plan",
        description:
          "Provide usable planning notes and agreed outputs for the team.",
      },
    ],
    related: [
      { label: "Scheduling", href: "/services/construction-scheduling" },
      {
        label: "Cost Estimating",
        href: "/services/construction-cost-estimating",
      },
    ],
    artwork: {
      kind: "planning",
      ariaLabel: "Illustrative Construction Planning document diagram",
      label: "PROJECT FRAMEWORK / DIAGRAM",
      baseline: "PLANNING / OPTIONS / DECISIONS",
      note: "EXECUTION STUDY / ILLUSTRATIVE ONLY",
    },
    showcase: {
      action: "Explore construction planning",
      purpose: "Plan before execution",
      description:
        "Connect scope, sequencing, resources, and cost considerations to evaluate approaches before construction moves forward.",
      image: "/visuals/service-construction-planning-hero.webp",
      alt: "Architectural site plan with an isometric building model and one orange highlighted construction zone",
    },
  },
] as const satisfies readonly ServiceDefinition[];

export type ServiceSlug = (typeof serviceDefinitions)[number]["slug"];

export function getServiceDefinition(
  slug: string,
): (typeof serviceDefinitions)[number] | undefined {
  return serviceDefinitions.find((service) => service.slug === slug);
}
