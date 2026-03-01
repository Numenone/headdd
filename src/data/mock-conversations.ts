import { addDays, subDays, format, setHours, setMinutes, differenceInDays } from "date-fns";

export type FlowType =
  | "comercial"
  | "residencial"
  | "pos_obra"
  | "franquia_info"
  | "franquia_fechamento"
  | "suporte_franqueado"
  | "recrutamento";

export type ConversationStatus = "finalizada" | "abandonada" | "em_andamento" | "agendado" | "no_show";
export type Sentiment = "positivo" | "neutro" | "negativo" | "tensao";

// Specific CRM Stages for Zélia (Expansão)
export type ZeliaCRMStage =
  | "Triagem"
  | "Leads"
  | "Aguardando demanda"
  | "Franquia Regional"
  | "Qualificado sem agendamento"
  | "Em nutrição"
  | "Lead frio"
  | "Leads agendados"
  | "Descartados - SEM ER"
  | "Sem resposta"
  | "No Show";

export interface ChatMessage {
  id: string;
  sender: "client" | "agent";
  text: string;
  timestamp: Date;
}

export interface Conversation {
  id: string;
  agentId: string; // livia, zelia, tia
  clientName: string;
  clientPhone: string;
  flow: FlowType;
  status: ConversationStatus;
  sentiment: Sentiment;
  messageCount: number;
  duration: number; // minutes
  startedAt: Date;
  lastMessageAt: Date;
  crmStage?: ZeliaCRMStage; // Specifically heavily used by Zelia
  leadScore?: number; // 0-100
  investmentValue?: number;
  cep?: string;
  messages: ChatMessage[];
}

const flowLabels: Record<FlowType, string> = {
  comercial: "Limpeza Comercial",
  residencial: "Limpeza Residencial",
  pos_obra: "Limpeza Pós-Obra",
  franquia_info: "Informações de Franquia",
  franquia_fechamento: "Fechamento de Franquia",
  suporte_franqueado: "Suporte ao Franqueado",
  recrutamento: "Recrutamento",
};

export { flowLabels };

const clientNames = [
  "João Silva", "Maria Oliveira", "Pedro Santos", "Ana Costa", "Lucas Ferreira",
  "Juliana Almeida", "Carlos Souza", "Fernanda Lima", "Ricardo Pereira", "Patrícia Gomes",
  "Bruno Martins", "Camila Ribeiro", "Diego Rocha", "Gabriela Dias", "Eduardo Moreira",
];

const ceps = ["01000-000", "04571-000", "13015-100", "20040-000", "30140-070", "80020-310"];

const agentGreetings: Record<string, string[]> = {
  livia: [
    "Olá! Eu sou a Lívia, assistente virtual da Limpeza com Zelo ✨ Como posso te ajudar com o orçamento da sua limpeza?",
  ],
  zelia: [
    "Olá! Sou a Zélia, analista de expansão da Limpeza com Zelo. Vi que você tem interesse em ter sua própria franquia. Como posso te ajudar a faturar mais?",
  ],
  tia: [
    "Oi! Sou a Tia, sua assistente de suporte aos franqueados e colaboradores da Limpeza com Zelo. Em que posso te ajudar hoje?",
  ],
};

function randomPhone(): string {
  const ddd = ["11", "21", "31", "41", "51", "61"][Math.floor(Math.random() * 6)];
  const num = Math.floor(Math.random() * 900000000 + 100000000);
  return `(${ddd}) 9${String(num).slice(0, 4)}-${String(num).slice(4, 8)}`;
}

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Complex Zelia Follow Up Messages mapping based on prompt requirements
const zeliaNoShowMessages = [
  "[Nome], não conseguimos fazer nossa reunião, mas ainda dá tempo de garantir os clientes prontos que temos hoje. Temos 17 planos de franquia com faturamento mínimo garantido, pensados para diferentes perfis. 📖 Enquanto isso, veja as dúvidas mais comuns aqui: https://limpezacomzelo.com.br/faq-perguntas-frequentes/ 📲 Vamos reagendar?",
  "[Nome], vamos reagendar nossa reunião? Nela, vou te mostrar os planos com faturamento garantido e como personalizar pro seu perfil. Antes disso, assista esse vídeo do nosso presidente explicando por que nossos franqueados têm se destacado: https://www.youtube.com/watch?v=OhqToAPPc7c 📲 Me chama aqui para remarcar!",
  "[Nome], a Sylvia começou nossa franquia com R$20 mil financiados e hoje fatura mais de R$100 mil/mês. No vídeo, ela conta como superou os medos e virou esse jogo: https://www.youtube.com/watch?v=UJscQAMpbG0 📲 Quer conversar sobre o seu caminho? Me chama para reagendarmos a nossa reunião!",
  "Guido e Fabrício começaram do zero e hoje faturam alto como franqueados da Limpeza com Zelo. Eles contaram tudo sobre a trajetória e os bastidores do sucesso nesse podcast inspirador: https://youtu.be/vc3s7Hc8ZZU?si=LeeeNRNV9xHbx7iq 🎧 Quer conversar sobre como isso pode se encaixar na sua realidade? Me chama e agendamos uma reunião.",
];

function generateMessagesForLead(conv: Omit<Conversation, "messages">): ChatMessage[] {
  const msgs: ChatMessage[] = [];
  const baseTime = conv.startedAt;
  let currentOffset = 0; // minutes

  const addMsg = (sender: "client" | "agent", text: string, offsetMinutes: number) => {
    currentOffset += offsetMinutes;
    msgs.push({
      id: `${conv.id}-msg-${msgs.length}`,
      sender,
      text: text.replace("[NOME]", conv.clientName).replace("[Nome]", conv.clientName),
      timestamp: new Date(baseTime.getTime() + currentOffset * 60000),
    });
  };

  // Greeting
  addMsg("agent", randomFrom(agentGreetings[conv.agentId] || ["Olá!"]), 0);

  if (conv.agentId === "zelia") {
    addMsg("client", "Gostaria de saber mais sobre a franquia", 2);
    addMsg("agent", "Claro! Para começarmos, qual seria o seu CEP e uma estimativa de valor de investimento?", 1);
    addMsg("client", `Meu CEP é ${conv.cep} e tenho cerca de R$ ${conv.investmentValue?.toLocaleString()}`, 15);

    // Applying some FollowUp Logic visually in the mock
    if (conv.crmStage === "Sem resposta") {
      addMsg("agent", "O lead não responde há 30 dias. Envie uma última mensagem perguntando se ele ainda tem interesse em empreender no setor de limpeza. Caso não responda, encerre o contato de forma profissional, informando que o atendimento será finalizado, mas que ele pode retomar a conversa quando quiser.", 30 * 24 * 60); // 30 days later
    } else if (conv.crmStage === "No Show") {
      addMsg("agent", "Reunião estava marcada para ontem. Você não pôde comparecer.", 24 * 60); // 1 day
      addMsg("agent", randomFrom(zeliaNoShowMessages), 5);
    } else if (conv.crmStage === "Qualificado sem agendamento") {
      addMsg("agent", "Oi [NOME]! \n\nPensei aqui e talvez você tenha ficado com alguma dúvida sobre a franquia.\n\nQue tal uma conversa rápida de 15 minutos só para esclarecer? Sem compromisso algum.\n\nTenho um tempinho agora ou posso ligar mais tarde. O que acha?", 120); // 120 minutes
    } else if (conv.crmStage === "Em nutrição") {
      addMsg("agent", "🎥 Quer entender por que fomos eleitos a melhor franquia de limpeza do Brasil pela PEGN?\nNosso presidente te explica em 2 minutos por que entregamos faturamento garantido e clientes prontos.\n🔗 https://www.youtube.com/watch?v=OhqToAPPc7c \nAssiste aqui e me avisa se posso agendar uma conversa rápida com você.", 24 * 60); // 1 Day
    } else if (conv.crmStage === "Lead frio") {
      addMsg("agent", "Você que se interessou pela franquia Limpeza com Zelo , pode conhecer no link abaixo a historia real de dois franqueados, como é nosso suporte e estao ganhando $\n🎧 Ouça agora: https://www.youtube.com/watch?v=vc3s7Hc8ZZU", 7 * 24 * 60); // 1 Week
    } else if (conv.crmStage === "Leads agendados") {
      addMsg("agent", "Sua reunião está confirmada para amanhã às 14h. Até lá!", 30);
    }
  } else if (conv.agentId === "livia") {
    addMsg("client", "Preciso de um orçamento para a minha casa.", 2);
    addMsg("agent", "Perfeito! Qual é a metragem da sua residência e qual tipo de limpeza você busca (Pesada ou Manutenção)?", 1);
    addMsg("client", "Acho que limpeza pesada.", 5);
    addMsg("agent", "Certo! O valor estimado para a limpeza pesada é de R$ 350,00. Podemos agendar para essa semana?", 1);
  } else if (conv.agentId === "tia") {
    addMsg("client", "Estou com problemas para acessar o sistema de orçamentos.", 2);
    addMsg("agent", "Oi! Que chato. Me passa seu código de franqueado para que eu possa verificar o seu acesso ao LZFacilities.", 1);
    addMsg("client", "O código é 4412.", 10);
    addMsg("agent", "Encontrei. O seu acesso foi reestabelecido. Tente logar novamente.", 2);
  }

  return msgs;
}

function generateConversation(index: number, agentId: string): Conversation {
  const isAbandoned = Math.random() < 0.3;
  let status: ConversationStatus = isAbandoned ? "abandonada" : "finalizada";

  let crmStage: ZeliaCRMStage | undefined = undefined;
  let leadScore = 0;
  let investmentValue = 0;
  let flow: FlowType = "comercial";

  if (agentId === "zelia") {
    flow = Math.random() > 0.5 ? "franquia_info" : "franquia_fechamento";

    // Determine CRM Stage for Zelia based on complex rules
    leadScore = Math.floor(Math.random() * 100);
    investmentValue = Math.floor(Math.random() * 300) * 1000 + 50000; // 50k to 350k

    if (leadScore >= 60 && status === "finalizada") {
      crmStage = "Leads agendados";
      status = "agendado";
    } else if (leadScore >= 60 && status === "abandonada") {
      crmStage = "Qualificado sem agendamento";
    } else if (leadScore >= 40 && leadScore < 60) {
      crmStage = "Em nutrição";
      status = "em_andamento";
    } else if (leadScore < 40) {
      crmStage = "Lead frio";
      status = "em_andamento";
    }

    if (investmentValue < 150000 && Math.random() > 0.5) {
      crmStage = "Aguardando demanda";
      status = "em_andamento";
    } else if (investmentValue >= 150000 && Math.random() > 0.5) {
      crmStage = "Franquia Regional";
    }

    // Edge Cases
    const rng = Math.random();
    if (rng < 0.1) {
      crmStage = "No Show";
      status = "no_show";
    } else if (rng < 0.2) {
      crmStage = "Sem resposta";
      status = "abandonada";
    } else if (rng < 0.25) {
      crmStage = "Descartados - SEM ER";
      status = "abandonada";
    }

  } else if (agentId === "livia") {
    flow = Math.random() > 0.5 ? "comercial" : "residencial";
  } else {
    flow = "suporte_franqueado";
  }

  const sentiment: Sentiment = "positivo";
  const messageCount = Math.floor(Math.random() * 10) + 4;

  let daysAgo = Math.floor(Math.random() * 40); // Random within last 40 days
  if (crmStage === "Sem resposta") daysAgo = 32; // Needs to be > 30 for the rule

  const hour = Math.floor(Math.random() * 14) + 7;
  const minute = Math.floor(Math.random() * 60);
  const startedAt = setMinutes(setHours(subDays(new Date(), daysAgo), hour), minute);

  const partial = {
    id: `conv-${agentId}-${index}`,
    agentId,
    clientName: randomFrom(clientNames),
    clientPhone: randomPhone(),
    flow,
    status,
    sentiment,
    messageCount,
    duration: 15,
    startedAt,
    lastMessageAt: new Date(),
    crmStage,
    leadScore,
    investmentValue,
    cep: randomFrom(ceps),
  };

  const msgs = generateMessagesForLead(partial as Omit<Conversation, "messages">);

  return {
    ...partial,
    messages: msgs,
    lastMessageAt: msgs[msgs.length - 1].timestamp
  };
}

const agentConvCounts: Record<string, number> = {
  livia: 150,
  zelia: 200, // Heavy on Zélia because she's expansion
  tia: 80,
};

let allConversations: Conversation[] = [];

for (const [agentId, count] of Object.entries(agentConvCounts)) {
  for (let i = 0; i < count; i++) {
    allConversations.push(generateConversation(i, agentId));
  }
}

export const conversations = allConversations;

export function getConversationsForAgent(agentId: string): Conversation[] {
  return conversations.filter((c) => c.agentId === agentId);
}

