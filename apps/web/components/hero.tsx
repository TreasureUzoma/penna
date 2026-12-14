import { ArrowRight } from "lucide-react";

export const Hero = () => {
  return (
    <section className="p-4 md:p-5 flex items-center justify-center min-h-screen">
      <div className="max-w-3xl space-y-8">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-6xl font-bold text-foreground leading-tight">
            A newsletter platform for creators, publishers, and teams.
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Write and send newsletters, manage subscribers, and grow your
            audience from one place. Use the dashboard to publish, the API to
            automate, or self-host Penna for more control.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <a
            href="/login"
            className="px-6 py-3 bg-foreground text-background rounded-lg font-semibold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2"
          >
            Start for free <ArrowRight size={16} />
          </a>
          <a
            href="/docs"
            className="px-6 py-3 border border-border rounded-lg font-semibold hover:bg-muted transition-colors inline-flex items-center justify-center"
          >
            Read the docs
          </a>
        </div>
      </div>
    </section>
  );
};
