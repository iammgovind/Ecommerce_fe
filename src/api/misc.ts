import { api } from "@/api/client";
import type {
  AnswerKey,
  EvaluationResult,
  IdempotencyKeyOut,
  IncidentOut,
  IncidentSeverity,
  IncidentStatus,
  KnowledgeDocument,
  KnowledgeResult,
  LessonOut,
  LlmStatus,
  MemoryResult,
  Metrics,
  NotificationOut,
  Page,
  ResetResponse,
  ToolCallOut,
  ToolCallResult,
  ToolCallStatus,
  ToolInfo,
} from "@/api/types";

function qs(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") search.set(k, String(v));
  }
  const s = search.toString();
  return s ? `?${s}` : "";
}

// ---- Tools -----------------------------------------------------------------------

export async function listTools(): Promise<ToolInfo[]> {
  const { data } = await api.get<ToolInfo[]>("/tools");
  return data;
}

export async function callTool(body: {
  tool: string;
  arguments: Record<string, unknown>;
}): Promise<ToolCallResult> {
  const { data } = await api.post<ToolCallResult>("/tools/call", body);
  return data;
}

export async function listToolCalls(params: {
  tool?: string;
  run_id?: string;
  status?: ToolCallStatus;
  limit?: number;
  offset?: number;
} = {}): Promise<Page<ToolCallOut>> {
  const { data } = await api.get<Page<ToolCallOut>>(`/tool-calls${qs(params)}`);
  return data;
}

// ---- Idempotency / Tickets / Notifications -------------------------------------------

export async function listIdempotencyKeys(params: {
  action?: string;
  target?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<Page<IdempotencyKeyOut>> {
  const { data } = await api.get<Page<IdempotencyKeyOut>>(`/idempotency-keys${qs(params)}`);
  return data;
}

export async function listIncidentReports(params: {
  status?: IncidentStatus;
  severity?: IncidentSeverity;
  limit?: number;
  offset?: number;
} = {}): Promise<Page<IncidentOut>> {
  const { data } = await api.get<Page<IncidentOut>>(`/incident-reports${qs(params)}`);
  return data;
}

export async function getIncidentReport(ref: string): Promise<IncidentOut> {
  const { data } = await api.get<IncidentOut>(`/incident-reports/${ref}`);
  return data;
}

export async function listNotifications(params: {
  payment_id?: string;
  template?: string;
  incident_ref?: string;
  customer_email?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<Page<NotificationOut>> {
  const { data } = await api.get<Page<NotificationOut>>(`/notifications${qs(params)}`);
  return data;
}

// ---- Knowledge & Memory ---------------------------------------------------------------

export async function searchKnowledge(params: {
  query: string;
  doc_type?: string;
  top_k?: number;
}): Promise<KnowledgeResult> {
  const { data } = await api.get<KnowledgeResult>(`/knowledge/search${qs(params)}`);
  return data;
}

export async function listKnowledgeDocuments(): Promise<KnowledgeDocument[]> {
  const { data } = await api.get<KnowledgeDocument[]>("/knowledge/documents");
  return data;
}

export async function listLessons(params: {
  root_cause_id?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<Page<LessonOut>> {
  const { data } = await api.get<Page<LessonOut>>(`/memory/lessons${qs(params)}`);
  return data;
}

export async function recallMemory(params: {
  query: string;
  top_k?: number;
}): Promise<MemoryResult> {
  const { data } = await api.get<MemoryResult>(`/memory/recall${qs(params)}`);
  return data;
}

// ---- Metrics / Evaluation / LLM / Demo ---------------------------------------------------

export async function getMetrics(): Promise<Metrics> {
  const { data } = await api.get<Metrics>("/metrics");
  return data;
}

export async function getAnswerKey(): Promise<AnswerKey> {
  const { data } = await api.get<AnswerKey>("/evaluation/answer-key");
  return data;
}

export async function evaluateRun(runId: string): Promise<EvaluationResult> {
  const { data } = await api.get<EvaluationResult>("/evaluation/run", {
    params: { run_id: runId },
  });
  return data;
}

export async function getLlmStatus(): Promise<LlmStatus> {
  const { data } = await api.get<LlmStatus>("/llm/status");
  return data;
}

export async function pingLlm(): Promise<Record<string, unknown>> {
  const { data } = await api.post<Record<string, unknown>>("/llm/ping");
  return data;
}

export async function resetDemo(body: {
  confirm: true;
  clear_memory?: boolean;
}): Promise<ResetResponse> {
  const { data } = await api.post<ResetResponse>("/demo/reset", body);
  return data;
}

export async function injectFault(body: {
  fault: "replay_rejected";
  at_call?: number;
}): Promise<Record<string, unknown>> {
  const { data } = await api.post<Record<string, unknown>>("/demo/inject-failure", body);
  return data;
}

export async function disarmFault(): Promise<Record<string, unknown>> {
  const { data } = await api.delete<Record<string, unknown>>("/demo/inject-failure");
  return data;
}
