"use client";

import { useNewsletter } from "@/hooks/use-newsletters";
import { useParams, useRouter } from "next/navigation";
import { useUpdateNewsletter } from "@/hooks/use-newsletters";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  updateNewsletterSchema,
  type UpdateNewsletter,
} from "@workspace/validations";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { Textarea } from "@workspace/ui/components/textarea";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { CopyButton } from "@workspace/ui/components/copy-button";
import { EntityAvatar } from "@workspace/ui/components/entity-avatar";
import { cn } from "@workspace/ui/lib/utils";
import { Loader2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import { HugeiconsIcon } from "@hugeicons/react";
import { InfoIcon, InternetIcon, LockIcon } from "@hugeicons/core-free-icons";
import { SettingsSkeleton } from "./components/settings-skeleton";

const WEB_URL = process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";

export default function NewsletterSettingsPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { data: newsletter, isLoading } = useNewsletter(id);
  const { mutate: save, isPending } = useUpdateNewsletter(newsletter?.id ?? "");

  const form = useForm<UpdateNewsletter>({
    resolver: zodResolver(updateNewsletterSchema),
    values: {
      name: newsletter?.name ?? "",
      slug: newsletter?.slug ?? "",
      description: newsletter?.description ?? "",
      isPublic: !newsletter?.isPrivateAt,
      avatarUrl: newsletter?.config?.avatarUrl ?? "",
    },
  });

  const watchedSlug = useWatch({ control: form.control, name: "slug" });
  const watchedIsPublic = useWatch({ control: form.control, name: "isPublic" });
  const watchedName = useWatch({ control: form.control, name: "name" });
  const watchedAvatarUrl = useWatch({
    control: form.control,
    name: "avatarUrl",
  });
  const previewUrl = `${WEB_URL}/${watchedSlug || newsletter?.slug}`;

  if (isLoading || !newsletter) return <SettingsSkeleton />;

  function onSubmit(values: UpdateNewsletter) {
    save(values, {
      onSuccess: () => {
        form.reset(values);
        if (values.slug && values.slug !== newsletter!.slug) {
          router.replace(`/newsletters/${values.slug}/settings`);
        }
      },
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>General</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5"
            id="general-form"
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
                        Changing the slug updates all URLs for this newsletter.
                        You'll be redirected after saving.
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
                        Only affects the public archive page — emails always
                        send regardless.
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
                      <HugeiconsIcon icon={InternetIcon} className="w-4 h-4" />
                      Public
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
                      <HugeiconsIcon icon={LockIcon} className="w-4 h-4" />
                      Private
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
          form="general-form"
          disabled={isPending || !form.formState.isDirty}
        >
          {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Save
        </Button>
      </CardFooter>
    </Card>
  );
}
