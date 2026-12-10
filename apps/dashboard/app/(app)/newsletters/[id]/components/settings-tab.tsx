"use client";

import {
  useDeleteNewsletter,
  useUpdateNewsletter,
  useTransferNewsletterToTeam,
} from "@/hooks/use-newsletters";
import { useTeams } from "@/hooks/use-teams";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateNewsletterSchema } from "@workspace/validations";
import type { UpdateNewsletter } from "@workspace/validations";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@workspace/ui/components/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { CopyButton } from "@workspace/ui/components/copy-button";
import { cn } from "@workspace/ui/lib/utils";
import { Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@workspace/ui/components/alert-dialog";
import { ApiKeysTab as NewsletterApiKeysTab } from "./api-keys-tab";
import { Textarea } from "@workspace/ui/components/textarea";
import { EntityAvatar } from "@workspace/ui/components/entity-avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  InfoIcon,
  InternetIcon,
  LockIcon,
  TrashIcon,
  UsersRoundIcon,
} from "@hugeicons/core-free-icons";
import { toast } from "sonner";

interface SettingsTabProps {
  newsletter: {
    id: string;
    slug: string;
    name: string;
    description: string;
    isPublic: boolean;
    isPrivateAt: string | null;
    config?: {
      removeBranding?: boolean;
      avatarUrl?: string | null;
      emailTracking?: boolean;
      replyTo?: string | null;
      welcomeEmail?: {
        enabled?: boolean;
        subject?: string;
        body?: string;
      };
    } | null;
    canRemoveBranding: boolean;
    canUseCustomDomain: boolean;
    canUseEmailTracking: boolean;
    teamId?: string;
    teamName?: string;
    teamSlug?: string;
  };
}

const WEB_URL = process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";

const NAV_ITEMS = [
  { id: "general", label: "General" },
  { id: "sending", label: "Sending" },
  { id: "welcome-email", label: "Welcome Email" },
  { id: "tracking", label: "Tracking" },
  { id: "branding", label: "Branding" },
  { id: "api-keys", label: "API Keys" },
  { id: "team", label: "Team" },
  { id: "danger", label: "Danger Zone" },
] as const;

export function SettingsTab({ newsletter }: SettingsTabProps) {
  const router = useRouter();

  // Each section gets its own mutation so loading states are isolated.
  const { mutate: saveGeneral, isPending: isSavingGeneral } =
    useUpdateNewsletter(newsletter.id);
  const { mutate: saveSending, isPending: isSavingSending } =
    useUpdateNewsletter(newsletter.id);
  const { mutate: saveWelcome, isPending: isSavingWelcome } =
    useUpdateNewsletter(newsletter.id);
  const { mutate: saveTracking } = useUpdateNewsletter(newsletter.id);
  const { mutate: saveBranding } = useUpdateNewsletter(newsletter.id);
  const { mutate: deleteNewsletter, isPending: isDeleting } =
    useDeleteNewsletter();
  const { mutate: transferToTeam, isPending: isTransferringTeam } =
    useTransferNewsletterToTeam(newsletter.id);
  const { data: myTeams } = useTeams();
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");
  const [activeSection, setActiveSection] = useState<string>("general");

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  const transferableTeams = (myTeams ?? []).filter(
    (t) =>
      t.id !== newsletter.teamId && (t.role === "owner" || t.role === "admin"),
  );

  // ── General form ──────────────────────────────────────────────────────────
  const form = useForm<UpdateNewsletter>({
    resolver: zodResolver(updateNewsletterSchema),
    defaultValues: {
      name: newsletter.name,
      slug: newsletter.slug,
      description: newsletter?.description,
      isPublic: !newsletter.isPrivateAt,
      avatarUrl: newsletter.config?.avatarUrl || "",
    },
  });

  const watchedSlug = useWatch({ control: form.control, name: "slug" });
  const watchedIsPublic = useWatch({ control: form.control, name: "isPublic" });
  const watchedName = useWatch({ control: form.control, name: "name" });
  const watchedAvatarUrl = useWatch({
    control: form.control,
    name: "avatarUrl",
  });
  const previewUrl = `${WEB_URL}/${watchedSlug || newsletter.slug}`;

  function onSubmitGeneral(values: UpdateNewsletter) {
    const nextSlug = values.slug;
    saveGeneral(values, {
      onSuccess: () => {
        form.reset(values);
        if (nextSlug && nextSlug !== newsletter.slug) {
          router.replace(`/newsletters/${nextSlug}/settings`);
        }
      },
    });
  }

  // ── Sending (reply-to) ───────────────────────────────────────────────────
  const [replyTo, setReplyTo] = useState(newsletter.config?.replyTo ?? "");
  const [replyToError, setReplyToError] = useState("");

  useEffect(() => {
    setReplyTo(newsletter.config?.replyTo ?? "");
  }, [newsletter.config?.replyTo]);

  function saveReplyTo() {
    if (replyTo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyTo)) {
      setReplyToError("Enter a valid email address.");
      return;
    }
    setReplyToError("");
    saveSending({ replyTo });
  }

  // ── Welcome email ────────────────────────────────────────────────────────
  const [welcomeSettings, setWelcomeSettings] = useState({
    enabled: !!newsletter.config?.welcomeEmail?.enabled,
    subject:
      newsletter.config?.welcomeEmail?.subject ||
      `Welcome to ${newsletter.name}`,
    body:
      newsletter.config?.welcomeEmail?.body ||
      "Thanks for subscribing — we're glad to have you.",
  });

  useEffect(() => {
    setWelcomeSettings({
      enabled: !!newsletter.config?.welcomeEmail?.enabled,
      subject:
        newsletter.config?.welcomeEmail?.subject ||
        `Welcome to ${newsletter.name}`,
      body:
        newsletter.config?.welcomeEmail?.body ||
        "Thanks for subscribing — we're glad to have you.",
    });
  }, [newsletter.config, newsletter.name]);

  function saveWelcomeEmail() {
    saveWelcome({ welcomeEmail: welcomeSettings });
  }

  // ── Tracking / branding (instant toggles, no save button) ────────────────
  function toggleEmailTracking(enable: boolean) {
    if (enable && !newsletter.canUseEmailTracking) return;
    saveTracking({ emailTracking: enable });
  }

  function toggleBranding(removeBranding: boolean) {
    if (removeBranding && !newsletter.canRemoveBranding) return;
    saveBranding({ removeBranding });
  }

  // ── Sidebar scroll spy ────────────────────────────────────────────────────
  function scrollTo(id: string) {
    sectionRefs.current[id]?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    setActiveSection(id);
  }

  return (
    <div className="flex gap-8 relative">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col gap-0.5 w-40 shrink-0 sticky top-6 h-fit">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => scrollTo(item.id)}
            className={cn(
              "text-left text-sm px-3 py-1.5 rounded-md transition-colors w-full",
              activeSection === item.id
                ? "bg-muted font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
              item.id === "danger" && "text-destructive hover:text-destructive",
            )}
          >
            {item.label}
          </button>
        ))}
      </aside>

      {/* Sections */}
      <div className="flex-1 space-y-6 min-w-0">
        {/* ── General ── */}
        <section
          ref={(el) => {
            sectionRefs.current["general"] = el;
          }}
        >
          <Card>
            <CardHeader>
              <CardTitle>General</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmitGeneral)}
                  className="space-y-5"
                  id="general-settings-form"
                >
                  <FormField
                    control={form.control}
                    name="avatarUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Logo</FormLabel>
                        <div className="flex items-center gap-4">
                          <EntityAvatar
                            name={watchedName || newsletter.name}
                            imageUrl={watchedAvatarUrl}
                            className="size-14"
                          />
                          <FormControl>
                            <Input
                              placeholder="https://example.com/logo.png"
                              {...field}
                            />
                          </FormControl>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Leave blank to use initials.
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input placeholder="My Newsletter" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="slug"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-1.5">
                          Slug
                          <Tooltip>
                            <TooltipTrigger type="button">
                              <HugeiconsIcon
                                icon={InfoIcon}
                                className="w-3.5 h-3.5 text-muted-foreground"
                              />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-60">
                              Changing the slug updates all URLs for this
                              newsletter, including the public archive page.
                              You'll be redirected here after saving.
                            </TooltipContent>
                          </Tooltip>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="my-newsletter" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="A short description"
                            rows={3}
                            {...field}
                          />
                        </FormControl>
                        <p className="text-xs text-muted-foreground">
                          Supports **bold**, *italic*, and [links](url).
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="isPublic"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-1.5">
                          Visibility
                          <Tooltip>
                            <TooltipTrigger type="button">
                              <HugeiconsIcon
                                icon={InfoIcon}
                                className="w-3.5 h-3.5 text-muted-foreground"
                              />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-60">
                              Only affects the public archive page — emails
                              always send regardless.
                            </TooltipContent>
                          </Tooltip>
                        </FormLabel>
                        <div className="grid grid-cols-2 gap-3">
                          <div
                            className={cn(
                              "cursor-pointer border rounded-lg p-4 flex flex-col gap-1.5 transition-all hover:border-primary/50",
                              field.value === true
                                ? "border-primary bg-primary/5 ring-1 ring-primary"
                                : "bg-card",
                            )}
                            onClick={() => field.onChange(true)}
                          >
                            <div className="flex items-center gap-2 font-medium text-sm">
                              <HugeiconsIcon
                                icon={InternetIcon}
                                className="w-4 h-4"
                              />
                              Public
                            </div>
                          </div>
                          <div
                            className={cn(
                              "cursor-pointer border rounded-lg p-4 flex flex-col gap-1.5 transition-all hover:border-primary/50",
                              field.value === false
                                ? "border-primary bg-primary/5 ring-1 ring-primary"
                                : "bg-card",
                            )}
                            onClick={() => field.onChange(false)}
                          >
                            <div className="flex items-center gap-2 font-medium text-sm">
                              <HugeiconsIcon
                                icon={LockIcon}
                                className="w-4 h-4"
                              />
                              Private
                            </div>
                          </div>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-1.5">
                    <p className="text-sm font-medium">Public URL</p>
                    <div className="flex items-center gap-2">
                      <Input
                        readOnly
                        value={previewUrl}
                        className="font-mono text-xs"
                      />
                      <CopyButton content={previewUrl} type="button" />
                    </div>
                    {!watchedIsPublic && (
                      <p className="text-xs text-muted-foreground">
                        Set to Public for this to be visible.
                      </p>
                    )}
                  </div>
                </form>
              </Form>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
              <Button
                type="submit"
                form="general-settings-form"
                disabled={isSavingGeneral || !form.formState.isDirty}
              >
                {isSavingGeneral && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                Save
              </Button>
            </CardFooter>
          </Card>
        </section>

        {/* ── Sending ── */}
        <section
          ref={(el) => {
            sectionRefs.current["sending"] = el;
          }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-1.5">
                Sending
                <Tooltip>
                  <TooltipTrigger type="button">
                    <HugeiconsIcon
                      icon={InfoIcon}
                      className="w-3.5 h-3.5 text-muted-foreground"
                    />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-60">
                    Sending addresses like {newsletter.slug}
                    @newsletter.penna.dev don't receive replies. Set an address
                    here so subscriber replies reach you.
                  </TooltipContent>
                </Tooltip>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                <p className="text-sm font-medium">Reply-To Address</p>
                <Input
                  type="email"
                  value={replyTo}
                  onChange={(e) => {
                    setReplyTo(e.target.value);
                    setReplyToError("");
                  }}
                  placeholder="hello@yoursite.com"
                  className={replyToError ? "border-destructive" : ""}
                />
                {replyToError && (
                  <p className="text-xs text-destructive">{replyToError}</p>
                )}
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
              <Button onClick={saveReplyTo} disabled={isSavingSending}>
                {isSavingSending && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                Save
              </Button>
            </CardFooter>
          </Card>
        </section>

        {/* ── Welcome Email ── */}
        <section
          ref={(el) => {
            sectionRefs.current["welcome-email"] = el;
          }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Welcome Email</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div
                  className={cn(
                    "cursor-pointer border rounded-lg p-4 transition-all hover:border-primary/50",
                    !welcomeSettings.enabled
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "bg-card",
                  )}
                  onClick={() =>
                    setWelcomeSettings((p) => ({ ...p, enabled: false }))
                  }
                >
                  <p className="font-medium text-sm">Off</p>
                </div>
                <div
                  className={cn(
                    "cursor-pointer border rounded-lg p-4 transition-all hover:border-primary/50",
                    welcomeSettings.enabled
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "bg-card",
                  )}
                  onClick={() =>
                    setWelcomeSettings((p) => ({ ...p, enabled: true }))
                  }
                >
                  <p className="font-medium text-sm">On</p>
                </div>
              </div>

              {welcomeSettings.enabled && (
                <div className="space-y-3 rounded-lg border bg-muted/20 p-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Subject</label>
                    <Input
                      value={welcomeSettings.subject}
                      onChange={(e) =>
                        setWelcomeSettings((p) => ({
                          ...p,
                          subject: e.target.value,
                        }))
                      }
                      placeholder={`Welcome to ${newsletter.name}`}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">Message</label>
                    <Textarea
                      value={welcomeSettings.body}
                      onChange={(e) =>
                        setWelcomeSettings((p) => ({
                          ...p,
                          body: e.target.value,
                        }))
                      }
                      rows={5}
                      placeholder="Thanks for subscribing."
                    />
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
              <Button onClick={saveWelcomeEmail} disabled={isSavingWelcome}>
                {isSavingWelcome && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                Save
              </Button>
            </CardFooter>
          </Card>
        </section>

        {/* ── Tracking ── */}
        <section
          ref={(el) => {
            sectionRefs.current["tracking"] = el;
          }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tooltip>
                  <TooltipTrigger type="button">
                    <HugeiconsIcon
                      icon={InfoIcon}
                      className="w-3.5 h-3.5 text-muted-foreground"
                    />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-60">
                    Tracking pixels can increase the chance your messages are
                    marked as spam.
                  </TooltipContent>
                </Tooltip>
                Email Tracking
                <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  Pro
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <div
                  className={cn(
                    "cursor-pointer border rounded-lg p-4 flex flex-col gap-1.5 transition-all hover:border-primary/50",
                    !newsletter.config?.emailTracking
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "bg-card",
                  )}
                  onClick={() => toggleEmailTracking(false)}
                >
                  <p className="font-medium text-sm">Off</p>
                  <p className="text-xs text-muted-foreground">Default</p>
                </div>
                <div
                  className={cn(
                    "border rounded-lg p-4 flex flex-col gap-1.5 transition-all",
                    !newsletter.canUseEmailTracking
                      ? "opacity-60 cursor-not-allowed bg-muted/30"
                      : "cursor-pointer hover:border-primary/50",
                    newsletter.config?.emailTracking
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "bg-card",
                  )}
                  onClick={() => toggleEmailTracking(true)}
                  aria-disabled={!newsletter.canUseEmailTracking}
                >
                  <div className="flex items-center gap-1.5">
                    {!newsletter.canUseEmailTracking && (
                      <HugeiconsIcon
                        icon={LockIcon}
                        className="w-3.5 h-3.5 text-muted-foreground"
                      />
                    )}
                    <p className="font-medium text-sm">On</p>
                  </div>
                  {!newsletter.canUseEmailTracking && (
                    <p className="text-xs text-muted-foreground">
                      Requires Pro +{" "}
                      <Link
                        href={`/newsletters/${newsletter.slug}/domains`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-primary underline underline-offset-2"
                      >
                        verified domain
                      </Link>
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* ── Branding ── */}
        <section
          ref={(el) => {
            sectionRefs.current["branding"] = el;
          }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Branding
                <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  Pro
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <div
                  className={cn(
                    "cursor-pointer border rounded-lg p-4 flex flex-col gap-1.5 transition-all hover:border-primary/50",
                    !newsletter.config?.removeBranding
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "bg-card",
                  )}
                  onClick={() => toggleBranding(false)}
                >
                  <p className="font-medium text-sm">Show Penna branding</p>
                </div>
                <div
                  className={cn(
                    "border rounded-lg p-4 flex flex-col gap-1.5 transition-all",
                    !newsletter.canRemoveBranding
                      ? "opacity-60 cursor-not-allowed bg-muted/30"
                      : "cursor-pointer hover:border-primary/50",
                    newsletter.config?.removeBranding &&
                      newsletter.canRemoveBranding
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "bg-card",
                  )}
                  onClick={() => toggleBranding(true)}
                  aria-disabled={!newsletter.canRemoveBranding}
                >
                  <div className="flex items-center gap-1.5">
                    {!newsletter.canRemoveBranding && (
                      <HugeiconsIcon
                        icon={LockIcon}
                        className="w-3.5 h-3.5 text-muted-foreground"
                      />
                    )}
                    <p className="font-medium text-sm">Remove branding</p>
                  </div>
                  {!newsletter.canRemoveBranding && (
                    <p className="text-xs text-muted-foreground">
                      <Link
                        href="/settings/billing"
                        onClick={(e) => e.stopPropagation()}
                        className="text-primary underline underline-offset-2"
                      >
                        Upgrade to Pro
                      </Link>{" "}
                      to unlock
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* ── Newsletter ID ── */}
        <section>
          <Card>
            <CardHeader>
              <CardTitle>Newsletter ID</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Input defaultValue={newsletter.id} disabled />
                <CopyButton
                  content={newsletter.id}
                  onCopy={() => toast.success("Copied")}
                />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* ── API Keys ── */}
        <section
          ref={(el) => {
            sectionRefs.current["api-keys"] = el;
          }}
        >
          <NewsletterApiKeysTab newsletterId={newsletter.id} />
        </section>

        {/* ── Team ── */}
        <section
          ref={(el) => {
            sectionRefs.current["team"] = el;
          }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Team</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between gap-3 border rounded-lg p-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-full bg-muted shrink-0">
                    <HugeiconsIcon
                      icon={UsersRoundIcon}
                      className="w-4 h-4 text-muted-foreground"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium truncate">
                      {newsletter.teamName ?? "Unknown team"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Owns this newsletter
                    </p>
                  </div>
                </div>
                <Button variant="outline" asChild>
                  <Link
                    href={`/settings/team?team=${newsletter.teamSlug ?? ""}`}
                  >
                    Manage team
                  </Link>
                </Button>
              </div>

              {transferableTeams.length > 0 && (
                <div className="space-y-2 pt-2 border-t">
                  <p className="text-sm font-medium pt-4">
                    Move to a different team
                  </p>
                  <div className="flex items-center gap-2">
                    <Select
                      value={selectedTeamId}
                      onValueChange={setSelectedTeamId}
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Choose a team..." />
                      </SelectTrigger>
                      <SelectContent>
                        {transferableTeams.map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      disabled={!selectedTeamId || isTransferringTeam}
                      onClick={() =>
                        transferToTeam(selectedTeamId, {
                          onSuccess: () => setSelectedTeamId(""),
                        })
                      }
                    >
                      {isTransferringTeam && (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      )}
                      Move
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* ── Danger Zone ── */}
        <section
          ref={(el) => {
            sectionRefs.current["danger"] = el;
          }}
        >
          <Card className="border-destructive/50">
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="font-medium">Delete Newsletter</p>
                  <p className="text-sm text-muted-foreground">
                    Permanently deletes this newsletter and all its data.
                  </p>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full sm:w-auto">
                      <HugeiconsIcon
                        icon={TrashIcon}
                        className="w-4 h-4 mr-2"
                      />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Are you absolutely sure?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently
                        delete your newsletter and remove your data from our
                        servers.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => deleteNewsletter(newsletter.id)}
                        className="bg-destructive text-white hover:bg-destructive/90"
                      >
                        {isDeleting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          "Delete Newsletter"
                        )}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
