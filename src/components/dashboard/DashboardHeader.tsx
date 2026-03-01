import { useState } from "react";
import { useAgent, DatePreset } from "@/contexts/AgentContext";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { CalendarDays, ChevronDown, Check } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { DateRange } from "react-day-picker";

const presets: { value: DatePreset; label: string }[] = [
  { value: "7d", label: "Últimos 7 dias" },
  { value: "14d", label: "Últimos 14 dias" },
  { value: "30d", label: "Últimos 30 dias" },
];

export function DashboardHeader() {
  const { selectedAgent, dateRange, setDatePreset, setCustomDateRange } = useAgent();
  const [showCalendar, setShowCalendar] = useState(false);
  const [customRange, setCustomRange] = useState<DateRange | undefined>();
  const [open, setOpen] = useState(false);

  const handlePreset = (preset: DatePreset) => {
    setDatePreset(preset);
    setShowCalendar(false);
    setOpen(false);
  };

  const handleCustomApply = () => {
    if (customRange?.from && customRange?.to) {
      setCustomDateRange(customRange.from, customRange.to);
      setOpen(false);
      setShowCalendar(false);
    }
  };

  const displayLabel = dateRange.preset === "custom"
    ? `${format(dateRange.from, "dd/MM", { locale: ptBR })} - ${format(dateRange.to, "dd/MM", { locale: ptBR })}`
    : dateRange.label;

  return (
    <header className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <div className="flex items-center gap-3">
          <Avatar className="h-11 w-11 border-2" style={{ borderColor: selectedAgent.color }}>
            <AvatarImage src={selectedAgent.photo} alt={selectedAgent.name} className="object-cover" />
            <AvatarFallback
              className="font-bold text-sm text-white"
              style={{ backgroundColor: selectedAgent.color }}
            >
              {selectedAgent.avatar}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-lg font-bold text-foreground">{selectedAgent.name}</h1>
            <p className="text-sm text-muted-foreground">{selectedAgent.description}</p>
            <a
              href="https://www.limpezacomzelo.com.br/privacidade#:~:text=A%20LIMPEZA%20COM%20ZELO%2C%20tendo,e%20com%20quem%20iremos%20compartilhar"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-limpeza-green hover:underline mt-1 inline-block"
            >
              Política de Privacidade
            </a>
          </div>
        </div>
      </div>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2 h-9">
            <CalendarDays className="h-3.5 w-3.5" />
            {displayLabel}
            <ChevronDown className="h-3.5 w-3.5 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <div className="p-2 space-y-1">
            {presets.map((p) => (
              <button
                key={p.value}
                onClick={() => handlePreset(p.value)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted transition-colors text-left",
                  dateRange.preset === p.value && "bg-muted font-medium"
                )}
              >
                {dateRange.preset === p.value && <Check className="h-3.5 w-3.5 text-primary" />}
                {dateRange.preset !== p.value && <div className="w-3.5" />}
                {p.label}
              </button>
            ))}
            <button
              onClick={() => setShowCalendar(!showCalendar)}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted transition-colors text-left",
                dateRange.preset === "custom" && "bg-muted font-medium"
              )}
            >
              {dateRange.preset === "custom" && <Check className="h-3.5 w-3.5 text-primary" />}
              {dateRange.preset !== "custom" && <div className="w-3.5" />}
              Personalizado...
            </button>
          </div>

          {showCalendar && (
            <div className="border-t border-border p-2">
              <Calendar
                mode="range"
                selected={customRange}
                onSelect={setCustomRange}
                numberOfMonths={1}
                className="p-2 pointer-events-auto"
                locale={ptBR}
              />
              <Button
                size="sm"
                className="w-full mt-1"
                disabled={!customRange?.from || !customRange?.to}
                onClick={handleCustomApply}
              >
                Aplicar
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    </header>
  );
}
