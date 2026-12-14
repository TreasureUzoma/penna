import { Hero } from "@/components/hero";
import { ProductShowcase } from "@/components/product-showcase";
import { CodeExample } from "@/components/code-example";
import { Comparison } from "@/components/comparison";
import { Pricings } from "@/components/pricings";
import { Metadata } from "next";
import Faq from "@/components/faq";

export const metadata: Metadata = {
  title: "Penna: Newsletter Platform for Creators and Publishers",
  description:
    "Write and send newsletters, manage subscribers, and grow your audience with Penna. Use a simple dashboard, automate with an API, or self-host the open-source platform.",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <div className="space-y-20">
      <Hero />
      <ProductShowcase />
      <CodeExample />
      <Comparison />
      <Pricings />
      <Faq />
    </div>
  );
}
