"use client";

import { useNewsletter, useDeleteNewsletter } from "@/hooks/use-newsletters";
import { useParams } from "next/navigation";
import { Button } from "@workspace/ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card";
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
import { Loader2 } from "lucide-react";
import { HugeiconsIcon } from "@hugeicons/react";
import { TrashIcon } from "@hugeicons/core-free-icons";
import { SettingsSkeleton } from "../components/settings-skeleton";

export default function DangerSettingsPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: newsletter, isLoading } = useNewsletter(id);
  const { mutate: deleteNewsletter, isPending: isDeleting } = useDeleteNewsletter();

  if (isLoading || !newsletter) return <SettingsSkeleton />;

  return (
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
                <HugeiconsIcon icon={TrashIcon} className="w-4 h-4 mr-2" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This cannot be undone. This will permanently delete your
                  newsletter and remove all data from our servers.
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
  );
}
