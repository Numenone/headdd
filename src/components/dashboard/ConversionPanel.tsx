import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { ZeliaCRMStage } from "@/data/mock-conversations";
import { Progress } from "@/components/ui/progress";
import { useAgent } from "@/contexts/AgentContext";
import { useZeliaStages } from "@/hooks/useZeliaStages";
import { useConversations } from "@/hooks/useConversations";

const stageColors = ["hsl(152, 70%, 40%)", "hsl(213, 80%, 50%)", "hsl(38, 92%, 55%)", "hsl(0, 72%, 55%)", "hsl(262, 60%, 55%)", "hsl(215, 60%, 15%)"];

export function ConversionPanel() {
  const { conversations: convs } = useConversations();
  const { selectedAgent } = useAgent();
  const { data: stagesData } = useZeliaStages(selectedAgent.id === "zelia" ? selectedAgent.apiAgentId : "");

  const total = convs.length;
  const finalized = convs.filter((c) => c.status === "finalizada").length;
  const abandoned = convs.filter((c) => c.status === "abandonada").length;
  const completionRate = total > 0 ? Math.round((finalized / total) * 100) : 0;

  const crmMetricsData = useMemo(() => {
    if (stagesData && stagesData.length > 0) {
      // Exclude generic stages or include all, the API has them all organized.
      // E.g. skip the very early ones if we want, or just show them all. Let's show them all with count > 0 or at least key ones.
      // Actually let's just show all of them. This gives a complete view of Zélia's pipeline.
      return stagesData.map((stage) => ({
        stage: stage.key,
        count: convs.filter((c) => c.crmStage === stage.key).length,
        color: stage.backgroundColor,
      }));
    }

    const defaultStages: ZeliaCRMStage[] = ["Sem resposta", "No Show", "Descartados - SEM ER", "Lead frio", "Qualificado sem agendamento"];
    return defaultStages.map((stage, i) => ({
      stage: stage,
      count: convs.filter((c) => c.crmStage === stage).length,
      color: stageColors[i % stageColors.length],
    }));
  }, [convs, stagesData]);

  const avgAbandonTime = useMemo(() => {
    const abandonedConvs = convs.filter((c) => c.status === "abandonada");
    if (abandonedConvs.length === 0) return 0;
    return Math.round(abandonedConvs.reduce((s, c) => s + c.duration, 0) / abandonedConvs.length);
  }, [convs]);

  // Funnel data
  const funnelData = useMemo(() => {
    const leads = convs.filter(c => c.crmStage);
    const agendados = leads.filter(c => c.crmStage === "Leads agendados").length;
    const nutricao = leads.filter(c => c.crmStage === "Em nutrição").length;
    const frio = leads.filter(c => c.crmStage === "Lead frio").length;

    const stages = [
      { label: "Total Interações", count: total },
      { label: "Leads Capturados (CRM)", count: leads.length },
      { label: "Em Nutrição", count: nutricao },
      { label: "Lead Frio", count: frio },
      { label: "Agendados", count: agendados },
    ];
    return stages;
  }, [convs, total]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Taxa de Conversão</p>
            <p className="text-3xl font-bold text-limpeza-success mt-1">{completionRate}%</p>
            <Progress value={completionRate} className="mt-3 h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Conversas Abandonadas</p>
            <p className="text-3xl font-bold text-limpeza-danger mt-1">{abandoned}</p>
            <p className="text-xs text-muted-foreground mt-1">de {total} conversas</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Tempo Médio até Abandono</p>
            <p className="text-3xl font-bold text-limpeza-warning mt-1">{avgAbandonTime}min</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Funil de Atendimento</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {funnelData.map((stage, i) => {
              const pct = total > 0 ? Math.round((stage.count / total) * 100) : 0;
              return (
                <div key={stage.label} className="flex items-center gap-4">
                  <span className="text-sm font-medium w-36 text-muted-foreground">{stage.label}</span>
                  <div className="flex-1">
                    <div className="h-8 rounded-md overflow-hidden bg-muted">
                      <div
                        className="h-full rounded-md flex items-center px-3 text-xs font-bold transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: `hsl(213, 80%, ${50 + i * 8}%)`,
                          color: "white",
                        }}
                      >
                        {stage.count} ({pct}%)
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Métricas de CRM (Zélia)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={crmMetricsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="stage" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {crmMetricsData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
