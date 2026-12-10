"use client";

import { useNewsletter, useUpdateNewsletter } from "@/hooks/use-newsletters";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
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
import { cn } from "@workspace/ui/lib/utils";
import { Loader2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import { HugeiconsIcon } from "@hugeicons/react";
import { InfoIcon } from "@hugeicons/core-free-icons";
import { SettingsSkeleton } from "../components/settings-skeleton";

export default function WelcomeEmailSettingsPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: newsletter, isLoading } = useNewsletter(id);
  const { mutate: save, isPending } = useUpdateNewsletter(newsletter?.id ?? "");

  const [settings, setSettings] = useState({
    enabled: false,
    subject: "",
    body: "",
  });

  useEffect(() => {
    if (!newsletter) return;
    setSettings({
      enabled: !!newsletter.config?.welcomeEmail?.enabled,
      subject:
        newsletter.config?.welcomeEmail?.subject ||
        `Welcome to ${newsletter.name}`,
      body:
        newsletter.config?.welcomeEmail?.body ||
        "Thanks for subscribing — we're glad to have you.",
    });
  }, [newsletter]);

  if (isLoading || !newsletter) return <SettingsSkeleton />;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5">
          Welcome Email
          <Tooltip>
            <TooltipTrigger type="button">
              <HugeiconsIcon
                icon={InfoIcon}
                className="w-3.5 h-3.5 text-muted-foreground"
              />
            </TooltipTrigger>
            <TooltipContent className="max-w-60">
              Sent automatically after a subscriber confirms their subscription.
              Uses their first name when available.
            </TooltipContent>
          </Tooltip>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div
            className={cn(
              "cursor-pointer border rounded-lg p-4 text-sm font-medium transition-all hover:border-primary/50",
              !settings.enabled
                ? "border-primary bg-primary/5 ring-1 ring-primary"
                : "bg-card",
            )}
            onClick={() => setSettings((p) => ({ ...p, enabled: false }))}
          >
            Off
          </div>
          <div
            className={cn(
              "cursor-pointer border rounded-lg p-4 text-sm font-medium transition-all hover:border-primary/50",
              settings.enabled
                ? "border-primary bg-primary/5 ring-1 ring-primary"
                : "bg-card",
            )}
            onClick={() => setSettings((p) => ({ ...p, enabled: true }))}
          >
            On
          </div>
        </div>

        {settings.enabled && (
          <div className="space-y-3 rounded-lg border bg-muted/20 p-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Subject</label>
              <Input
                value={settings.subject}
                onChange={(e) =>
                  setSettings((p) => ({ ...p, subject: e.target.value }))
                }
                placeholder={`Welcome to ${newsletter.name}`}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Message</label>
              <Textarea
                value={settings.body}
                onChange={(e) =>
                  setSettings((p) => ({ ...p, body: e.target.value }))
                }
                rows={5}
                placeholder="Thanks for subscribing."
              />
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="border-t px-6 py-4">
        <Button
          onClick={() => save({ welcomeEmail: settings })}
          disabled={isPending}
        >
          {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Save
        </Button>
      </CardFooter>
    </Card>
  );
}
