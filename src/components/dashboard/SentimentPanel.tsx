import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Sentiment, flowLabels } from "@/data/mock-conversations";
import { useConversations } from "@/hooks/useConversations";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const sentimentConfig: Record<Sentiment, { label: string; color: string }> = {
  positivo: { label: "Positivo", color: "hsl(152, 60%, 45%)" },
  neutro: { label: "Neutro", color: "hsl(213, 80%, 50%)" },
  negativo: { label: "Negativo", color: "hsl(0, 72%, 55%)" },
  tensao: { label: "Tensão", color: "hsl(38, 92%, 55%)" },
};

const commonWords = [
  { text: "película", size: 32 }, { text: "preço", size: 28 }, { text: "lavagem", size: 26 },
  { text: "polimento", size: 24 }, { text: "reparo", size: 22 }, { text: "agendar", size: 20 },
  { text: "garantia", size: 18 }, { text: "antivandalismo", size: 22 }, { text: "funilaria", size: 16 },
  { text: "orçamento", size: 20 }, { text: "proteção", size: 17 }, { text: "pintura", size: 19 },
  { text: "vitrificação", size: 15 }, { text: "loja", size: 18 }, { text: "carro", size: 24 },
  { text: "especialista", size: 16 }, { text: "WhatsApp", size: 14 }, { text: "unidade", size: 15 },
  { text: "higienização", size: 14 }, { text: "cera", size: 12 },
];

interface SentimentPanelProps {
  onSentimentClick?: (filter: string) => void;
}

export function SentimentPanel({ onSentimentClick }: SentimentPanelProps) {
  const { conversations: convs } = useConversations();

  const sentimentData = useMemo(() => {
    const counts: Record<Sentiment, number> = { positivo: 0, neutro: 0, negativo: 0, tensao: 0 };
    convs.forEach((c) => { counts[c.sentiment]++; });
    return Object.entries(counts).map(([key, count]) => ({
      key: key as Sentiment,
      name: sentimentConfig[key as Sentiment].label,
      count,
      color: sentimentConfig[key as Sentiment].color,
    }));
  }, [convs]);

  const tensionConvs = useMemo(() => {
    return convs
      .filter((c) => c.sentiment === "tensao" || c.sentiment === "negativo")
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())
      .slice(0, 5);
  }, [convs]);

  const reclamacaoCount = convs.filter((c) => c.flow === "reclamacao").length;
  const normalCount = convs.length - reclamacaoCount;

  const handleSentimentClick = (sentiment: string) => {
    onSentimentClick?.(sentiment);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Distribuição de Sentimento</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              <div className="h-[220px] w-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sentimentData}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={45}
                      dataKey="count"
                      className="cursor-pointer"
                      onClick={(_, index) => handleSentimentClick(sentimentData[index].key)}
                    >
                      {sentimentData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} className="hover:opacity-80 transition-opacity" />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                {sentimentData.map((s) => (
                  <div
                    key={s.name}
                    className="flex items-center gap-2 cursor-pointer rounded-md px-2 py-1 hover:bg-muted/50 transition-colors"
                    onClick={() => handleSentimentClick(s.key)}
                  >
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                    <span className="text-sm font-medium" style={{ color: s.color }}>{s.name}</span>
                    <span className="text-sm font-bold ml-auto">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Nuvem de Palavras</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 justify-center items-center min-h-[200px]">
              {commonWords.map((word) => (
                <span
                  key={word.text}
                  className="font-semibold text-primary transition-colors hover:text-accent cursor-pointer"
                  style={{ fontSize: `${word.size}px`, opacity: 0.5 + (word.size / 32) * 0.5 }}
                >
                  {word.text}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Reclamações vs Normal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-8 items-center justify-center py-4">
              <div
                className="text-center cursor-pointer hover:bg-muted/50 rounded-lg px-4 py-2 transition-colors"
                onClick={() => handleSentimentClick("reclamacao")}
              >
                <p className="text-3xl font-bold text-limpeza-danger">{reclamacaoCount}</p>
                <p className="text-sm text-muted-foreground mt-1">Reclamações</p>
              </div>
              <div className="w-px h-12 bg-border" />
              <div
                className="text-center cursor-pointer hover:bg-muted/50 rounded-lg px-4 py-2 transition-colors"
                onClick={() => handleSentimentClick("normal")}
              >
                <p className="text-3xl font-bold text-limpeza-success">{normalCount}</p>
                <p className="text-sm text-muted-foreground mt-1">Normais</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Conversas com Tensão Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tensionConvs.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between py-1.5 px-2 rounded-md cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => handleSentimentClick(c.sentiment)}
                >
                  <div>
                    <span className="text-sm font-medium">{c.clientName}</span>
                    <span className="text-xs text-muted-foreground ml-2">{flowLabels[c.flow]}</span>
                    <span className="text-xs text-muted-foreground ml-2">
                      {format(c.startedAt, "dd/MM HH:mm", { locale: ptBR })}
                    </span>
                  </div>
                  <Badge
                    variant={c.sentiment === "tensao" ? "destructive" : "secondary"}
                    className="text-xs"
                  >
                    {sentimentConfig[c.sentiment].label}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
