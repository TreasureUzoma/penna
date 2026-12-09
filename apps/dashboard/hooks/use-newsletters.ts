import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@workspace/axios";
import type { Newsletter } from "@workspace/constants/types/newsletters";
import type { ServiceResponse } from "@workspace/types";
import type { UpdateNewsletter } from "@workspace/validations";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { showErrorToast } from "../lib/error-toast";
import { useActiveTeam } from "@/hooks/use-active-team";

type PaginatedResponse<T> = {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
};

export function useNewsletters() {
  const { activeTeam, isLoading: isLoadingTeams } = useActiveTeam();
  return useQuery({
    queryKey: ["newsletters", activeTeam?.id],
    queryFn: async () => {
      const query = activeTeam ? `?teamId=${activeTeam.id}` : "";
      const res = await api.get<{ data: PaginatedResponse<Newsletter> }>(
        `/newsletters${query}`,
      );
      return res.data.data.data;
    },
    enabled: !isLoadingTeams,
  });
}

export function useNewsletter(slug: string) {
  return useQuery({
    queryKey: ["newsletter", slug],
    queryFn: async () => {
      const res = await api.get<{ newsletter: any }>(
        `/newsletters/slug/${slug}`,
      );
      return res.data.newsletter;
    },
    enabled: !!slug,
  });
}

export function useUpdateNewsletter(newsletterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: UpdateNewsletter) => {
      const res = await api.patch(`/newsletters/${newsletterId}`, values);
      return res.data;
    },
    onSuccess: () => {
      // Keyed by the URL slug, not the DB id (see useNewsletter above) — a
      // newsletter's slug can differ from its id, so invalidating
      // ["newsletter", newsletterId] here would silently miss the cache
      // entry the settings page is actually reading from. Invalidate the
      // whole "newsletter" prefix instead so this works regardless of
      // which one the caller passed in.
      queryClient.invalidateQueries({ queryKey: ["newsletter"] });
      toast.success("Newsletter updated successfully");
    },
    onError: (error) => {
      showErrorToast(error, "Failed to update newsletter");
    },
  });
}

export function useTransferNewsletterToTeam(newsletterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (teamId: string) => {
      const res = await api.post(`/newsletters/${newsletterId}/transfer-team`, {
        teamId,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["newsletter"] });
      queryClient.invalidateQueries({ queryKey: ["newsletters"] });
      toast.success("Newsletter moved to the new team");
    },
    onError: (error) => {
      showErrorToast(error, "Failed to move newsletter to that team");
    },
  });
}

export function useDeleteNewsletter() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async (newsletterId: string) => {
      const res = await api.delete(`/newsletters/${newsletterId}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["newsletters"] });
      toast.success("Newsletter deleted successfully");
      router.push("/newsletters");
    },
    onError: (error) => {
      showErrorToast(error, "Failed to delete newsletter");
    },
  });
}

export interface NewsletterAnalytics {
  stats: {
    totalSubscribers: number;
    growth7d: number;
    growth30d: number;
    lastPostSent: string | null;
    openRate: number;
  };
  chartData: Array<{
    date: string;
    count: number;
  }>;
  activity: Array<{
    id: string;
    type: "subscriber" | "email";
    name?: string;
    email?: string;
    subject?: string;
    createdAt: string;
  }>;
  lastPost: {
    id: string;
    subject: string;
    sentAt: string;
    openRate: number;
    clickRate: number;
  } | null;
  statusBreakdown: {
    subscribed: number;
    unsubscribed: number;
    bounced: number;
    pending: number;
  };
  publicViews: {
    total: number;
    byDay: Array<{ date: string; views: number }>;
    popularPosts: Array<{
      postId: string | null;
      subject: string;
      views: number;
    }>;
  };
  campaignPerformance: Array<{
    id: string;
    subject: string;
    sentAt: string;
    recipients: number;
    opened: number;
    clicked: number;
    openRate: number | null;
    clickRate: number | null;
  }>;
}

export function useNewsletterAnalytics(id: string, days: number = 30) {
  return useQuery({
    queryKey: ["newsletter-analytics", id, days],
    queryFn: async () => {
      const res = await api.get<ServiceResponse<NewsletterAnalytics>>(
        `/newsletters/${id}/analytics?days=${days}`,
      );
      return res.data.data;
    },
    enabled: !!id,
    placeholderData: (previousData) => previousData, // Keep previous data while loading new
    staleTime: 30000, // Consider data fresh for 30 seconds
  });
}
