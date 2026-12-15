import { Pricings } from "@/components/pricings";
import { marketingPageMetadata } from "@/lib/metadata";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = marketingPageMetadata({
  title: "Pricing - Penna",
  description:
    "Compare Penna plans. Subscriber allowances count subscribed contacts only; pending, bounced, and unsubscribed contacts do not count. Paid plans are billed per team seat.",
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
        <div className="mx-auto max-w-6xl space-y-16 px-5 pb-24 text-black md:px-10">
          <section className="grid gap-8 border-t border-black/10 pt-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:gap-16">
            <div className="space-y-3">
              <h2 className="text-3xl font-medium tracking-tight md:text-4xl">
                Only active subscribers use your allowance
              </h2>
              <p className="text-base leading-7 text-black/60">
                Each newsletter has an included subscriber allowance. Penna
                counts only people who can receive it: contacts whose status is{" "}
                <strong className="font-medium text-black">Subscribed</strong>.
              </p>
            </div>
            <div className="space-y-4 text-sm leading-6 text-black/65">
              <p>
                Pending signups have not completed confirmation. Bounced
                addresses have been suppressed after a permanent delivery
                failure, and unsubscribed people have opted out. These statuses
                do not count toward your subscriber allowance and are excluded
                from future sends.
              </p>
              <p>
                If a subscriber changes status, the count updates accordingly.
                You can review each status in the subscriber list and filter the
                list by status from your dashboard.
              </p>
              <p>
                There is no separate charge for each contact. Your plan price
                and subscriber allowance are shown above; paid plans are priced
                per team seat.
              </p>
            </div>
          </section>

          <section className="space-y-6 border-t border-black/10 pt-12">
            <div className="max-w-2xl space-y-3">
              <h2 className="text-3xl font-medium tracking-tight md:text-4xl">
                How plan limits work
              </h2>
              <p className="text-base leading-7 text-black/60">
                Plans set an included active-subscriber allowance. When your
                subscribed audience reaches that allowance, upgrade your plan
                to add more active subscribers. Penna shows the plan and
                billing details before you confirm a change.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <article className="rounded-xl border border-black/10 p-5">
                <h3 className="font-medium">Hobby</h3>
                <p className="mt-2 text-sm leading-6 text-black/60">
                  Start free with up to 100 subscribed people and up to 3
                  external API newsletter sends per day.
                </p>
              </article>
              <article className="rounded-xl border border-black/10 p-5">
                <h3 className="font-medium">Professional</h3>
                <p className="mt-2 text-sm leading-6 text-black/60">
                  Grow to 2,500 subscribed people, with up to 20 external API
                  newsletter sends per day. $9 per team seat each month.
                </p>
              </article>
              <article className="rounded-xl border border-black/10 p-5">
                <h3 className="font-medium">Business</h3>
                <p className="mt-2 text-sm leading-6 text-black/60">
                  Support up to 10,000 subscribed people and up to 100 external
                  API newsletter sends per day. $29 per team seat each month.
                </p>
              </article>
            </div>
            <p className="text-sm leading-6 text-black/60">
              Daily send limits apply to API broadcast requests, not to each
              recipient email. Team members are separate from subscribers:
              Hobby includes up to three team members, while paid plans are
              billed per team seat. See the{" "}
              <Link
                href="https://penna.dev/docs/guides/billing-plans"
                className="underline underline-offset-4 hover:text-black"
              >
                billing guide
              </Link>{" "}
              for details.
            </p>
          </section>

          <section className="grid gap-8 border-t border-black/10 pt-12 md:grid-cols-2 md:gap-16">
            <div className="space-y-3">
              <h2 className="text-3xl font-medium tracking-tight md:text-4xl">
                What happens when I reach my limit?
              </h2>
              <p className="text-base leading-7 text-black/60">
                Penna warns you as you approach your subscriber allowance.
                Once you reach it, new signups are paused until you have room
                again or move to a larger plan. Existing subscribers and
                newsletter sending continue to work.
              </p>
            </div>
            <div className="space-y-3">
              <h2 className="text-3xl font-medium tracking-tight md:text-4xl">
                Can I change plans later?
              </h2>
              <p className="text-base leading-7 text-black/60">
                Yes. Manage your team plan from Settings → Billing. Checkout
                shows the applicable price and effective date before you
                confirm. Paid plan prices are per team seat per month; changes
                are handled by Paddle.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
