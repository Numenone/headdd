import { useMemo } from "react";
import { useAgent } from "@/contexts/AgentContext";
import { useConversationList } from "./useConversationList";
import { mapConversationListResponse } from "@/services/api-mapper";
import { Conversation, getConversationsForAgent } from "@/data/mock-conversations";

/**
 * Centralized hook: returns conversations from API via /convesation/list.
 * If API fails, falls back to MOCK data to ensure UI remains functional.
 */
export function useConversations(): {
  conversations: Conversation[];
  prevConversations: Conversation[];
  isLoading: boolean;
  isApiData: boolean;
  isError: boolean;
} {
  const { selectedAgent, dateRange } = useAgent();
  const { data: listData, isLoading, isSuccess, isError } = useConversationList(selectedAgent.apiAgentId, 0, 500);

  const allMapped = useMemo(() => {
    if (isSuccess && listData?.records && listData.records.length > 0) {
      return mapConversationListResponse(listData.records, selectedAgent.id);
    }
    // Fallback to mock data if API is empty/unreachable
    return getConversationsForAgent(selectedAgent.id);
  }, [selectedAgent.id, listData, isSuccess]);

  const periodMs = dateRange.to.getTime() - dateRange.from.getTime();
  const prevFrom = new Date(dateRange.from.getTime() - periodMs);
  const prevTo = new Date(dateRange.from.getTime() - 1); // 1ms before current period

  const conversations = useMemo(() => {
    return allMapped
      .filter(c => c.startedAt >= dateRange.from && c.startedAt <= dateRange.to)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
  }, [allMapped, dateRange]);

  const prevConversations = useMemo(() => {
    return allMapped
      .filter(c => c.startedAt >= prevFrom && c.startedAt <= prevTo)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
  }, [allMapped, prevFrom, prevTo]);

  return { conversations, prevConversations, isLoading, isApiData: isSuccess && !!listData, isError };
}
