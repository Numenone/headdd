import { useQuery } from "@tanstack/react-query";
import { fetchAgentReport, ApiConversationReport } from "@/services/api";
import { useAgent } from "@/contexts/AgentContext";

export function useAgentReport() {
  const { selectedAgent, dateRange } = useAgent();

  return useQuery<ApiConversationReport>({
    queryKey: ["agent-report", selectedAgent.apiAgentId, dateRange.from.toISOString(), dateRange.to.toISOString()],
    queryFn: () =>
      fetchAgentReport({
        agentId: selectedAgent.apiAgentId,
        from: dateRange.from,
        to: dateRange.to,
      }),
    enabled: true,
    staleTime: 5 * 60 * 1000, // 5 minutos
    retry: 2,
  });
}
