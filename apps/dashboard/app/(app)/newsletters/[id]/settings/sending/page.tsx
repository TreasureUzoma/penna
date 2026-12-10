"use client";

import { useNewsletter, useUpdateNewsletter } from "@/hooks/use-newsletters";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Input } from "@workspace/ui/components/input";
import { Button } from "@workspace/ui/components/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@workspace/ui/components/card";
import { Loader2 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip";
import { HugeiconsIcon } from "@hugeicons/react";
import { InfoIcon } from "@hugeicons/core-free-icons";
import { SettingsSkeleton } from "../components/settings-skeleton";

export default function SendingSettingsPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: newsletter, isLoading } = useNewsletter(id);
  const { mutate: save, isPending } = useUpdateNewsletter(newsletter?.id ?? "");

  const [replyTo, setReplyTo] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setReplyTo(newsletter?.config?.replyTo ?? "");
  }, [newsletter?.config?.replyTo]);

  if (isLoading || !newsletter) return <SettingsSkeleton />;

  function handleSave() {
    if (replyTo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyTo)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    save({ replyTo });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5">
          Sending
          <Tooltip>
            <TooltipTrigger type="button">
              <HugeiconsIcon icon={InfoIcon} className="w-3.5 h-3.5 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent className="max-w-60">
              Sending addresses like {newsletter.slug}@newsletter.penna.dev don't receive replies. Set an address here so subscriber replies reach you.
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
            onChange={(e) => { setReplyTo(e.target.value); setError(""); }}
            placeholder="hello@yoursite.com"
            className={error ? "border-destructive" : ""}
          />
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
      </CardContent>
      <CardFooter className="border-t px-6 py-4">
        <Button onClick={handleSave} disabled={isPending}>
          {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Save
        </Button>
      </CardFooter>
    </Card>
  );
}
