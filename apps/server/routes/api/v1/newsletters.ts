import {
  createNewsletter,
  deleteNewsletter,
  getNewsletterApiKeys,
  getNewslettersByUser,
  getNewsletterBySlug,
  updateNewsletter,
  generateAndCreateNewsletterApiKey,
  deleteNewsletterApiKey,
  transferNewsletterToTeam,
  canRemoveBranding,
  canUseCustomDomain,
  canUseEmailTracking,
} from "@/services/newsletters";
import { getTeamOrFail } from "@/utils/team-access";
import {
  getSubscribers,
  createSubscriber,
  deleteSubscriber,
  importSubscribersFromCsv,
} from "@/services/subscribers";
import {
  getEmails,
  getEmail,
  createEmail,
  deleteEmail,
  updateEmail,
} from "@/services/emails";
import { getNewsletterAnalytics } from "@/services/analytics";
import { z } from "zod";
import type { AppBindings, AuthType } from "@/types";
import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import {
  createApiKeySchema,
  createNewsletterSchema,
  isValidUUID,
  transferNewsletterToTeamSchema,
  updateNewsletterSchema,
} from "@workspace/validations";
import { routeStatus } from "@/lib/utils";
import { validationErrorResponse } from "@/utils/validation-error-response";
import { getNewsletterOrFail } from "@/utils/newsletter-access";
import { renderNewsletterMarkdown } from "@/lib/markdown";

const newslettersRoute = new Hono<AppBindings>();

// delete a newsletter
newslettersRoute.delete(
  "/:id",
  zValidator("param", z.object({ id: z.string().min(1) }), (result, c) => {
    if (!result.success) {
      return validationErrorResponse(c, result.error);
    }
  }),
  async (c) => {
    const { id: newsletterId } = c.req.valid("param");
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;

    const deleteService = await deleteNewsletter(newsletter.id);
    return c.json(deleteService, routeStatus(deleteService));
  },
);

// get a newsletter api key
newslettersRoute.get(
  "/api/:id",
  zValidator("param", z.object({ id: z.string().min(1) }), (result, c) => {
    if (!result.success) return validationErrorResponse(c, result.error);
  }),
  async (c) => {
    const { id: newsletterId } = c.req.valid("param");
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;

    const serviceData = await getNewsletterApiKeys(newsletter.id);

    return c.json(serviceData, routeStatus(serviceData));
  },
);

// create a newsletter api key
newslettersRoute.post(
  "/api/:id",
  zValidator("param", z.object({ id: z.string().min(1) }), (result, c) => {
    if (!result.success) return validationErrorResponse(c, result.error);
  }),
  zValidator("json", createApiKeySchema, (result, c) => {
    if (!result.success) return validationErrorResponse(c, result.error);
  }),
  async (c) => {
    const { id: newsletterId } = c.req.valid("param");
    const { scopes } = c.req.valid("json");
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;

    const serviceData = await generateAndCreateNewsletterApiKey(
      newsletter.id,
      scopes,
    );
    return c.json(serviceData, routeStatus(serviceData));
  },
);

// delete a newsletter api key
newslettersRoute.delete(
  "/api/:id/:keyId",
  zValidator(
    "param",
    z.object({ id: z.string().min(1), keyId: z.string().uuid() }),
    (result, c) => {
      if (!result.success) return validationErrorResponse(c, result.error);
    },
  ),
  async (c) => {
    const { id: newsletterId, keyId } = c.req.valid("param");
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;

    const serviceData = await deleteNewsletterApiKey(newsletter.id, keyId);
    return c.json(serviceData, routeStatus(serviceData));
  },
);

// create a newsletter — the caller must be an owner/admin of the team
// it's being created under.
newslettersRoute.post(
  "/new",
  zValidator("json", createNewsletterSchema, (result, c) => {
    if (!result.success) return validationErrorResponse(c, result.error);
  }),
  async (c) => {
    const body = c.req.valid("json");
    const teamOrRes = await getTeamOrFail(c, body.teamId, ["owner", "admin"]);
    if (teamOrRes instanceof Response) return teamOrRes;

    const serviceData = await createNewsletter(body);
    return c.json(serviceData, routeStatus(serviceData));
  },
);

// update a newsletter
newslettersRoute.patch(
  "/:id",
  zValidator("json", updateNewsletterSchema, (result, c) => {
    if (!result.success) return validationErrorResponse(c, result.error);
  }),
  zValidator("param", z.object({ id: z.string().min(1) }), (result, c) => {
    if (!result.success) {
      return validationErrorResponse(c, result.error);
    }
  }),
  async (c) => {
    const { id: newsletterId } = c.req.valid("param");
    const body = c.req.valid("json");
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;
    const serviceData = await updateNewsletter(newsletter.id, body);
    return c.json(serviceData, routeStatus(serviceData));
  },
);

// get a newsletter by slug
newslettersRoute.get(
  "/slug/:slug",
  zValidator(
    "param",
    z.object({ slug: z.string().min(3).max(30) }),
    (result, c) => {
      if (!result.success) {
        return validationErrorResponse(c, result.error);
      }
    },
  ),
  async (c) => {
    const { slug } = c.req.valid("param");
    const serviceData = await getNewsletterBySlug(slug);

    if (!serviceData.success || !serviceData.data) {
      return c.json(serviceData, 404);
    }

    // Computed server-side (mirrors the check `updateNewsletter` re-runs on
    // every branding-toggle write) so the dashboard can grey out "Remove
    // branding" for free-plan owners instead of letting them click it and
    // hit a 400 — see settings-tab.tsx. Same gate backs the custom-domains
    // tab (see domains-tab.tsx).
    const [removableBranding, customDomainAllowed, emailTrackingAllowed] =
      await Promise.all([
        canRemoveBranding(serviceData.data.id),
        canUseCustomDomain(serviceData.data.id),
        canUseEmailTracking(serviceData.data.id),
      ]);

    return c.json(
      {
        newsletter: {
          ...serviceData.data,
          canRemoveBranding: removableBranding,
          canUseCustomDomain: customDomainAllowed,
          canUseEmailTracking: emailTrackingAllowed,
        },
      },
      200,
    );
  },
);

// get a newsletter
newslettersRoute.get(
  "/:id",
  zValidator("param", z.object({ id: z.string().min(1) }), (result, c) => {
    if (!result.success) {
      return validationErrorResponse(c, result.error);
    }
  }),
  async (c) => {
    const { id: newsletterId } = c.req.valid("param");
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
      "editor",
      "viewer",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;
    return c.json({ newsletter }, 200);
  },
);

// get newsletter analytics
newslettersRoute.get(
  "/:id/analytics",
  zValidator("param", z.object({ id: z.string().min(1) }), (result, c) => {
    if (!result.success) {
      return validationErrorResponse(c, result.error);
    }
  }),
  async (c) => {
    const { id: newsletterId } = c.req.valid("param");
    const { days } = c.req.query();
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
      "editor",
      "viewer",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;

    const daysNum = days ? parseInt(days) : 30;

    const serviceData = await getNewsletterAnalytics(newsletter.id, daysNum);
    return c.json(serviceData, routeStatus(serviceData));
  },
);

// Members now live at the team level — see routes/api/v1/teams.ts
// (GET /teams/:id/members). Team membership grants access to every
// newsletter that team owns, so there's no separate per-newsletter list.

// Custom sending domains live under the flat /domains route (see
// routes/api/v1/domains.ts) rather than nested here — a domain can be
// verified before it's assigned to any newsletter, so it can't always be
// reached via a /:id newsletter param. The dashboard's per-newsletter Domains
// tab calls that route with a `newsletterId` filter/body field instead.

// Move a newsletter to a different team. Distinct from "transfer
// ownership" (now a team-level action, see routes/api/v1/teams.ts) — this
// is about which team owns the newsletter at all. Requires owner on the
// newsletter's *current* team, and owner/admin on the *destination* team.
newslettersRoute.post(
  "/:id/transfer-team",
  zValidator("param", z.object({ id: z.string().min(1) }), (result, c) => {
    if (!result.success) {
      return validationErrorResponse(c, result.error);
    }
  }),
  zValidator("json", transferNewsletterToTeamSchema, (result, c) => {
    if (!result.success) return validationErrorResponse(c, result.error);
  }),
  async (c) => {
    const { id: newsletterId } = c.req.valid("param");
    const { teamId: destinationTeamId } = c.req.valid("json");

    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;

    const destinationTeamOrRes = await getTeamOrFail(c, destinationTeamId, [
      "owner",
      "admin",
    ]);
    if (destinationTeamOrRes instanceof Response) return destinationTeamOrRes;

    const serviceData = await transferNewsletterToTeam(
      newsletter.id,
      destinationTeamId,
    );
    return c.json(serviceData, routeStatus(serviceData));
  },
);

// get all newsletters
newslettersRoute.get(
  "/",
  zValidator(
    "query",
    z.object({ teamId: z.string().uuid().optional() }),
    (result, c) => {
      if (!result.success) return validationErrorResponse(c, result.error);
    },
  ),
  async (c) => {
    const { page, limit } = c.req.query();
    const { teamId } = c.req.valid("query");
    const cookieUser = c.get("user") as AuthType;

    const pageNumber = page ? parseInt(page) : undefined;
    const limitNumber = limit ? parseInt(limit) : undefined;

    // GET /api/v1/newsletters (silent)

    const newsletter = await getNewslettersByUser(
      cookieUser.id,
      pageNumber,
      limitNumber,
      teamId,
    );

    // GET /api/v1/newsletters result (silent)

    return c.json(
      {
        data: newsletter,
        success: true,
        message: "Fetched all newsletters successfully",
      },
      200,
    );
  },
);

// Roles/invites now live at the team level — see routes/api/v1/teams.ts
// (PATCH /teams/:id/members/:userId, POST /teams/:id/invites,
// POST /invites/accept, GET /invites).

newslettersRoute.post(
  "/:id/markdown-preview",
  zValidator("param", z.object({ id: z.string().min(1) }), (result, c) => {
    if (!result.success) return validationErrorResponse(c, result.error);
  }),
  zValidator(
    "json",
    z.object({ content: z.string().max(100_000) }),
    (result, c) => {
      if (!result.success) return validationErrorResponse(c, result.error);
    },
  ),
  async (c) => {
    const { id } = c.req.valid("param");
    const { content } = c.req.valid("json");
    const newsletterOrRes = await getNewsletterOrFail(c, id, [
      "owner",
      "admin",
      "editor",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;

    return c.json({
      success: true,
      data: {
        html: renderNewsletterMarkdown(content, {
          subscriber: {
            name: "Taylor Reader",
            first_name: "Taylor",
            email: "taylor@example.com",
          },
          newsletter: {
            id: newsletterOrRes.id,
            name: newsletterOrRes.name,
            slug: newsletterOrRes.slug,
          },
          email: { subject: "A sample newsletter", publish_date: new Date() },
          unsubscribe_url: "https://example.com/unsubscribe",
        }),
      },
    });
  },
);
// get newsletter subscribers
newslettersRoute.get(
  "/:id/subscribers",
  zValidator(
    "query",
    z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
      status: z
        .enum(["subscribed", "pending", "unsubscribed", "bounced"])
        .optional(),
    }),
    (result, c) => {
      if (!result.success) {
        return validationErrorResponse(c, result.error);
      }
    },
  ),
  zValidator("param", z.object({ id: z.string().min(1) }), (result, c) => {
    if (!result.success) {
      return validationErrorResponse(c, result.error);
    }
  }),
  async (c) => {
    const { id: newsletterId } = c.req.valid("param");
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
      "editor",
      "viewer",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;

    const { page, limit, status } = c.req.valid("query");
    const pageNumber = page ? parseInt(page) : 1;
    const limitNumber = limit ? parseInt(limit) : 10;
    const serviceData = await getSubscribers(
      newsletter.id,
      pageNumber,
      limitNumber,
      status,
    );
    return c.json(serviceData, serviceData.success ? 200 : 500);
  },
);

// create subscriber
newslettersRoute.post(
  "/:id/subscribers",
  zValidator("param", z.object({ id: z.string().min(1) }), (result, c) => {
    if (!result.success) {
      return validationErrorResponse(c, result.error);
    }
  }),
  zValidator(
    "json",
    z.object({ email: z.string().email(), name: z.string().optional() }),
    (result, c) => {
      if (!result.success) {
        return validationErrorResponse(c, result.error);
      }
    },
  ),
  async (c) => {
    const { id: newsletterId } = c.req.valid("param");
    const { email, name } = c.req.valid("json");
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
      "editor",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;

    const serviceData = await createSubscriber(
      newsletter.id,
      email,
      name,
      "manual",
    );
    return c.json(serviceData, routeStatus(serviceData));
  },
);

// import subscribers via CSV
newslettersRoute.post(
  "/:id/subscribers/import",
  zValidator("param", z.object({ id: z.string().min(1) }), (result, c) => {
    if (!result.success) {
      return validationErrorResponse(c, result.error);
    }
  }),
  zValidator(
    "json",
    z.object({ csvContent: z.string().min(1, "CSV content is required") }),
    (result, c) => {
      if (!result.success) {
        return validationErrorResponse(c, result.error);
      }
    },
  ),
  async (c) => {
    const { id: newsletterId } = c.req.valid("param");
    const { csvContent } = c.req.valid("json");
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
      "editor",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;

    const serviceData = await importSubscribersFromCsv(
      newsletter.id,
      csvContent,
    );
    return c.json(serviceData, routeStatus(serviceData));
  },
);

// delete subscriber
newslettersRoute.delete(
  "/:id/subscribers/:subscriberId",
  zValidator(
    "param",
    z.object({ id: z.string().min(1), subscriberId: z.string().uuid() }),
    (result, c) => {
      if (!result.success) {
        return validationErrorResponse(c, result.error);
      }
    },
  ),
  async (c) => {
    const { id: newsletterId, subscriberId } = c.req.valid("param");
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
      "editor",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;

    const serviceData = await deleteSubscriber(newsletter.id, subscriberId);
    return c.json(serviceData, routeStatus(serviceData));
  },
);

// get newsletter emails
newslettersRoute.get(
  "/:id/emails",
  zValidator("param", z.object({ id: z.string().min(1) }), (result, c) => {
    if (!result.success) {
      return validationErrorResponse(c, result.error);
    }
  }),
  async (c) => {
    const { id: newsletterId } = c.req.valid("param");
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
      "editor",
      "viewer",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;

    const serviceData = await getEmails(newsletter.id);
    return c.json(serviceData, routeStatus(serviceData));
  },
);

// get a single email
newslettersRoute.get(
  "/:id/emails/:emailId",
  zValidator(
    "param",
    z.object({ id: z.string().min(1), emailId: z.string().uuid() }),
    (result, c) => {
      // started (silent)
      if (!result.success) {
        return validationErrorResponse(c, result.error);
      }
    },
  ),
  async (c) => {
    const { id: newsletterId, emailId } = c.req.valid("param");
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
      "editor",
      "viewer",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;

    const serviceData = await getEmail(newsletter.id, emailId);
    return c.json(serviceData, routeStatus(serviceData));
  },
);

// create email
newslettersRoute.post(
  "/:id/emails",
  zValidator("param", z.object({ id: z.string().min(1) }), (result, c) => {
    if (!result.success) {
      return validationErrorResponse(c, result.error);
    }
  }),
  zValidator(
    "json",
    z.object({
      subject: z.string().min(1),
      body: z.string().min(1),
      status: z.enum(["published", "draft"]).optional(),
      sentAt: z.coerce.date().optional(),
      segmentIds: z.array(z.string().uuid()).optional(),
    }),
    (result, c) => {
      if (!result.success) {
        return validationErrorResponse(c, result.error);
      }
    },
  ),
  async (c) => {
    const { id: newsletterId } = c.req.valid("param");
    const { subject, body, status, sentAt, segmentIds } = c.req.valid("json");
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
      "editor",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;

    const serviceData = await createEmail(
      newsletter.id,
      subject,
      body,
      status,
      sentAt,
      segmentIds,
    );
    return c.json(serviceData, routeStatus(serviceData));
  },
);

// update email
newslettersRoute.patch(
  "/:id/emails/:emailId",
  zValidator(
    "param",
    z.object({ id: z.string().min(1), emailId: z.string().uuid() }),
    (result, c) => {
      if (!result.success) {
        return validationErrorResponse(c, result.error);
      }
    },
  ),
  zValidator(
    "json",
    z.object({
      subject: z.string().min(1).optional(),
      body: z.string().min(1).optional(),
      status: z.enum(["published", "draft"]).optional(),
      sentAt: z.coerce.date().optional(),
      segmentIds: z.array(z.string().uuid()).optional(),
    }),
    (result, c) => {
      if (!result.success) {
        return validationErrorResponse(c, result.error);
      }
    },
  ),
  async (c) => {
    const { id: newsletterId, emailId } = c.req.valid("param");
    const { subject, body, status, sentAt, segmentIds } = c.req.valid("json");
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
      "editor",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;

    const serviceData = await updateEmail(
      newsletter.id,
      emailId,
      subject,
      body,
      status,
      sentAt,
      segmentIds,
    );
    return c.json(serviceData, routeStatus(serviceData));
  },
);

// delete email
newslettersRoute.delete(
  "/:id/emails/:emailId",
  zValidator(
    "param",
    z.object({ id: z.string().min(1), emailId: z.string().uuid() }),
    (result, c) => {
      if (!result.success) {
        return validationErrorResponse(c, result.error);
      }
    },
  ),
  async (c) => {
    const { id: newsletterId, emailId } = c.req.valid("param");
    const newsletterOrRes = await getNewsletterOrFail(c, newsletterId, [
      "owner",
      "admin",
      "editor",
    ]);
    if (newsletterOrRes instanceof Response) return newsletterOrRes;
    const newsletter = newsletterOrRes;

    const serviceData = await deleteEmail(newsletter.id, emailId);
    return c.json(serviceData, routeStatus(serviceData));
  },
);

export default newslettersRoute;
