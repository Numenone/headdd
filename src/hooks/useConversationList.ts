import { useQuery } from "@tanstack/react-query";
import { fetchConversationList, ApiConversationListResponse } from "@/services/api";

export function useConversationList(botId: string, skip = 0, limit = 100) {
    return useQuery<ApiConversationListResponse>({
        queryKey: ["conversation-list", botId, skip, limit],
        queryFn: () => fetchConversationList(botId, skip, limit),
        enabled: !!botId,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
}
