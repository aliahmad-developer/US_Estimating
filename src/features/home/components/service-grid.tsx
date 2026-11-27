import Link from "next/link";
import { Calculator, Ruler, CalendarDays, ClipboardList, ArrowUpRight } from "lucide-react";
const services = [
 { title:"Cost Estimating", href:"/services/construction-cost-estimating", description:"Detailed cost breakdowns for project bids, budgets, and construction decisions.", Icon:Calculator, code:"01" },
 { title:"Quantity & Material Takeoffs", href:"/services/quantity-takeoff", description:"Measured material quantities organized by drawing, trade, and construction scope.", Icon:Ruler, code:"02" },
 { title:"Construction Scheduling", href:"/services/construction-scheduling", description:"Activity sequencing, project milestones, and clear timeline documentation.", Icon:CalendarDays, code:"03" },
 { title:"Project Planning", href:"/services/construction-planning", description:"Practical scope, resource, and execution planning for upcoming construction work.", Icon:ClipboardList, code:"04" },
];
export default function HomeServiceGrid(){return <div className="home-service-grid">
 {services.map(({ title, href, description, Icon, code }) => <Link key={href} href={href} prefetch={false} className="home-service-card group" data-ui-press="card">
  <div className="flex items-center justify-between gap-5"><span className="home-service-id">{code} / SERVICE</span><span className="home-service-icon"><Icon size={25} strokeWidth={1.65} aria-hidden="true" /></span></div>
  <div className="mt-7"><h3 className="home-service-title">{title}</h3><p className="home-service-description">{description}</p></div>
  <span className="home-service-link">Explore service <ArrowUpRight size={17} strokeWidth={1.7} aria-hidden="true" /></span>
 </Link>)}
 </div>}
