import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { flowLabels, FlowType } from "@/data/mock-conversations";
import { useConversations } from "@/hooks/useConversations";

const FLOW_COLORS = [
  "hsl(213, 80%, 50%)", "hsl(195, 70%, 45%)", "hsl(152, 60%, 45%)",
  "hsl(38, 92%, 55%)", "hsl(262, 60%, 55%)", "hsl(25, 90%, 55%)",
  "hsl(340, 65%, 50%)", "hsl(180, 50%, 45%)", "hsl(300, 40%, 50%)", "hsl(60, 70%, 45%)",
];

export function ProductsPanel() {
  const { conversations: convs } = useConversations();

  const flowDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    convs.forEach((c) => {
      counts[c.flow] = (counts[c.flow] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([flow, count]) => ({ name: flowLabels[flow as FlowType], count }))
      .sort((a, b) => b.count - a.count);
  }, [convs]);

  const filmRanking = useMemo(() => {
    const counts: Record<string, number> = {};
    convs.filter((c) => c.filmType).forEach((c) => {
      counts[c.filmType!] = (counts[c.filmType!] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [convs]);

  const serviceRanking = useMemo(() => {
    const counts: Record<string, number> = {};
    convs.filter((c) => c.service).forEach((c) => {
      counts[c.service!] = (counts[c.service!] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [convs]);

  const vehicleDistribution = useMemo(() => {
    const labels = { pequeno: "Pequeno", medio: "Médio", grande: "Grande" };
    const counts: Record<string, number> = {};
    convs.filter((c) => c.vehicleSize).forEach((c) => {
      counts[c.vehicleSize!] = (counts[c.vehicleSize!] || 0) + 1;
    });
    return Object.entries(counts).map(([size, count]) => ({
      name: labels[size as keyof typeof labels] || size,
      count,
    }));
  }, [convs]);

  const unitRanking = useMemo(() => {
    const counts: Record<string, number> = {};
    convs.filter((c) => c.unit).forEach((c) => {
      counts[c.unit!] = (counts[c.unit!] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [convs]);

  const modelRanking = useMemo(() => {
    const counts: Record<string, number> = {};
    convs.filter((c) => c.vehicleModel).forEach((c) => {
      counts[c.vehicleModel!] = (counts[c.vehicleModel!] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [convs]);

  const originDistribution = useMemo(() => {
    let nacional = 0;
    let importado = 0;
    convs.filter((c) => c.vehicleOrigin).forEach((c) => {
      if (c.vehicleOrigin === "nacional") nacional++;
      else importado++;
    });
    return [
      { name: "Nacional", count: nacional },
      { name: "Importado", count: importado },
    ];
  }, [convs]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Distribuição por Fluxo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={flowDistribution} layout="vertical" margin={{ left: 10, right: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fontSize: 11 }}
                    stroke="hsl(var(--muted-foreground))"
                    width={120}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: 12,
                    }}
                    formatter={(value: number) => {
                      const total = flowDistribution.reduce((s, f) => s + f.count, 0);
                      const pct = total > 0 ? Math.round((value / total) * 100) : 0;
                      return [`${value} (${pct}%)`, "Conversas"];
                    }}
                  />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={20}>
                    {flowDistribution.map((_, i) => (
                      <Cell key={i} fill={FLOW_COLORS[i % FLOW_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Películas Mais Pedidas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filmRanking} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={110} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 12 }} />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Serviços de Estética</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {serviceRanking.slice(0, 6).map((s, i) => (
                <div key={s.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-muted-foreground w-5">{i + 1}.</span>
                    <span className="text-sm">{s.name}</span>
                  </div>
                  <span className="text-sm font-semibold text-primary">{s.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Porte dos Veículos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={vehicleDistribution} cx="50%" cy="50%" outerRadius={80} dataKey="count" nameKey="name" label>
                    <Cell fill="hsl(195, 70%, 45%)" />
                    <Cell fill="hsl(213, 80%, 50%)" />
                    <Cell fill="hsl(215, 60%, 22%)" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Unidades Mais Procuradas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {unitRanking.map((u) => (
                <div key={u.name} className="flex items-center justify-between">
                  <span className="text-sm truncate max-w-[180px]">{u.name}</span>
                  <span className="text-sm font-semibold text-primary">{u.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Vehicle Models & Origin */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Modelos de Veículos Mais Agendados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={modelRanking} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={140} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 12 }} />
                  <Bar dataKey="count" fill="hsl(var(--accent))" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Nacional vs Importado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={originDistribution}
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    innerRadius={45}
                    dataKey="count"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                    fontSize={12}
                  >
                    <Cell fill="hsl(152, 60%, 45%)" />
                    <Cell fill="hsl(262, 60%, 55%)" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-2">
              <div className="flex items-center gap-2 text-sm">
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: "hsl(152, 60%, 45%)" }} />
                Nacional ({originDistribution[0]?.count || 0})
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: "hsl(262, 60%, 55%)" }} />
                Importado ({originDistribution[1]?.count || 0})
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
