import { api } from "@/api/client";
import type {
  DeploymentDiffOut,
  DeploymentOut,
  DeploymentStatus,
  EventPage,
  EventStatus,
  LogLevel,
  LogOut,
  OrderPage,
  OrderSource,
  Page,
  PaymentPage,
  PaymentStatus,
  Summary,
} from "@/api/types";

type Params = Record<string, string | number | undefined>;

function qs(params: Params): string {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") search.set(k, String(v));
  }
  const s = search.toString();
  return s ? `?${s}` : "";
}

// ---- Deployments --------------------------------------------------------------

export async function listDeployments(params: {
  service?: string;
  from?: string;
  to?: string;
} = {}): Promise<DeploymentOut[]> {
  const { data } = await api.get<DeploymentOut[]>(`/deployments${qs(params)}`);
  return data;
}

export async function getDeploymentDiff(id: number): Promise<DeploymentDiffOut> {
  const { data } = await api.get<DeploymentDiffOut>(`/deployments/${id}/diff`);
  return data;
}

export async function createDeployment(body: {
  service: string;
  version: string;
  deployed_by: string;
  summary: string;
  deployed_at?: string;
  status?: DeploymentStatus;
  changes?: string[];
}): Promise<DeploymentOut> {
  const { data } = await api.post<DeploymentOut>("/deployments", body);
  return data;
}

// ---- Logs ----------------------------------------------------------------------

export async function searchLogs(params: {
  service?: string;
  level?: LogLevel;
  from?: string;
  to?: string;
  q?: string;
  payment_id?: string;
  limit?: number;
  offset?: number;
}): Promise<Page<LogOut>> {
  const { data } = await api.get<Page<LogOut>>(`/logs${qs(params)}`);
  return data;
}

// ---- Payments -------------------------------------------------------------------

export async function searchPayments(params: {
  status?: PaymentStatus;
  from?: string;
  to?: string;
  payment_id?: string;
  cart_id?: string;
  limit?: number;
  offset?: number;
}): Promise<PaymentPage> {
  const { data } = await api.get<PaymentPage>(`/payments${qs(params)}`);
  return data;
}

// ---- Orders ---------------------------------------------------------------------

export async function searchOrders(params: {
  order_id?: string;
  payment_id?: string;
  payment_ids?: string;
  cart_id?: string;
  source?: OrderSource;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}): Promise<OrderPage> {
  const { data } = await api.get<OrderPage>(`/orders${qs(params)}`);
  return data;
}

// ---- Events ----------------------------------------------------------------------

export async function searchEvents(params: {
  event_id?: string;
  payment_id?: string;
  payment_ids?: string;
  cart_id?: string;
  status?: EventStatus;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}): Promise<EventPage> {
  const { data } = await api.get<EventPage>(`/events${qs(params)}`);
  return data;
}

// ---- Dashboard --------------------------------------------------------------------

export async function getSummary(): Promise<Summary> {
  const { data } = await api.get<Summary>("/summary");
  return data;
}

// ---- Health -----------------------------------------------------------------------

export interface HealthDetail {
  status: "healthy" | "unhealthy";
  checks: {
    database: string;
    failed_payments: number;
    dead_lettered_events: number;
    error_logs: number;
  };
  errors: string[];
  since: string;
}

export async function getHealthDetailed(days?: number): Promise<HealthDetail> {
  const { data } = await api.get<HealthDetail>(`/health/detailed${days ? `?days=${days}` : ""}`);
  return data;
}
