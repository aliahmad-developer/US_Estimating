/**
 * Short, visitor-facing takeoff scope examples for the Trades directory.
 * These are illustrative coverage labels, not priced scope promises.
 * Keep the canonical trade names, groups, routes and descriptions in data/trades.ts.
 */
export const tradeScopeSummary: Readonly<Record<string, string>> = {
  'general-requirements': 'Mobilization · Temporary facilities · Site logistics · Closeout',
  'site-construction': 'Grading · Excavation · Drainage · Site utilities',
  'concrete-construction': 'Slabs · Footings · Reinforcement · Formwork',
  masonry: 'CMU walls · Brickwork · Mortar · Wall reinforcement',
  metals: 'Stairs · Railings · Ladders · Miscellaneous supports',
  'thermal-and-moisture-protection': 'Roofing · Waterproofing · Insulation · Flashing',
  'wood-and-plastics': 'Stud framing · Sheathing · Carpentry · Composites',
  'doors-and-windows': 'Doors · Frames · Hardware · Glazing',
  finishes: 'Drywall · Paint · Tile · Flooring',
  specialties: 'Partitions · Toilet accessories · Signage · Fixtures',
  equipment: 'Installed equipment · Bases · Supports · Connections',
  furnishings: 'Cabinetry · Millwork · Countertops · Hardware',
  'special-construction': 'Fabric structures · Specialized assemblies · Custom supports',
  'conveying-systems': 'Elevators · Lifts · Hoistways · Equipment',
  mechanical: 'HVAC ductwork · Piping · Plumbing · Equipment',
  electrical: 'Conduit · Panels · Wiring · Lighting',
  restoration: 'Façade repair · Masonry restoration · Surface renewal',
  steel: 'Beams · Columns · Decking · Connections',
  facade: 'Curtain walls · Rainscreens · Cladding · Anchors',
  demolition: 'Selective removal · Concrete break-out · Debris handling',
};

export function getTradeScopeSummary(slug: string, fallback: string): string {
  return tradeScopeSummary[slug] ?? fallback;
}
