import Link from "next/link";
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
<a className={"contact-method"} href={"mailto:mf@usestimating.com"}><span className={"method-icon"}><svg aria-hidden={"true"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} viewBox={"0 0 24 24"}>
<rect height={"14"} rx={"2"} width={"18"} x={"3"} y={"5"}></rect>
<path d={"m3 7 9 7 9-7"}></path></svg></span><span className={"method-content"}><small>{"Email"}</small><strong>{"mf@usestimating.com"}</strong></span></a>
<a className={"contact-method"} href={"tel:+17187178306"}><span className={"method-icon"}><svg aria-hidden={"true"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} viewBox={"0 0 24 24"}>
<path d={"M21 16.5v3a2 2 0 0 1-2.2 2c-8.5-.9-15.4-7.8-16.3-16.3A2 2 0 0 1 4.5 3h3a2 2 0 0 1 2 1.6l.5 3a2 2 0 0 1-.6 1.7l-1.4 1.3a16.3 16.3 0 0 0 5.4 5.4l1.3-1.4a2 2 0 0 1 1.7-.6l3 .5a2 2 0 0 1 1.6 2Z"}></path></svg></span><span className={"method-content"}><small>{"Telephone"}</small><strong>{"+1 718-717-8306"}</strong></span></a>
<div className={"contact-method"}>
<span className={"method-icon"}><svg aria-hidden={"true"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.8"} viewBox={"0 0 24 24"}>
<path d={"M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"}></path>
<circle cx={"12"} cy={"10"} r={"2.5"}></circle></svg></span><span className={"method-content"}><small>{"Location"}</small><strong>{"73 Bismark Avenue"}</strong><span>{"Valley Stream, NY 11581, United States"}</span></span>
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
