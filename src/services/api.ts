import { format } from "date-fns";

const API_BASE = "https://api.new.headoffice.ai/v1/convesation/download-report/agent";

export interface ApiConversationReport {
  // A estrutura será ajustada conforme o retorno real da API
  [key: string]: unknown;
}

interface FetchReportParams {
  agentId: string;
  from: Date;
  to: Date;
  messageHistory?: boolean;
}

export async function fetchAgentReport({
  agentId,
  from,
  to,
  messageHistory = true,
}: FetchReportParams): Promise<ApiConversationReport> {
  const params = new URLSearchParams({
    by: "1",
    messageHistory: String(messageHistory),
    from: format(from, "yyyy-MM-dd"),
    to: format(to, "yyyy-MM-dd"),
    agentId,
  });

  const url = `${API_BASE}?${params.toString()}`;

  const response = await fetch(url, {
    headers: {
      "x-api-key": "4fe0753506e3146329155e765adaaecf2c6091d404804cbd7a6c401062307e7d",
    },
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export interface ApiStage {
  _id: string;
  backgroundColor: string;
  fontColor: string;
  key: string;
  value: string;
}

export interface ApiStageListResponse {
  data: ApiStage[];
}

// Agent ID to JWT Token mapping
// User requested specific Zélia token, others defaults to previously used token until user provides them
export const API_TOKENS: Record<string, string> = {
  // Zélia
  "673259e9bbd01be25c078d1a": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5MzJkYWJkYjExZDlkZjYwNmIwNGExOCIsInVzYWdlSWQiOiI2NzMyNTQ5OWJiZDAxYmUyNWMwNzUzZTkiLCJub3RlIjoiYXBpIHplbGlhIiwiaWF0IjoxNzcyMzM5MTE1fQ.PERlbrFNQDX0G8amqNh6RAUvuviuo19dvjMZ5ludljI",
  // Lívia
  "67363809a980d57f33a4e5bb": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5MzJkYWJkYjExZDlkZjYwNmIwNGExOCIsInVzYWdlSWQiOiI2NzMyM2YyYWJiZDAxYmUyNWMwNjRhZWMiLCJub3RlIjoiYXBpIExaIiwiaWF0IjoxNzcyMzM5MjIwfQ.oxyGH14s-wZ5c2t4MVX21V29g3YnyNxzXe8viLNMkOY",
  // Tia
  "67e40b6719d92e97669aec55": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5MzJkYWJkYjExZDlkZjYwNmIwNGExOCIsInVzYWdlSWQiOiI2NzMyM2YyYWJiZDAxYmUyNWMwNjRhZWMiLCJub3RlIjoiYXBpIExaIiwiaWF0IjoxNzcyMzM5MjIwfQ.oxyGH14s-wZ5c2t4MVX21V29g3YnyNxzXe8viLNMkOY",
  // Fallback / Defaults for others
  default: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5MzJkYWJkYjExZDlkZjYwNmIwNGExOCIsImRhdGUiOiIyMDI2LTAzLTAxVDA0OjEzOjE2LjY2N1oiLCJ1c2FnZUlkIjoiNjczMjU0OTliYmQwMWJlMjVjMDc1M2U5IiwiaWF0IjoxNzcyMzM4Mzk2fQ.r5kHUY4iqHCRotnpUFlNy93k3YssOmqefjVqLKzQVOY"
};

export function getTokenForAgent(agentId: string): string {
  return API_TOKENS[agentId] || API_TOKENS.default;
}

export async function fetchZeliaStages(userId: string): Promise<ApiStage[]> {
  const url = `https://api.new.headoffice.ai/v1/stage/list?userId=${userId}`;
  const response = await fetch(url, {
    headers: {
      "authorization": getTokenForAgent(userId)
    }
  });

  if (!response.ok) {
    throw new Error(`API error fetching stages: ${response.status}`);
  }

  const json: ApiStageListResponse = await response.json();
  return json.data || [];
}

export interface ApiConversationListRecord {
  _id: string;
  name: string;
  createdBy: string;
  forLead: boolean;
  emailSend: boolean;
  type: string;
  nextStep: string;
  isOwnerInteracting: boolean;
  dataIsCollected: boolean;
  lastMessage: string;
  createdAt: string;
  updatedAt: string;
  email?: string;
  userName?: string;
  dataCollectFromUser?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface ApiConversationListResponse {
  statusCode: number;
  msg: string;
  status: boolean;
  type: string;
  records: ApiConversationListRecord[];
  totalRecords: number;
}

export async function fetchConversationList(botId: string, skip = 0, limit = 100): Promise<ApiConversationListResponse> {
  const url = `https://api.new.headoffice.ai/v1/convesation/list?botId=${botId}&skip=${skip}&limit=${limit}`;
  const response = await fetch(url, {
    headers: {
      "authorization": getTokenForAgent(botId)
    }
  });

  if (!response.ok) {
    throw new Error(`API error fetching conversation list: ${response.status}`);
  }

  return response.json();
}

export interface ApiConversationStats {
  totalConversations: number;
  totalMessages: number;
  thisMonthTotalMessageUsage: number;
  previousMonthTotalMessageUsage: number;
  thisMonthTotalConversationsUsage: number;
  previousMonthTotalConversationsUsage: number;
  totalUserInteractedSum: number;
  previousMonthUserInteractedSum: number;
  totalBots: number;
  thisMonthUserInteractedSum: number;
}

export interface ApiConversationStatsResponse {
  statusCode: number;
  msg: string;
  status: boolean;
  type: string;
  data: ApiConversationStats;
}

export async function fetchConversationStats(botId: string): Promise<ApiConversationStats> {
  const url = `https://api.new.headoffice.ai/v1/convesation/stats?botId=${botId}`;
  const response = await fetch(url, {
    headers: {
      "authorization": getTokenForAgent(botId)
    }
  });

  if (!response.ok) {
    throw new Error(`API error fetching conversation stats: ${response.status}`);
  }

  const json: ApiConversationStatsResponse = await response.json();
  return json.data;
}
