"use client";

import { useNewsletter, useUpdateNewsletter } from "@/hooks/use-newsletters";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card";
import { cn } from "@workspace/ui/lib/utils";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip";
import { HugeiconsIcon } from "@hugeicons/react";
import { InfoIcon, LockIcon } from "@hugeicons/core-free-icons";
import { SettingsSkeleton } from "../components/settings-skeleton";

export default function TrackingSettingsPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: newsletter, isLoading } = useNewsletter(id);
  const { mutate: save } = useUpdateNewsletter(newsletter?.id ?? "");

  if (isLoading || !newsletter) return <SettingsSkeleton />;

  function toggle(enable: boolean) {
    if (enable && !newsletter!.canUseEmailTracking) return;
    save({ emailTracking: enable });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger type="button">
              <HugeiconsIcon icon={InfoIcon} className="w-3.5 h-3.5 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent className="max-w-60">
              Tracking pixels can increase the chance your messages are marked as spam.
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
              "cursor-pointer border rounded-lg p-4 flex flex-col gap-1 transition-all hover:border-primary/50",
              !newsletter.config?.emailTracking ? "border-primary bg-primary/5 ring-1 ring-primary" : "bg-card",
            )}
            onClick={() => toggle(false)}
          >
            <p className="font-medium text-sm">Off</p>
            <p className="text-xs text-muted-foreground">Default</p>
          </div>
          <div
            className={cn(
              "border rounded-lg p-4 flex flex-col gap-1 transition-all",
              !newsletter.canUseEmailTracking
                ? "opacity-60 cursor-not-allowed bg-muted/30"
                : "cursor-pointer hover:border-primary/50",
              newsletter.config?.emailTracking ? "border-primary bg-primary/5 ring-1 ring-primary" : "bg-card",
            )}
            onClick={() => toggle(true)}
            aria-disabled={!newsletter.canUseEmailTracking}
          >
            <div className="flex items-center gap-1.5">
              {!newsletter.canUseEmailTracking && (
                <HugeiconsIcon icon={LockIcon} className="w-3.5 h-3.5 text-muted-foreground" />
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
  );
}
