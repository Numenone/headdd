import { useQuery } from "@tanstack/react-query";
import { fetchConversationStats, ApiConversationStats } from "@/services/api";

export function useConversationStats(botId: string) {
    return useQuery<ApiConversationStats>({
        queryKey: ["conversation-stats", botId],
        queryFn: () => fetchConversationStats(botId),
        enabled: !!botId,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
}
