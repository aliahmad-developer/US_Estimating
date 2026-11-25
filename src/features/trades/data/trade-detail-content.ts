/**
 * Editorial content for the 20 trade detail routes.
 * Generic examples of measurable construction scope, NOT contractual commitments.
 * Final inclusions, documentation and deliverables depend on project review.
 * Keep directory names, grouping and route slugs in src/data/trades.ts.
 */
export type ScopeItem = { title: string; description: string };
export type TradeDetailContent = {
  introduction: string;
  highlights: readonly string[];
  scopeItems: readonly ScopeItem[];
  scopeNote: string;
  reviewInputs: readonly string[];
  typicalOutputs: readonly string[];
  relatedSlugs: readonly string[];
  imageAlt: string;
};

export const tradeDetails = {
  'general-requirements': {
    introduction: 'General requirements cover the project-wide work that supports construction across several trades. Reviewing these items alongside the bid documents helps identify allowances and obligations that do not belong to a single building assembly.',
    highlights: ['Mobilization', 'Temporary works', 'Site requirements'],
    scopeItems: [
      { title: 'Mobilization & setup', description: 'Project startup, access arrangements and site establishment items where specified.' },
      { title: 'Temporary facilities', description: 'Temporary utilities, barriers, protection and facilities that support the work.' },
      { title: 'Project-wide allowances', description: 'Defined common costs, administrative requirements and shared site resources.' },
      { title: 'Closeout provisions', description: 'Specified testing, documentation, cleaning and turnover requirements.' },
    ],
    scopeNote: 'The applicable general conditions and bid instructions determine what should be quantified or allowed.',
    reviewInputs: ['General conditions and bid documents', 'Site and logistics plans', 'Specifications, addenda and scope notes'],
    typicalOutputs: ['Organized project-wide scope schedule', 'Identified allowance and quantity items', 'Assumptions and drawing or specification references'],
    relatedSlugs: ['site-construction', 'demolition', 'special-construction'],
    imageAlt: 'Construction plans, hard hat, measuring tape and site-safety equipment laid out for project coordination',
  },
  'site-construction': {
    introduction: 'Site construction work establishes the ground and external infrastructure around a building. Measurements can draw on civil plans, grading information and site details to organize the work before and around the main structure.',
    highlights: ['Earthwork', 'Drainage', 'External works'],
    scopeItems: [
      { title: 'Clearing & earthwork', description: 'Site preparation, excavation, cut-and-fill and related earthwork quantities.' },
      { title: 'Grading & subbase', description: 'Finished grades, aggregate layers and prepared surfaces where identified.' },
      { title: 'Drainage & utilities', description: 'Site piping, structures and related trenches shown on the civil drawings.' },
      { title: 'Paving & site features', description: 'Pavement areas, curbs, walks and selected external construction elements.' },
    ],
    scopeNote: 'Earthwork calculations depend on the available survey, existing-grade and proposed-grade information.',
    reviewInputs: ['Civil drawings and site plans', 'Topographic and grading information', 'Sitework specifications and details'],
    typicalOutputs: ['Earthwork and sitework quantity schedules', 'Areas, lengths and volumes by work item', 'Referenced takeoff assumptions'],
    relatedSlugs: ['concrete-construction', 'demolition', 'general-requirements'],
    imageAlt: 'Excavator and surveying instrument beside a prepared construction trench and drainage pipe',
  },
  'concrete-construction': {
    introduction: 'From foundations and slabs to reinforcement and formwork, concrete takeoffs turn structural drawings into organized, measurable construction scope.',
    highlights: ['Foundations', 'Slabs', 'Reinforcement'],
    scopeItems: [
      { title: 'Foundations & footings', description: 'Continuous and isolated footings, foundation elements and associated material quantities.' },
      { title: 'Slabs & flatwork', description: 'Slab areas, thicknesses and concrete volumes for applicable floor and exterior work.' },
      { title: 'Walls & columns', description: 'Cast-in-place structural elements, dimensions, openings and concrete quantities.' },
      { title: 'Reinforcement & formwork', description: 'Rebar and forming allowances where information is available and these items are within scope.' },
    ],
    scopeNote: 'Concrete measurements depend on the drawings, reinforcement schedules and agreed detail level.',
    reviewInputs: ['Structural and architectural drawings', 'Project specifications and schedules', 'Addenda, revisions and agreed scope notes'],
    typicalOutputs: ['Itemized concrete quantities by element', 'Organized measurement worksheets', 'Drawing references and markup when agreed'],
    relatedSlugs: ['masonry', 'steel', 'site-construction'],
    imageAlt: 'Technical cutaway of a reinforced concrete foundation showing steel reinforcement, edge formwork and layered aggregates',
  },
  'masonry': {
    introduction: 'Masonry scope brings blockwork, brickwork and associated wall elements into a measurable material schedule. Openings, reinforcement and details can change quantities significantly across a project.',
    highlights: ['CMU', 'Brickwork', 'Wall details'],
    scopeItems: [
      { title: 'Concrete masonry units', description: 'CMU wall areas, thicknesses and block quantities by type or location.' },
      { title: 'Brick & veneer', description: 'Facing brick, masonry veneer and wall-area calculations.' },
      { title: 'Mortar & accessories', description: 'Mortar, ties, anchors and related accessories where specified.' },
      { title: 'Lintels & reinforcement', description: 'Grouted cells, reinforcing items and opening-related features when documented.' },
    ],
    scopeNote: 'Wall types, bonding patterns and opening deductions are confirmed against the supplied documents.',
    reviewInputs: ['Architectural plans and elevations', 'Wall sections and masonry schedules', 'Specifications and structural details'],
    typicalOutputs: ['Masonry area and unit counts', 'Accessory and reinforcement schedules', 'Wall-type and drawing references'],
    relatedSlugs: ['concrete-construction', 'facade', 'thermal-and-moisture-protection'],
    imageAlt: 'Cutaway brick and concrete-block wall assembly with visible wall ties and mortar joints',
  },
  'metals': {
    introduction: 'Miscellaneous metals include fabricated components that support access, protection and architectural functions. Detailed counts, lengths and assembly types help distinguish these items from the structural steel frame.',
    highlights: ['Stairs', 'Railings', 'Fabricated supports'],
    scopeItems: [
      { title: 'Metal stairs & ladders', description: 'Stair assemblies, treads, landings and fixed ladders indicated in the plans.' },
      { title: 'Handrails & guards', description: 'Railings, guards and their posts, sections and mounting conditions.' },
      { title: 'Frames & embeds', description: 'Miscellaneous metal frames, plates, embeds and anchors where defined.' },
      { title: 'Architectural metalwork', description: 'Gratings, covers and other fabricated metal assemblies within the stated scope.' },
    ],
    scopeNote: 'Fabrication details and specifications determine how assemblies and associated connections are counted.',
    reviewInputs: ['Architectural and structural details', 'Metal fabrication schedules', 'Specifications and referenced drawings'],
    typicalOutputs: ['Counts and lengths by metal assembly', 'Itemized fabrication scope', 'Connection and material assumptions'],
    relatedSlugs: ['steel', 'doors-and-windows', 'specialties'],
    imageAlt: 'Architectural metal staircase and guardrail with connection and baseplate details',
  },
  'thermal-and-moisture-protection': {
    introduction: 'Thermal and moisture protection combines layers that insulate, seal and protect buildings. Measuring these systems requires attention to areas, transitions, edges and penetrations rather than just the primary surface.',
    highlights: ['Roofing', 'Waterproofing', 'Insulation'],
    scopeItems: [
      { title: 'Roofing assemblies', description: 'Roof surface areas, membrane layers, insulation and applicable roof accessories.' },
      { title: 'Below-grade protection', description: 'Waterproofing, dampproofing and associated protection layers.' },
      { title: 'Thermal insulation', description: 'Wall, roof and selected floor insulation areas by material and thickness.' },
      { title: 'Flashings & sealants', description: 'Edge conditions, joint sealants, flashings and penetrations when detailed.' },
    ],
    scopeNote: 'Assembly types, overlaps and manufacturer requirements affect takeoff assumptions.',
    reviewInputs: ['Roof plans and envelope details', 'Building sections and schedules', 'Waterproofing and insulation specifications'],
    typicalOutputs: ['Area takeoffs by protection system', 'Edge, flashing and sealant quantities', 'Assembly-specific scope notes'],
    relatedSlugs: ['facade', 'doors-and-windows', 'restoration'],
    imageAlt: 'Exploded building-envelope assembly showing insulation, membranes, roofing and waterproofing layers',
  },
  'wood-and-plastics': {
    introduction: 'Wood and plastics scope spans framing, carpentry and selected composite materials. Drawing-based takeoffs can organize members, panels and accessories by assembly rather than treating every piece as an isolated item.',
    highlights: ['Framing', 'Sheathing', 'Carpentry'],
    scopeItems: [
      { title: 'Wood framing', description: 'Studs, joists, rafters, headers and related framing members.' },
      { title: 'Sheathing & panels', description: 'Wall, roof and floor panel areas with openings and waste assumptions as agreed.' },
      { title: 'Blocking & supports', description: 'Backing, blocking and associated carpentry details where indicated.' },
      { title: 'Trim & composite elements', description: 'Specified finish carpentry and plastic or composite building components.' },
    ],
    scopeNote: 'Member spacing, dimensions and assemblies must be grounded in the drawings and schedules.',
    reviewInputs: ['Framing plans and structural schedules', 'Architectural details and sections', 'Lumber and composite product specifications'],
    typicalOutputs: ['Material counts and lengths by member type', 'Sheathing and panel areas', 'Framing assembly summaries'],
    relatedSlugs: ['steel', 'finishes', 'doors-and-windows'],
    imageAlt: 'Timber-framed building corner showing studs, joists, headers and wood sheathing',
  },
  'doors-and-windows': {
    introduction: 'Doors and windows are counted through opening schedules and coordinated with wall construction. Dimensions, material types, glazing and hardware can all affect the extent of the takeoff.',
    highlights: ['Openings', 'Frames', 'Glazing'],
    scopeItems: [
      { title: 'Doors & frames', description: 'Door sets, leaf sizes, frame types and opening counts by schedule.' },
      { title: 'Windows & glazing', description: 'Window units, glazing systems and related dimensional measurements.' },
      { title: 'Hardware & accessories', description: 'Scheduled hardware sets, seals, thresholds and related accessories.' },
      { title: 'Special opening systems', description: 'Storefront and selected specialized opening assemblies where included.' },
    ],
    scopeNote: 'Counts and product distinctions follow opening tags and approved schedules.',
    reviewInputs: ['Door and window schedules', 'Architectural plans and elevations', 'Opening details and performance specifications'],
    typicalOutputs: ['Opening counts by type and size', 'Frame, glazing and hardware schedules', 'Location and drawing references'],
    relatedSlugs: ['facade', 'metals', 'thermal-and-moisture-protection'],
    imageAlt: 'Building facade cutaway featuring window glazing units and framed door opening',
  },
  'finishes': {
    introduction: 'Finish takeoffs translate room schedules, plans and elevations into areas and quantities for the visible interior surfaces. Material transitions and room conditions are important to a reliable summary.',
    highlights: ['Wall finishes', 'Flooring', 'Ceilings'],
    scopeItems: [
      { title: 'Wall finishes', description: 'Drywall, plaster, tile, coatings and wall-surface areas by finish type.' },
      { title: 'Flooring systems', description: 'Floor coverings, base, trims and transitions identified in the schedule.' },
      { title: 'Ceilings', description: 'Suspended ceilings, plasterboard and related surface measurements.' },
      { title: 'Painting & coatings', description: 'Painted surfaces and coating applications by substrate where specified.' },
    ],
    scopeNote: 'Room finish schedules and surface conditions establish what is included in each measurement.',
    reviewInputs: ['Room finish schedules and floor plans', 'Interior elevations and reflected ceiling plans', 'Finish specifications and details'],
    typicalOutputs: ['Room-by-room finish areas', 'Material and accessory quantity schedules', 'Finish-type assumptions and references'],
    relatedSlugs: ['furnishings', 'specialties', 'wood-and-plastics'],
    imageAlt: 'Interior room cutaway showing drywall layers, metal studs, ceiling and floor finishes',
  },
  'specialties': {
    introduction: 'Specialties are specific fixtures and accessories that finish functional spaces. Organized counts can cover multiple small elements that are easy to miss when reviewing the wider architectural drawings.',
    highlights: ['Accessories', 'Partitions', 'Fixtures'],
    scopeItems: [
      { title: 'Toilet accessories', description: 'Dispensers, mirrors, grab bars and related scheduled washroom items.' },
      { title: 'Partitions & compartments', description: 'Cubicle partitions, screens and privacy elements by type.' },
      { title: 'Building accessories', description: 'Protective wall features, signage supports and other specialty fixtures.' },
      { title: 'Miscellaneous fittings', description: 'Specified specialty products outside the main finish and equipment trades.' },
    ],
    scopeNote: 'Specialty items are measured where identifiable in schedules, plans or specifications.',
    reviewInputs: ['Specialty fixture schedules', 'Architectural plans and elevations', 'Product and installation specifications'],
    typicalOutputs: ['Fixture and accessory counts', 'Quantities by type and location', 'Schedule and drawing cross-references'],
    relatedSlugs: ['finishes', 'furnishings', 'metals'],
    imageAlt: 'Commercial washroom fixtures and accessibility accessories installed against tiled walls',
  },
  'equipment': {
    introduction: 'Installed equipment often comes with dedicated mounting, clearance and connection requirements. Its takeoff may include the equipment units and specifically documented installation scope.',
    highlights: ['Installed units', 'Mounting', 'Accessories'],
    scopeItems: [
      { title: 'Scheduled equipment', description: 'Counts and types of permanently installed equipment shown in schedules.' },
      { title: 'Mounts & supports', description: 'Plinths, brackets and support components where indicated.' },
      { title: 'Associated accessories', description: 'Ancillary fixtures or equipment-specific components within the defined work.' },
      { title: 'Installation coordination', description: 'Noted locations, dimensions and interfaces with surrounding construction.' },
    ],
    scopeNote: 'Equipment procurement and installation responsibilities depend on the project documents.',
    reviewInputs: ['Equipment and installation schedules', 'Architectural and equipment plans', 'Equipment details and specifications'],
    typicalOutputs: ['Equipment counts by scheduled type', 'Associated installation-item schedule', 'Location and scope references'],
    relatedSlugs: ['mechanical', 'electrical', 'special-construction'],
    imageAlt: 'Industrial building equipment cabinets and associated installation connections',
  },
  'furnishings': {
    introduction: 'Fixed furnishings and built-in millwork add useful space and finish detail. Cabinet layouts, elevations and material specifications help organize quantities beyond a simple count of rooms.',
    highlights: ['Cabinetry', 'Millwork', 'Counters'],
    scopeItems: [
      { title: 'Casework & cabinets', description: 'Upper and lower cabinets, casework runs and storage units.' },
      { title: 'Countertops', description: 'Counter runs, surface areas, edge treatments and splashbacks as specified.' },
      { title: 'Built-in fittings', description: 'Fixed shelving, benches and related architectural furnishings.' },
      { title: 'Millwork accessories', description: 'Drawers, hardware and installation components shown in schedules.' },
    ],
    scopeNote: 'Shop-drawing information and materials can affect the takeoff detail available at different stages.',
    reviewInputs: ['Interior plans and millwork elevations', 'Cabinet and finish schedules', 'Material and hardware specifications'],
    typicalOutputs: ['Casework counts and linear measurements', 'Countertop and millwork quantities', 'Type, finish and location breakdowns'],
    relatedSlugs: ['finishes', 'wood-and-plastics', 'specialties'],
    imageAlt: 'Built-in cabinet and millwork assembly showing drawers, hardware, shelves and countertop construction',
  },
  'special-construction': {
    introduction: 'Special construction covers nonstandard building systems and specialized assemblies. Because designs vary widely, the measurable scope is determined by the selected system and available engineering documents.',
    highlights: ['Specialty structures', 'Custom assemblies', 'System interfaces'],
    scopeItems: [
      { title: 'Specialty structural systems', description: 'Prefabricated or custom structural assemblies defined by project documents.' },
      { title: 'Enclosures & canopies', description: 'Special-purpose covers, enclosures and supporting elements as applicable.' },
      { title: 'Dedicated components', description: 'Unique panels, membranes, anchors and connection systems when detailed.' },
      { title: 'Integration allowances', description: 'Interfaces with foundations, adjacent structures and other trade scopes.' },
    ],
    scopeNote: 'Project-specific drawings and manufacturer details are essential; no generic assembly list applies to every scheme.',
    reviewInputs: ['Specialist design and engineering drawings', 'Manufacturer systems and details', 'Scope narratives and bid specifications'],
    typicalOutputs: ['System-specific component schedules', 'Measured quantities by assembly', 'Explicit assumptions and scope boundaries'],
    relatedSlugs: ['steel', 'metals', 'facade'],
    imageAlt: 'Specialized engineered building enclosure with distinct structural supports and connection details',
  },
  'conveying-systems': {
    introduction: 'Conveying systems provide movement between levels or across a facility. Counts and installation interfaces can be organized from equipment schedules and shaft or access drawings.',
    highlights: ['Elevators', 'Lifts', 'Hoistways'],
    scopeItems: [
      { title: 'Elevators', description: 'Passenger or service elevator units, identified by type and location.' },
      { title: 'Lifts & access systems', description: 'Platform lifts and other specified conveying equipment.' },
      { title: 'Hoistway elements', description: 'Shaft openings, guide equipment and scheduled associated components.' },
      { title: 'Landing interfaces', description: 'Landing doors, access features and equipment-related installation provisions.' },
    ],
    scopeNote: 'Equipment supplier responsibilities and project specifications determine itemization boundaries.',
    reviewInputs: ['Elevator and lift schedules', 'Shaft plans, sections and details', 'Conveying system specifications'],
    typicalOutputs: ['Unit counts by conveying system', 'Associated equipment and opening schedules', 'Installation and trade-interface scope notes'],
    relatedSlugs: ['electrical', 'steel', 'equipment'],
    imageAlt: 'Elevator installation showing doors, shaft and mechanical conveying equipment',
  },
  'mechanical': {
    introduction: 'Mechanical scope brings air movement, piping and selected building services together. Measurements follow equipment schedules and system routes to help organize the items required for each installation.',
    highlights: ['HVAC', 'Pipework', 'Ventilation'],
    scopeItems: [
      { title: 'HVAC equipment', description: 'Scheduled air-handling, heating, cooling and ventilation equipment.' },
      { title: 'Ductwork & fittings', description: 'Duct lengths, sections, branches and specified accessories.' },
      { title: 'Piping systems', description: 'Mechanical or plumbing piping runs, sizes, fittings and fixtures in scope.' },
      { title: 'Supports & insulation', description: 'Associated hangers, piping or duct insulation and equipment supports where specified.' },
    ],
    scopeNote: 'System design, equipment selections and coordinated MEP documents govern the quantities.',
    reviewInputs: ['Mechanical and plumbing plans', 'System schematics and equipment schedules', 'Specifications, details and revisions'],
    typicalOutputs: ['System-based equipment and fixture counts', 'Piping and ductwork quantity schedules', 'Ancillary-item assumptions and references'],
    relatedSlugs: ['electrical', 'equipment', 'thermal-and-moisture-protection'],
    imageAlt: 'Mechanical equipment installation with HVAC ductwork, pumps, piping and supports',
  },
  'electrical': {
    introduction: 'Electrical takeoffs follow power and lighting distribution across a building. Panels, routes and devices are organized by schedule, circuit information and the drawings available for pricing.',
    highlights: ['Power', 'Lighting', 'Raceways'],
    scopeItems: [
      { title: 'Power distribution', description: 'Switchboards, panels, transformers and scheduled electrical equipment.' },
      { title: 'Lighting systems', description: 'Luminaire counts, switches, controls and lighting accessories.' },
      { title: 'Devices & outlets', description: 'Receptacles, connections and electrical devices by type or location.' },
      { title: 'Conduits & cable', description: 'Raceway runs, cable quantities, trays and fittings where documented.' },
    ],
    scopeNote: 'Routing conventions, circuiting and system specifications affect the level of takeoff detail.',
    reviewInputs: ['Electrical and lighting plans', 'Single-line diagrams and panel schedules', 'Device schedules and specifications'],
    typicalOutputs: ['Counts by fixture and device type', 'Equipment and raceway schedules', 'Assumptions, drawings and system references'],
    relatedSlugs: ['mechanical', 'equipment', 'conveying-systems'],
    imageAlt: 'Electrical distribution installation with panelboard, breakers and organized conduits',
  },
  'restoration': {
    introduction: 'Restoration work combines selective removal with careful repair and renewal of existing construction. Existing-condition information is especially important because the scope can vary across similar-looking areas.',
    highlights: ['Repair', 'Renewal', 'Existing work'],
    scopeItems: [
      { title: 'Surface restoration', description: 'Repair and renewal areas for existing finishes, masonry or cladding.' },
      { title: 'Localized replacement', description: 'Counts and areas for damaged components scheduled for replacement.' },
      { title: 'Preparation & protection', description: 'Cleaning, protection and preparation measures described in the scope.' },
      { title: 'Specialized repair details', description: 'Patchwork, joint treatment and unique repairs where documented.' },
    ],
    scopeNote: 'Condition surveys, defined extents and contingencies are especially relevant to renovation work.',
    reviewInputs: ['Existing-condition surveys and photos', 'Demolition and renovation drawings', 'Repair details, specifications and addenda'],
    typicalOutputs: ['Restoration areas and item counts', 'Repair scope separated by condition or location', 'Assumptions about concealed or provisional work'],
    relatedSlugs: ['demolition', 'facade', 'masonry'],
    imageAlt: 'Existing masonry surface undergoing carefully detailed restoration and repair work',
  },
  'steel': {
    introduction: 'Structural steel takeoffs organize the building frame into members and connections. Member schedules and structural details determine how beams, columns and associated fabrication items are counted.',
    highlights: ['Beams', 'Columns', 'Connections'],
    scopeItems: [
      { title: 'Beams & girders', description: 'Structural member counts, lengths and section sizes by frame location.' },
      { title: 'Columns & bracing', description: 'Vertical members, bracing and structural framing assemblies.' },
      { title: 'Connections', description: 'Plates, bolts and related connection components when detailed.' },
      { title: 'Decking & accessories', description: 'Specified metal decking and frame-related accessories within the agreed scope.' },
    ],
    scopeNote: 'Fabrication weights and connection allowances depend on the drawings and level of design development.',
    reviewInputs: ['Structural framing plans and elevations', 'Steel schedules and connection details', 'Fabrication-related specifications'],
    typicalOutputs: ['Member counts and lengths by section', 'Structural steel weight summaries where feasible', 'Connection and accessory scope schedules'],
    relatedSlugs: ['metals', 'concrete-construction', 'special-construction'],
    imageAlt: 'Structural steel beam-to-column connection with bolts, plates and exposed steel sections',
  },
  'facade': {
    introduction: 'Façade takeoffs consider the exterior systems that make up a building face. Assembly areas, panel modules, openings and edge conditions inform the extent of cladding and glazing work.',
    highlights: ['Cladding', 'Curtain wall', 'Rainscreens'],
    scopeItems: [
      { title: 'Cladding panels', description: 'Exterior panel areas, sizes and modules by material or elevation.' },
      { title: 'Curtain wall', description: 'Glazed façade areas, framing and associated elements where scheduled.' },
      { title: 'Rainscreen assemblies', description: 'Rainscreen surfaces, support systems and applicable cavity details.' },
      { title: 'Edges & interfaces', description: 'Trims, flashings, reveals and transition conditions where defined.' },
    ],
    scopeNote: 'System detailing, fabrication modules and attachment designs determine final measuring conventions.',
    reviewInputs: ['Exterior elevations and wall sections', 'Façade and glazing schedules', 'Envelope specifications and attachment details'],
    typicalOutputs: ['Cladding and glazing area schedules', 'Panel or module counts', 'Accessories, edge conditions and drawing references'],
    relatedSlugs: ['doors-and-windows', 'thermal-and-moisture-protection', 'metals'],
    imageAlt: 'Architectural facade assembly with glazing, exterior cladding panels and mounting brackets',
  },
  'demolition': {
    introduction: 'Demolition takeoffs define the work to remove before new construction or renovation can proceed. Drawings and existing-condition information help distinguish selective removals from broader structural operations.',
    highlights: ['Selective removal', 'Structures', 'Site clearance'],
    scopeItems: [
      { title: 'Selective interior removal', description: 'Partitions, finishes, fixtures and equipment marked for removal.' },
      { title: 'Structural demolition', description: 'Defined structural elements and associated demolition scope.' },
      { title: 'Site clearance', description: 'External removals, pavements and site features identified for demolition.' },
      { title: 'Handling & protection', description: 'Documented protection, temporary support and disposal provisions.' },
    ],
    scopeNote: 'Existing conditions and the specified limits of demolition must be reviewed before quantities are finalized.',
    reviewInputs: ['Demolition drawings and plans', 'Existing-condition surveys and photographs', 'Renovation specifications and removal schedules'],
    typicalOutputs: ['Item counts, lengths and removal areas', 'Quantities grouped by demolition phase or zone', 'Scope-limit notes and existing-condition assumptions'],
    relatedSlugs: ['site-construction', 'restoration', 'general-requirements'],
    imageAlt: 'Construction excavator removing existing reinforced concrete with rubble and exposed reinforcing steel',
  },
} satisfies Record<string, TradeDetailContent>;

export function getTradeDetailContent(slug: string): TradeDetailContent | undefined {
  return Object.prototype.hasOwnProperty.call(tradeDetails, slug)
    ? tradeDetails[slug as keyof typeof tradeDetails]
    : undefined;
}
