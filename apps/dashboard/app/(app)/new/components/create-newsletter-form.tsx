"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createNewsletterSchema } from "@workspace/validations";
import type { NewNewsletter } from "@workspace/validations";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@workspace/ui/components/form";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import { useMutation } from "@tanstack/react-query";
import api from "@workspace/axios";
import { useRouter } from "next/navigation";
import { Globe, Lock, Loader2, ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@workspace/ui/lib/utils";
import { toast } from "sonner";
import { Textarea } from "@workspace/ui/components/textarea";
import { useEffect, useState } from "react";
import { useActiveTeam } from "@/hooks/use-active-team";
import { useGetProfile } from "@/hooks/use-auth";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { showErrorToast } from "@/lib/error-toast";
import { HugeiconsIcon } from "@hugeicons/react";
import { InfoIcon } from "@hugeicons/core-free-icons";

const STEPS = [
  { title: "Name & Description" },
  { title: "URL & Visibility" },
  { title: "Sending Details" },
] as const;

type Step = 0 | 1 | 2;

export function CreateNewsletterForm() {
  const router = useRouter();
  const { teams, activeTeam, isLoading: isLoadingTeams } = useActiveTeam();
  const { data: profile } = useGetProfile();

  const availableTeams = (teams ?? []).filter(
    (t) => t.role === "owner" || t.role === "admin",
  );

  const [step, setStep] = useState<Step>(0);

  const form = useForm<NewNewsletter>({
    resolver: zodResolver(createNewsletterSchema),
    defaultValues: {
      teamId: "",
      name: "",
      slug: "",
      isPublic: true,
      description: "",
      replyTo: "",
    },
    mode: "onTouched",
  });

  useEffect(() => {
    if (profile?.email && !form.getValues("replyTo")) {
      form.setValue("replyTo", profile.email);
    }
  }, [profile?.email, form]);

  useEffect(() => {
    const defaultTeam =
      availableTeams.find((team) => team.id === activeTeam?.id) ??
      (availableTeams.length === 1 ? availableTeams[0] : undefined);
    if (defaultTeam && !form.getValues("teamId")) {
      form.setValue("teamId", defaultTeam.id);
    }
  }, [availableTeams, activeTeam?.id, form]);

  const watchedName = form.watch("name");
  const watchedSlug = form.watch("slug");

  // Auto-generate slug from name when moving to step 1
  useEffect(() => {
    if (step === 0) return;
    const currentSlug = form.getValues("slug");
    if (!currentSlug) {
      const generated = watchedName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 30);
      if (generated) form.setValue("slug", generated, { shouldValidate: true });
    }
  }, [step, watchedName, form]);

  const { mutate, isPending } = useMutation({
    mutationFn: async (values: NewNewsletter) => {
      const res = await api.post("/newsletters/new", {
        ...values,
        description: values.description || undefined,
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success("Newsletter created");
      router.push("/newsletters");
      router.refresh();
    },
    onError: (error) => {
      showErrorToast(error, "Failed to create newsletter");
    },
  });

  async function advance() {
    // Validate the current step's fields
    const fieldsByStep: Record<Step, (keyof NewNewsletter)[]> = {
      0: ["name", "description"],
      1: ["slug", "isPublic"],
      2: ["replyTo", "teamId"],
    };
    const valid = await form.trigger(fieldsByStep[step]);
    if (!valid) return;

    if (step < 2) {
      setStep((s) => (s + 1) as Step);
    } else {
      // Last step — fire the create on Next, no extra button
      mutate(form.getValues());
    }
  }

  if (!isLoadingTeams && availableTeams.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        You don't have permission to create newsletters in any team. Ask a team
        owner or admin to invite you with a role that can, or create your own
        team first.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div
            key={i}
            className="flex items-center gap-2 flex-1 last:flex-none"
          >
            <div
              className={cn(
                "flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold shrink-0 transition-colors",
                i <= step
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {i < step ? (
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                i + 1
              )}
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  "h-px flex-1 transition-colors",
                  i < step ? "bg-primary" : "bg-border",
                )}
              />
            )}
          </div>
        ))}
      </div>

      <p className="text-sm font-medium">{STEPS[step].title}</p>

      <Form {...form}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            advance();
          }}
          className="space-y-5"
        >
          {/* Step 0 — Name & Description */}
          {step === 0 && (
            <>
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Newsletter Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="My Awesome Newsletter"
                        {...field}
                        autoFocus
                      />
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
                    <FormLabel>
                      Description{" "}
                      <span className="text-muted-foreground font-normal">
                        (optional)
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Textarea placeholder="A short description" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          )}

          {/* Step 1 — Slug & Visibility */}
          {step === 1 && (
            <>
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
                        <TooltipContent className="max-w-64">
                          Sets your sender address:{" "}
                          <span className="font-medium">
                            {watchedSlug || "your-slug"}@newsletter.penna.dev
                          </span>
                          . Pick something subscribers will recognise.
                        </TooltipContent>
                      </Tooltip>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="my-newsletter"
                        {...field}
                        autoFocus
                        onChange={(e) => {
                          field.onChange(
                            e.target.value
                              .toLowerCase()
                              .replace(/[^a-z0-9-]/g, ""),
                          );
                        }}
                      />
                    </FormControl>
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
                        <TooltipContent className="max-w-64">
                          Controls your public archive page at penna.dev/
                          {watchedSlug || "your-slug"} only. Emails always send
                          regardless.
                        </TooltipContent>
                      </Tooltip>
                    </FormLabel>
                    <div className="grid grid-cols-2 gap-3">
                      <div
                        className={cn(
                          "cursor-pointer border rounded-lg p-4 flex items-center gap-2 font-medium text-sm transition-all hover:border-primary/50",
                          field.value === true
                            ? "border-primary bg-primary/5 ring-1 ring-primary"
                            : "bg-card",
                        )}
                        onClick={() => field.onChange(true)}
                      >
                        <Globe className="w-4 h-4" /> Public
                      </div>
                      <div
                        className={cn(
                          "cursor-pointer border rounded-lg p-4 flex items-center gap-2 font-medium text-sm transition-all hover:border-primary/50",
                          field.value === false
                            ? "border-primary bg-primary/5 ring-1 ring-primary"
                            : "bg-card",
                        )}
                        onClick={() => field.onChange(false)}
                      >
                        <Lock className="w-4 h-4" /> Private
                      </div>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          )}

          {/* Step 2 — Sending Details */}
          {step === 2 && (
            <>
              {availableTeams.length > 1 && (
                <FormField
                  control={form.control}
                  name="teamId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Team</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Choose a team..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {availableTeams.map((t) => (
                            <SelectItem key={t.id} value={t.id}>
                              {t.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              <FormField
                control={form.control}
                name="replyTo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1.5">
                      Reply-To Address
                      <Tooltip>
                        <TooltipTrigger type="button">
                          <HugeiconsIcon
                            icon={InfoIcon}
                            className="w-3.5 h-3.5 text-muted-foreground"
                          />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-64">
                          {watchedSlug || "your-slug"}@newsletter.penna.dev
                          doesn't receive replies. Subscriber replies go here
                          instead.
                        </TooltipContent>
                      </Tooltip>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="hello@yoursite.com"
                        {...field}
                        autoFocus
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          )}

          {/* Navigation */}
          <div className="flex justify-between gap-4 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={
                step === 0
                  ? () => router.back()
                  : () => setStep((s) => (s - 1) as Step)
              }
              disabled={isPending}
            >
              {step > 0 && <ArrowLeft className="w-4 h-4 mr-1" />}
              {step === 0 ? "Cancel" : "Back"}
            </Button>

            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : step < 2 ? (
                <>
                  Next
                  <ArrowRight className="w-4 h-4 ml-1" />
                </>
              ) : (
                "Create Newsletter"
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
