export interface Agent {
  id: string;
  apiAgentId: string;
  name: string;
  role: string;
  avatar: string;
  photo: string;
  color: string;
  description: string;
}

export const agents: Agent[] = [
  {
    id: "livia",
    apiAgentId: "67363809a980d57f33a4e5bb",
    name: "Lívia",
    role: "Atendimento e Orçamentos",
    avatar: "L",
    photo: "/agents/livia.png",
    color: "hsl(213, 80%, 50%)",
    description: "IAgente treinada para atender nossos clientes que desejam orçamentos de limpeza comercial ou residencial.",
  },
  {
    id: "zelia",
    apiAgentId: "673259e9bbd01be25c078d1a",
    name: "Zélia",
    role: "Expansão e Franquias",
    avatar: "Z",
    photo: "/agents/zelia.png",
    color: "hsl(152, 70%, 40%)",
    description: "IAgente focada em Expansão. Ajuda interessados a se tornarem franqueados da Limpeza com Zelo.",
  },
  {
    id: "tia",
    apiAgentId: "67e40b6719d92e97669aec55",
    name: "Tia",
    role: "Suporte a Franqueados",
    avatar: "T",
    photo: "/agents/tia.png",
    color: "hsl(262, 60%, 55%)",
    description: "IAgente para atender todos os atuais e futuros colaboradores dos franqueados.",
  },
];
