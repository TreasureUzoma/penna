import { plans } from "@workspace/constants/plans";
import Link from "next/link";
import { PricingCalculator } from "./pricing-calculator";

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
        url: "https://penna.dev/#pricing",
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
    <>
      {/* Critical inline styles to prevent FOUC - must be in head or before content */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
          .pricing-static-cards { display: grid; }
          .pricing-calculator-wrapper { display: none; }
          .js-enabled .pricing-static-cards { display: none; }
          .js-enabled .pricing-calculator-wrapper { display: block; }
        `,
        }}
      />

      <section
        className="mx-auto w-full max-w-5xl space-y-8 p-4 md:py-5"
        id="pricing"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingSchema) }}
        />

        {/* Inline script that runs BEFORE content renders */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                document.documentElement.classList.add('js-enabled');
              })();
            `,
          }}
        />

        <div className="space-y-4 text-center">
          <h3 className="text-balance text-3xl font-bold md:text-4xl">
            Simple, transparent pricing
          </h3>
          <p className="text-balance text-lg text-muted-foreground">
            Choose a plan for your newsletter audience.
          </p>
        </div>

        {/* Static cards - visible when JS is disabled */}
        <div
          className="pricing-static-cards gap-4 md:grid-cols-3"
          aria-label="Available Penna plans"
        >
          {plans.map((plan) => (
            <article
              key={plan.slug}
              className={`flex flex-col rounded-xl border bg-card p-5 text-left shadow-sm ${
                plan.slug === "professional" ? "border-2 border-white" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-xl font-semibold">
                    {sentenceCase(plan.name)}
                  </h4>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {sentenceCase(plan.description)}
                  </p>
                </div>
                <p className="shrink-0 text-lg font-bold">
                  {sentenceCase(plan.priceLabel)}
                  {plan.price !== null && plan.price > 0 ? "/month" : ""}
                </p>
              </div>

              <p className="mt-4 text-sm font-medium">
                {plan.subscribers === null
                  ? "Unlimited subscribers"
                  : `Up to ${plan.subscribers.toLocaleString()} subscribers`}
              </p>

              <ul className="mt-3 flex-1 space-y-1.5 text-sm text-muted-foreground">
                {plan.features.map((feature) => (
                  <li key={feature}>• {sentenceCase(feature)}</li>
                ))}
              </ul>

              <Link
                href={`/settings/billing/subscribe?plan=${plan.slug}`}
                className="mt-5 inline-flex h-9 w-full items-center justify-center rounded-md border px-4 text-sm font-medium transition-colors hover:bg-muted"
              >
                Choose {sentenceCase(plan.name)}
              </Link>
            </article>
          ))}
        </div>

        {/* Interactive calculator - visible when JS is enabled */}
        <div className="pricing-calculator-wrapper mx-auto max-w-3xl">
          <PricingCalculator />
        </div>
      </section>
    </>
  );
}
