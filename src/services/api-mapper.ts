import {
  Conversation,
  ChatMessage,
  FlowType,
  ConversationStatus,
  Sentiment,
} from "@/data/mock-conversations";

interface ApiMessage {
  message: string;
  sender: Array<{ firstName: string }> | [];
}

interface ApiConversation {
  _id: string;
  createdAt: string;
  dataCollectFromUser: Record<string, unknown>;
  userName: string;
  botMessageCount: number;
  aiId: string;
  humanEscalation: boolean;
  "Full Conversation": ApiMessage[];
  agentId: unknown[];
  aiAgent: { firstName: string };
}

interface ApiResponse {
  statusCode: number;
  msg: string;
  status: boolean;
  type: string;
  data: ApiConversation[];
}

// --- Flow detection by keywords ---
const flowKeywords: { flow: FlowType; keywords: string[] }[] = [
  { flow: "comercial", keywords: ["comercial", "empresa", "escritório", "loja", "condomínio"] },
  { flow: "residencial", keywords: ["casa", "apartamento", "residência", "residencial", "faxina"] },
  { flow: "pos_obra", keywords: ["pós obra", "pos obra", "reforma", "obra", "construção"] },
  { flow: "franquia_info", keywords: ["franquia", "franqueado", "investimento", "abrir uma", "quero ser franqueado"] },
  { flow: "franquia_fechamento", keywords: ["contrato", "fechar", "pagamento da franquia", "royalties"] },
  { flow: "suporte_franqueado", keywords: ["suporte", "dúvida franqueado", "sistema", "acesso", "lzfacilities", "código de franqueado"] },
  { flow: "recrutamento", keywords: ["vaga", "emprego", "trabalhar", "currículo", "contratando"] },
];

function detectFlow(messages: ApiMessage[]): FlowType {
  const fullText = messages.map(m => m.message).join(" ").toLowerCase();
  let bestFlow: FlowType = "comercial";
  let bestScore = 0;

  for (const { flow, keywords } of flowKeywords) {
    let score = 0;
    for (const kw of keywords) {
      if (fullText.includes(kw)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      bestFlow = flow;
    }
  }

  return bestFlow;
}

// --- Sentiment detection ---
const negativeWords = ["reclamação", "insatisfeito", "péssimo", "horrível", "ruim", "problema", "demora", "absurdo", "vergonha", "nunca mais"];
const tensionWords = ["urgente", "inaceitável", "processsar", "procon", "advogado", "juiz", "desrespeito"];
const positiveWords = ["obrigado", "obrigada", "perfeito", "excelente", "ótimo", "maravilhoso", "parabéns", "recomendo", "muito bom", "satisfeito", "amei"];

function detectSentiment(messages: ApiMessage[]): Sentiment {
  const clientText = messages
    .filter(m => m.sender.length === 0)
    .map(m => m.message)
    .join(" ")
    .toLowerCase();

  const tensionScore = tensionWords.filter(w => clientText.includes(w)).length;
  if (tensionScore > 0) return "tensao";

  const negScore = negativeWords.filter(w => clientText.includes(w)).length;
  if (negScore >= 2) return "negativo";

  const posScore = positiveWords.filter(w => clientText.includes(w)).length;
  if (posScore >= 1) return "positivo";
  if (negScore >= 1) return "negativo";

  return "neutro";
}

// --- Status detection ---
// Finalizada = cliente aceitou agendamento ou programou ida à loja
// Tudo que não se encaixa nisso = abandonada
const schedulingKeywords = [
  // Client confirming scheduling
  "pode agendar", "quero agendar", "agenda pra mim", "agenda para mim",
  "pode marcar", "quero marcar", "marca pra mim", "marca para mim",
  "vou passar", "vou ir", "vou levar", "vou até", "vou na loja",
  "passo aí", "passo ai", "passo na loja", "passo amanhã", "passo hoje",
  "levo o carro", "levo meu carro", "levando o carro",
  "pode ser", "pode sim", "tá bom", "ta bom", "fechado", "fechar",
  "confirmo", "confirmado", "confirmar", "agendado",
  "combinado", "perfeito, pode", "ok, pode", "sim, pode",
  "vamos agendar", "quero fazer", "quero sim",
  "amanhã eu vou", "amanhã passo", "amanhã levo",
  "hoje eu vou", "hoje passo", "hoje levo",
  "segunda eu vou", "terça eu vou", "quarta eu vou", "quinta eu vou", "sexta eu vou", "sábado eu vou",
  "vou nesse horário", "nesse horário pode", "esse horário",
  "agendar para", "agendar pra",
];

const botSchedulingConfirmation = [
  "agendamento confirmado", "agendamento realizado", "agendado para",
  "te esperamos", "te aguardamos", "estaremos te esperando",
  "reservado", "horário reservado", "marcado para",
  "confirmado para", "seu atendimento está marcado",
  "esperamos você", "aguardamos você",
];

function detectStatus(conv: ApiConversation): ConversationStatus {
  const messages = conv["Full Conversation"];
  if (!messages || messages.length === 0) return "abandonada";

  // Human escalation counts as finalized
  if (conv.humanEscalation) return "finalizada";

  const clientTexts = messages
    .filter(m => m.sender.length === 0)
    .map(m => m.message.toLowerCase());
  const botTexts = messages
    .filter(m => m.sender.length > 0)
    .map(m => m.message.toLowerCase());

  // Check if client confirmed scheduling/visit
  const clientConfirmed = clientTexts.some(text =>
    schedulingKeywords.some(kw => text.includes(kw))
  );

  // Check if bot confirmed scheduling
  const botConfirmed = botTexts.some(text =>
    botSchedulingConfirmation.some(kw => text.includes(kw))
  );

  // Check for escalation: bot offered AND client confirmed afterwards
  const escalationOfferKeywords = [
    "transferir para", "encaminhar para", "consultor especializado",
    "atendente humano", "nosso especialista", "nosso consultor",
    "vou te transferir", "vou transferir", "encaminhando para",
    "um de nossos consultores", "um especialista", "atendimento humano",
    "falar com um humano", "falar com um atendente",
    "posso encaminhar", "posso transferir", "entrará em contato",
    "entrar em contato",
  ];

  const clientConfirmationKeywords = [
    "pode sim", "pode", "sim", "por favor", "quero", "ok", "tá bom", "ta bom",
    "claro", "com certeza", "manda", "mande", "envia", "envie",
    "pode encaminhar", "pode transferir", "aceito", "beleza", "bora",
    "vamos", "fechado", "perfeito",
  ];

  // Find if bot offered escalation, then check if client confirmed AFTER that
  let botEscalatedAndConfirmed = false;
  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    const isBotMsg = msg.sender.length > 0;
    if (isBotMsg && escalationOfferKeywords.some(kw => msg.message.toLowerCase().includes(kw))) {
      // Look for client confirmation in subsequent messages
      for (let j = i + 1; j < messages.length; j++) {
        const nextMsg = messages[j];
        if (nextMsg.sender.length === 0) { // client message
          const clientText = nextMsg.message.toLowerCase();
          if (clientConfirmationKeywords.some(kw => clientText.includes(kw))) {
            botEscalatedAndConfirmed = true;
            break;
          }
        }
      }
      if (botEscalatedAndConfirmed) break;
    }
  }

  if (clientConfirmed || botConfirmed || botEscalatedAndConfirmed) return "finalizada";

  // Check for natural positive closure (client thanks/says goodbye after getting info)
  const gratitudeKeywords = [
    "obrigado", "obrigada", "obg", "vlw", "valeu", "agradeço",
    "muito obrigado", "muito obrigada", "brigado", "brigada",
  ];
  const farewellKeywords = [
    "tchau", "até mais", "ate mais", "até logo", "ate logo",
    "bom dia", "boa tarde", "boa noite", "tenha um bom",
  ];
  const botFarewellKeywords = [
    "tenha um ótimo dia", "tenha um bom dia", "tenha uma boa",
    "estou aqui para ajudar", "é só me chamar", "precisar de mais",
    "qualquer dúvida", "fico à disposição", "fico a disposição",
    "até mais", "até logo",
  ];

  // If client said thanks/goodbye AND bot responded with farewell → natural closure
  const clientGratitude = clientTexts.some(text =>
    gratitudeKeywords.some(kw => text.includes(kw)) || farewellKeywords.some(kw => text.includes(kw))
  );
  const botFarewell = botTexts.some(text =>
    botFarewellKeywords.some(kw => text.includes(kw))
  );

  if (clientGratitude && botFarewell) return "finalizada";

  // Also: if bot provided actionable info (phone, address) and client engaged positively
  const botProvidedContact = botTexts.some(text =>
    text.includes("telefone") || text.includes("(11)") || text.includes("whatsapp") ||
    text.includes("contato") || /\(\d{2}\)\s?\d{4,5}-?\d{4}/.test(text)
  );
  if (botProvidedContact && clientGratitude) return "finalizada";

  // Everything else is abandonment
  return "abandonada";
}


// --- Vehicle detection ---
const vehicleModels: { pattern: string; model: string; origin: "nacional" | "importado"; size: "pequeno" | "medio" | "grande" }[] = [
  // Nacionais
  { pattern: "onix", model: "Chevrolet Onix", origin: "nacional", size: "pequeno" },
  { pattern: "hb20", model: "Hyundai HB20", origin: "nacional", size: "pequeno" },
  { pattern: "polo", model: "Volkswagen Polo", origin: "nacional", size: "pequeno" },
  { pattern: "argo", model: "Fiat Argo", origin: "nacional", size: "pequeno" },
  { pattern: "kwid", model: "Renault Kwid", origin: "nacional", size: "pequeno" },
  { pattern: "mobi", model: "Fiat Mobi", origin: "nacional", size: "pequeno" },
  { pattern: "gol", model: "Volkswagen Gol", origin: "nacional", size: "pequeno" },
  { pattern: "ka", model: "Ford Ka", origin: "nacional", size: "pequeno" },
  { pattern: "sandero", model: "Renault Sandero", origin: "nacional", size: "pequeno" },
  { pattern: "cronos", model: "Fiat Cronos", origin: "nacional", size: "pequeno" },
  { pattern: "virtus", model: "Volkswagen Virtus", origin: "nacional", size: "medio" },
  { pattern: "corolla", model: "Toyota Corolla", origin: "importado", size: "medio" },
  { pattern: "civic", model: "Honda Civic", origin: "importado", size: "medio" },
  { pattern: "sentra", model: "Nissan Sentra", origin: "importado", size: "medio" },
  { pattern: "cruze", model: "Chevrolet Cruze", origin: "nacional", size: "medio" },
  { pattern: "jetta", model: "Volkswagen Jetta", origin: "importado", size: "medio" },
  { pattern: "city", model: "Honda City", origin: "importado", size: "medio" },
  { pattern: "tracker", model: "Chevrolet Tracker", origin: "nacional", size: "medio" },
  { pattern: "t-cross", model: "Volkswagen T-Cross", origin: "nacional", size: "medio" },
  { pattern: "tcross", model: "Volkswagen T-Cross", origin: "nacional", size: "medio" },
  { pattern: "creta", model: "Hyundai Creta", origin: "importado", size: "medio" },
  { pattern: "kicks", model: "Nissan Kicks", origin: "nacional", size: "medio" },
  { pattern: "renegade", model: "Jeep Renegade", origin: "importado", size: "medio" },
  { pattern: "hr-v", model: "Honda HR-V", origin: "importado", size: "medio" },
  { pattern: "hrv", model: "Honda HR-V", origin: "importado", size: "medio" },
  { pattern: "pulse", model: "Fiat Pulse", origin: "nacional", size: "medio" },
  { pattern: "fastback", model: "Fiat Fastback", origin: "nacional", size: "medio" },
  { pattern: "nivus", model: "Volkswagen Nivus", origin: "nacional", size: "medio" },
  { pattern: "compass", model: "Jeep Compass", origin: "importado", size: "grande" },
  { pattern: "commander", model: "Jeep Commander", origin: "importado", size: "grande" },
  { pattern: "toro", model: "Fiat Toro", origin: "nacional", size: "grande" },
  { pattern: "hilux", model: "Toyota Hilux", origin: "importado", size: "grande" },
  { pattern: "sw4", model: "Toyota SW4", origin: "importado", size: "grande" },
  { pattern: "ranger", model: "Ford Ranger", origin: "importado", size: "grande" },
  { pattern: "s10", model: "Chevrolet S10", origin: "nacional", size: "grande" },
  { pattern: "amarok", model: "Volkswagen Amarok", origin: "importado", size: "grande" },
  { pattern: "tucson", model: "Hyundai Tucson", origin: "importado", size: "grande" },
  { pattern: "tiggo", model: "Caoa Chery Tiggo", origin: "importado", size: "grande" },
  // Premium / Importados
  { pattern: "bmw", model: "BMW", origin: "importado", size: "medio" },
  { pattern: "mercedes", model: "Mercedes-Benz", origin: "importado", size: "grande" },
  { pattern: "audi", model: "Audi", origin: "importado", size: "medio" },
  { pattern: "porsche", model: "Porsche", origin: "importado", size: "grande" },
  { pattern: "cayenne", model: "Porsche Cayenne", origin: "importado", size: "grande" },
  { pattern: "land rover", model: "Land Rover", origin: "importado", size: "grande" },
  { pattern: "evoque", model: "Range Rover Evoque", origin: "importado", size: "grande" },
  { pattern: "volvo", model: "Volvo", origin: "importado", size: "grande" },
  { pattern: "mini cooper", model: "Mini Cooper", origin: "importado", size: "pequeno" },
  { pattern: "corolla cross", model: "Toyota Corolla Cross", origin: "importado", size: "grande" },
  { pattern: "rav4", model: "Toyota RAV4", origin: "importado", size: "grande" },
  { pattern: "camry", model: "Toyota Camry", origin: "importado", size: "medio" },
];

function detectVehicle(messages: ApiMessage[]): { model?: string; size?: "pequeno" | "medio" | "grande"; origin?: "nacional" | "importado" } {
  const fullText = messages.map(m => m.message).join(" ").toLowerCase();
  for (const v of vehicleModels) {
    if (fullText.includes(v.pattern)) {
      return { model: v.model, size: v.size, origin: v.origin };
    }
  }
  // Try to detect size from generic mentions
  if (fullText.includes("carro grande") || fullText.includes("suv") || fullText.includes("caminhonete") || fullText.includes("pickup")) {
    return { size: "grande" };
  }
  if (fullText.includes("carro pequeno") || fullText.includes("hatch") || fullText.includes("compacto")) {
    return { size: "pequeno" };
  }
  if (fullText.includes("sedan") || fullText.includes("sedã")) {
    return { size: "medio" };
  }
  return {};
}

// --- Film type detection ---
const filmTypes: { pattern: string; label: string }[] = [
  { pattern: "antivandalismo", label: "Antivandalismo" },
  { pattern: "anti vandalismo", label: "Antivandalismo" },
  { pattern: "segurança", label: "Antivandalismo" },
  { pattern: "thermotech", label: "Thermotech" },
  { pattern: "thermo tech", label: "Thermotech" },
  { pattern: "controle solar", label: "Thermotech" },
  { pattern: "nanotech", label: "Nanotech" },
  { pattern: "nano tech", label: "Nanotech" },
  { pattern: "nanotecnologia", label: "Nanotech" },
  { pattern: "protech", label: "Protech" },
  { pattern: "pro tech", label: "Protech" },
  { pattern: "ppf", label: "PPF" },
  { pattern: "paint protection", label: "PPF" },
  { pattern: "proteção de pintura", label: "PPF" },
  { pattern: "ps4", label: "PS4" },
  { pattern: "ps8", label: "PS8" },
  { pattern: "ps12", label: "PS12" },
  { pattern: "ps16", label: "PS16" },
  { pattern: "fumê", label: "Fumê" },
  { pattern: "fume", label: "Fumê" },
  { pattern: "escura", label: "Fumê" },
  { pattern: "insulfilm", label: "Insulfilm" },
];

function detectFilmType(messages: ApiMessage[]): string | undefined {
  const fullText = messages.map(m => m.message).join(" ").toLowerCase();
  for (const f of filmTypes) {
    if (fullText.includes(f.pattern)) return f.label;
  }
  return undefined;
}

// --- Service detection ---
const servicePatterns: { pattern: string; label: string }[] = [
  { pattern: "lavagem a seco", label: "Lavagem a seco" },
  { pattern: "lavagem", label: "Lavagem a seco" },
  { pattern: "água zero", label: "Lavagem a seco" },
  { pattern: "higienização interna", label: "Higienização interna" },
  { pattern: "higienização", label: "Higienização interna" },
  { pattern: "polimento", label: "Polimento de pintura" },
  { pattern: "vitrificação", label: "Vitrificação" },
  { pattern: "vitrificacao", label: "Vitrificação" },
  { pattern: "cristalização", label: "Cristalização" },
  { pattern: "cristalizacao", label: "Cristalização" },
  { pattern: "hidrata couro", label: "Hidrata Couro" },
  { pattern: "hidratação de couro", label: "Hidrata Couro" },
  { pattern: "couro", label: "Hidrata Couro" },
  { pattern: "enceramento", label: "Enceramento" },
  { pattern: "cera", label: "Enceramento" },
  { pattern: "brilha motor", label: "Brilha Motor" },
  { pattern: "motor", label: "Brilha Motor" },
  { pattern: "impermeabilização", label: "Impermeabilização" },
  { pattern: "impermeabilizacao", label: "Impermeabilização" },
  { pattern: "restauração de farol", label: "Restauração de farol" },
  { pattern: "farol", label: "Restauração de farol" },
  { pattern: "purifica ar", label: "Purifica ar" },
  { pattern: "ar condicionado", label: "Purifica ar" },
  { pattern: "ozônio", label: "Purifica ar" },
  { pattern: "ozonio", label: "Purifica ar" },
  { pattern: "funilaria", label: "Funilaria express" },
  { pattern: "martelinho", label: "Martelinho de ouro" },
  { pattern: "retoque", label: "Retoque de pintura" },
  { pattern: "reparo", label: "Reparo automotivo" },
];

function detectService(messages: ApiMessage[]): string | undefined {
  const fullText = messages.map(m => m.message).join(" ").toLowerCase();
  for (const s of servicePatterns) {
    if (fullText.includes(s.pattern)) return s.label;
  }
  return undefined;
}

// --- Unit detection ---
const unitPatterns: { pattern: string; label: string }[] = [
  { pattern: "iguatemi sp", label: "Shopping Iguatemi SP" },
  { pattern: "iguatemi são paulo", label: "Shopping Iguatemi SP" },
  { pattern: "iguatemi sao paulo", label: "Shopping Iguatemi SP" },
  { pattern: "market place", label: "Shopping Market Place" },
  { pattern: "marketplace", label: "Shopping Market Place" },
  { pattern: "morumbi", label: "Shopping Morumbi" },
  { pattern: "iguatemi alphaville", label: "Shopping Iguatemi Alphaville" },
  { pattern: "alphaville", label: "Shopping Iguatemi Alphaville" },
  { pattern: "esplanada sorocaba", label: "Shopping Iguatemi Esplanada Sorocaba" },
  { pattern: "sorocaba", label: "Shopping Iguatemi Esplanada Sorocaba" },
  { pattern: "são caetano", label: "Shopping São Caetano" },
  { pattern: "sao caetano", label: "Shopping São Caetano" },
  { pattern: "anália franco", label: "Shopping Anália Franco" },
  { pattern: "analia franco", label: "Shopping Anália Franco" },
  { pattern: "eldorado", label: "Shopping Eldorado" },
  { pattern: "iguatemi campinas", label: "Shopping Iguatemi Campinas" },
  { pattern: "campinas", label: "Shopping Iguatemi Campinas" },
  { pattern: "iguatemi", label: "Shopping Iguatemi SP" },
];

function detectUnit(messages: ApiMessage[]): string | undefined {
  const fullText = messages.map(m => m.message).join(" ").toLowerCase();
  for (const u of unitPatterns) {
    if (fullText.includes(u.pattern)) return u.label;
  }
  return undefined;
}

// --- Map a single API conversation ---
function mapConversation(apiConv: ApiConversation, agentLocalId: string): Conversation {
  const messages = apiConv["Full Conversation"] || [];
  const totalMsgCount = messages.length;
  const agentMsgCount = messages.filter(m => m.sender.length > 0).length;
  const startedAt = new Date(apiConv.createdAt);
  const status = detectStatus(apiConv);
  const flow = detectFlow(messages);
  const sentiment = detectSentiment(messages);
  const vehicle = detectVehicle(messages);

  // Estimate duration based on message count (~1-2 min per message)
  const duration = Math.max(1, Math.round(totalMsgCount * 1.5));

  const chatMessages: ChatMessage[] = messages.map((msg, i) => ({
    id: `${apiConv._id}-msg-${i}`,
    sender: msg.sender.length === 0 ? "client" : "agent",
    text: msg.message,
    timestamp: new Date(startedAt.getTime() + (i / Math.max(totalMsgCount - 1, 1)) * duration * 60000),
  }));

  return {
    id: apiConv._id,
    agentId: agentLocalId,
    clientName: apiConv.userName || "Desconhecido",
    clientPhone: "",
    flow,
    status,
    sentiment,
    messageCount: agentMsgCount,
    duration,
    startedAt,
    lastMessageAt: chatMessages.length > 0 ? chatMessages[chatMessages.length - 1].timestamp : startedAt,
    messages: chatMessages,
  };
}

export function mapApiResponse(apiData: ApiResponse, agentLocalId: string): Conversation[] {
  if (!apiData?.data || !Array.isArray(apiData.data)) return [];
  return apiData.data.map(conv => mapConversation(conv, agentLocalId));
}

export function mapConversationListResponse(records: any[], agentLocalId: string): Conversation[] {
  if (!records || !Array.isArray(records)) return [];

  return records.map((record) => {
    const startedAt = new Date(record.createdAt);
    let clientName = record.userName || record.name || "Desconhecido";
    let clientPhone = "";

    // Extract info from dataCollectFromUser if available
    if (record.dataCollectFromUser) {
      if (record.dataCollectFromUser["telefone de contato"]) clientPhone = record.dataCollectFromUser["telefone de contato"] as string;
      if (record.dataCollectFromUser.name) clientName = record.dataCollectFromUser.name as string;
    }

    const messages: ChatMessage[] = [];
    if (record.lastMessage) {
      messages.push({
        id: `${record._id}-lastMsg`,
        sender: "client",
        text: record.lastMessage.replace(/<br>/g, "\n").trim(),
        timestamp: new Date(record.updatedAt || record.createdAt),
      });
    }

    // Determine status placeholder (we don't have full messages)
    const status: ConversationStatus = "em_andamento";

    return {
      id: record._id,
      agentId: agentLocalId,
      clientName,
      clientPhone,
      flow: record.forLead ? "franquia_info" : "suporte_franqueado",
      status,
      sentiment: "neutro",
      messageCount: 1,
      duration: 5,
      startedAt,
      lastMessageAt: new Date(record.updatedAt || record.createdAt),
      messages,
      // We don't have stage info, lead score, etc. direct from this payload, so they remain undefined initially.
    };
  });
}

