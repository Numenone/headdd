import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: React.ReactNode;
  color?: string;
  onClick?: () => void;
}

export function KpiCard({ title, value, change, icon, color, onClick }: KpiCardProps) {
  const trend = change && change > 0 ? "up" : change && change < 0 ? "down" : "neutral";

  return (
    <Card
      className={cn("overflow-hidden transition-all", onClick && "cursor-pointer hover:shadow-md hover:border-primary/40 active:scale-[0.98]")}
      onClick={onClick}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            {change !== undefined && (
              <div className={cn("flex items-center gap-1 text-xs font-medium",
                trend === "up" && "text-limpeza-success",
                trend === "down" && "text-limpeza-danger",
                trend === "neutral" && "text-muted-foreground"
              )}>
                {trend === "up" && <TrendingUp className="h-3 w-3" />}
                {trend === "down" && <TrendingDown className="h-3 w-3" />}
                {trend === "neutral" && <Minus className="h-3 w-3" />}
                <span>{change > 0 ? "+" : ""}{change}% vs período anterior</span>
              </div>
            )}
          </div>
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ backgroundColor: color ? `${color}20` : undefined, color }}
          >
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
