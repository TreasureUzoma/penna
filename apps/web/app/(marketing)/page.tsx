import { Hero } from "@/components/hero";
import { ProductShowcase } from "@/components/product-showcase";
import { ApiSection } from "@/components/api-section";
import { Pricings } from "@/components/pricings";
import { Metadata } from "next";
import { Comparison } from "@/components/comparison";
import Faq from "@/components/faq";

export const metadata: Metadata = {
  title: "A publishing home for people and AI agents | Penna",
  description:
    "Write, publish, and grow your newsletter with Penna. Manage subscribers from one workspace or connect through the REST API.",
  openGraph: {
    type: "website",
    url: "https://penna.dev/",
    title: "A publishing home for people and AI agents",
    description:
      "Write, publish, and grow your newsletter with Penna. Manage subscribers from one workspace or connect through the REST API.",
    siteName: "Penna",
    images: [
      {
        url: "https://penna.dev/opengraph-image",
        width: 1200,
        height: 630,
        alt: "A publishing home for people and AI agents. Penna.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "A publishing home for people and AI agents | Penna",
    description:
      "Write, publish, and grow your newsletter with Penna. Manage subscribers from one workspace or connect through the REST API.",
    images: ["https://penna.dev/opengraph-image"],
  },
  alternates: {
    canonical: "https://penna.dev/",
  },
};

export default function HomePage() {
  return (
    <div className="space-y-0 bg-white text-black">
      <Hero />
      <ProductShowcase />
      <ApiSection />
      <Comparison />
      <Pricings />
      <Faq />
    </div>
  );
}
