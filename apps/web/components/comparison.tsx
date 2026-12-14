import { Check, X } from "lucide-react";

export const Comparison = () => {
  const features = [
    {
      name: "Clean, feature rich dashboard",
      penna: true,
      buttondown: true,
      mailchimp: true,
    },
    {
      name: "Markdown editor",
      penna: true,
      buttondown: true,
      mailchimp: false,
    },
    {
      name: "Subscriber management",
      penna: true,
      buttondown: true,
      mailchimp: true,
    },
    { name: "Segmentation", penna: true, buttondown: true, mailchimp: true },
    {
      name: "Custom domain",
      penna: true,
      buttondown: false,
      mailchimp: true,
    },
    { name: "Open source", penna: true, buttondown: false, mailchimp: false },
    {
      name: "Self-hostable",
      penna: true,
      buttondown: false,
      mailchimp: false,
    },
    {
      name: "Transparent pricing",
      penna: true,
      buttondown: true,
      mailchimp: false,
    },
    {
      name: "Developer-friendly API",
      penna: true,
      buttondown: false,
      mailchimp: false,
    },
    {
      name: "Webhooks / automation triggers",
      penna: true,
      buttondown: true,
      mailchimp: true,
    },
  ];

  const FeatureIcon = ({ value }: { value: boolean }) =>
    value ? (
      <Check className="h-4 w-4 text-black" aria-label="Yes" />
    ) : (
      <X className="h-4 w-4 text-black/25" aria-label="No" />
    );

  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-24 md:px-10 md:py-32">
      <div className="w-full space-y-12">
        <div className="max-w-2xl space-y-3">
          <h2 className="text-balance text-4xl font-medium tracking-[-0.045em] md:text-6xl">
            Everything you need. Nothing in your way.
          </h2>
          <p className="text-base leading-7 text-black/60 md:text-lg">
            A quick look at how Penna compares for independent publishers.
          </p>
        </div>

        <div className="w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b border-black/15 text-xs uppercase tracking-[0.12em] text-black/45">
                <th className="py-4 pr-4 text-left font-medium">Feature</th>
                <th className="px-4 py-4 text-center font-semibold text-black">
                  Penna
                </th>
                <th className="px-4 py-4 text-center font-medium">
                  Buttondown
                </th>
                <th className="px-4 py-4 text-center font-medium">Mailchimp</th>
              </tr>
            </thead>
            <tbody>
              {features.map((feature) => (
                <tr
                  key={feature.name}
                  className="border-b border-black/10 last:border-b-0"
                >
                  <td className="py-5 pr-4 text-sm text-black/80">
                    {feature.name}
                  </td>
                  <td className="px-4 py-5 text-center">
                    <FeatureIcon value={feature.penna} />
                  </td>
                  <td className="px-4 py-5 text-center">
                    <FeatureIcon value={feature.buttondown} />
                  </td>
                  <td className="px-4 py-5 text-center">
                    <FeatureIcon value={feature.mailchimp} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-black/45">
          Comparison last updated July 2026. Features vary by plan.
        </p>
      </div>
    </section>
  );
};
