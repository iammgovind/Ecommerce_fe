import { api } from "@/api/client";
import type {
  ApprovalOut,
  Execution,
  HypothesesResponse,
  Page,
  Plan,
  Reconciliation,
  Report,
  RunDetail,
  RunEvent,
  RunOut,
  RunStatus,
  Bucket,
} from "@/api/types";

// ---- Runs ------------------------------------------------------------------------

export async function startIncident(alert: string): Promise<RunOut> {
  const { data } = await api.post<RunOut>("/incidents/start", { alert });
  return data;
}

export async function listRuns(params: {
  status?: RunStatus;
  limit?: number;
  offset?: number;
} = {}): Promise<Page<RunOut>> {
  const { data } = await api.get<Page<RunOut>>(
    `/incidents${qs(params as Record<string, string | number | undefined>)}`
  );
  return data;
}

export async function getRun(runId: string): Promise<RunDetail> {
  const { data } = await api.get<RunDetail>(`/incidents/${runId}`);
  return data;
}

export async function getRunEvents(runId: string, after = 0): Promise<RunEvent[]> {
  const { data } = await api.get<RunEvent[]>(`/incidents/${runId}/events`, {
    params: { after },
  });
  return data;
}

// ---- Run artifacts -----------------------------------------------------------------

export async function getHypotheses(runId: string): Promise<HypothesesResponse> {
  const { data } = await api.get<HypothesesResponse>(`/incidents/${runId}/hypotheses`);
  return data;
}

export async function getReconciliation(
  runId: string,
  params: { bucket?: Bucket; limit?: number; offset?: number } = {}
): Promise<Reconciliation> {
  const { data } = await api.get<Reconciliation>(`/incidents/${runId}/reconciliation`, {
    params,
  });
  return data;
}

export async function getPlan(runId: string): Promise<Plan> {
  const { data } = await api.get<Plan>(`/incidents/${runId}/plan`);
  return data;
}

export async function getExecution(runId: string): Promise<Execution> {
  const { data } = await api.get<Execution>(`/incidents/${runId}/execution`);
  return data;
}

export async function getApprovals(runId: string): Promise<ApprovalOut[]> {
  const { data } = await api.get<ApprovalOut[]>(`/incidents/${runId}/approvals`);
  return data;
}

export async function getReport(runId: string): Promise<Report> {
  const { data } = await api.get<Report>(`/incidents/${runId}/report`);
  return data;
}

// ---- Decisions and execution -----------------------------------------------------------

export async function approvePlan(
  runId: string,
  body: { plan_hash: string; comment?: string }
): Promise<Plan> {
  const { data } = await api.post<Plan>(`/incidents/${runId}/approve`, body);
  return data;
}

export async function rejectPlan(
  runId: string,
  body: { plan_hash: string; reason: string }
): Promise<Plan> {
  const { data } = await api.post<Plan>(`/incidents/${runId}/reject`, body);
  return data;
}

export async function editPlan(
  runId: string,
  body: {
    plan_hash: string;
    exclude_payment_ids?: string[];
    exclude_buckets?: ("REPLAY" | "REFUND")[];
    replay_batch_size?: number;
    refund_batch_size?: number;
    note?: string;
  }
): Promise<Plan> {
  const { data } = await api.post<Plan>(`/incidents/${runId}/edit`, body);
  return data;
}

export async function executePlan(runId: string): Promise<{
  run_id: string;
  status: string;
  plan_version: number;
  plan_hash: string;
}> {
  const { data } = await api.post(`/incidents/${runId}/execute`);
  return data;
}

export async function finalizeRun(runId: string): Promise<Report> {
  const { data } = await api.post<Report>(`/incidents/${runId}/finalize`);
  return data;
}

function qs(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") search.set(k, String(v));
  }
  const s = search.toString();
  return s ? `?${s}` : "";
}
