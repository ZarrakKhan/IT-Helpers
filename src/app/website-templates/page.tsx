import type { Metadata } from "next";
import { PageHero } from "@/components/common/PageHero";
import { CTASection } from "@/components/home/CTASection";
import { WebsiteTemplates } from "@/components/templates/WebsiteTemplates";
import { COMPANY, WEBSITE_TEMPLATES } from "@/lib/constants";
import { generateBreadcrumbSchema } from "@/lib/seo";

const description =
  "Preview sample websites designed and built by IT Helpers for a restaurant, café, hairdresser and car mechanic — and get one like it for your business.";

export const metadata: Metadata = {
  title: "Website Templates",
  description,
  alternates: { canonical: "/website-templates" },
  openGraph: {
    title: `Website Templates | ${COMPANY.name}`,
    description,
    url: "/website-templates",
  },
};

const breadcrumbItems = [
  { name: "Home", href: "/" },
  { name: "Website Templates", href: "/website-templates" },
];

export default function WebsiteTemplatesPage() {
  const breadcrumbSchema = generateBreadcrumbSchema(breadcrumbItems);

  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <PageHero
        title="Website Templates"
        description="Sample websites designed and built by IT Helpers — see what we could build for your business."
        breadcrumbItems={breadcrumbItems}
      />

      <WebsiteTemplates templates={WEBSITE_TEMPLATES} />

      <CTASection
        title="Want a website like this for your business?"
        description="Tell us about your business and we’ll design and build a fast, mobile-friendly website to match."
        buttonLabel="Talk to us about a website"
      />
    </>
  );
}
