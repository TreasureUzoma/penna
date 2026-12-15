import { plans } from "@workspace/constants/plans";
import Link from "next/link";

const sentenceCase = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

export function Pricings() {
  const pricingSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Penna pricing plans",
    itemListElement: plans.map((plan, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Offer",
        name: `${sentenceCase(plan.name)} Plan`,
        description: plan.description,
        price: plan.price,
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url: "https://penna.dev/pricing",
        ...(plan.subscribers
          ? {
              eligibleQuantity: {
                "@type": "QuantitativeValue",
                maxValue: plan.subscribers,
              },
            }
          : {}),
      },
    })),
  };

  return (
      <section
        className="mx-auto w-full max-w-6xl space-y-10 px-5 py-24 text-black md:px-10 md:py-32"
        id="pricing"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingSchema) }}
        />

        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <h2 className="text-balance text-4xl font-medium tracking-[-0.045em] md:text-6xl">
            Room to grow. No surprises.
          </h2>
          <p className="text-base leading-7 text-black/60 md:text-lg">
            Pick a plan that fits your audience. Move up when you need to.
          </p>
        </div>

        <div
          className="grid grid-cols-1 divide-y divide-black/15 md:grid-cols-3 md:divide-x md:divide-y-0"
          aria-label="Available Penna plans"
        >
          {plans.map((plan) => (
            <article
              key={plan.slug}
              className={`flex flex-col p-6 text-left md:p-8 ${
                plan.slug === "professional" ? "bg-[#f6f5f2]" : "bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-2xl font-medium tracking-tight">
                    {sentenceCase(plan.name)}
                  </h4>
                  <p className="mt-1 text-sm text-black/60">
                    {sentenceCase(plan.description)}
                  </p>
                </div>
                <p className="shrink-0 text-lg font-medium text-black">
                  {sentenceCase(plan.priceLabel)}
                  {plan.price !== null && plan.price > 0
                    ? "/seat/month"
                    : ""}
                </p>
              </div>

              <p className="mt-4 text-sm font-medium">
                {plan.subscribers === null
                  ? "Unlimited subscribers"
                  : `Up to ${plan.subscribers.toLocaleString()} subscribers`}
              </p>

              <ul className="mt-3 flex-1 space-y-1.5 text-sm text-black/65">
                {plan.features.map((feature) => (
                  <li key={feature}>• {sentenceCase(feature)}</li>
                ))}
              </ul>

              <Link
                href={`/settings/billing/subscribe?plan=${plan.slug}`}
                className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-md border border-black bg-black px-4 text-sm font-medium text-white transition-colors hover:bg-black/80"
              >
                Choose {sentenceCase(plan.name)}
              </Link>
            </article>
          ))}
        </div>

      </section>
  );
}
