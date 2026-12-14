import type { ReactNode } from "react";
import {
  Bold,
  Check,
  ChevronDown,
  Eye,
  Heading2,
  Italic,
  Link as LinkIcon,
  List,
  MoreHorizontal,
  Search,
  Send,
  SlidersHorizontal,
} from "lucide-react";

const subscribers = [
  {
    name: "Avery Morgan",
    email: "avery@example.com",
    source: "website",
    status: "subscribed",
    joined: "May 14",
  },
  {
    name: "Sofia Chen",
    email: "sofia@example.com",
    source: "api",
    status: "subscribed",
    joined: "May 12",
  },
  {
    name: "Noah Patel",
    email: "noah@example.com",
    source: "csv import",
    status: "pending",
    joined: "May 10",
  },
];

const campaigns = [
  {
    subject: "A slower way to work",
    sent: "May 12",
    recipients: "1,284",
    opens: "48.2%",
    clicks: "6.4%",
  },
  {
    subject: "Notes from the studio",
    sent: "May 05",
    recipients: "1,261",
    opens: "51.7%",
    clicks: "7.1%",
  },
  {
    subject: "What we’re reading",
    sent: "Apr 28",
    recipients: "1,239",
    opens: "46.9%",
    clicks: "5.8%",
  },
];

function FeatureIntro({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="max-w-sm self-center">
      <h3 className="text-2xl font-semibold tracking-tight md:text-3xl">
        {title}
      </h3>
      <p className="mt-3 text-sm leading-6 text-black/65 md:text-base md:leading-7">
        {children}
      </p>
    </div>
  );
}

function EditorPreview() {
  return (
    <figure className="min-w-0">
      <div
        role="img"
        aria-label="Illustrative Penna editor with a subject line, Markdown writing pane, email preview, and draft, schedule, and publish actions."
        className="overflow-hidden border border-black/15 bg-white shadow-[0_18px_50px_-38px_rgba(0,0,0,0.35)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 px-4 py-3 md:px-5">
          <div className="flex items-center gap-2 text-xs text-black/55">
            <span className="font-semibold text-black">New post</span>
            <span aria-hidden="true">/</span>
            <span>Draft</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="px-2 py-1 text-black/55">Save draft</span>
            <span className="px-2 py-1 text-black/55">Schedule</span>
            <span className="flex items-center gap-1 bg-black px-2.5 py-1.5 font-medium text-white">
              <Send size={11} aria-hidden="true" /> Publish
            </span>
          </div>
        </div>

        <div className="border-b border-black/10 px-4 py-3 md:px-5">
          <p className="text-[10px] uppercase tracking-[0.12em] text-black/40">
            Subject
          </p>
          <p className="mt-1 text-sm font-medium">
            On noticing the small things
          </p>
        </div>

        <div className="grid min-h-[260px] md:grid-cols-2">
          <div className="border-b border-black/10 md:border-b-0 md:border-r">
            <div className="flex items-center justify-between border-b border-black/10 px-4 py-2.5 text-[11px]">
              <span className="font-medium">Write</span>
              <span
                className="flex items-center gap-3 text-black/45"
                aria-hidden="true"
              >
                <Bold size={13} />
                <Italic size={13} />
                <Heading2 size={13} />
                <List size={13} />
                <LinkIcon size={13} />
              </span>
            </div>
            <div className="px-4 py-4 font-mono text-[11px] leading-[1.9] text-black/65 md:px-5">
              <p className="text-black/35"># A note on attention</p>
              <p className="mt-2">The best ideas rarely arrive all at once.</p>
              <p className="mt-2">
                They gather in the margins—in a sentence underlined, a question
                carried home.
              </p>
              <p className="mt-2 text-black/35">_A letter from the editor_</p>
            </div>
          </div>

          <div className="bg-[#fbfaf7]">
            <div className="flex items-center gap-2 border-b border-black/10 px-4 py-2.5 text-[11px] text-black/55">
              <Eye size={13} aria-hidden="true" /> Preview
            </div>
            <div className="px-5 py-6 md:px-7">
              <p className="text-[9px] uppercase tracking-[0.2em] text-black/40">
                The Sunday Letter
              </p>
              <h4 className="mt-3 font-serif text-xl leading-tight tracking-tight">
                A note on attention
              </h4>
              <p className="mt-3 text-[11px] leading-5 text-black/60">
                The best ideas rarely arrive all at once. They gather in the
                margins—in a sentence underlined, a question carried home.
              </p>
              <p className="mt-3 font-serif text-xs italic text-black/50">
                A letter from the editor
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/10 px-4 py-2.5 text-[10px] text-black/45">
          <span>Recipients · All subscribers</span>
          <span>Ready to publish</span>
        </div>
      </div>
      <figcaption className="mt-3 text-xs text-black/45">
        Compose in Markdown, preview the email, then save, schedule, or publish.
      </figcaption>
    </figure>
  );
}

function SubscriberPreview() {
  return (
    <figure className="min-w-0">
      <div className="overflow-hidden border border-black/15 bg-white shadow-[0_18px_50px_-38px_rgba(0,0,0,0.35)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 px-4 py-3 md:px-5">
          <div>
            <p className="text-sm font-semibold tracking-tight">Subscribers</p>
            <p className="mt-0.5 text-[11px] text-black/45">
              Manage your audience
            </p>
          </div>
          <span className="flex items-center gap-1.5 border border-black/15 px-2.5 py-1.5 text-[11px] font-medium">
            <span aria-hidden="true">+</span> Add subscriber
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 px-4 py-3 md:px-5">
          <div className="flex min-w-0 flex-1 items-center gap-2 text-xs text-black/40">
            <Search size={13} aria-hidden="true" />
            <span>Search subscribers</span>
          </div>
          <span className="flex items-center gap-1.5 text-[11px] text-black/55">
            <SlidersHorizontal size={13} aria-hidden="true" /> Filter{" "}
            <ChevronDown size={12} aria-hidden="true" />
          </span>
        </div>

        <div className="md:hidden">
          <ul className="divide-y divide-black/[0.07] px-4">
            {subscribers.map((subscriber) => (
              <li
                key={subscriber.email}
                className="flex min-w-0 items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="break-all text-[11px] font-medium">
                    {subscriber.email}
                  </p>
                  <p className="mt-1 text-[10px] text-black/50">
                    {subscriber.name} <span aria-hidden="true">·</span>{" "}
                    {subscriber.source} <span aria-hidden="true">·</span>{" "}
                    {subscriber.joined}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 text-[10px] ${subscriber.status === "pending" ? "text-amber-700" : "text-emerald-800"}`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${subscriber.status === "pending" ? "bg-amber-500" : "bg-emerald-600"}`}
                  />
                  {subscriber.status}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hidden min-w-0 overflow-x-auto md:block">
          <table className="w-full min-w-[650px] text-left text-[11px]">
            <caption className="sr-only">
              Illustrative subscriber rows with the real Penna fields: email,
              name, source, status, and joined date.
            </caption>
            <thead className="bg-[#fbfaf7] text-[9px] uppercase tracking-[0.12em] text-black/45">
              <tr>
                <th className="px-4 py-2.5 font-medium">Email</th>
                <th className="px-3 py-2.5 font-medium">Name</th>
                <th className="px-3 py-2.5 font-medium">Source</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-3 py-2.5 font-medium">Joined</th>
                <th className="px-3 py-2.5">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((subscriber) => (
                <tr
                  className="border-t border-black/[0.07]"
                  key={subscriber.email}
                >
                  <td className="px-4 py-3 font-medium">{subscriber.email}</td>
                  <td className="px-3 py-3 text-black/65">{subscriber.name}</td>
                  <td className="px-3 py-3 text-black/55">
                    {subscriber.source}
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 ${subscriber.status === "pending" ? "text-amber-700" : "text-emerald-800"}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${subscriber.status === "pending" ? "bg-amber-500" : "bg-emerald-600"}`}
                      />
                      {subscriber.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-black/55">
                    {subscriber.joined}
                  </td>
                  <td className="px-3 py-3 text-black/35">
                    <MoreHorizontal size={14} aria-hidden="true" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-3 border-t border-black/10 bg-[#fbfaf7] px-4 py-3 sm:grid-cols-[auto_1fr] sm:items-center md:px-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-black/45">
            Segments
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 border border-black/10 bg-white px-2 py-1 text-[10px] text-black/65">
              <span className="h-1.5 w-1.5 rounded-full bg-[#9b8463]" /> Weekly
              readers
            </span>
            <span className="inline-flex items-center gap-1.5 border border-black/10 bg-white px-2 py-1 text-[10px] text-black/65">
              <span className="h-1.5 w-1.5 rounded-full bg-[#728477]" /> Product
              notes
            </span>
            <span className="text-[10px] text-black/40">Sample data</span>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-xs text-black/45">
        Import, filter, and organize subscribers by source, status, and
        segments.
      </figcaption>
    </figure>
  );
}

function CampaignPreview() {
  return (
    <figure className="min-w-0">
      <div className="overflow-hidden border border-black/15 bg-white shadow-[0_18px_50px_-38px_rgba(0,0,0,0.35)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 px-4 py-3 md:px-5">
          <div>
            <p className="text-sm font-semibold tracking-tight">
              Sent campaigns
            </p>
            <p className="mt-0.5 text-[11px] text-black/45">
              Campaign performance
            </p>
          </div>
          <span className="flex items-center gap-1 text-[11px] text-black/55">
            Last 30 days <ChevronDown size={12} aria-hidden="true" />
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[590px] text-left text-[11px]">
            <caption className="sr-only">
              Illustrative campaign history with recipient counts, open rates,
              and click rates.
            </caption>
            <thead className="text-[9px] uppercase tracking-[0.11em] text-black/45">
              <tr>
                <th className="px-4 py-2.5 font-medium md:px-5">Campaign</th>
                <th className="px-3 py-2.5 font-medium">Sent</th>
                <th className="px-3 py-2.5 text-right font-medium">
                  Recipients
                </th>
                <th className="px-3 py-2.5 text-right font-medium">Opens</th>
                <th className="px-4 py-2.5 text-right font-medium md:px-5">
                  Clicks
                </th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((campaign) => (
                <tr
                  className="border-t border-black/[0.07]"
                  key={campaign.subject}
                >
                  <td className="px-4 py-3 font-medium md:px-5">
                    {campaign.subject}
                  </td>
                  <td className="px-3 py-3 text-black/55">{campaign.sent}</td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {campaign.recipients}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {campaign.opens}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums md:px-5">
                    {campaign.clicks}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/10 px-4 py-2.5 text-[10px] text-black/45 md:px-5">
          <span>Open and click tracking</span>
          <span className="inline-flex items-center gap-1.5">
            <Check size={12} aria-hidden="true" /> Available on eligible plans
          </span>
        </div>
      </div>
      <figcaption className="mt-3 text-xs text-black/45">
        Review sent history, recipients, opens, and clicks. Figures shown are
        illustrative.
      </figcaption>
    </figure>
  );
}

export function ProductShowcase() {
  return (
    <section
      id="features"
      className="bg-white px-5 py-24 text-black md:px-10 md:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <header className="grid gap-6 md:grid-cols-[1fr_0.55fr] md:items-end md:gap-12">
          <div>
            <h2 className="max-w-3xl text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.045em] md:text-6xl">
              Write and manage newsletters in one place
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-black/60 md:justify-self-end md:text-base md:leading-7">
            Everything you need to write, publish, and grow your newsletter.
          </p>
        </header>

        <div className="mt-16 md:mt-24">
          <article className="grid gap-8 py-8 md:gap-12 lg:grid-cols-[0.65fr_1.35fr] lg:items-center lg:gap-16 lg:py-12">
            <FeatureIntro title="Write and send">
              Draft in Markdown, preview the email, and send from the dashboard.
            </FeatureIntro>
            <EditorPreview />
          </article>

          <article className="grid gap-8 border-t border-black/10 py-10 md:gap-12 lg:grid-cols-[1.35fr_0.65fr] lg:items-center lg:gap-16 lg:py-14">
            <div className="lg:order-1">
              <FeatureIntro title="Manage subscribers">
                Import readers, manage signups, and organize lists with
                segments.
              </FeatureIntro>
            </div>
            <div className="lg:order-0">
              <SubscriberPreview />
            </div>
          </article>

          <article className="grid gap-8 border-t border-black/10 py-10 md:gap-12 lg:grid-cols-[0.65fr_1.35fr] lg:items-center lg:gap-16 lg:py-14">
            <FeatureIntro title="Track performance">
              Review campaign history and email engagement on eligible plans.
            </FeatureIntro>
            <CampaignPreview />
          </article>
        </div>
      </div>
    </section>
  );
}
