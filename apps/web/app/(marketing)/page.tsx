import { Hero } from "@/components/hero";
import { ProductShowcase } from "@/components/product-showcase";
import { ApiSection } from "@/components/api-section";
import { Pricings } from "@/components/pricings";
import { Metadata } from "next";
import { Comparison } from "@/components/comparison";
import Faq from "@/components/faq";

export const metadata: Metadata = {
  title: "Penna: Newsletter Platform for Creators, Publishers, and Teams",
  description:
    "Write and send newsletters, manage subscribers, and grow your audience with Penna. Use a simple dashboard, automate with an API, or self-host the open-source platform.",
  alternates: {
    canonical: "/",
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
