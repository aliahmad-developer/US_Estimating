import type { ServiceDefinition } from "@/features/services/service-definitions";

function ArtworkGraphic({ kind }: { kind: ServiceDefinition["artwork"]["kind"] }) {
  switch (kind) {
    case "cost":
      return (
        <>
          <line x1="22" y1="55" x2="340" y2="55" className="svg-baseline" />
          <g className="chart-bars">
            <rect x="38" y="175" width="43" height="80" />
            <rect x="109" y="128" width="43" height="127" />
            <rect x="180" y="91" width="43" height="164" />
            <rect x="251" y="148" width="43" height="107" />
          </g>
          <path d="M37 167L130 115L201 76L271 134" className="svg-accent" />
          <g className="svg-micro">
            <text x="37" y="276">BASE</text>
            <text x="108" y="276">MATERIAL</text>
            <text x="182" y="276">LABOR</text>
            <text x="252" y="276">TOTAL</text>
          </g>
        </>
      );
    case "quantity":
      return (
        <>
          <path
            d="M42 55H275V242H42Z M42 126H188V242 M188 126H275 M188 55V126"
            className="svg-plan"
          />
          <path
            d="M42 267H275M42 259V275 M275 259V275 M17 55V242 M9 55H25 M9 242H25"
            className="svg-measure"
          />
          <text x="150" y="286" className="svg-label">32′ - 08″</text>
          <text
            x="22"
            y="194"
            className="svg-label"
            transform="rotate(-90 22 194)"
          >
            24′ - 06″
          </text>
          <circle cx="188" cy="126" r="8" className="svg-ring" />
          <path d="M45 125L188 125" className="svg-accent" />
        </>
      );
    case "schedule":
      return (
        <>
          <g className="svg-gantt">
            <rect x="34" y="65" width="240" height="14" />
            <rect x="68" y="101" width="185" height="14" />
            <rect x="119" y="137" width="168" height="14" />
            <rect x="163" y="173" width="136" height="14" />
            <rect x="225" y="209" width="80" height="14" />
          </g>
          <path
            d="M34 50V239 M89 50V239 M144 50V239 M199 50V239 M254 50V239 M309 50V239"
            className="svg-gridline"
          />
          <path d="M245 36V241" className="svg-accent" />
          <g className="svg-micro">
            <text x="32" y="268">WK 01</text>
            <text x="123" y="268">WK 03</text>
            <text x="230" y="268">WK 06</text>
          </g>
        </>
      );
    case "planning":
      return (
        <>
          <g className="svg-plan">
            <path d="M60 85H133V137H60Z M213 85H287V137H213Z M138 210H213V262H138Z" />
          </g>
          <path
            d="M133 111H213 M250 137V172H177V210 M96 137V172H177V210"
            className="svg-accent"
          />
          <g className="svg-dots">
            <circle cx="96" cy="111" r="7" />
            <circle cx="250" cy="111" r="7" />
            <circle cx="176" cy="237" r="7" />
          </g>
          <g className="svg-micro">
            <text x="71" y="71">SCOPE</text>
            <text x="221" y="71">RESOURCES</text>
            <text x="150" y="282">EXECUTION</text>
          </g>
        </>
      );
  }
}

export default function ServiceArtwork({
  artwork,
}: {
  artwork: ServiceDefinition["artwork"];
}) {
  return (
    <div
      className="architecture-art service-art"
      aria-label={artwork.ariaLabel}
      role="img"
    >
      <div className="art-label">{artwork.label}</div>
      <svg className="service-diagram" viewBox="0 0 360 305" aria-hidden="true">
        <ArtworkGraphic kind={artwork.kind} />
      </svg>
      <div className="visual-base">{artwork.baseline}</div>
      <div className="art-sketch-note">{artwork.note}</div>
    </div>
  );
}
