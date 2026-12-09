import { meta } from "@workspace/constants/meta";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description:
    "Penna is a full newsletter platform built for developers and creators. Write in markdown, manage subscribers, track analytics, and send from your own domain. Completely open-source and self-hostable.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Penna",
    description:
      "A newsletter platform built for developers and creators. Open-source, API-first, and designed to stay out of your way.",
  },
};

export default function AboutPage() {
  return (
    <section className="p-4 md:p-5 pt-32 md:pt-40 pb-20 max-w-3xl mx-auto">
      <div className="flex flex-col space-y-8 md:space-y-10">
        <h1 className="text-3xl md:text-4xl font-bold">About</h1>

        <div className="space-y-4 text-muted-foreground leading-relaxed">
          <p>
            {meta.name} is a full newsletter platform built for developers and
            creators: write in markdown, manage subscribers and segments, track
            real analytics, and send from your own verified domain — all from
            one clean dashboard. Automate any of it with a real API or our{" "}
            <Link
              href="/docs/integrations/mcp"
              prefetch={false}
              className="underline hover:text-foreground"
            >
              Our MCP
            </Link>{" "}
            when you need to.
          </p>
          <p>
            I built it because most newsletter tools are designed for marketers,
            not engineers. {meta.name} strips out the busywork without stripping
            out the features: a dashboard that stays out of your way, and
            infrastructure that scales with you.
          </p>
          <p>
            It's{" "}
            <a
              href={meta.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              completely open-source
            </a>
            , so you can self-host it, read the code, or contribute if
            something's missing.
          </p>
          <p>
            {meta.name} is built and maintained by{" "}
            <a
              href={meta.developer.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              {meta.developer.name}
            </a>
            . Questions or feedback are always welcome at{" "}
            <a
              href={`mailto:${meta.email}`}
              className="underline hover:text-foreground"
            >
              {meta.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
