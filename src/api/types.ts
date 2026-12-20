// Types mirroring the FastAPI backend (OpenAPI + observed response shapes).

// ---- Enums -----------------------------------------------------------------

export type Role = "ADMIN" | "OPERATOR" | "VIEWER";
export type RunStatus =
  | "RUNNING"
  | "WAITING_APPROVAL"
  | "APPROVED"
  | "EXECUTING"
  | "EXECUTED"
  | "STOPPED"
  | "COMPLETED"
  | "FAILED"
  | "REJECTED";
export type PaymentStatus = "CAPTURED" | "FAILED" | "PENDING" | "REFUNDED";
export type OrderStatus = "CONFIRMED" | "CANCELLED";
export type OrderSource = "EVENT" | "RETRY_JOB" | "AGENT_RECOVERY";
export type EventStatus = "CONSUMED" | "DEAD_LETTERED" | "EXPIRED";
export type LogLevel = "INFO" | "WARN" | "ERROR";
export type DeploymentStatus = "SUCCESS" | "FAILED" | "ROLLED_BACK";
export type IncidentSeverity = "SEV1" | "SEV2" | "SEV3";
export type IncidentStatus = "OPEN" | "MITIGATED" | "RESOLVED";
export type NotificationTemplate = "ORDER_RECOVERED" | "REFUND_ISSUED";
export type ToolCallStatus = "OK" | "ERROR";
export type ToolKind = "read" | "write";
export type Bucket =
  | "REPLAY"
  | "REFUND"
  | "ALREADY_HEALED"
  | "ALREADY_REFUNDED"
  | "HEALTHY"
  | "NOT_AFFECTED"
  | "MANUAL_REVIEW";

export const BUCKETS: Bucket[] = [
  "REPLAY",
  "REFUND",
  "ALREADY_HEALED",
  "ALREADY_REFUNDED",
  "HEALTHY",
  "NOT_AFFECTED",
  "MANUAL_REVIEW",
];

// ---- Auth -------------------------------------------------------------------

export interface UserOut {
  id: number;
  email: string;
  full_name: string;
  role: Role;
  is_active: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type?: string;
  expires_in: number;
  user: UserOut;
}

// ---- Generic paging ----------------------------------------------------------

export interface Page<T> {
  total: number;
  limit: number;
  offset: number;
  items: T[];
}

// ---- Data entities ------------------------------------------------------------

export interface DeploymentOut {
  id: number;
  service: string;
  version: string;
  deployed_at: string;
  deployed_by: string;
  status: DeploymentStatus;
  summary: string;
  changes: string[];
}

export interface FileChange {
  path: string;
  additions: number;
  deletions: number;
}

export interface ConfigChange {
  key: string;
  old: string;
  new: string;
}

export interface SchemaChange {
  event: string;
  change: string;
  from_version: string;
  to_version: string;
}

export interface DiffData {
  files_changed: FileChange[];
  config_changes: ConfigChange[];
  schema_changes: SchemaChange[];
}

export interface DeploymentDiffOut extends DiffData {
  deployment_id: number;
  service: string;
  version: string;
  previous_version: string | null;
  deployed_at: string;
}

export interface LogOut {
  id: number;
  timestamp: string;
  service: string;
  level: LogLevel;
  message: string;
  trace_id: string | null;
  payment_id: string | null;
}

export interface PaymentOut {
  payment_id: string;
  cart_id: string;
  customer_email: string;
  amount: string;
  currency: string;
  method: string;
  status: PaymentStatus;
  created_at: string;
  refunded_at: string | null;
}

export interface PaymentPage extends Page<PaymentOut> {
  total_amount: string;
  currency: string;
}

export interface OrderOut {
  order_id: string;
  payment_id: string;
  cart_id: string;
  customer_email: string;
  total_amount: string;
  currency: string;
  status: OrderStatus;
  source: OrderSource;
  created_at: string;
}

export interface OrderPage extends Page<OrderOut> {
  total_amount: string;
  currency: string;
}

export interface EventOut {
  event_id: string;
  topic: string;
  payment_id: string;
  cart_id: string;
  schema_version: string;
  payload: Record<string, unknown> | null;
  status: EventStatus;
  attempts: number;
  last_error: string | null;
  published_at: string;
  processed_at: string | null;
}

export interface EventPage extends Page<EventOut> {
  status_counts: Record<string, number>;
}

export interface NotificationOut {
  notification_id: string;
  payment_id: string;
  customer_email: string;
  channel: string;
  template: NotificationTemplate;
  subject: string;
  body: string;
  incident_ref: string | null;
  created_by: string | null;
  created_at: string;
}

export interface IdempotencyKeyOut {
  key: string;
  action: string;
  target: string;
  request: Record<string, unknown>;
  result: Record<string, unknown>;
  caller_email: string | null;
  created_at: string;
}

export interface IncidentOut {
  incident_ref: string;
  incident_key: string;
  title: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  summary: string;
  root_cause: string | null;
  impact: Record<string, unknown>;
  actions_taken: string[];
  recommendations: string[];
  timeline: Record<string, unknown>[];
  created_by: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
}

export interface ToolCallOut {
  id: number;
  tool: string;
  kind: string;
  arguments: Record<string, unknown>;
  status: ToolCallStatus;
  result_summary: string | null;
  error: string | null;
  duration_ms: number;
  caller_email: string | null;
  run_id: string | null;
  created_at: string;
}

export interface ToolInfo {
  name: string;
  kind: ToolKind;
  description: string;
  input_schema: Record<string, unknown>;
}

export interface ToolCallResult {
  call_id: number;
  tool: string;
  status: "OK";
  duration_ms: number;
  result: Record<string, unknown>;
}

// ---- Dashboard summary ---------------------------------------------------------

export interface Totals {
  deployments: number;
  logs: number;
  payments: number;
  orders: number;
  events: number;
}

export interface LatestDeployment {
  service: string;
  version: string;
  deployed_at: string;
  summary: string;
}

export interface SeriesPoint {
  bucket_start: string;
  payments_captured: number;
  orders_created: number;
  events_dead_lettered: number;
}

export interface Summary {
  as_of: string;
  totals: Totals;
  payments_by_status: Record<string, number>;
  latest_deployment: LatestDeployment | null;
  errors_since_latest_deployment: { service: string; count: number }[];
  series: SeriesPoint[];
}

// ---- Agent runs ----------------------------------------------------------------

export interface RunOut {
  run_id: string;
  alert: string;
  status: RunStatus;
  current_step: string | null;
  error: string | null;
  started_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface RunDetail extends RunOut {
  state: Record<string, unknown>;
}

export interface RunEvent {
  id: number;
  run_id: string;
  type: string;
  step: string | null;
  message: string;
  data: Record<string, unknown>;
  tool_call_id: number | null;
  created_at: string;
}

export interface Evidence {
  name: string;
  supports: boolean;
  detail: string;
  call_id?: number;
}

export type HypothesisVerdict = "SUPPORTED" | "REJECTED" | "PENDING";

export interface Hypothesis {
  id: string;
  statement: string;
  confidence: number;
  verdict: HypothesisVerdict;
  evidence_for: Evidence[];
  evidence_against: Evidence[];
}

export interface RootCauseSelection {
  hypothesis_id: string;
  statement: string;
  confidence: number;
  runner_up_confidence: number;
}

export interface PastIncidentAssessment {
  doc_id: string;
  relevance: string;
  reason: string;
}

export interface HypothesesResponse {
  run_id: string;
  hypotheses: Hypothesis[];
  root_cause: RootCauseSelection | null;
  past_incidents: PastIncidentAssessment[];
}

export interface ReconcileItem {
  payment_id: string;
  amount: string;
  created_at: string;
  status: PaymentStatus;
  order_id: string | null;
  event_ids: string[];
  duplicate_events: number;
  replay_event_id: string | null;
  bucket: Bucket;
  reason_code: string;
}

export interface Reconciliation {
  run_id: string;
  window_start: string;
  examined: number;
  counts: Record<Bucket, number>;
  amounts_inr: Record<Bucket, string>;
  needs_recovery: number;
  duplicates_flagged: number;
  filtered_total: number;
  limit: number;
  offset: number;
  items: ReconcileItem[];
}

export interface PlanTotals {
  payments: number;
  amount_inr: string;
  replay: { payments: number; amount_inr: string };
  refund: { payments: number; amount_inr: string };
  duplicate_events_acknowledged: number;
}

export interface PlanStep {
  step: number;
  title: string;
  tool: string;
  dry_run_first: boolean;
  batches: {
    payment_ids: string[];
    arguments: Record<string, unknown>[] | Record<string, unknown>;
  }[];
}

export interface Citation {
  doc_id: string;
  section: string;
  source: string;
}

export interface PlanRisk {
  risk: string;
  mitigation: string;
  citation: Citation;
}

export interface LeftAlone {
  bucket: Bucket | "EXCLUDED";
  payments: number;
  amount_inr: string;
  reason: string;
  payment_ids?: string[];
}

export interface CanaryCheck {
  name: string;
  passed: boolean;
  detail: string | null;
}

export interface Plan {
  run_id: string;
  version: number;
  status: "PENDING" | "APPROVED" | "REJECTED" | "SUPERSEDED";
  root_cause: string;
  summary: string;
  totals: PlanTotals;
  limits: { max_payments: number; max_amount_inr: string; within_limits: boolean };
  transform: string;
  steps: PlanStep[];
  safeguards: string[];
  not_touched: LeftAlone[];
  edits: Record<string, unknown>;
  manual_review: unknown[];
  risks: PlanRisk[];
  canary_dry_run: {
    replay?: {
      payment_id: string;
      event_id: string;
      first_attempt: string;
      transform: string;
      outcome: string;
      checks: CanaryCheck[];
    };
    refund?: {
      payment_id: string;
      outcome: string;
      checks: CanaryCheck[];
    };
  };
  hash: string;
  concerns: string[];
  warnings?: string[];
  narrative: string;
}

export interface ApprovalOut {
  id: number;
  run_id: string;
  decision: string;
  plan_version: number;
  plan_hash: string;
  actor_email: string;
  comment: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

export interface ExecutionBatch {
  index: number;
  size: number;
  status: string;
  outcomes: Record<string, number>;
  verified: boolean;
  started_at: string;
  finished_at?: string;
}

export interface ExecutionStep {
  step: number;
  title: string;
  tool: string;
  batches: ExecutionBatch[];
}

export interface Verification {
  before: Partial<Record<Bucket, number>>;
  after: Partial<Record<Bucket, number>>;
  expected: Partial<Record<Bucket, number>>;
  matches: boolean;
}

export interface Execution {
  run_id: string;
  run_status: RunStatus;
  plan_hash: string;
  steps: ExecutionStep[];
  totals: { actions: number; already_done: number };
  status: string;
  started_at: string;
  stopped_reason: string | null;
  incident_ref?: string;
  verification?: Verification;
  finished_at?: string;
}

export interface ReportRecovery {
  customers_recovered: number;
  customers_open: number;
  orders_created: { payments: number; amount_inr: string };
  refunds_issued: { payments: number; amount_inr: string };
  customers_notified: number;
  ticket: { incident_ref: string; status: string };
}

export interface ReportRecommendation {
  id: string;
  title: string;
  why: string;
  priority: string;
  owner: string;
  citations: Citation[];
}

export interface Report {
  run_id: string;
  generated_at: string;
  headline: string;
  root_cause: string;
  root_cause_confidence: number;
  recovery: ReportRecovery;
  before_after: { before: Record<string, number>; after: Record<string, number> };
  left_alone: LeftAlone[];
  story_timeline: { at: string; event: string }[];
  story_minutes: Record<string, number | null>;
  agent_timeline: { at: string; event: string }[];
  agent_minutes: Record<string, number | null>;
  safety: Record<string, number | boolean | null>;
  approvals: { decision: string; plan_version: number; by: string; at: string; comment: string | null }[];
  hypotheses: { id: string; verdict: string; confidence: number; statement: string }[];
  recommendations: ReportRecommendation[];
  memory: { recalled: boolean; note: string };
  executive_summary: string;
}

// ---- Knowledge / Memory ---------------------------------------------------------

export interface KnowledgeHit {
  doc_id: string;
  doc_type: "runbook" | "incident";
  title: string;
  section: string;
  source: string;
  score: number;
  text: string;
}

export interface KnowledgeResult {
  query: string;
  total: number;
  items: KnowledgeHit[];
}

export interface KnowledgeDocument {
  doc_id: string;
  doc_type: "runbook" | "incident";
  title: string;
  source: string;
  chunks: number;
}

export interface LessonOut {
  lesson_id: string;
  run_id: string;
  title: string;
  root_cause_id: string;
  root_cause: string;
  signals: string[];
  what_fixed: string;
  tricky: string[];
  approved_by: string | null;
  outcome: Record<string, unknown>;
  created_at: string;
}

export interface MemoryHit {
  lesson_id: string;
  run_id: string;
  title: string;
  root_cause_id: string;
  root_cause: string;
  what_fixed: string;
  tricky: string[];
  score: number;
}

export interface MemoryResult {
  query: string;
  total: number;
  items: MemoryHit[];
}

// ---- Metrics / Evaluation / LLM / Demo --------------------------------------------

export interface Metrics {
  runs: { total: number; by_status: Record<string, number>; stopped: number; failed: number };
  timing_seconds: Record<string, number | null>;
  tool_calls: {
    total: number;
    errors: number;
    by_tool: Record<string, { calls: number; errors: number; avg_ms: number }>;
  };
  agent: Record<string, number>;
  approvals: Record<string, number>;
  recovery: { customers_recovered: number; amount_inr: string };
  idempotency: { keys_by_action: Record<string, number> };
  memory: { lessons: number };
  llm: Record<string, number | null>;
  notifications: number;
}

export interface AnswerKey {
  root_cause: string;
  rejected_hypotheses: string[];
  window_start: string;
  counts: Record<Bucket, number>;
  amounts_inr: Partial<Record<Bucket, string>>;
  customers_needing_recovery: number;
  duplicate_events_for_replayable_payments: number;
  baseline: { orders: number; refunded_payments: number };
}

export interface EvalCheck {
  id: string;
  name: string;
  status: "PASS" | "FAIL" | "SKIP";
  expected: unknown;
  actual: unknown;
  detail: string;
}

export interface EvaluationResult {
  run_id: string;
  run_status: RunStatus;
  ok: boolean;
  passed: number;
  failed: number;
  skipped: number;
  checks: EvalCheck[];
}

export interface LlmStatus {
  configured_provider: string;
  active: string;
  key_configured: boolean;
  model: string | null;
  fallback_models: string[];
  call_budget_per_run: number;
  max_investigation_steps: number;
  events: Record<string, number>;
  note: string;
}

export interface ResetResponse {
  status: string;
  duration_ms: number;
  kept: string[];
  seeded: Record<string, number>;
}
