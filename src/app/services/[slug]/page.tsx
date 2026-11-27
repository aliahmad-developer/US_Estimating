import "./page-layout.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import PageShell from "@/components/layout/page-shell";
import ServiceDetail from "@/features/services/components/service-detail";
import {
  getServiceDefinition,
  serviceDefinitions,
} from "@/features/services/service-definitions";
import { pageMetadata } from "@/lib/seo";
import { canonicalUrl } from "@/lib/seo-policy";
import "@/features/services/service-detail.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return serviceDefinitions.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceDefinition(slug);
  if (!service) return { robots: { index: false, follow: false } };

  return pageMetadata({
    title: service.title,
    description: service.metaDescription,
    path: `/services/${service.slug}`,
  });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = getServiceDefinition(slug);
  if (!service) notFound();

  const serviceUrl = canonicalUrl(`/services/${service.slug}`);
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${serviceUrl}#service`,
    name: service.title,
    serviceType: service.title,
    description: service.metaDescription,
    url: serviceUrl,
    provider: { "@id": "https://usestimating.com/#business" },
  };

  return (
    <PageShell className={`route-service-${service.slug} route-service-detail`} breadcrumbs={[{ name: "Home", path: "/" }, { name: "Services", path: "/services" }, { name: service.title, path: `/services/${service.slug}` }]}>
      <ServiceDetail service={service} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema).replace(/</g, "\\u003c") }}
      />
    </PageShell>
  );
}
