import { useState, type FormEvent, type ReactNode } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ListFilter } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ErrorAlert } from "@/components/shared/error-alert";
import { Pagination } from "@/components/shared/pagination";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import * as dataApi from "@/api/data";
import type {
  EventStatus,
  LogLevel,
  OrderSource,
  PaymentStatus,
} from "@/api/types";
import { fmtDateTime, fmtMoney } from "@/lib/format";

const PAGE_SIZE = 15;

const LEVEL_VARIANT: Record<string, "info" | "warning" | "destructive"> = {
  INFO: "info",
  WARN: "warning",
  ERROR: "destructive",
};

const PAYMENT_STATUS_VARIANT: Record<
  string,
  "success" | "warning" | "destructive" | "info"
> = {
  CAPTURED: "success",
  PENDING: "warning",
  FAILED: "destructive",
  REFUNDED: "info",
};

const ORDER_STATUS_VARIANT: Record<string, "success" | "destructive"> = {
  CONFIRMED: "success",
  CANCELLED: "destructive",
};

const ORDER_SOURCE_VARIANT: Record<
  string,
  "secondary" | "info" | "success"
> = {
  EVENT: "secondary",
  RETRY_JOB: "info",
  AGENT_RECOVERY: "success",
};

const EVENT_STATUS_VARIANT: Record<
  string,
  "success" | "destructive" | "warning"
> = {
  CONSUMED: "success",
  DEAD_LETTERED: "destructive",
  EXPIRED: "warning",
};

function FilterForm({
  onSubmit,
  children,
}: {
  onSubmit: () => void;
  children: ReactNode;
}) {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };
  return (
    <form
      onSubmit={submit}
      className="flex flex-wrap items-end gap-3 rounded-xl p-3"
      style={{
        background: "linear-gradient(135deg, rgba(245,240,255,0.8), rgba(237,233,254,0.6))",
        border: "1px solid rgba(168,85,247,0.15)",
        boxShadow: "0 2px 12px rgba(109,40,217,0.06)",
      }}
    >
      {children}
    </form>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-muted-foreground text-xs">{label}</Label>
      {children}
    </div>
  );
}

function FilterActions({ onApply, onReset }: { onApply: () => void; onReset: () => void }) {
  return (
    <div className="ml-auto flex items-center gap-2">
      <button
        type="button"
        onClick={onApply}
        className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-all cursor-pointer"
        style={{
          background: "linear-gradient(135deg, #a855f7, #7c3aed)",
          boxShadow: "0 2px 10px rgba(124,58,237,0.35)",
        }}
      >
        <ListFilter className="size-3" />
        Apply
      </button>
      <button
        type="button"
        onClick={onReset}
        className="rounded-lg px-3 py-1.5 text-xs font-medium text-purple-600 hover:bg-purple-50 transition-colors cursor-pointer"
        style={{ border: "1px solid rgba(168,85,247,0.2)" }}
      >
        Reset
      </button>
    </div>
  );
}

// ---- Logs --------------------------------------------------------------------

export function LogsPanel() {
  const [service, setService] = useState("");
  const [level, setLevel] = useState<LogLevel | "ALL">("ALL");
  const [q, setQ] = useState("");
  const [applied, setApplied] = useState({ service: "", level: "ALL", q: "" });
  const [offset, setOffset] = useState(0);

  const query = useQuery({
    queryKey: ["logs", applied, offset],
    queryFn: () =>
      dataApi.searchLogs({
        service: applied.service || undefined,
        level: applied.level === "ALL" ? undefined : (applied.level as LogLevel),
        q: applied.q || undefined,
        limit: PAGE_SIZE,
        offset,
      }),
    placeholderData: keepPreviousData,
  });

  const apply = () => {
    setApplied({ service: service.trim(), level, q: q.trim() });
    setOffset(0);
  };
  const reset = () => {
    setService("");
    setLevel("ALL");
    setQ("");
    setApplied({ service: "", level: "ALL", q: "" });
    setOffset(0);
  };

  return (
    <div className="space-y-4">
      <FilterForm onSubmit={apply}>
        <Field label="Service">
          <Input
            className="w-40"
            placeholder="checkout-api"
            value={service}
            onChange={(e) => setService(e.target.value)}
          />
        </Field>
        <Field label="Level">
          <Select value={level} onValueChange={(v) => setLevel(v as LogLevel | "ALL")}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="INFO">INFO</SelectItem>
              <SelectItem value="WARN">WARN</SelectItem>
              <SelectItem value="ERROR">ERROR</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Text">
          <Input
            className="w-56"
            placeholder="search message…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </Field>
        <FilterActions onApply={apply} onReset={reset} />
      </FilterForm>

      {query.isError ? (
        <ErrorAlert title="Could not load logs" error={query.error} />
      ) : query.isLoading && !query.data ? (
        <TableSkeleton columns={6} />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl"
            style={{
              border: "1px solid rgba(168,85,247,0.15)",
              boxShadow: "0 4px 24px rgba(109,40,217,0.08)",
              background: "rgba(255,255,255,0.7)",
              backdropFilter: "blur(8px)",
            }}>
            <Table>
              <TableHeader>
                <TableRow style={{ borderBottom: "1px solid rgba(168,85,247,0.1)" }}>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Timestamp</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Service</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Level</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Message</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Trace</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Payment</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data?.items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-muted-foreground py-8 text-center"
                    >
                      No log lines match the filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  query.data?.items.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="text-xs tabular-nums whitespace-nowrap">
                        {fmtDateTime(log.timestamp)}
                      </TableCell>
                      <TableCell className="text-xs">{log.service}</TableCell>
                      <TableCell>
                        <Badge variant={LEVEL_VARIANT[log.level]}>
                          {log.level}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-96">
                        <span className="block truncate" title={log.message}>
                          {log.message}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-32">
                        <span
                          className="block truncate font-mono text-[11px]"
                          title={log.trace_id ?? ""}
                        >
                          {log.trace_id ?? "—"}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-32">
                        <span
                          className="block truncate font-mono text-[11px]"
                          title={log.payment_id ?? ""}
                        >
                          {log.payment_id ?? "—"}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <Pagination
            total={query.data?.total ?? 0}
            limit={PAGE_SIZE}
            offset={offset}
            onChange={setOffset}
          />
        </>
      )}
    </div>
  );
}

// ---- Payments -----------------------------------------------------------------

export function PaymentsPanel() {
  const [status, setStatus] = useState<PaymentStatus | "ALL">("ALL");
  const [paymentId, setPaymentId] = useState("");
  const [applied, setApplied] = useState({ status: "ALL", paymentId: "" });
  const [offset, setOffset] = useState(0);

  const query = useQuery({
    queryKey: ["payments", applied, offset],
    queryFn: () =>
      dataApi.searchPayments({
        status:
          applied.status === "ALL" ? undefined : (applied.status as PaymentStatus),
        payment_id: applied.paymentId || undefined,
        limit: PAGE_SIZE,
        offset,
      }),
    placeholderData: keepPreviousData,
  });

  const apply = () => {
    setApplied({ status, paymentId: paymentId.trim() });
    setOffset(0);
  };
  const reset = () => {
    setStatus("ALL");
    setPaymentId("");
    setApplied({ status: "ALL", paymentId: "" });
    setOffset(0);
  };

  return (
    <div className="space-y-4">
      <FilterForm onSubmit={apply}>
        <Field label="Status">
          <Select
            value={status}
            onValueChange={(v) => setStatus(v as PaymentStatus | "ALL")}
          >
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="CAPTURED">CAPTURED</SelectItem>
              <SelectItem value="PENDING">PENDING</SelectItem>
              <SelectItem value="FAILED">FAILED</SelectItem>
              <SelectItem value="REFUNDED">REFUNDED</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Payment ID">
          <Input
            className="w-56 font-mono text-xs"
            placeholder="pay_…"
            value={paymentId}
            onChange={(e) => setPaymentId(e.target.value)}
          />
        </Field>
        <FilterActions onApply={apply} onReset={reset} />
      </FilterForm>

      {query.isError ? (
        <ErrorAlert title="Could not load payments" error={query.error} />
      ) : query.isLoading && !query.data ? (
        <TableSkeleton columns={7} />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl"
            style={{
              border: "1px solid rgba(168,85,247,0.15)",
              boxShadow: "0 4px 24px rgba(109,40,217,0.08)",
              background: "rgba(255,255,255,0.7)",
              backdropFilter: "blur(8px)",
            }}>
            <Table>
              <TableHeader>
                <TableRow style={{ borderBottom: "1px solid rgba(168,85,247,0.1)" }}>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Payment</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Cart</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Customer</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider text-right">Amount</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Method</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Status</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data?.items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-muted-foreground py-8 text-center"
                    >
                      No payments match the filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  query.data?.items.map((payment) => (
                    <TableRow key={payment.payment_id}>
                      <TableCell className="max-w-40">
                        <span
                          className="block truncate font-mono text-xs"
                          title={payment.payment_id}
                        >
                          {payment.payment_id}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-40">
                        <span
                          className="block truncate font-mono text-[11px]"
                          title={payment.cart_id}
                        >
                          {payment.cart_id}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs">
                        {payment.customer_email}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {fmtMoney(payment.amount)}
                      </TableCell>
                      <TableCell className="text-xs">{payment.method}</TableCell>
                      <TableCell>
                        <Badge
                          variant={PAYMENT_STATUS_VARIANT[payment.status]}
                        >
                          {payment.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs tabular-nums whitespace-nowrap">
                        {fmtDateTime(payment.created_at)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <div className="text-muted-foreground text-sm">
            Page total:{" "}
            <span className="font-medium tabular-nums">
              {fmtMoney(query.data?.total_amount)}
            </span>
          </div>
          <Pagination
            total={query.data?.total ?? 0}
            limit={PAGE_SIZE}
            offset={offset}
            onChange={setOffset}
          />
        </>
      )}
    </div>
  );
}

// ---- Orders -------------------------------------------------------------------

export function OrdersPanel() {
  const [orderId, setOrderId] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [source, setSource] = useState<OrderSource | "ALL">("ALL");
  const [applied, setApplied] = useState({
    orderId: "",
    paymentId: "",
    source: "ALL",
  });
  const [offset, setOffset] = useState(0);

  const query = useQuery({
    queryKey: ["orders", applied, offset],
    queryFn: () =>
      dataApi.searchOrders({
        order_id: applied.orderId || undefined,
        payment_id: applied.paymentId || undefined,
        source:
          applied.source === "ALL" ? undefined : (applied.source as OrderSource),
        limit: PAGE_SIZE,
        offset,
      }),
    placeholderData: keepPreviousData,
  });

  const apply = () => {
    setApplied({
      orderId: orderId.trim(),
      paymentId: paymentId.trim(),
      source,
    });
    setOffset(0);
  };
  const reset = () => {
    setOrderId("");
    setPaymentId("");
    setSource("ALL");
    setApplied({ orderId: "", paymentId: "", source: "ALL" });
    setOffset(0);
  };

  return (
    <div className="space-y-4">
      <FilterForm onSubmit={apply}>
        <Field label="Order ID">
          <Input
            className="w-44 font-mono text-xs"
            placeholder="ord_…"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
          />
        </Field>
        <Field label="Payment ID">
          <Input
            className="w-44 font-mono text-xs"
            placeholder="pay_…"
            value={paymentId}
            onChange={(e) => setPaymentId(e.target.value)}
          />
        </Field>
        <Field label="Source">
          <Select
            value={source}
            onValueChange={(v) => setSource(v as OrderSource | "ALL")}
          >
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="EVENT">EVENT</SelectItem>
              <SelectItem value="RETRY_JOB">RETRY_JOB</SelectItem>
              <SelectItem value="AGENT_RECOVERY">AGENT_RECOVERY</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <FilterActions onApply={apply} onReset={reset} />
      </FilterForm>

      {query.isError ? (
        <ErrorAlert title="Could not load orders" error={query.error} />
      ) : query.isLoading && !query.data ? (
        <TableSkeleton columns={7} />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl"
            style={{
              border: "1px solid rgba(168,85,247,0.15)",
              boxShadow: "0 4px 24px rgba(109,40,217,0.08)",
              background: "rgba(255,255,255,0.7)",
              backdropFilter: "blur(8px)",
            }}>
            <Table>
              <TableHeader>
                <TableRow style={{ borderBottom: "1px solid rgba(168,85,247,0.1)" }}>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Order</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Payment</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Customer</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider text-right">Total</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Status</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Source</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data?.items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-muted-foreground py-8 text-center"
                    >
                      No orders match the filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  query.data?.items.map((order) => (
                    <TableRow key={order.order_id}>
                      <TableCell className="max-w-40">
                        <span
                          className="block truncate font-mono text-xs"
                          title={order.order_id}
                        >
                          {order.order_id}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-40">
                        <span
                          className="block truncate font-mono text-[11px]"
                          title={order.payment_id}
                        >
                          {order.payment_id}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs">
                        {order.customer_email}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {fmtMoney(order.total_amount)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={ORDER_STATUS_VARIANT[order.status]}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={ORDER_SOURCE_VARIANT[order.source]}>
                          {order.source.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs tabular-nums whitespace-nowrap">
                        {fmtDateTime(order.created_at)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <div className="text-muted-foreground text-sm">
            Page total:{" "}
            <span className="font-medium tabular-nums">
              {fmtMoney(query.data?.total_amount)}
            </span>
          </div>
          <Pagination
            total={query.data?.total ?? 0}
            limit={PAGE_SIZE}
            offset={offset}
            onChange={setOffset}
          />
        </>
      )}
    </div>
  );
}

// ---- Events --------------------------------------------------------------------

export function EventsPanel() {
  const [eventId, setEventId] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [status, setStatus] = useState<EventStatus | "ALL">("ALL");
  const [applied, setApplied] = useState({
    eventId: "",
    paymentId: "",
    status: "ALL",
  });
  const [offset, setOffset] = useState(0);

  const query = useQuery({
    queryKey: ["events", applied, offset],
    queryFn: () =>
      dataApi.searchEvents({
        event_id: applied.eventId || undefined,
        payment_id: applied.paymentId || undefined,
        status:
          applied.status === "ALL" ? undefined : (applied.status as EventStatus),
        limit: PAGE_SIZE,
        offset,
      }),
    placeholderData: keepPreviousData,
  });

  const apply = () => {
    setApplied({ eventId: eventId.trim(), paymentId: paymentId.trim(), status });
    setOffset(0);
  };
  const reset = () => {
    setEventId("");
    setPaymentId("");
    setStatus("ALL");
    setApplied({ eventId: "", paymentId: "", status: "ALL" });
    setOffset(0);
  };

  return (
    <div className="space-y-4">
      <FilterForm onSubmit={apply}>
        <Field label="Event ID">
          <Input
            className="w-44 font-mono text-xs"
            placeholder="evt_…"
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
          />
        </Field>
        <Field label="Payment ID">
          <Input
            className="w-44 font-mono text-xs"
            placeholder="pay_…"
            value={paymentId}
            onChange={(e) => setPaymentId(e.target.value)}
          />
        </Field>
        <Field label="Status">
          <Select
            value={status}
            onValueChange={(v) => setStatus(v as EventStatus | "ALL")}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="CONSUMED">CONSUMED</SelectItem>
              <SelectItem value="DEAD_LETTERED">DEAD_LETTERED</SelectItem>
              <SelectItem value="EXPIRED">EXPIRED</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <FilterActions onApply={apply} onReset={reset} />
      </FilterForm>

      {query.data?.status_counts ? (
        <div className="flex flex-wrap gap-2">
          {Object.entries(query.data.status_counts).map(([key, count]) => (
            <Badge key={key} variant={EVENT_STATUS_VARIANT[key] ?? "secondary"}>
              {key.replace("_", " ")}: {count}
            </Badge>
          ))}
        </div>
      ) : null}

      {query.isError ? (
        <ErrorAlert title="Could not load events" error={query.error} />
      ) : query.isLoading && !query.data ? (
        <TableSkeleton columns={7} />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl"
            style={{
              border: "1px solid rgba(168,85,247,0.15)",
              boxShadow: "0 4px 24px rgba(109,40,217,0.08)",
              background: "rgba(255,255,255,0.7)",
              backdropFilter: "blur(8px)",
            }}>
            <Table>
              <TableHeader>
                <TableRow style={{ borderBottom: "1px solid rgba(168,85,247,0.1)" }}>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Event</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Topic</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Payment</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Schema</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Status</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider text-right">Attempts</TableHead>
                  <TableHead className="text-purple-700/70 font-semibold text-[11px] uppercase tracking-wider">Published</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data?.items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-muted-foreground py-8 text-center"
                    >
                      No events match the filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  query.data?.items.map((event) => (
                    <TableRow key={event.event_id}>
                      <TableCell className="max-w-40">
                        <span
                          className="block truncate font-mono text-xs"
                          title={event.event_id}
                        >
                          {event.event_id}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs">{event.topic}</TableCell>
                      <TableCell className="max-w-40">
                        <span
                          className="block truncate font-mono text-[11px]"
                          title={event.payment_id}
                        >
                          {event.payment_id}
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-[11px]">
                        {event.schema_version}
                      </TableCell>
                      <TableCell>
                        <Badge variant={EVENT_STATUS_VARIANT[event.status]}>
                          {event.status.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {event.attempts}
                      </TableCell>
                      <TableCell className="text-xs tabular-nums whitespace-nowrap">
                        {fmtDateTime(event.published_at)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <Pagination
            total={query.data?.total ?? 0}
            limit={PAGE_SIZE}
            offset={offset}
            onChange={setOffset}
          />
        </>
      )}
    </div>
  );
}
