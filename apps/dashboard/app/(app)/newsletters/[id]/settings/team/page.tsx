"use client";

import { useNewsletter, useTransferNewsletterToTeam } from "@/hooks/use-newsletters";
import { useTeams } from "@/hooks/use-teams";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@workspace/ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Input } from "@workspace/ui/components/input";
import { CopyButton } from "@workspace/ui/components/copy-button";
import { Loader2 } from "lucide-react";
import { HugeiconsIcon } from "@hugeicons/react";
import { UsersRoundIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { toast } from "sonner";
import { SettingsSkeleton } from "../components/settings-skeleton";

export default function TeamSettingsPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: newsletter, isLoading } = useNewsletter(id);
  const { mutate: transferToTeam, isPending: isTransferring } = useTransferNewsletterToTeam(newsletter?.id ?? "");
  const { data: myTeams } = useTeams();
  const [selectedTeamId, setSelectedTeamId] = useState("");

  if (isLoading || !newsletter) return <SettingsSkeleton />;

  const transferableTeams = (myTeams ?? []).filter(
    (t) => t.id !== newsletter.teamId && (t.role === "owner" || t.role === "admin"),
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Team</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-3 border rounded-lg p-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 rounded-full bg-muted shrink-0">
                <HugeiconsIcon icon={UsersRoundIcon} className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="font-medium truncate">{newsletter.teamName ?? "Unknown team"}</p>
                <p className="text-sm text-muted-foreground">Owns this newsletter</p>
              </div>
            </div>
            <Button variant="outline" asChild>
              <Link href={`/settings/team?team=${newsletter.teamSlug ?? ""}`}>
                Manage team
              </Link>
            </Button>
          </div>

          {transferableTeams.length > 0 && (
            <div className="space-y-2 pt-2 border-t">
              <p className="text-sm font-medium pt-4">Move to a different team</p>
              <div className="flex items-center gap-2">
                <Select value={selectedTeamId} onValueChange={setSelectedTeamId}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Choose a team..." />
                  </SelectTrigger>
                  <SelectContent>
                    {transferableTeams.map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  disabled={!selectedTeamId || isTransferring}
                  onClick={() => transferToTeam(selectedTeamId, { onSuccess: () => setSelectedTeamId("") })}
                >
                  {isTransferring && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Move
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Newsletter ID</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <Input defaultValue={newsletter.id} disabled />
            <CopyButton content={newsletter.id} onCopy={() => toast.success("Copied")} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
