import { useQuery } from "@tanstack/react-query";
import { fetchZeliaStages, ApiStage } from "@/services/api";

export function useZeliaStages(userId: string) {
    return useQuery<ApiStage[]>({
        queryKey: ["zelia-stages", userId],
        queryFn: () => fetchZeliaStages(userId),
        enabled: !!userId,
        staleTime: 5 * 60 * 1000, // 5 min
        retry: 2,
    });
}
