import { Pricings } from "@/components/pricings";
import { marketingPageMetadata } from "@/lib/metadata";
import { Metadata } from "next";

export const metadata: Metadata = marketingPageMetadata({
  title: "Pricing - Penna",
  description:
    "Simple, transparent pricing for Penna newsletter platform. Start free with up to 100 subscribers, upgrade as you grow. No hidden fees or surprise charges.",
  openGraph: {
    title: "Pricing - Penna",
    description:
      "Simple, transparent pricing for Penna newsletter platform. Start free with up to 100 subscribers, upgrade as you grow.",
    url: "/pricing",
  },
});

export default function PricingPage() {
  return (
    <main className="flex min-h-screen flex-col">
      <div className="flex-1 mt-10">
        <Pricings />
      </div>
    </main>
  );
}
