import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Conversation, flowLabels } from "@/data/mock-conversations";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Phone, User, Clock, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAgent } from "@/contexts/AgentContext";

interface ConversationDialogProps {
  conversation: Conversation | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const sentimentConfig = {
  positivo: { label: "Positivo", emoji: "😊", className: "bg-limpeza-success/15 text-limpeza-success border-limpeza-success/30" },
  neutro: { label: "Neutro", emoji: "😐", className: "bg-muted text-muted-foreground border-border" },
  negativo: { label: "Negativo", emoji: "😞", className: "bg-limpeza-danger/15 text-limpeza-danger border-limpeza-danger/30" },
  tensao: { label: "Tensão", emoji: "😤", className: "bg-limpeza-warning/15 text-limpeza-warning border-limpeza-warning/30" },
};

const statusConfig = {
  finalizada: { label: "Finalizada", className: "bg-limpeza-success text-white" },
  abandonada: { label: "Abandonada", className: "bg-destructive text-destructive-foreground" },
  em_andamento: { label: "Em andamento", className: "bg-secondary text-secondary-foreground" },
};

export function ConversationDialog({ conversation, open, onOpenChange }: ConversationDialogProps) {
  const { selectedAgent } = useAgent();
  if (!conversation) return null;

  const c = conversation;
  const sentiment = sentimentConfig[c.sentiment];
  const status = statusConfig[c.status];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-0 gap-0 overflow-hidden max-h-[90vh]">
        {/* WhatsApp-style header */}
        <div className="bg-primary px-4 py-3 flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary-foreground/20 flex items-center justify-center text-primary-foreground font-bold text-sm">
            {c.clientName.split(" ").map(n => n[0]).join("")}
          </div>
          <div className="flex-1 min-w-0">
            <DialogHeader className="space-y-0 text-left">
              <DialogTitle className="text-primary-foreground text-sm font-semibold truncate">
                {c.clientName}
              </DialogTitle>
              <DialogDescription className="text-primary-foreground/70 text-xs flex items-center gap-1.5">
                <Phone className="h-3 w-3" />
                {c.clientPhone}
              </DialogDescription>
            </DialogHeader>
          </div>
          <Badge className={cn("text-[10px] border", sentiment.className)} variant="outline">
            {sentiment.emoji} {sentiment.label}
          </Badge>
        </div>

        {/* Info bar */}
        <div className="px-4 py-2 bg-muted/50 border-b border-border flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {format(c.startedAt, "dd/MM/yyyy HH:mm", { locale: ptBR })}
          </span>
          <span className="flex items-center gap-1">
            <MessageSquare className="h-3 w-3" />
            {c.messageCount} msgs · {c.duration}min
          </span>
          <Badge variant="outline" className="text-[10px]">{flowLabels[c.flow]}</Badge>
          <Badge className={cn("text-[10px]", status.className)}>{status.label}</Badge>
        </div>

        {/* Status info bar */}
        {c.status === "abandonada" && (
          <div className="px-4 py-2 bg-destructive/5 border-b border-destructive/20 flex items-center gap-2 text-xs flex-wrap">
            <span className="font-medium text-destructive">⚠ Abandono</span>
          </div>
        )}

        {/* Chat messages */}
        <ScrollArea className="flex-1 max-h-[55vh]">
          <div className="p-4 space-y-2" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }}>
            {c.messages.map((msg) => (
              <div key={msg.id} className={cn("flex", msg.sender === "client" ? "justify-start" : "justify-end")}>
                <div className={cn(
                  "max-w-[80%] rounded-lg px-3 py-2 text-sm shadow-sm",
                  msg.sender === "client"
                    ? "bg-card border border-border text-card-foreground rounded-tl-none"
                    : "bg-primary/10 text-foreground rounded-tr-none"
                )}>
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  <p className={cn(
                    "text-[10px] mt-1 text-right",
                    msg.sender === "client" ? "text-muted-foreground" : "text-muted-foreground"
                  )}>
                    {format(msg.timestamp, "HH:mm")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
