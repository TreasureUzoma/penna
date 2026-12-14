import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { codeToHtml } from "shiki";

const requestCode = `const response = await fetch(
  "https://api.penna.dev/api/v1/external/newsletters/subscriber/new",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-penna-public-key": "YOUR_PUBLIC_KEY",
    },
    body: JSON.stringify({ email, name }),
  },
);

const result = await response.json();
if (!response.ok || !result.success) {
  throw new Error(result.message);
}`;

const responseCode = `{
  "success": true,
  "data": {
    "id": "…",
    "email": "reader@example.com",
    "status": "pending",
    "source": "api"
  },
  "message": "Verification email sent. Check your inbox to confirm your subscription."
}`;

export async function ApiSection() {
  const [requestHtml, responseHtml] = await Promise.all([
    codeToHtml(requestCode, { lang: "javascript", theme: "github-light" }),
    codeToHtml(responseCode, { lang: "json", theme: "github-light" }),
  ]);

  return (
    <section
      id="api"
      className="bg-[#faf9f6] px-5 py-24 text-black md:px-10 md:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.045em] md:text-5xl">
            Bring Penna into your product.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-6 text-black/65 md:text-base md:leading-7">
            Add subscribers from your app with the Penna REST API. They confirm
            by email before they receive a newsletter.
          </p>
          <Link
            href="/docs/guides/managing-subscribers"
            className="mt-5 inline-flex items-center gap-2 text-sm font-medium underline decoration-black/30 underline-offset-4 transition-colors hover:decoration-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
          >
            Read the subscriber API docs
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-12 overflow-hidden border border-black/15 bg-white md:mt-16">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-black/10 px-4 py-3 md:px-6">
            <p className="text-xs font-medium">javascript</p>
          </div>

          <div className="grid md:grid-cols-[1.15fr_0.85fr]">
            <section aria-label="API request example" className="min-w-0">
              <div
                className="overflow-x-auto px-4 py-4 text-[11px] leading-[1.8] md:px-6 md:py-5 md:text-xs [&>pre]:!bg-transparent [&>pre]:p-0"
                dangerouslySetInnerHTML={{ __html: requestHtml }}
              />
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
