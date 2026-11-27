import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "@/features/inquiries/components/contact-form";
export default function ContactContent(){
return <>
<main id={"top"}>
<section aria-labelledby={"page-title"} className={"inner-hero"}>
<div className={"container"}>
<nav className={"design-breadcrumb"} aria-label={"Breadcrumb"}>
<Link href={"/"} prefetch={false}>{"Home"}</Link><span aria-hidden={"true"}>{"/"}</span><span aria-current={"page"}>{"Contact"}</span>
</nav>
<div className={"eyebrow"}>{"GENERAL ENQUIRIES"}</div>
<h1 id={"page-title"}>{"Contact US Estimating."}</h1>
<p>{"\n            Questions about our services or an existing enquiry? Contact us\n            directly or send a message below.\n          "}</p>
</div>
</section>
<section className={"contact-main"}>
<div className={"container inner-layout"}>
<aside className={"inner-side"}>
<div className={"eyebrow"}>{"Direct contact"}</div>
<h2>{"Reach us directly."}</h2>
<p>{"\n              Email or call the team, or use the short message form alongside.\n            "}</p>
<div className={"contact-methods"}>
<a className={"contact-method"} data-ui-press="card" href={"mailto:mf@usestimating.com"}><span className={"method-icon"}><Mail size={20} strokeWidth={1.8} aria-hidden="true" /></span><span className={"method-content"}><small>{"Email"}</small><strong>{"mf@usestimating.com"}</strong></span></a>
<a className={"contact-method"} data-ui-press="card" href={"tel:+17187178306"}><span className={"method-icon"}><Phone size={20} strokeWidth={1.8} aria-hidden="true" /></span><span className={"method-content"}><small>{"Telephone"}</small><strong>{"+1 718-717-8306"}</strong></span></a>
<div className={"contact-method"}>
<span className={"method-icon"}><MapPin size={20} strokeWidth={1.8} aria-hidden="true" /></span><span className={"method-content"}><small>{"Location"}</small><strong>{"73 Bismark Avenue"}</strong><span>{"Valley Stream, NY 11581, United States"}</span></span>
</div>
</div>
<p className={"support-note"}>{"\n              Already have project drawings? Use the\n              "}<Link href={"/request-quote"} prefetch={false}>{"Request a Quote"}</Link>{" page instead,\n              so the team can review your scope and prepare a custom proposal.\n              You can also email\n              "}<a href={"mailto:usestimating@gmail.com"}>{"usestimating@gmail.com"}</a>{".\n            "}</p>
</aside>
<div className={"form-panel"}>
<div className={"form-badge"}>{"General enquiry"}</div>
<h2>{"Send a message"}</h2>
<p className={"form-intro"}>{"\n              For general questions or project follow-ups. Use Request a Quote\n              when you have plans to review.\n            "}</p>
<ContactForm />
</div>
</div>
</section>
</main>
</>;
}
