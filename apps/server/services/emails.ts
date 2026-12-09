import { envConfig } from "@/config";
import { decryptDataSubtle, encryptDataSubtle } from "@/lib/encrypt";
import {
  renderNewsletterMarkdown,
  renderNewsletterTemplate,
} from "@/lib/markdown";
import { db } from "@workspace/db";
import { emails, newsletters, teamMembers } from "@workspace/db/schema";
import type { ServiceResponse } from "@workspace/types";
import type { InsertPost } from "@workspace/validations";
import { and, desc, eq, lte } from "drizzle-orm";
import { start } from "workflow/api";
import { emailCampaignWorkflow } from "./workflows/email-campaign";

/**
 * Always hands the actual send off to the durable workflow, whether it's
 * scheduled for later or "now" — never sends synchronously in the request
 * handler. A publish action can fan out to an arbitrarily large subscriber
 * list, and a serverless function (this API route, if deployed to Vercel or
 * similar) has a hard execution time limit; the workflow has none, and
 * `start()` itself returns almost immediately regardless of list size.
 */
const triggerSendIfPublished = async (
  emailId: string,
  status: "published" | "draft" | undefined,
  scheduledFor: Date | undefined,
) => {
  if (status !== "published") return;

  const sendAt = scheduledFor ?? new Date();
  await start(emailCampaignWorkflow, [
    { emailId, scheduledTime: sendAt.toISOString() },
  ]);
};

const encryptionKey = envConfig.ENCRYPTION_KEY!;

export const getEmails = async (
  newsletterId: string,
): Promise<ServiceResponse> => {
  try {
    const data = await db
      .select()
      .from(emails)
      .where(eq(emails.newsletterId, newsletterId))
      .orderBy(desc(emails.sentAt));

    // Decrypt bodies
    for (const email of data) {
      try {
        email.body = await decryptDataSubtle(email.body, encryptionKey);
      } catch (e) {
        console.error(`Failed to decrypt email body for ${email.id}`, e);
        email.body = "Failed to decrypt content";
      }
    }

    return {
      success: true,
      message: "Fetched emails successfully",
      data,
    };
  } catch (err) {
    return {
      success: false,
      message:
        err instanceof Error
          ? err.message
          : "Something went wrong fetching emails",
      data: null,
    };
  }
};

export const getEmail = async (
  newsletterId: string,
  emailId: string,
): Promise<ServiceResponse> => {
  try {
    const [email] = await db
      .select()
      .from(emails)
      .where(
        and(eq(emails.newsletterId, newsletterId), eq(emails.id, emailId)),
      );

    if (!email) {
      return {
        success: false,
        message: "Email not found",
        data: null,
      };
    }

    try {
      email.body = await decryptDataSubtle(email.body, encryptionKey);
    } catch (e) {
      console.error(`Failed to decrypt email body for ${email.id}`, e);
      email.body = "Failed to decrypt content";
    }

    return {
      success: true,
      message: "Fetched email successfully",
      data: email,
    };
  } catch (err) {
    return {
      success: false,
      message:
        err instanceof Error
          ? err.message
          : "Something went wrong fetching email",
      data: null,
    };
  }
};

export const createEmail = async (
  newsletterId: string,
  subject: string,
  body: string,
  status: "published" | "draft" = "draft",
  sentAt?: Date,
  segmentIds?: string[],
): Promise<ServiceResponse> => {
  try {
    const encryptedBody = await encryptDataSubtle(body, encryptionKey);

    const [newEmail] = await db
      .insert(emails)
      .values({
        newsletterId,
        subject,
        body: encryptedBody,
        status,
        ...(sentAt ? { sentAt } : {}),
        ...(segmentIds && segmentIds.length > 0 ? { segmentIds } : {}),
      })
      .returning();

    if (!newEmail) {
      throw new Error("Failed to create email");
    }

    await triggerSendIfPublished(newEmail.id, newEmail.status, sentAt);

    // Return with decrypted body (which is just the input body)
    newEmail.body = body;

    return {
      success: true,
      message:
        status === "published"
          ? sentAt && sentAt.getTime() > Date.now()
            ? "Email scheduled successfully"
            : "Email queued for sending"
          : "Email created successfully",
      data: newEmail,
    };
  } catch (err) {
    return {
      success: false,
      message:
        err instanceof Error
          ? err.message
          : "Something went wrong creating email",
      data: null,
    };
  }
};

export const deleteEmail = async (
  newsletterId: string,
  emailId: string,
): Promise<ServiceResponse> => {
  try {
    const [deletedEmail] = await db
      .delete(emails)
      .where(and(eq(emails.newsletterId, newsletterId), eq(emails.id, emailId)))
      .returning();

    if (!deletedEmail) {
      return {
        success: false,
        message: "Email not found",
        data: null,
      };
    }

    return {
      success: true,
      message: "Email deleted successfully",
      data: deletedEmail,
    };
  } catch (err) {
    return {
      success: false,
      message:
        err instanceof Error
          ? err.message
          : "Something went wrong deleting email",
      data: null,
    };
  }
};

/**
 * Records a newsletter sent through the external API as a published post,
 * so it shows up in the dashboard's post history the same as one sent
 * through the app. Without this, the external `/send` endpoint only ever
 * wrote to `newsletterSendLogs` (an audit log, not shown on the Posts
 * page) — the email genuinely went out, but there was no record of it as
 * a post.
 */
export const recordSentNewsletterPost = async (
  newsletterId: string,
  subject: string,
  content: string,
): Promise<void> => {
  const encryptedBody = await encryptDataSubtle(content, encryptionKey);
  await db.insert(emails).values({
    newsletterId,
    subject,
    body: encryptedBody,
    status: "published",
  });
};

/**
 * All posts (across all newsletters) that belong to the given user — used
 * by the dashboard's cross-newsletter Posts page.
 */
export const getAllNewsletterPosts = async (
  userId: string,
): Promise<ServiceResponse<InsertPost[]>> => {
  try {
    const userPosts = await db
      .select({
        serial: emails.serial,
        id: emails.id,
        newsletterId: emails.newsletterId,
        subject: emails.subject,
        body: emails.body,
        sentAt: emails.sentAt,
        status: emails.status,
      })
      .from(emails)
      .innerJoin(newsletters, eq(emails.newsletterId, newsletters.id))
      .innerJoin(teamMembers, eq(newsletters.teamId, teamMembers.teamId))
      .where(eq(teamMembers.userId, userId));

    const decryptedPosts = await Promise.all(
      userPosts.map(async (post) => ({
        ...post,
        body: await decryptDataSubtle(post.body, encryptionKey),
      })),
    );

    return {
      data: decryptedPosts,
      success: true,
      message: "User posts fetched successfully.",
    };
  } catch (err) {
    const errorMessage =
      err instanceof Error
        ? err.message
        : "Failed to retrieve user posts due to a server error.";
    return { data: null, success: false, message: errorMessage };
  }
};

export const updateEmail = async (
  newsletterId: string,
  emailId: string,
  subject?: string,
  body?: string,
  status?: "published" | "draft",
  sentAt?: Date,
  segmentIds?: string[],
): Promise<ServiceResponse> => {
  try {
    const updateValues: Record<string, any> = {};
    if (subject !== undefined) updateValues.subject = subject;
    if (body !== undefined) {
      updateValues.body = await encryptDataSubtle(body, encryptionKey);
    }
    if (status !== undefined) {
      updateValues.status = status;
      // A publish/schedule attempt (the only caller that sets `status`) —
      // clear any previous moderation block so a stale reason doesn't
      // linger in the dashboard once the author has tried again. The
      // workflow re-sets these itself (services/workflows/steps.ts) if
      // this new attempt gets blocked too.
      updateValues.moderationBlockedAt = null;
      updateValues.moderationBlockedReason = null;
      updateValues.moderationBlockedCategory = null;
    }
    if (sentAt !== undefined) updateValues.sentAt = sentAt;
    // null explicitly clears segment targeting (send to all); an array scopes it.
    if (segmentIds !== undefined) {
      updateValues.segmentIds = segmentIds.length > 0 ? segmentIds : null;
    }

    if (Object.keys(updateValues).length === 0) {
      return {
        success: false,
        message: "No fields to update",
        data: null,
      };
    }

    const [updatedEmail] = await db
      .update(emails)
      .set(updateValues)
      .where(and(eq(emails.newsletterId, newsletterId), eq(emails.id, emailId)))
      .returning();

    if (!updatedEmail) {
      return {
        success: false,
        message: "Email not found",
        data: null,
      };
    }

    if (status !== undefined) {
      await triggerSendIfPublished(updatedEmail.id, status, sentAt);
    }

    // Decrypt content (or return what was passed if body updated)
    if (body) {
      updatedEmail.body = body;
    } else {
      try {
        updatedEmail.body = await decryptDataSubtle(
          updatedEmail.body,
          encryptionKey,
        );
      } catch (e) {
        console.error(`Failed to decrypt email body for ${updatedEmail.id}`, e);
        updatedEmail.body = "Failed to decrypt content";
      }
    }

    return {
      success: true,
      message:
        status === "published"
          ? sentAt && sentAt.getTime() > Date.now()
            ? "Email scheduled successfully"
            : "Email sent successfully"
          : "Email updated successfully",
      data: updatedEmail,
    };
  } catch (err) {
    return {
      success: false,
      message:
        err instanceof Error
          ? err.message
          : "Something went wrong updating email",
      data: null,
    };
  }
};

/** Loose Markdown-to-plaintext strip for a public archive teaser — doesn't need to be exact, just readable. */
const excerptOf = (markdown: string, length = 200): string =>
  markdown
    .replace(/[#*_`>~-]/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, length);

/**
 * Published, already-sent posts for a newsletter's public archive — backs the
 * unauthenticated newsletter page (routes/api/v1/public/newsletters.ts). Drafts
 * and posts scheduled for the future are never included.
 */
export const getPublicEmails = async (
  newsletterId: string,
  page = 1,
  limit = 10,
): Promise<ServiceResponse> => {
  try {
    const offset = (page - 1) * limit;

    const [newsletter] = await db
      .select({
        id: newsletters.id,
        slug: newsletters.slug,
        name: newsletters.name,
      })
      .from(newsletters)
      .where(eq(newsletters.id, newsletterId));
    const rows = await db
      .select({
        id: emails.id,
        subject: emails.subject,
        body: emails.body,
        sentAt: emails.sentAt,
      })
      .from(emails)
      .where(
        and(
          eq(emails.newsletterId, newsletterId),
          eq(emails.status, "published"),
          lte(emails.sentAt, new Date()),
        ),
      )
      .orderBy(desc(emails.sentAt))
      .limit(limit)
      .offset(offset);

    const posts = await Promise.all(
      rows.map(async (row) => {
        let excerpt = "";
        try {
          const decrypted = await decryptDataSubtle(row.body, encryptionKey);
          const templateContext = {
            subscriber: { email: "", name: "", first_name: "" },
            newsletter: newsletter ?? { id: newsletterId, slug: "", name: "" },
            email: { subject: row.subject, publish_date: row.sentAt },
            unsubscribe_url: "",
          };
          excerpt = excerptOf(
            renderNewsletterTemplate(decrypted, templateContext),
          );
        } catch (e) {
          console.error(`Failed to decrypt email body for ${row.id}`, e);
        }
        const templateContext = {
          subscriber: { email: "", name: "", first_name: "" },
          newsletter: newsletter ?? { id: newsletterId, slug: "", name: "" },
          email: { subject: row.subject, publish_date: row.sentAt },
          unsubscribe_url: "",
        };
        return {
          id: row.id,
          subject: renderNewsletterTemplate(row.subject, templateContext),
          sentAt: row.sentAt,
          excerpt,
        };
      }),
    );

    return {
      success: true,
      message: "Fetched posts successfully",
      data: posts,
    };
  } catch (err) {
    return {
      success: false,
      message:
        err instanceof Error
          ? err.message
          : "Something went wrong fetching posts",
      data: null,
    };
  }
};

/** A single published post's rendered HTML, for the public single-post page. */
export const getPublicEmail = async (
  newsletterId: string,
  emailId: string,
): Promise<ServiceResponse> => {
  try {
    const [row] = await db
      .select()
      .from(emails)
      .where(
        and(
          eq(emails.newsletterId, newsletterId),
          eq(emails.id, emailId),
          eq(emails.status, "published"),
          lte(emails.sentAt, new Date()),
        ),
      );

    if (!row) {
      return { success: false, message: "Post not found", data: null };
    }

    const [newsletter] = await db
      .select({
        id: newsletters.id,
        slug: newsletters.slug,
        name: newsletters.name,
      })
      .from(newsletters)
      .where(eq(newsletters.id, newsletterId));
    const templateContext = {
      subscriber: { email: "", name: "", first_name: "" },
      newsletter: newsletter ?? { id: newsletterId, slug: "", name: "" },
      email: { subject: row.subject, publish_date: row.sentAt },
      unsubscribe_url: "",
    };

    let html = "<p>Failed to load content.</p>";
    try {
      const decrypted = await decryptDataSubtle(row.body, encryptionKey);
      html = renderNewsletterMarkdown(decrypted, templateContext);
    } catch (e) {
      console.error(`Failed to decrypt email body for ${row.id}`, e);
    }

    return {
      success: true,
      message: "Fetched post successfully",
      data: {
        id: row.id,
        subject: renderNewsletterTemplate(row.subject, templateContext),
        sentAt: row.sentAt,
        html,
      },
    };
  } catch (err) {
    return {
      success: false,
      message:
        err instanceof Error
          ? err.message
          : "Something went wrong fetching post",
      data: null,
    };
  }
};
