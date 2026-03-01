import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { useConversations } from "@/hooks/useConversations";
import { useAgent } from "@/contexts/AgentContext";
import { format, eachDayOfInterval, differenceInDays } from "date-fns";
import { ptBR } from "date-fns/locale";

interface VolumePanelProps {
  onHeatmapClick?: (dayOfWeek: number, hour: number) => void;
}

export function VolumePanel({ onHeatmapClick }: VolumePanelProps) {
  const { conversations: convs } = useConversations();
  const { dateRange } = useAgent();

  const numDays = differenceInDays(dateRange.to, dateRange.from) + 1;

  const dailyVolume = useMemo(() => {
    const days = eachDayOfInterval({ start: dateRange.from, end: dateRange.to });
    return days.map((day) => {
      const dayStr = format(day, "yyyy-MM-dd");
      const count = convs.filter((c) => format(c.startedAt, "yyyy-MM-dd") === dayStr).length;
      return { date: format(day, "dd/MM", { locale: ptBR }), conversas: count };
    });
  }, [convs, dateRange]);

  const hourlyHeatmap = useMemo(() => {
    const days = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    const data: { day: string; hour: number; count: number }[] = [];
    for (let d = 0; d < 7; d++) {
      for (let h = 7; h <= 21; h++) {
        const count = convs.filter((c) => c.startedAt.getDay() === d && c.startedAt.getHours() === h).length;
        data.push({ day: days[d], hour: h, count });
      }
    }
    return data;
  }, [convs]);

  const maxHeatCount = Math.max(...hourlyHeatmap.map((h) => h.count), 1);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Volume de Conversas — {dateRange.label}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyVolume}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" interval={numDays > 14 ? Math.floor(numDays / 10) : 0} />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="conversas"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Horários de Pico</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-[auto_repeat(15,1fr)] gap-1 text-xs">
            <div />
            {Array.from({ length: 15 }, (_, i) => i + 7).map((h) => (
              <div key={h} className="text-center text-muted-foreground font-medium">{h}h</div>
            ))}
            {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day, di) => (
              <>
                <div key={day} className="text-muted-foreground font-medium pr-2 flex items-center">{day}</div>
                {Array.from({ length: 15 }, (_, i) => i + 7).map((h) => {
                  const cell = hourlyHeatmap.find((x) => x.day === day && x.hour === h);
                  const intensity = cell ? cell.count / maxHeatCount : 0;
                  return (
                    <div
                      key={`${day}-${h}`}
                      className="aspect-square rounded-sm min-h-[28px] flex items-center justify-center cursor-pointer hover:ring-2 hover:ring-primary/50 transition-shadow"
                      style={{
                        backgroundColor: `hsl(213, 80%, 50%, ${Math.max(intensity * 0.9, 0.05)})`,
                        color: intensity > 0.4 ? "white" : "hsl(var(--muted-foreground))",
                      }}
                      title={`${day} ${h}h: ${cell?.count || 0} conversas — clique para ver`}
                      onClick={() => onHeatmapClick?.(di, h)}
                    >
                      <span className="text-[10px] font-medium leading-none">{cell?.count || 0}</span>
                    </div>
                  );
                })}
              </>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
