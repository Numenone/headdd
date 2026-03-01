import { useMemo, useState } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { VolumePanel } from "@/components/dashboard/VolumePanel";
import { ConversionPanel } from "@/components/dashboard/ConversionPanel";
import { ProductsPanel } from "@/components/dashboard/ProductsPanel";
import { SentimentPanel } from "@/components/dashboard/SentimentPanel";
import { ConversationList } from "@/components/dashboard/ConversationList";
import { AgentProvider, useAgent } from "@/contexts/AgentContext";
import { useConversations } from "@/hooks/useConversations";
import { useConversationStats } from "@/hooks/useConversationStats";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageSquare, TrendingUp, ShoppingBag, Activity, List, UserX, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

function DashboardContent() {
  const { selectedAgent } = useAgent();
  const { conversations: convs, prevConversations: prevConvs, isLoading: convsLoading, isApiData: convsApiData, isError: convsError } = useConversations();
  const { data: statsData, isLoading: statsLoading, isError: statsError } = useConversationStats(selectedAgent.apiAgentId);

  const [activeTab, setActiveTab] = useState("volume");
  const [convFilter, setConvFilter] = useState<string | undefined>();
  const [dayHourFilter, setDayHourFilter] = useState<{ dayOfWeek: number; hour: number } | null>(null);

  const localTotalConvs = convs.length;
  const finalized = convs.filter((c) => c.status === "finalizada").length;
  const abandoned = convs.filter((c) => c.status === "abandonada").length;
  const avgDuration = localTotalConvs > 0 ? Math.round(convs.reduce((s, c) => s + c.duration, 0) / localTotalConvs) : 0;

  // Use API Stats if available, otherwise fallback to local count
  const totalConvs = statsData ? statsData.totalConversations : localTotalConvs;
  const totalMsgs = statsData ? statsData.totalMessages : convs.reduce((s, c) => s + c.messageCount, 0);
  const avgMsgs = totalConvs > 0 ? Math.round(totalMsgs / totalConvs) : 0;

  // Overall Loading/Error state
  const isLoading = convsLoading || statsLoading;
  const isError = convsError || statsError;
  const isApiData = convsApiData || !!statsData;

  // Previous period metrics — only calculate if there's data to compare
  const hasPrevData = prevConvs.length > 0;
  const prevTotal = prevConvs.length;
  const prevFinalized = prevConvs.filter((c) => c.status === "finalizada").length;
  const prevAbandoned = prevConvs.filter((c) => c.status === "abandonada").length;
  const prevTotalMsgs = prevConvs.reduce((s, c) => s + c.messageCount, 0);
  const prevAvgMsgs = prevTotal > 0 ? Math.round(prevConvs.reduce((s, c) => s + c.messageCount, 0) / prevTotal) : 0;
  const prevAvgDuration = prevTotal > 0 ? Math.round(prevConvs.reduce((s, c) => s + c.duration, 0) / prevTotal) : 0;

  const pctChange = (curr: number, prev: number): number | undefined => {
    if (!hasPrevData || prev === 0) return undefined;
    return Math.round(((curr - prev) / prev) * 100);
  };

  const handleKpiClick = (filter: string) => {
    setConvFilter(filter);
    setDayHourFilter(null);
    setActiveTab("conversations");
  };

  const handleHeatmapClick = (dayOfWeek: number, hour: number) => {
    setDayHourFilter({ dayOfWeek, hour });
    setConvFilter(undefined);
    setActiveTab("conversations");
  };

  const handleSentimentClick = (filter: string) => {
    setConvFilter(filter);
    setDayHourFilter(null);
    setActiveTab("conversations");
  };

  return (
    <SidebarInset>
      <DashboardHeader />
      <div className="p-6 space-y-6">
        {/* Data source indicator */}
        <div className="flex items-center gap-2">
          {isLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
          {isError && (
            <Badge variant="destructive" className="text-[10px]">
              ❌ Erro ao carregar dados da API
            </Badge>
          )}
          {isApiData && (
            <Badge variant="default" className="text-[10px]">
              📡 Dados da API
            </Badge>
          )}
          {!isLoading && !isError && !isApiData && (
            <Badge variant="secondary" className="text-[10px]">
              ⏳ Sem dados disponíveis
            </Badge>
          )}
        </div>
        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          <KpiCard
            title="Total de Conversas"
            value={totalConvs}
            icon={<MessageSquare className="h-5 w-5" />}
            color="hsl(213, 80%, 50%)"
            onClick={() => handleKpiClick("total")}
          />
          <KpiCard
            title="Taxa de Conversão"
            value={`${finalized} (${localTotalConvs > 0 ? Math.round((finalized / localTotalConvs) * 100) : 0}%)`}
            icon={<TrendingUp className="h-5 w-5" />}
            color="hsl(152, 60%, 45%)"
            onClick={() => handleKpiClick("finalizadas")}
          />
          <KpiCard
            title="Abandono"
            value={`${abandoned} (${localTotalConvs > 0 ? Math.round((abandoned / localTotalConvs) * 100) : 0}%)`}
            icon={<UserX className="h-5 w-5" />}
            color="hsl(0, 72%, 55%)"
            onClick={() => handleKpiClick("abandonadas")}
          />
          <KpiCard
            title="Total de Mensagens"
            value={totalMsgs.toLocaleString("pt-BR")}
            icon={<MessageSquare className="h-5 w-5" />}
            color="hsl(38, 92%, 55%)"
            onClick={() => handleKpiClick("total")}
          />
          <KpiCard
            title="Msgs por Conversa"
            value={avgMsgs}
            icon={<Activity className="h-5 w-5" />}
            color="hsl(195, 70%, 45%)"
            onClick={() => handleKpiClick("total")}
          />
          <KpiCard
            title="Duração Média"
            value={`${avgDuration}min`}
            icon={<List className="h-5 w-5" />}
            color="hsl(262, 60%, 55%)"
            onClick={() => handleKpiClick("total")}
          />
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); if (v !== "conversations") { setConvFilter(undefined); setDayHourFilter(null); } }} className="w-full">
          <TabsList className="bg-card border border-border">
            <TabsTrigger value="volume" className="gap-1.5">
              <MessageSquare className="h-4 w-4" />
              Volume e Fluxo
            </TabsTrigger>
            <TabsTrigger value="conversion" className="gap-1.5">
              <TrendingUp className="h-4 w-4" />
              Conversão
            </TabsTrigger>
            <TabsTrigger value="products" className="gap-1.5">
              <ShoppingBag className="h-4 w-4" />
              Produtos
            </TabsTrigger>
            <TabsTrigger value="sentiment" className="gap-1.5">
              <Activity className="h-4 w-4" />
              Sentimento
            </TabsTrigger>
            <TabsTrigger value="conversations" className="gap-1.5">
              <List className="h-4 w-4" />
              Conversas
            </TabsTrigger>
          </TabsList>
          <TabsContent value="volume" className="mt-6">
            <VolumePanel onHeatmapClick={handleHeatmapClick} />
          </TabsContent>
          <TabsContent value="conversion" className="mt-6">
            <ConversionPanel />
          </TabsContent>
          <TabsContent value="products" className="mt-6">
            <ProductsPanel />
          </TabsContent>
          <TabsContent value="sentiment" className="mt-6">
            <SentimentPanel onSentimentClick={handleSentimentClick} />
          </TabsContent>
          <TabsContent value="conversations" className="mt-6">
            <ConversationList initialFilter={convFilter} dayHourFilter={dayHourFilter} />
          </TabsContent>
        </Tabs>
      </div>
    </SidebarInset>
  );
}

const Index = () => {
  return (
    <AgentProvider>
      <SidebarProvider>
        <AppSidebar />
        <DashboardContent />
      </SidebarProvider>
    </AgentProvider>
  );
};

export default Index;
