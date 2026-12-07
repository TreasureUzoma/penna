// Server-side data fetching for the public newsletter page
// (app/[slug]) against the API's unauthenticated /public/newsletters/*
// endpoints — see apps/server/routes/api/v1/public/newsletters.ts.
//
// These run inside React Server Components, not the browser, so they hit
// API_URL directly rather than going through next.config.mjs's `/api/:path+`
// rewrite (that rewrite only applies to requests that actually reach this
// app's own HTTP server).
const API_BASE = process.env.API_URL || "http://localhost:3005";

export async function recordPublicPageView(
  slug: string,
  requestHeaders: Headers,
  postId?: string,
) {
  try {
    await fetch(
      `${API_BASE}/api/v1/public/newsletters/${encodeURIComponent(slug)}/view`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "user-agent": requestHeaders.get("user-agent") ?? "",
          ...(requestHeaders.get("x-forwarded-for")
            ? { "x-forwarded-for": requestHeaders.get("x-forwarded-for")! }
            : {}),
        },
        body: JSON.stringify({ ...(postId ? { postId } : {}) }),
        cache: "no-store",
      },
    );
  } catch {
    // Public rendering must not fail just because analytics is unavailable.
  }
}

export interface PublicNewsletter {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  descriptionHtml: string;
  avatarUrl: string | null;
}

export interface PublicPost {
  id: string;
  subject: string;
  sentAt: string;
  excerpt: string;
}

export interface PublicPostDetail {
  id: string;
  subject: string;
  sentAt: string;
  html: string;
}

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      // Newsletter metadata and individual post HTML rarely change — a short
      // revalidate window is fine here.
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data ?? null;
  } catch {
    return null;
  }
}

/**
 * Always fetches fresh from the API — used for the posts list so that a
 * deletion is reflected immediately on the public profile instead of
 * lingering for up to the revalidate window.
 */
async function getJsonFresh<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data ?? null;
  } catch {
    return null;
  }
}

export const getPublicNewsletter = (slug: string) =>
  getJsonFresh<PublicNewsletter>(
    `/api/v1/public/newsletters/${encodeURIComponent(slug)}`,
  );

export const getPublicPosts = (slug: string, page = 1) =>
  getJsonFresh<PublicPost[]>(
    `/api/v1/public/newsletters/${encodeURIComponent(slug)}/posts?page=${page}`,
  );

export const getPublicPost = (slug: string, postId: string) =>
  getJsonFresh<PublicPostDetail>(
    `/api/v1/public/newsletters/${encodeURIComponent(slug)}/posts/${encodeURIComponent(postId)}`,
  );
