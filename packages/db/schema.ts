import {
  pgTable,
  text,
  timestamp,
  boolean,
  uuid,
  serial,
  pgEnum,
  integer,
  jsonb,
  index,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const userAuthMethodEnum = pgEnum("user_auth_method", [
  "email",
  "google",
  "github",
]);
export const newsletterRoleEnum = pgEnum("newsletter_role", [
  "owner",
  "admin",
  "editor",
  "viewer",
]);
// Same 4 values as newsletterRoleEnum, kept as a separate enum (not reused)
// since it's a distinct concept scoped to teams, not newsletters — a team's
// role is what now actually gates access (see getTeamOrFail), newsletter-
// level roles are gone.
export const teamRoleEnum = pgEnum("team_role", [
  "owner",
  "admin",
  "editor",
  "viewer",
]);
export const userStatusEnum = pgEnum("user_status", [
  "active",
  "suspended",
  "read-only",
]);
export const userRoleEnum = pgEnum("user_role", [
  "user",
  "admin",
  "superadmin",
]);
export const emailStatusEnum = pgEnum("email_status", ["published", "draft"]);
export const subscriberStatusEnum = pgEnum("subscriber_status", [
  "subscribed",
  "unsubscribed",
  "pending",
  "bounced",
]);
export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "completed",
  "failed",
  "refunded",
  "cancelled",
]);
export const paymentProviderEnum = pgEnum("payment_provider", [
  "stripe",
  "paypal",
  "flutterwave",
  "paystack",
  "paddle",
  "manual",
]);
// Paddle's own subscription status vocabulary, verbatim — not our own
// invented enum. "canceled" is the terminal state; a subscription that's
// scheduled to cancel at period end stays "active" with
// teamSubscriptions.scheduledChange set instead (see that column).
export const paddleSubscriptionStatusEnum = pgEnum(
  "paddle_subscription_status",
  ["active", "trialing", "past_due", "paused", "canceled"],
);
export const emailTypeEnum = pgEnum("email_type", ["email", "web", "both"]);
export const newsletterSendStatusEnum = pgEnum("newsletter_send_status", [
  "sent",
  "blocked_rate_limit",
  "blocked_no_recipients",
  "blocked_moderation",
  "error",
]);
export const moderationVerdictEnum = pgEnum("moderation_verdict", [
  "clean",
  "review",
  "block",
]);

export const users = pgTable("users", {
  serial: serial("serial").primaryKey(),
  id: uuid("id").defaultRandom().notNull().unique(),
  providerId: text("provider_id"),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password"),
  emailVerifiedAt: timestamp("email_verified_at"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow().notNull().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().notNull(),
  authMethod: userAuthMethodEnum("auth_method").default("email"),
  status: userStatusEnum("status").default("active"),
  role: userRoleEnum("role").default("user"),
});

// A team owns one or more newsletters. Team membership *is* newsletter
// access — joining a team grants its role across every newsletter it owns
// (see getTeamOrFail in apps/server/utils/team-access.ts), replacing what
// used to be a separate per-newsletter member list. Sensitive actions
// (API keys, billing, deleting the team, transferring a newsletter to
// another team) still gate down to owner/admin — see each route's
// `allowedRoles` — team membership isn't a blanket "access to everything."
export const teams = pgTable("teams", {
  serial: serial("serial").primaryKey(),
  id: uuid("id").defaultRandom().notNull().unique(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const teamMembers = pgTable(
  "team_members",
  {
    serial: serial("serial").primaryKey(),
    id: uuid("id").defaultRandom().notNull().unique(),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: teamRoleEnum("role").default("viewer").notNull(),
    joinedAt: timestamp("joined_at").defaultNow(),
  },
  (table) => ({
    teamIdx: index("team_members_team_idx").on(table.teamId),
    userIdx: index("team_members_user_idx").on(table.userId),
    teamUserUnique: uniqueIndex("team_members_team_user_idx").on(
      table.teamId,
      table.userId,
    ),
  }),
);

// Email-based (not user-id-based, unlike the old newsletterInvites this
// replaces) so a team can invite someone who doesn't have an account yet —
// there was previously no invite UI anywhere in the dashboard to build on,
// so this is designed fresh rather than copying the old gap forward.
// `invitedToUserId` fills in once the invite is accepted (or immediately at
// invite time if the email already matches an existing user), `token` is
// what the emailed accept link carries, since an unregistered invitee has
// no session yet to identify them by.
export const teamInvites = pgTable(
  "team_invites",
  {
    serial: serial("serial").primaryKey(),
    id: uuid("id").defaultRandom().notNull().unique(),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    invitedByUserId: uuid("invited_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    invitedToUserId: uuid("invited_to_user_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    email: text("email").notNull(),
    role: teamRoleEnum("role").default("viewer").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    acceptedAt: timestamp("accepted_at"),
    revokedAt: timestamp("revoked_at"),
  },
  (table) => ({
    teamIdx: index("team_invites_team_idx").on(table.teamId),
    emailIdx: index("team_invites_email_idx").on(table.email),
    tokenIdx: uniqueIndex("team_invites_token_idx").on(table.token),
    // Same "plain unique, not partial" tradeoff the old newsletterInvites
    // made (one row per (team, email) ever, not just one *active* one) —
    // a revoked/expired invite blocks a fresh one to the same address
    // until the app-level insert path deletes/reuses the old row, since
    // drizzle-kit doesn't generate partial unique indexes cleanly.
    teamEmailUnique: uniqueIndex("team_invites_team_email_idx").on(
      table.teamId,
      table.email,
    ),
  }),
);

// A "newsletter" here is the whole publication: its subscribers, posts,
// domains, API keys, and the team that manages it — not a single issue.
// Renamed from "projects" (see packages/validations, apps/server,
// apps/dashboard for the matching rename) since that's what it actually is;
// `slug` has always been globally unique, so it's also the entire public
// URL segment (penna.dev/{slug}) with no per-user namespacing.
export const newsletters = pgTable("newsletters", {
  serial: serial("serial").primaryKey(),
  id: uuid("id").defaultRandom().notNull().unique(),
  teamId: uuid("team_id")
    .notNull()
    .references(() => teams.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  config: jsonb("config").default({}),
  isActive: boolean("is_active").default(true).notNull(),
  isPrivateAt: timestamp("is_private_at"),
  createdAt: timestamp("created_at").defaultNow().notNull().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().notNull(),
});

// Deprecated — replaced by teamMembers (see the comment above `teams`).
// Kept only as a migration source until every existing row has been copied
// into teamMembers and every call site repointed; not read by any live
// code path.
export const newsletterMembers = pgTable(
  "newsletter_members",
  {
    serial: serial("serial").primaryKey(),
    id: uuid("id").defaultRandom().notNull().unique(),
    newsletterId: uuid("newsletter_id")
      .notNull()
      .references(() => newsletters.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: newsletterRoleEnum("role").default("viewer").notNull(),
    joinedAt: timestamp("joined_at").defaultNow(),
  },
  (table) => ({
    newsletterIdx: index("newsletter_members_newsletter_idx").on(
      table.newsletterId,
    ),
    userIdx: index("newsletter_members_user_idx").on(table.userId),
    newsletterUserUnique: uniqueIndex(
      "newsletter_members_newsletter_user_idx",
    ).on(table.newsletterId, table.userId),
  }),
);

export const newsletterApiKeys = pgTable(
  "newsletter_api_keys",
  {
    serial: serial("serial").primaryKey(),
    id: uuid("id").defaultRandom().notNull().unique(),
    newsletterId: uuid("newsletter_id")
      .notNull()
      .references(() => newsletters.id, { onDelete: "cascade" }),
    publicKey: varchar("public_key", { length: 128 }).notNull().unique(),
    encryptedSecretKey: varchar("encrypted_secret_key", { length: 256 })
      .notNull()
      .unique(), // stored as encrypted
    // See API_KEY_SCOPES in packages/validations — defaults to full access
    // so keys created before this column existed keep working unchanged.
    scopes: jsonb("scopes")
      .$type<string[]>()
      .notNull()
      .default(["subscribers:write", "subscribers:read", "newsletter:send"]),
    lastUsedAt: timestamp("last_used_at"),
    createdAt: timestamp("created_at").defaultNow(),
    revokedAt: timestamp("revoked_at"),
  },
  (table) => ({
    newsletterIdx: index("api_keys_newsletter_idx").on(table.newsletterId),
    publickKeyIdx: index("api_keys_public_key_idx").on(table.publicKey),
  }),
);

export const emails = pgTable(
  "emails",
  {
    serial: serial("serial").primaryKey(),
    id: uuid("id").defaultRandom().notNull().unique(),
    newsletterId: uuid("newsletter_id")
      .notNull()
      .references(() => newsletters.id, { onDelete: "cascade" }),
    subject: text("subject").notNull(),
    body: text("body").notNull(), // encrypted
    sentAt: timestamp("sent_at").defaultNow().notNull().notNull(),
    status: emailStatusEnum("status").notNull(),
    // Set when the send workflow's content-moderation check blocks this
    // post (see services/workflows/steps.ts) — `status` gets reverted to
    // "draft" at the same time, since there's no dedicated "blocked" status.
    // Cleared on the next publish/schedule attempt so a stale reason never
    // lingers after a resend. Null in the ordinary unblocked case.
    moderationBlockedAt: timestamp("moderation_blocked_at"),
    moderationBlockedReason: text("moderation_blocked_reason"),
    moderationBlockedCategory: text("moderation_blocked_category"),
    // Null means "send to all subscribed subscribers". A non-null array
    // scopes the send to only the subscribers in those segments. Set by
    // the dashboard composer when the user selects specific segments.
    segmentIds: jsonb("segment_ids").$type<string[]>(),
  },
  (table) => ({
    newsletterIdx: index("emails_newsletter_idx").on(table.newsletterId),
    statusIdx: index("emails_status_idx").on(table.status),
  }),
);

// One row per delivered campaign recipient. The opaque token lets open and
// click endpoints attribute activity without exposing an email address.
export const emailRecipients = pgTable(
  "email_recipients",
  {
    id: uuid("id").defaultRandom().notNull().unique(),
    emailId: uuid("email_id")
      .notNull()
      .references(() => emails.id, { onDelete: "cascade" }),
    newsletterId: uuid("newsletter_id")
      .notNull()
      .references(() => newsletters.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    token: uuid("token").defaultRandom().notNull().unique(),
    openedAt: timestamp("opened_at"),
    clickedAt: timestamp("clicked_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    emailIdx: index("email_recipients_email_idx").on(table.emailId),
    tokenIdx: uniqueIndex("email_recipients_token_idx").on(table.token),
    recipientUnique: uniqueIndex("email_recipients_email_recipient_idx").on(
      table.emailId,
      table.email,
    ),
  }),
);

// Daily, aggregate views of public newsletter and post pages. No visitor
// identifiers are stored; this is intentionally a count-only metric.
export const publicPageViews = pgTable(
  "public_page_views",
  {
    id: serial("id").primaryKey(),
    newsletterId: uuid("newsletter_id")
      .notNull()
      .references(() => newsletters.id, { onDelete: "cascade" }),
    pageKey: text("page_key").notNull().default(""),
    postId: uuid("post_id").references(() => emails.id, {
      onDelete: "cascade",
    }),
    day: timestamp("day", { mode: "date" }).notNull(),
    views: integer("views").notNull().default(0),
  },
  (table) => ({
    newsletterDayIdx: index("public_page_views_newsletter_day_idx").on(
      table.newsletterId,
      table.day,
    ),
    pageDayUnique: uniqueIndex("public_page_views_page_day_unique").on(
      table.newsletterId,
      table.pageKey,
      table.day,
    ),
  }),
);

export const domains = pgTable(
  "domains",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    // Nullable: a domain can be verified before it's attached to any
    // newsletter (see the account-wide Domains page) and assigned to one
    // later — see `assignDomainToNewsletter` in services/domains.ts.
    newsletterId: uuid("newsletter_id").references(() => newsletters.id, {
      onDelete: "cascade",
    }),
    // Who verified this domain. Doubles as the permission check for an
    // unassigned domain (no newsletter members to check yet) and stays set
    // after assignment for provenance, though newsletter membership takes
    // over as the actual permission check at that point.
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    name: varchar("name", { length: 255 }).notNull().unique(), // e.g. "blog.john.dev"
    verified: boolean("verified").default(false).notNull(),

    dkimKey: text("dkim_key"), // public key you provide
    txtRecord: text("txt_record"), // record user adds to DNS
    spfRecord: text("spf_record"), // optional for sending
    cnameRecord: text("cname_record"), // for web domain use

    type: emailTypeEnum("type").default("email"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    newsletterIdx: index("domains_newsletter_idx").on(table.newsletterId),
    nameIdx: uniqueIndex("domains_name_idx").on(table.name),
  }),
);

export const subscribers = pgTable(
  "subscribers",
  {
    serial: serial("serial").primaryKey(),
    id: uuid("id").defaultRandom().notNull().unique(),
    newsletterId: uuid("newsletter_id")
      .notNull()
      .references(() => newsletters.id, { onDelete: "cascade" }),
    name: text("name"),
    email: text("email").notNull(),
    source: text("source").default("unknown").notNull(),
    status: subscriberStatusEnum("status").default("subscribed").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull().notNull(),
  },
  (table) => ({
    newsletterIdx: index("subscribers_newsletter_idx").on(table.newsletterId),
    statusIdx: index("subscribers_status_idx").on(table.status),
    newsletterEmailUnique: uniqueIndex("subscribers_newsletter_email_idx").on(
      table.newsletterId,
      table.email,
    ),
  }),
);

// Deprecated — replaced by teamInvites (see the comment above `teams`).
// Kept only as a migration source; not read by any live code path.
export const newsletterInvites = pgTable(
  "newsletter_invites",
  {
    serial: serial("serial").primaryKey(),
    id: uuid("id").defaultRandom().notNull().unique(),
    newsletterId: uuid("newsletter_id")
      .notNull()
      .references(() => newsletters.id, { onDelete: "cascade" }),
    invitedByUserId: uuid("invited_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    invitedToUserId: uuid("invited_to_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: newsletterRoleEnum("role").default("viewer").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull().notNull(),
    acceptedAt: timestamp("accepted_at"),
    revokedAt: timestamp("revoked_at"),
  },
  (table) => ({
    newsletterIdx: index("newsletter_invites_newsletter_idx").on(
      table.newsletterId,
    ),
    invitedToUserIdx: index("newsletter_invites_invited_to_user_idx").on(
      table.invitedToUserId,
    ),
    newsletterToUserUnique: uniqueIndex(
      "newsletter_invites_newsletter_to_user_idx",
    ).on(table.newsletterId, table.invitedToUserId),
  }),
);

export const payments = pgTable(
  "payments",
  {
    serial: serial("serial").primaryKey(),
    id: uuid("id").defaultRandom().notNull().unique(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    newsletterId: uuid("newsletter_id").references(() => newsletters.id, {
      onDelete: "set null",
    }),
    provider: paymentProviderEnum("provider").notNull(),
    amount: integer("amount").notNull(),
    currency: text("currency").notNull().default("USD"),
    reference: text("reference").notNull().unique(),
    status: paymentStatusEnum("status").notNull().default("pending"),
    metadata: jsonb("metadata").default({}),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    userIdx: index("payments_user_idx").on(table.userId),
    newsletterIdx: index("payments_newsletter_idx").on(table.newsletterId),
    statusIdx: index("payments_status_idx").on(table.status),
  }),
);

/**
 * One row per real Paddle subscription for a team — per-seat billing,
 * `quantity` tracks the team's member count. Deliberately not unique on
 * `teamId` alone: if a team's subscription is ever fully replaced (rare —
 * normally the same subscription is updated in place via
 * `paddle.subscriptions.update`), the old row stays as history and
 * `getTeamPlan` always reads the most recent active/trialing row for this
 * team and resolves to Hobby when there is no live subscription.
 */
export const teamSubscriptions = pgTable(
  "team_subscriptions",
  {
    serial: serial("serial").primaryKey(),
    id: uuid("id").defaultRandom().notNull().unique(),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    paddleSubscriptionId: text("paddle_subscription_id").notNull().unique(),
    paddleCustomerId: text("paddle_customer_id").notNull(),
    // "professional" | "business" — reverse-mapped from priceId at webhook
    // time (see PRICE_ID_TO_PLAN_SLUG in services/paddle.ts), not stored as
    // a PlanSlug-typed enum here since this table shouldn't need a
    // migration every time the plan catalog changes.
    planSlug: text("plan_slug").notNull(),
    priceId: text("price_id").notNull(),
    status: paddleSubscriptionStatusEnum("status").notNull(),
    quantity: integer("quantity").notNull().default(1),
    // Raw {action, effectiveAt} from Paddle's `scheduledChange`, or null —
    // e.g. "cancels at period end" without touching `status` early.
    scheduledChange: jsonb("scheduled_change"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    teamIdx: index("team_subscriptions_team_idx").on(table.teamId),
    statusIdx: index("team_subscriptions_status_idx").on(table.status),
  }),
);

export const verification = pgTable("verification", {
  serial: serial("serial").primaryKey(),
  id: uuid("id").defaultRandom().notNull().unique(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  type: text("type").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const refreshTokens = pgTable(
  "refresh_tokens",
  {
    serial: serial("serial").primaryKey(),
    id: uuid("id").defaultRandom().notNull().unique(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token: text("token").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    revoked: boolean("revoked").notNull().default(false),
    userAgent: text("user_agent").notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    userIdx: index("refresh_tokens_user_idx").on(table.userId),
  }),
);

export const passwordResets = pgTable(
  "password_resets",
  {
    serial: serial("serial").primaryKey(),
    id: uuid("id").defaultRandom().notNull().unique(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token: text("token").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    used: boolean("used").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull().notNull(),
  },
  (table) => ({
    userIdx: index("password_resets_user_idx").on(table.userId),
  }),
);

export const segments = pgTable(
  "segments",
  {
    serial: serial("serial").primaryKey(),
    id: uuid("id").defaultRandom().notNull().unique(),
    newsletterId: uuid("newsletter_id")
      .notNull()
      .references(() => newsletters.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    criteria: jsonb("criteria").default({}), // stores filtering criteria
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    newsletterIdx: index("segments_newsletter_idx").on(table.newsletterId),
  }),
);

export const segmentSubscribers = pgTable(
  "segment_subscribers",
  {
    serial: serial("serial").primaryKey(),
    id: uuid("id").defaultRandom().notNull().unique(),
    segmentId: uuid("segment_id")
      .notNull()
      .references(() => segments.id, { onDelete: "cascade" }),
    subscriberId: uuid("subscriber_id")
      .notNull()
      .references(() => subscribers.id, { onDelete: "cascade" }),
    addedAt: timestamp("added_at").defaultNow().notNull(),
  },
  (table) => ({
    segmentIdx: index("segment_subscribers_segment_idx").on(table.segmentId),
    subscriberIdx: index("segment_subscribers_subscriber_idx").on(
      table.subscriberId,
    ),
    segmentSubscriberUnique: uniqueIndex(
      "segment_subscribers_segment_subscriber_idx",
    ).on(table.segmentId, table.subscriberId),
  }),
);

/**
 * One row per attempted external-API newsletter send (`POST
 * .../newsletters/send`), whether it went out, was blocked (rate limit, no
 * resolvable recipients, moderation) or errored. Gives newsletter owners
 * and admins an audit trail for abuse review, independent of the `emails`
 * table (which is dashboard-composed campaigns, not raw API sends).
 */
export const newsletterSendLogs = pgTable(
  "newsletter_send_logs",
  {
    serial: serial("serial").primaryKey(),
    id: uuid("id").defaultRandom().notNull().unique(),
    newsletterId: uuid("newsletter_id")
      .notNull()
      .references(() => newsletters.id, { onDelete: "cascade" }),
    apiKeyId: uuid("api_key_id")
      .notNull()
      .references(() => newsletterApiKeys.id, { onDelete: "cascade" }),
    subject: text("subject").notNull(),
    recipientCount: integer("recipient_count").notNull().default(0),
    skippedNonSubscribers: integer("skipped_non_subscribers")
      .notNull()
      .default(0),
    status: newsletterSendStatusEnum("status").notNull(),
    moderationVerdict: moderationVerdictEnum("moderation_verdict"),
    moderationCategory: text("moderation_category"),
    moderationReason: text("moderation_reason"),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    newsletterIdx: index("newsletter_send_logs_newsletter_idx").on(
      table.newsletterId,
    ),
    createdAtIdx: index("newsletter_send_logs_created_at_idx").on(
      table.createdAt,
    ),
  }),
);

export const newsletterSendLogRelations = relations(
  newsletterSendLogs,
  ({ one }) => ({
    newsletter: one(newsletters, {
      fields: [newsletterSendLogs.newsletterId],
      references: [newsletters.id],
    }),
    apiKey: one(newsletterApiKeys, {
      fields: [newsletterSendLogs.apiKeyId],
      references: [newsletterApiKeys.id],
    }),
  }),
);

export const newsletterInviteRelations = relations(
  newsletterInvites,
  ({ one }) => ({
    newsletter: one(newsletters, {
      fields: [newsletterInvites.newsletterId],
      references: [newsletters.id],
    }),
    invitedBy: one(users, {
      fields: [newsletterInvites.invitedByUserId],
      references: [users.id],
      relationName: "invited_by_user",
    }),
    invitedTo: one(users, {
      fields: [newsletterInvites.invitedToUserId],
      references: [users.id],
      relationName: "invited_to_user",
    }),
  }),
);

export const domainRelations = relations(domains, ({ one }) => ({
  newsletter: one(newsletters, {
    fields: [domains.newsletterId],
    references: [newsletters.id],
  }),
  createdBy: one(users, {
    fields: [domains.createdByUserId],
    references: [users.id],
  }),
}));

export const userRelations = relations(users, ({ many }) => ({
  refreshTokens: many(refreshTokens),
  passwordResets: many(passwordResets),
  payments: many(payments),
  newsletterMemberships: many(newsletterMembers), // deprecated, see schema comment
  teamMemberships: many(teamMembers),
}));

export const teamRelations = relations(teams, ({ many }) => ({
  members: many(teamMembers),
  invites: many(teamInvites),
  newsletters: many(newsletters),
  subscriptions: many(teamSubscriptions),
}));

export const teamSubscriptionRelations = relations(
  teamSubscriptions,
  ({ one }) => ({
    team: one(teams, {
      fields: [teamSubscriptions.teamId],
      references: [teams.id],
    }),
  }),
);

export const teamMemberRelations = relations(teamMembers, ({ one }) => ({
  team: one(teams, {
    fields: [teamMembers.teamId],
    references: [teams.id],
  }),
  user: one(users, {
    fields: [teamMembers.userId],
    references: [users.id],
  }),
}));

export const teamInviteRelations = relations(teamInvites, ({ one }) => ({
  team: one(teams, {
    fields: [teamInvites.teamId],
    references: [teams.id],
  }),
  invitedBy: one(users, {
    fields: [teamInvites.invitedByUserId],
    references: [users.id],
    relationName: "team_invited_by_user",
  }),
  invitedTo: one(users, {
    fields: [teamInvites.invitedToUserId],
    references: [users.id],
    relationName: "team_invited_to_user",
  }),
}));

export const newsletterRelations = relations(newsletters, ({ one, many }) => ({
  team: one(teams, {
    fields: [newsletters.teamId],
    references: [teams.id],
  }),
  emails: many(emails),
  subscribers: many(subscribers),
  payments: many(payments),
  apiKeys: many(newsletterApiKeys),
  members: many(newsletterMembers), // deprecated, see schema comment
  invites: many(newsletterInvites), // deprecated, see schema comment
  segments: many(segments),
  newsletterSendLogs: many(newsletterSendLogs),
}));

export const newsletterMemberRelations = relations(
  newsletterMembers,
  ({ one }) => ({
    newsletter: one(newsletters, {
      fields: [newsletterMembers.newsletterId],
      references: [newsletters.id],
    }),
    user: one(users, {
      fields: [newsletterMembers.userId],
      references: [users.id],
    }),
  }),
);

export const apiKeyRelations = relations(newsletterApiKeys, ({ one }) => ({
  newsletter: one(newsletters, {
    fields: [newsletterApiKeys.newsletterId],
    references: [newsletters.id],
  }),
}));

export const emailRelations = relations(emails, ({ one }) => ({
  newsletter: one(newsletters, {
    fields: [emails.newsletterId],
    references: [newsletters.id],
  }),
}));

export const subscriberRelations = relations(subscribers, ({ one }) => ({
  newsletter: one(newsletters, {
    fields: [subscribers.newsletterId],
    references: [newsletters.id],
  }),
}));

export const refreshTokenRelations = relations(refreshTokens, ({ one }) => ({
  user: one(users, {
    fields: [refreshTokens.userId],
    references: [users.id],
  }),
}));

export const passwordResetRelations = relations(passwordResets, ({ one }) => ({
  user: one(users, {
    fields: [passwordResets.userId],
    references: [users.id],
  }),
}));

export const paymentRelations = relations(payments, ({ one }) => ({
  user: one(users, {
    fields: [payments.userId],
    references: [users.id],
  }),
  newsletter: one(newsletters, {
    fields: [payments.newsletterId],
    references: [newsletters.id],
  }),
}));

export const segmentRelations = relations(segments, ({ one, many }) => ({
  newsletter: one(newsletters, {
    fields: [segments.newsletterId],
    references: [newsletters.id],
  }),
  subscribers: many(segmentSubscribers),
}));

export const segmentSubscriberRelations = relations(
  segmentSubscribers,
  ({ one }) => ({
    segment: one(segments, {
      fields: [segmentSubscribers.segmentId],
      references: [segments.id],
    }),
    subscriber: one(subscribers, {
      fields: [segmentSubscribers.subscriberId],
      references: [subscribers.id],
    }),
  }),
);
