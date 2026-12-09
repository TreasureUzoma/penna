"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Check } from "lucide-react";
import { getPlanForSubscriberCount } from "@workspace/constants/plans";
import Link from "next/link";
import { meta } from "@workspace/constants/meta";

export function PricingCalculator() {
  const [subscriberCount, setSubscriberCount] = useState(1000);
  const [inputValue, setInputValue] = useState("1000");

  const plan = getPlanForSubscriberCount(subscriberCount);
  const isCustomPricing = plan.price === null;
  const sentenceCase = (value: string) =>
    value.charAt(0).toUpperCase() + value.slice(1);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    let value = event.target.value;

    if (value.length > 1 && value.startsWith("0")) {
      value = value.replace(/^0+/, "");
    } else if (value.length === 0) {
      value = "0";
    }

    setInputValue(value);

    const numericValue = Number(value);
    setSubscriberCount(Math.max(0, numericValue));
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <label htmlFor="subscribers" className="text-sm font-medium">
          About how many subscribers do you have?
        </label>
        <Input
          id="subscribers"
          type="number"
          min={0}
          value={inputValue}
          onChange={handleInputChange}
          placeholder="Enter subscriber count"
          className="h-12 text-lg"
        />
      </div>

      <Card className="border-2 border-primary shadow-lg">
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="text-3xl">
                {sentenceCase(plan.name)}
              </CardTitle>
              <CardDescription className="mt-2 text-base">
                {sentenceCase(plan.description)}
              </CardDescription>
            </div>
            <div className="shrink-0 text-right">
              <div className="text-xl font-bold md:text-4xl">
                {isCustomPricing ? "Custom" : sentenceCase(plan.priceLabel)}
              </div>
              {!isCustomPricing && (
                <div className="text-sm text-muted-foreground">Per month</div>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="rounded-lg bg-muted p-4">
            <p className="text-sm font-medium">
              {plan.subscribers === null
                ? "Unlimited subscribers"
                : `Includes up to ${plan.subscribers.toLocaleString()} subscribers`}
            </p>
            {plan.subscribers !== null && (
              <p className="mt-1 text-sm text-muted-foreground">
                Pass that and we'll ask you to upgrade — no surprise overage
                charges.
              </p>
            )}
          </div>

          <div className="space-y-3">
            {plan.features.map((feature) => (
              <div key={feature} className="flex items-start gap-3">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="text-sm">{sentenceCase(feature)}</span>
              </div>
            ))}
          </div>
        </CardContent>

        <CardFooter>
          <Button asChild className="w-full" size="lg">
            <Link
              href={
                plan.slug === "enterprise"
                  ? `mailto:${meta.salesEmail}?subject=Enterprise Inquiry`
                  : `settings/billing/subscribe?plan=${plan.slug}`
              }
            >
              {isCustomPricing ? "Contact sales" : "Get started"}
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
