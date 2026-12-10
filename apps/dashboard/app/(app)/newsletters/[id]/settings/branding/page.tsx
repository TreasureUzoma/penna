"use client";

import { useNewsletter, useUpdateNewsletter } from "@/hooks/use-newsletters";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card";
import { cn } from "@workspace/ui/lib/utils";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { LockIcon } from "@hugeicons/core-free-icons";
import { SettingsSkeleton } from "../components/settings-skeleton";

export default function BrandingSettingsPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: newsletter, isLoading } = useNewsletter(id);
  const { mutate: save } = useUpdateNewsletter(newsletter?.id ?? "");

  if (isLoading || !newsletter) return <SettingsSkeleton />;

  function toggle(removeBranding: boolean) {
    if (removeBranding && !newsletter!.canRemoveBranding) return;
    save({ removeBranding });
  }

  return (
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
              "cursor-pointer border rounded-lg p-4 text-sm font-medium transition-all hover:border-primary/50",
              !newsletter.config?.removeBranding ? "border-primary bg-primary/5 ring-1 ring-primary" : "bg-card",
            )}
            onClick={() => toggle(false)}
          >
            Show Penna branding
          </div>
          <div
            className={cn(
              "border rounded-lg p-4 flex flex-col gap-1 transition-all",
              !newsletter.canRemoveBranding
                ? "opacity-60 cursor-not-allowed bg-muted/30"
                : "cursor-pointer hover:border-primary/50",
              newsletter.config?.removeBranding && newsletter.canRemoveBranding
                ? "border-primary bg-primary/5 ring-1 ring-primary"
                : "bg-card",
            )}
            onClick={() => toggle(true)}
            aria-disabled={!newsletter.canRemoveBranding}
          >
            <div className="flex items-center gap-1.5">
              {!newsletter.canRemoveBranding && (
                <HugeiconsIcon icon={LockIcon} className="w-3.5 h-3.5 text-muted-foreground" />
              )}
              <p className="text-sm font-medium">Remove branding</p>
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
  );
}
