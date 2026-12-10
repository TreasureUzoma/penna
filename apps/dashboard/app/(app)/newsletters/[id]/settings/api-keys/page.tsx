"use client";

import { useParams } from "next/navigation";
import { useNewsletter } from "@/hooks/use-newsletters";
import { ApiKeysTab } from "../../components/api-keys-tab";
import { SettingsSkeleton } from "../components/settings-skeleton";

export default function ApiKeysSettingsPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: newsletter, isLoading } = useNewsletter(id);

  if (isLoading || !newsletter) return <SettingsSkeleton />;

  return <ApiKeysTab newsletterId={newsletter.id} />;
}
