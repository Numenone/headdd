import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { flowLabels, FlowType, Conversation } from "@/data/mock-conversations";
import { useConversations } from "@/hooks/useConversations";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Input } from "@/components/ui/input";
import { Search, CalendarIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { ConversationDialog } from "./ConversationDialog";
import { DateRange } from "react-day-picker";

const statusConfig = {
  finalizada: { label: "Finalizada", variant: "default" as const, className: "bg-limpeza-success text-white" },
  abandonada: { label: "Abandonada", variant: "destructive" as const, className: "" },
  em_andamento: { label: "Em andamento", variant: "secondary" as const, className: "" },
};

const sentimentConfig: Record<string, { label: string; color: string }> = {
  positivo: { label: "Positivo", color: "hsl(152, 60%, 45%)" },
  neutro: { label: "Neutro", color: "hsl(213, 80%, 50%)" },
  negativo: { label: "Negativo", color: "hsl(0, 72%, 55%)" },
  tensao: { label: "Tensão", color: "hsl(38, 92%, 55%)" },
};

interface ConversationListProps {
  initialFilter?: string;
  dayHourFilter?: { dayOfWeek: number; hour: number } | null;
}

export function ConversationList({ initialFilter, dayHourFilter }: ConversationListProps) {
  const { conversations: convs } = useConversations();

  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = useMemo(() => {
    let result = convs;

    // Apply initial filter (from KPI cards)
    if (initialFilter) {
      switch (initialFilter) {
        case "total": break;
        case "finalizadas": result = result.filter(c => c.status === "finalizada"); break;
        case "abandonadas": result = result.filter(c => c.status === "abandonada"); break;
        case "positivo": result = result.filter(c => c.sentiment === "positivo"); break;
        case "neutro": result = result.filter(c => c.sentiment === "neutro"); break;
        case "negativo": result = result.filter(c => c.sentiment === "negativo" || c.sentiment === "tensao"); break;
        case "tensao": result = result.filter(c => c.sentiment === "tensao"); break;
        case "reclamacao": result = result.filter(c => c.flow === "reclamacao"); break;
        case "normal": result = result.filter(c => c.flow !== "reclamacao"); break;
      }
    }

    // Day + hour filter (from heatmap)
    if (dayHourFilter) {
      result = result.filter(c =>
        c.startedAt.getDay() === dayHourFilter.dayOfWeek &&
        c.startedAt.getHours() === dayHourFilter.hour
      );
    }

    // Date range filter
    if (dateRange?.from) {
      result = result.filter(c => c.startedAt >= dateRange.from!);
      if (dateRange.to) {
        const endOfDay = new Date(dateRange.to);
        endOfDay.setHours(23, 59, 59);
        result = result.filter(c => c.startedAt <= endOfDay);
      }
    }

    // Search filter
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((c) =>
        c.clientName.toLowerCase().includes(q) ||
        c.clientPhone.includes(q) ||
        flowLabels[c.flow].toLowerCase().includes(q) ||
        c.status.includes(q)
      );
    }

    return result.slice(0, 100);
  }, [convs, search, dateRange, initialFilter, dayHourFilter]);

  const handleRowClick = (conv: Conversation) => {
    setSelectedConv(conv);
    setDialogOpen(true);
  };

  const isAbandonView = initialFilter === "abandonadas";

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-base">
            Conversas {dayHourFilter
              ? `(${["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"][dayHourFilter.dayOfWeek]} às ${dayHourFilter.hour}h)`
              : initialFilter && initialFilter !== "total" ? `(${initialFilter})` : "Recentes"}
          </CardTitle>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Date range picker */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className={cn("gap-1.5 h-9 text-xs", dateRange?.from && "border-primary text-primary")}>
                  <CalendarIcon className="h-3.5 w-3.5" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      `${format(dateRange.from, "dd/MM")} - ${format(dateRange.to, "dd/MM")}`
                    ) : format(dateRange.from, "dd/MM/yyyy")
                  ) : "Filtrar data"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="range"
                  selected={dateRange}
                  onSelect={setDateRange}
                  numberOfMonths={1}
                  className="p-3 pointer-events-auto"
                  locale={ptBR}
                />
                {dateRange?.from && (
                  <div className="p-2 border-t border-border">
                    <Button variant="ghost" size="sm" className="w-full text-xs" onClick={() => setDateRange(undefined)}>
                      <X className="h-3 w-3 mr-1" /> Limpar data
                    </Button>
                  </div>
                )}
              </PopoverContent>
            </Popover>

            {/* Search */}
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Nome, telefone ou fluxo..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-xs text-muted-foreground mb-2">{filtered.length} conversas encontradas</div>
          <div className="overflow-auto max-h-[500px] scrollbar-thin">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Telefone</TableHead>
                  <TableHead>Fluxo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Sentimento</TableHead>
                  <TableHead>Msgs</TableHead>
                  <TableHead>Duração</TableHead>
                  <TableHead>Data</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleRowClick(c)}>
                    <TableCell className="font-medium">{c.clientName}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{c.clientPhone}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">{flowLabels[c.flow]}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusConfig[c.status].className} variant={statusConfig[c.status].variant}>
                        {statusConfig[c.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center text-sm font-semibold" style={{ color: sentimentConfig[c.sentiment]?.color }}>{sentimentConfig[c.sentiment]?.label}</TableCell>
                    <TableCell className="text-center">{c.messageCount}</TableCell>
                    <TableCell>{c.duration}min</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {format(c.startedAt, "dd/MM HH:mm", { locale: ptBR })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <ConversationDialog
        conversation={selectedConv}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  );
}
