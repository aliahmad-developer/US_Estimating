/* eslint-disable @next/next/no-img-element -- Vector schedule artwork remains SVG; raster samples use next/image. */
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import ImageLoadingPlaceholder from "@/components/ui/image-loading-placeholder";
const samples = [
  {type:"Cost estimating",label:"Itemized cost breakdown",src:"/visuals/cost-breakdown.webp",alt:"Illustrated estimating desk with measured quantities, calculator and a concrete frame",className:"sample-large"},
  {type:"Quantity takeoffs",label:"Marked-up measurements",src:"/visuals/quantity-measure.webp",alt:"Material takeoff illustration with concrete and masonry quantities, measured slab and tools",className:""},
  {type:"Construction scheduling",label:"Sequencing & milestones",src:"/visuals/schedule-timeline.svg",alt:"Illustrated construction schedule with activity bars, week markers and project milestones",className:""}
];
export default function HomeSamplesGallery(){return <div className="samples-gallery home-samples-gallery">
 {samples.map(sample=><Link href="/work-samples" prefetch={false} key={sample.type} className={`sample home-sample ${sample.className}`} data-ui-press="card">
  <span className="sample-visual home-sample-media">{sample.src.endsWith(".webp") ? <><ImageLoadingPlaceholder /><Image src={sample.src} alt={sample.alt} fill sizes="(max-width: 700px) 100vw, 50vw" quality={80} loading="lazy" draggable={false} /></> : <img src={sample.src} alt={sample.alt} loading="lazy" decoding="async" draggable={false} />}</span>
  <span className="sample-body"><span><span className="type">{sample.type}</span><strong>{sample.label}</strong></span><span aria-hidden="true" className="sample-arrow"><ArrowUpRight size={18} /></span></span>
 </Link>)}
 </div>}
