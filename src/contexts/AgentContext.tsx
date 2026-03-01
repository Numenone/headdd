import React, { createContext, useContext, useState } from "react";
import { agents, Agent } from "@/data/agents";
import { subDays } from "date-fns";

export type DatePreset = "7d" | "14d" | "30d" | "custom";

export interface DateRangeFilter {
  preset: DatePreset;
  from: Date;
  to: Date;
  label: string;
}

function buildPreset(preset: DatePreset): DateRangeFilter {
  const to = new Date();
  switch (preset) {
    case "7d": return { preset, from: subDays(to, 6), to, label: "Últimos 7 dias" };
    case "14d": return { preset, from: subDays(to, 13), to, label: "Últimos 14 dias" };
    case "30d":
    default: return { preset: "30d", from: subDays(to, 29), to, label: "Últimos 30 dias" };
  }
}

interface AgentContextType {
  selectedAgent: Agent;
  setSelectedAgent: (agent: Agent) => void;
  dateRange: DateRangeFilter;
  setDatePreset: (preset: DatePreset) => void;
  setCustomDateRange: (from: Date, to: Date) => void;
}

const AgentContext = createContext<AgentContextType | null>(null);

export function AgentProvider({ children }: { children: React.ReactNode }) {
  const [selectedAgent, setSelectedAgent] = useState<Agent>(agents[0]);
  const [dateRange, setDateRange] = useState<DateRangeFilter>(buildPreset("30d"));

  const setDatePreset = (preset: DatePreset) => {
    setDateRange(buildPreset(preset));
  };

  const setCustomDateRange = (from: Date, to: Date) => {
    setDateRange({
      preset: "custom",
      from,
      to,
      label: "Personalizado",
    });
  };

  return (
    <AgentContext.Provider value={{ selectedAgent, setSelectedAgent, dateRange, setDatePreset, setCustomDateRange }}>
      {children}
    </AgentContext.Provider>
  );
}

export function useAgent() {
  const ctx = useContext(AgentContext);
  if (!ctx) throw new Error("useAgent must be used within AgentProvider");
  return ctx;
}
