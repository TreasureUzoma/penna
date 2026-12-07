import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto flex min-h-[65vh] max-w-3xl items-center justify-center px-6 py-20 text-center">
        <div className="space-y-6">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-muted-foreground">
            404 — Not Found
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            This page does not exist
          </h1>
          <p className="mx-auto max-w-xl text-muted-foreground">
            The newsletter, post, or page you are looking for may be private,
            unavailable, or have moved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Back to Penna
            </Link>
            <Link
              href="/docs"
              className="inline-flex h-10 items-center justify-center rounded-md border px-5 text-sm font-medium transition-colors hover:bg-muted"
            >
              Browse docs
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
