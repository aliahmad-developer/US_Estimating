import "./page-layout.css";
import type { Metadata } from "next";
import PageShell from "@/components/layout/page-shell";
import ContactContent from "@/features/inquiries/contact-content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact US Estimating",
  description:
    "Get in touch with US Estimating for general enquiries, questions about construction estimating services, or follow-ups on an existing enquiry.",
  path: "/contact",
});

/** Mount the existing Contact page without duplicating its header or footer. */
export default function ContactPage() {
  return (
    <PageShell
      className="route-contact"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Contact", path: "/contact" },
      ]}
    >
      <ContactContent />
    </PageShell>
  );
}
