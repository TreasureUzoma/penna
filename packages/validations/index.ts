import { z } from "zod";
import { RESERVED_SLUGS_SET } from "./reserved-slugs";

// Re-export for backward compatibility
export { RESERVED_SLUGS, RESERVED_SLUGS_SET } from "./reserved-slugs";

export const stripEmoji = (value: string) =>
  value
    .replace(
      /\p{Emoji_Presentation}|\p{Extended_Pictographic}|\p{Regional_Indicator}|[\uFE0E\uFE0F\u200D\u20E3]/gu,
      "",
    )
    .replace(/\s+/g, " ")
    .trim();

export const loginSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .email("Enter a valid email address"),
  password: z
    .string({ required_error: "Password is required" })
    .trim()
    .min(7, "Password must be at least 7 characters")
    .max(50, "Password must be less than 50 characters"),
  turnstileToken: z
    .string({ required_error: "Turnstile token is required" })
    .min(1, "Turnstile token is required")
    .max(2048, "Invalid Turnstile token"),
});

export type Login = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .email("Enter a valid email address"),
  turnstileToken: z
    .string({ required_error: "Turnstile token is required" })
    .min(1, "Turnstile token is required")
    .max(2048, "Invalid Turnstile token"),
});

export type ForgotPassword = z.infer<typeof forgotPasswordSchema>;

export const createAccountSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .email("Enter a valid email address"),
  password: z
    .string({ required_error: "Password is required" })
    .trim()
    .min(7, "Password must be at least 7 characters")
    .max(50, "Password must be less than 50 characters"),
  name: z
    .string({ required_error: "Full name is required" })
    .transform(stripEmoji)
    .pipe(
      z
        .string()
        .min(2, "Full name must be at least 2 characters")
        .max(30, "Full name must be 30 characters or less"),
    ),
  turnstileToken: z
    .string({ required_error: "Turnstile token is required" })
    .min(1, "Turnstile token is required")
    .max(2048, "Invalid Turnstile token"),
});

export type Signup = z.infer<typeof createAccountSchema>;

export const verifyResetPasswordSchema = z.object({
  password: z
    .string({ required_error: "Password is required" })
    .trim()
    .min(7, "Password must be at least 7 characters")
    .max(50, "Password must be less than 50 characters"),
  token: z
    .string({ required_error: "Token is required" })
    .uuid("Invalid or expired token"),
});

export type VerifyResetPassword = z.infer<typeof verifyResetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ required_error: "Current password is required" })
      .trim()
      .min(7, "Password must be at least 7 characters")
      .max(50, "Password must be less than 50 characters"),

    newPassword: z
      .string({ required_error: "New password is required" })
      .trim()
      .min(7, "Password must be at least 7 characters")
      .max(50, "Password must be less than 50 characters"),

    confirmPassword: z
      .string({ required_error: "Please confirm your password" })
      .trim()
      .min(7, "Password must be at least 7 characters")
      .max(50, "Password must be less than 50 characters"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type ChangePasswordData = z.infer<typeof changePasswordSchema>;

export const verifyEmailSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .email("Enter a valid email address"),
  token: z
    .string({ required_error: "Token is required" })
    .uuid("Invalid or expired token"),
});

export type VerifyEmail = z.infer<typeof verifyEmailSchema>;

export const createNewsletterSchema = z.object({
  teamId: z
    .string({ required_error: "Team is required" })
    .uuid("Invalid team ID"),
  name: z
    .string({ required_error: "Newsletter name is required" })
    .min(1, "Newsletter name is required")
    .max(35, "Newsletter name must be 35 characters or less"),
  slug: z
    .string({ required_error: "Slug is required" })
    .min(3, { message: "Slug must be at least 3 characters long." })
    .max(30, { message: "Slug must be 30 characters or less." })
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, {
      message:
        "Slug must only contain lowercase letters, numbers, and hyphens (-).",
    })
    .refine(
      (value) => !RESERVED_SLUGS_SET.has(value),
      (value) => ({
        message: `The slug '${value}' is reserved and cannot be used.`,
      }),
    ),
  description: z
    .string()
    .max(255, "Description must be 255 characters or less")
    .optional(),
  isPublic: z.boolean({ required_error: "Visibility setting is required" }),
  replyTo: z
    .string({ required_error: "Reply-to email address is required" })
    .email("Enter a valid reply-to email address")
    .max(255, "Email must be 255 characters or less"),
});

export type NewNewsletter = z.infer<typeof createNewsletterSchema>;

// One key pair (public + private) can be scoped down to only the
// capabilities it actually needs — e.g. a key embedded in a public signup
// form only ever needs `subscribers:write`, and should never also be able
// to read the subscriber list or send to it. Matches the 3 endpoints the
// external API exposes today (routes/api/v1/external/newsletters.ts).
export const API_KEY_SCOPES = [
  "subscribers:write",
  "subscribers:read",
  "posts:read",
  "newsletter:send",
] as const;

export type ApiKeyScope = (typeof API_KEY_SCOPES)[number];

export const apiKeyScopeSchema = z.enum(API_KEY_SCOPES, {
  errorMap: () => ({ message: "Invalid scope selected" }),
});

export const createApiKeySchema = z.object({
  scopes: z
    .array(apiKeyScopeSchema, {
      required_error: "At least one scope is required",
    })
    .min(1, "Select at least one scope"),
});

export type CreateApiKey = z.infer<typeof createApiKeySchema>;

export const newsletterWebhookSchema = z.object({
  url: z.string().url("Enter a valid webhook URL").optional(),
  secret: z
    .string()
    .min(1, "Webhook secret cannot be empty")
    .max(255, "Webhook secret must be 255 characters or less")
    .optional(),
  events: z
    .array(
      z.enum([
        "subscriber.created",
        "subscriber.confirmed",
        "subscriber.unsubscribed",
      ]),
      {
        required_error: "Select at least one webhook event",
      },
    )
    .min(1, "Select at least one webhook event")
    .max(3, "Too many webhook events selected")
    .optional(),
});

export type NewsletterWebhookConfig = z.infer<typeof newsletterWebhookSchema>;

export const updateNewsletterSchema = z.object({
  name: z
    .string()
    .min(1, "Newsletter name is required")
    .max(35, "Newsletter name must be 35 characters or less")
    .optional(),
  slug: z
    .string()
    .min(3, { message: "Slug must be at least 3 characters long." })
    .max(30, { message: "Slug must be 30 characters or less." })
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, {
      message:
        "Slug must only contain lowercase letters, numbers, and hyphens (-).",
    })
    .refine(
      (value) => !RESERVED_SLUGS_SET.has(value),
      (value) => ({
        message: `The slug '${value}' is reserved and cannot be used.`,
      }),
    )
    .optional(),
  description: z
    .string()
    .max(255, "Description must be 255 characters or less")
    .optional(),
  isPublic: z.boolean().optional(),
  removeBranding: z.boolean().optional(),
  emailTracking: z.boolean().optional(),
  webhooks: newsletterWebhookSchema.optional(),
  welcomeEmail: z
    .object({
      enabled: z.boolean().optional(),
      subject: z
        .string()
        .max(120, "Subject must be 120 characters or less")
        .optional(),
      body: z
        .string()
        .max(2000, "Body must be 2000 characters or less")
        .optional(),
    })
    .optional(),
  // Empty string clears it back to the initials fallback — see
  // updateNewsletter in apps/server/services/newsletters.ts.
  avatarUrl: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  // Empty string clears the reply-to header back to the sending domain default.
  replyTo: z
    .string()
    .email("Enter a valid reply-to email address")
    .max(255, "Email must be 255 characters or less")
    .optional()
    .or(z.literal("")),
});

export type UpdateNewsletter = z.infer<typeof updateNewsletterSchema>;

// Moves a newsletter to a different team the caller owns/admins — distinct
// from transferTeamOwnershipSchema below (handing off the *owner* role
// within the same team).
export const transferNewsletterToTeamSchema = z.object({
  teamId: z.string().uuid("Invalid team ID"),
});

export type TransferNewsletterToTeam = z.infer<
  typeof transferNewsletterToTeamSchema
>;

export const importSubscribersSchema = z.object({
  csvContent: z.string().min(1, "CSV content is required"),
});

export type ImportSubscribers = z.infer<typeof importSubscribersSchema>;

export const isValidUUID = z.object({
  id: z.string().uuid("Invalid UUID format"),
});

export const isValidEmail = z.object({
  email: z.string().email("Invalid email format"),
});

export const isValidToken = z.object({
  token: z
    .string({ required_error: "Token is required" })
    .min(60, "Invalid token format")
    .max(900, "Invalid token format"),
});

// Team schemas — replace the old per-newsletter member/invite schemas
// above (newsletters no longer have their own member list, see the schema
// comment above `teams` in packages/db/schema.ts).

export const createTeamSchema = z.object({
  name: z
    .string({ required_error: "Team name is required" })
    .min(1, "Team name is required")
    .max(35, "Team name must be 35 characters or less"),
  slug: z
    .string({ required_error: "Slug is required" })
    .min(3, { message: "Slug must be at least 3 characters long." })
    .max(30, { message: "Slug must be 30 characters or less." })
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, {
      message:
        "Slug must only contain lowercase letters, numbers, and hyphens (-).",
    })
    .refine(
      (value) => !RESERVED_SLUGS_SET.has(value),
      (value) => ({
        message: `The slug '${value}' is reserved and cannot be used.`,
      }),
    ),
});

export type NewTeam = z.infer<typeof createTeamSchema>;

export const updateTeamSchema = z.object({
  name: z
    .string()
    .min(1, "Team name is required")
    .max(35, "Team name must be 35 characters or less")
    .optional(),
  slug: createTeamSchema.shape.slug.optional(),
});

export type UpdateTeam = z.infer<typeof updateTeamSchema>;

const teamRoleValues = ["owner", "admin", "editor", "viewer"] as const;

// One canonical invite schema at both the service and route layer — the
// old newsletter invite schemas duplicated this (newNewsletterInviteSchema
// vs inviteUserToNewsletterSchema, identical minus `role`) for no reason.
export const inviteToTeamSchema = z.object({
  teamId: z
    .string({ required_error: "Team is required" })
    .uuid("Invalid team ID"),
  email: z
    .string({ required_error: "Email is required" })
    .email("Enter a valid email address"),
  role: z.enum(teamRoleValues, { required_error: "Role is required" }),
});

export type InviteToTeam = z.infer<typeof inviteToTeamSchema>;

// Token-based (the emailed accept-link token), not inviteId+acceptingUserId
// — the old acceptNewsletterInviteSchema trusted `acceptingUserId` straight
// from the request body instead of the session; this derives the accepting
// user from `c.get("user")` server-side instead, same as everything else.
export const acceptTeamInviteSchema = z.object({
  token: z
    .string({ required_error: "Invite token is required" })
    .min(1, "Invite token is required"),
});

export type AcceptTeamInvite = z.infer<typeof acceptTeamInviteSchema>;

export const updateTeamMemberRoleSchema = z.object({
  teamId: z
    .string({ required_error: "Team is required" })
    .uuid("Invalid team ID"),
  targetUserId: z
    .string({ required_error: "User is required" })
    .uuid("Invalid user ID"),
  role: z.enum(teamRoleValues, { required_error: "Role is required" }),
});

export type UpdateTeamMemberRole = z.infer<typeof updateTeamMemberRoleSchema>;

export const transferTeamOwnershipSchema = z.object({
  newOwnerUserId: z.string().uuid("Invalid user ID"),
});

export type TransferTeamOwnership = z.infer<typeof transferTeamOwnershipSchema>;

// `teamId` comes from the route param, not the body — same shape the old
// (now retired) /subscriptions/checkout body had, minus the userId concept.
export const teamCheckoutSchema = z.object({
  planSlug: z.enum(["hobby", "professional", "business", "enterprise"], {
    errorMap: () => ({ message: "Invalid plan selected" }),
  }),
  successUrl: z
    .string({ required_error: "Success URL is required" })
    .url("Enter a valid URL"),
  cancelUrl: z
    .string({ required_error: "Cancel URL is required" })
    .url("Enter a valid URL"),
});

export type TeamCheckout = z.infer<typeof teamCheckoutSchema>;

export const unsubscribeFromNewsletterSchema = z.object({
  newsletterId: z
    .string({ required_error: "Newsletter is required" })
    .min(1, "Newsletter is required"),
  email: z
    .string({ required_error: "Email is required" })
    .email("Enter a valid email address"),
});

export type UnsubscribeRequest = z.infer<
  typeof unsubscribeFromNewsletterSchema
>;

export const createNewsletterSubscriberSchema = z.object({
  name: z
    .string()
    .transform(stripEmoji)
    .pipe(
      z
        .string()
        .max(40, "Name must be 40 characters or less")
        .refine((value) => value.length === 0 || value.length >= 2, {
          message: "Enter a valid name",
        }),
    )
    .optional()
    .or(z.literal("")),
  email: z
    .string({ required_error: "Email is required" })
    .transform((val) => {
      const parts = val.trim().split("@");
      if (parts.length !== 2) return val;

      const [local, domain] = parts;
      if (!local || !domain) return val;

      const cleanLocal = local.split("+")[0];
      return `${cleanLocal || local}@${domain}`;
    })
    .pipe(z.string().email("Enter a valid email address")),
  newsletterId: z
    .string({ required_error: "Newsletter is required" })
    .min(1, "Newsletter is required"),
  source: z.enum(["website", "api", "manual", "csv_import"]).optional(),
});

export type CreateSubscriber = z.infer<typeof createNewsletterSubscriberSchema>;

export const createSegmentSchema = z.object({
  name: z
    .string({ required_error: "Segment name is required" })
    .min(1, "Segment name is required")
    .max(50, "Segment name must be 50 characters or less"),
  description: z
    .string()
    .max(200, "Description must be 200 characters or less")
    .optional()
    .or(z.literal("")),
});

export type CreateSegment = z.infer<typeof createSegmentSchema>;

export const updateProfileSchema = z
  .object({
    name: z
      .string({
        invalid_type_error: "Name must be a string.",
      })
      .transform(stripEmoji)
      .pipe(
        z
          .string()
          .min(1, { message: "Name cannot be empty." })
          .max(50, { message: "Name must be 50 characters or less." }),
      )
      .optional(),

    avatarUrl: z
      .string({
        invalid_type_error: "Avatar URL must be a string.",
      })
      .url({ message: "Invalid URL format for avatar." })
      .nullish(),
  })
  .partial();

export type UpdateProfile = z.infer<typeof updateProfileSchema>;

export const insertPostSchema = z.object({
  subject: z
    .string({ required_error: "Subject is required" })
    .min(4, "Subject must be at least 4 characters")
    .max(30, "Subject must be 30 characters or less"),
  body: z
    .string({ required_error: "Body is required" })
    .min(2, "Body must be at least 2 characters")
    .max(6000, "Body must be 6000 characters or less"),
  status: z.enum(["published", "draft"], {
    errorMap: () => ({
      message: "Status must be either 'published' or 'draft'",
    }),
  }),
  newsletterId: z
    .string({ required_error: "Newsletter is required" })
    .min(1, "Newsletter is required"),
  sentAt: z.coerce.date().optional(),
});

export type InsertPost = z.infer<typeof insertPostSchema>;

export const dashboardOverviewSchema = z.object({
  teamId: z.string().uuid().optional(),
  page: z.coerce
    .number({ invalid_type_error: "Page must be a number" })
    .min(1, "Page must be at least 1")
    .default(1),
  limit: z.coerce
    .number({ invalid_type_error: "Limit must be a number" })
    .min(1, "Limit must be at least 1")
    .max(100, "Limit cannot exceed 100")
    .default(10),
  sort: z
    .enum(["name", "activity", "newest", "oldest", "revenue", "subscribers"], {
      errorMap: () => ({ message: "Invalid sort option" }),
    })
    .optional(),
  search: z.string().optional(),
});

export type DashboardOverview = z.infer<typeof dashboardOverviewSchema>;

export const addDomainSchema = z.object({
  // Bare hostname only — no protocol/path. Lowercased and trimmed so
  // "Blog.John.dev" and "blog.john.dev " both land on the same row (the
  // `domains.name` column has a unique index).
  name: z
    .string({ required_error: "Domain is required" })
    .trim()
    .toLowerCase()
    .min(3, { message: "Enter a domain, e.g. news.yoursite.com" })
    .max(255, { message: "Domain must be 255 characters or less" })
    .regex(/^(?!:\/\/)([a-z0-9-]+\.)+[a-z]{2,}$/, {
      message: "Enter a valid domain, e.g. news.yoursite.com",
    }),
  // Optional — omit to verify the domain first and assign it to a
  // newsletter later (see the account-wide Domains page + `assignDomainSchema` below).
  newsletterId: z.string().uuid("Invalid newsletter ID").optional(),
});

export type AddDomain = z.infer<typeof addDomainSchema>;

export const assignDomainSchema = z.object({
  newsletterId: z.string().uuid("Pick a newsletter"),
});

export type AssignDomain = z.infer<typeof assignDomainSchema>;

export const faqMessagesSchema = z.object({
  messages: z.array(z.any()).min(1),
});
