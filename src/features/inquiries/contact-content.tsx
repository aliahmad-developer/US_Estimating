import Link from "next/link";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import ContactForm from "@/features/inquiries/components/contact-form";

export default function ContactContent() {
  return (
    <main id="top">
      <section aria-labelledby="page-title" className="inner-hero">
        <div className="container">
          <nav className="design-breadcrumb" aria-label="Breadcrumb">
            <Link href="/" prefetch={false}>Home</Link><span aria-hidden="true">/</span><span aria-current="page">Contact</span>
          </nav>
          <div className="eyebrow">GENERAL ENQUIRIES</div>
          <h1 id="page-title">Contact US Estimating.</h1>
          <p>Questions about our services or an existing enquiry? Contact us directly or send a message below.</p>
        </div>
      </section>
      <section className="contact-main">
        <div className="container inner-layout">
          <div className="inner-side contact-direct">
            <div className="eyebrow">Direct contact</div>
            <h2>Reach us directly.</h2>
            <p>Email or call the team, or use the message form.</p>
            <div className="contact-methods">
              <a className="contact-method" data-ui-press="card" href="mailto:mf@usestimating.com">
                <span className="method-icon"><Mail size={20} strokeWidth={1.8} aria-hidden="true" /></span>
                <span className="method-content"><small>Email</small><strong>mf@usestimating.com</strong></span>
              </a>
              <a className="contact-method" data-ui-press="card" href="tel:+17187178306">
                <span className="method-icon"><Phone size={20} strokeWidth={1.8} aria-hidden="true" /></span>
                <span className="method-content"><small>Telephone</small><strong>+1 718-717-8306</strong></span>
              </a>
            </div>
          </div>
          <div className="form-panel">
            <div className="form-badge">General enquiry</div>
            <h2>Send a message</h2>
            <p className="form-intro">For general questions or project follow-ups. Use Request a Quote when you have plans to review.</p>
            <ContactForm />
          </div>
          <aside className="contact-support" aria-label="Office and project enquiries">
            <div className="contact-method">
              <span className="method-icon"><MapPin size={20} strokeWidth={1.8} aria-hidden="true" /></span>
              <span className="method-content"><small>Location</small><strong>73 Bismark Avenue</strong><span>Valley Stream, NY 11581, United States</span></span>
            </div>
            <p className="support-note">Already have project drawings? Use the <Link href="/request-quote" prefetch={false}>Request a Quote <Send size={14} strokeWidth={1.8} aria-hidden="true" className="inline-block align-[-2px]" /></Link> page instead, so the team can review your scope and prepare a custom proposal. You can also email <a href="mailto:usestimating@gmail.com">usestimating@gmail.com</a>.</p>
          </aside>
        </div>
      </section>
    </main>
  );
}
