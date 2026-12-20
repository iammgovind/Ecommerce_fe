import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Activity, CircleDollarSign, Rocket, ScrollText,
  ShoppingCart, ExternalLink, RefreshCw, AlertTriangle,
  CheckCircle2, Sparkles, Zap, Heart,
} from "lucide-react";
import {
  Bar, CartesianGrid, ComposedChart, Legend, Line,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorAlert } from "@/components/shared/error-alert";
import * as dataApi from "@/api/data";
import { fmtDateTime, fmtNumber, fmtTime } from "@/lib/format";

const TIME_FILTERS = ["1h", "6h", "12h", "24h"] as const;
const HEALTH_FILTERS = [
  { label: "1 day",   days: undefined },
  { label: "1 week",  days: 7 },
  { label: "1 month", days: 30 },
] as const;

const STAT_CARDS = [
  { key: "payments",    label: "PAYMENTS",    icon: CircleDollarSign, iconBg: "#ede9fe", iconColor: "#7c3aed", waveFill: "rgba(167,139,250,0.25)", trend: "+12%" },
  { key: "orders",      label: "ORDERS",      icon: ShoppingCart,     iconBg: "#dbeafe", iconColor: "#3b82f6", waveFill: "rgba(147,197,253,0.25)", trend: "+8%"  },
  { key: "events",      label: "EVENTS",      icon: Activity,         iconBg: "#d1fae5", iconColor: "#10b981", waveFill: "rgba(110,231,183,0.25)", trend: "+6%"  },
  { key: "logs",        label: "LOG LINES",   icon: ScrollText,       iconBg: "#ffedd5", iconColor: "#f97316", waveFill: "rgba(253,186,116,0.25)", trend: "+10%" },
  { key: "deployments", label: "DEPLOYMENTS", icon: Rocket,           iconBg: "#ede9fe", iconColor: "#8b5cf6", waveFill: "rgba(196,181,253,0.2)",  trend: "+0%"  },
];

function Wave({ fill }: { fill: string }) {
  return (
    <svg className="absolute bottom-0 right-0 w-20 h-12 opacity-80" viewBox="0 0 96 64" preserveAspectRatio="none">
      <path d="M0,40 C20,20 40,55 60,35 C75,20 85,45 96,30 L96,64 L0,64 Z" fill={fill} />
      <path d="M0,50 C25,35 45,60 70,45 C82,38 90,52 96,42 L96,64 L0,64 Z" fill={fill} opacity="0.6" />
    </svg>
  );
}

export function DashboardPage() {
  const [timeFilter, setTimeFilter] = useState<string>("1h");
  const [healthDays, setHealthDays] = useState<number | undefined>(undefined);

  const summary = useQuery({ queryKey: ["summary"], queryFn: dataApi.getSummary });
  const health = useQuery({
    queryKey: ["health-detailed", healthDays],
    queryFn: () => dataApi.getHealthDetailed(healthDays),
    refetchInterval: 30_000,
  });

  const totals = summary.data?.totals;
  const series = summary.data?.series ?? [];

  const statValues: Record<string, number | undefined> = {
    payments: totals?.payments, orders: totals?.orders,
    events: totals?.events, logs: totals?.logs, deployments: totals?.deployments,
  };

  return (
    <div className="flex flex-col gap-3 h-full overflow-hidden">

      {/* ── Page header ── */}
      <div className="flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div
            className="flex size-10 shrink-0 items-center justify-center rounded-xl"
            style={{ background: "linear-gradient(135deg, #ede9fe, #ddd6fe)", boxShadow: "0 4px 12px rgba(124,58,237,0.15)" }}
          >
            <Activity className="size-5 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 leading-tight">Dashboard</h1>
            <p className="text-xs text-gray-500">
              Checkout health at a glance · data as of {summary.data ? fmtDateTime(summary.data.as_of) : "…"}
            </p>
          </div>
        </div>
        <Link
          to="/incidents"
          className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 shrink-0"
          style={{ background: "linear-gradient(135deg, #9333ea, #7c3aed)", boxShadow: "0 4px 14px rgba(124,58,237,0.4)" }}
        >
          <Sparkles className="size-3.5" />
          New incident →
        </Link>
      </div>

      {summary.isError && <ErrorAlert title="Could not load dashboard data" error={summary.error} />}

      {/* ── Stat cards ── */}
      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-5 shrink-0">
        {STAT_CARDS.map(({ key, label, icon: Icon, iconBg, iconColor, waveFill, trend }) => (
          <div
            key={key}
            className="relative overflow-hidden rounded-xl bg-white p-3 transition-transform hover:-translate-y-0.5"
            style={{ boxShadow: "0 2px 12px rgba(124,58,237,0.08)", border: "1px solid rgba(168,85,247,0.1)" }}
          >
            <Wave fill={waveFill} />
            <div className="relative z-10 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <div className="flex size-7 items-center justify-center rounded-lg" style={{ background: iconBg }}>
                  <Icon className="size-3.5" style={{ color: iconColor }} />
                </div>
                <span className="text-[9px] font-bold tracking-widest uppercase text-gray-500">{label}</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 tabular-nums leading-tight">
                {summary.isLoading ? <Skeleton className="h-7 w-14" /> : fmtNumber(statValues[key])}
              </div>
              <div className="flex items-center gap-0.5 text-[11px] font-semibold text-emerald-500">
                <span>↑</span><span>{trend}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Health card ── */}
      <div
        className="flex items-center gap-3 rounded-xl bg-white px-3 py-2 shrink-0 flex-wrap"
        style={{ boxShadow: "0 2px 12px rgba(124,58,237,0.08)", border: "1px solid rgba(168,85,247,0.1)" }}
      >
        <div className="flex items-center gap-1.5">
          <Heart className="size-3" style={{ color: health.data?.status === "healthy" ? "#10b981" : "#ef4444" }} />
          <span className="text-[11px] font-bold text-gray-700">System Health</span>
          {health.data && <span className="text-[10px] text-gray-400">· since {fmtDateTime(health.data.since)}</span>}
          {health.data && (
            <span className="rounded-full px-2 py-0.5 text-[9px] font-bold ml-1"
              style={health.data.status === "healthy" ? { background: "#d1fae5", color: "#065f46" } : { background: "#fee2e2", color: "#991b1b" }}>
              {health.data.status.toUpperCase()}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {health.data && ([
            { label: "DB",      value: health.data.checks.database,             isText: true },
            { label: "Failed",  value: health.data.checks.failed_payments,      isText: false },
            { label: "DLQ",     value: health.data.checks.dead_lettered_events, isText: false },
            { label: "Errors",  value: health.data.checks.error_logs,           isText: false },
          ] as const).map(({ label, value, isText }) => {
            const bad = isText ? value !== "ok" : (value as number) > 0;
            return (
              <span key={label} className="rounded-md px-2 py-0.5 text-[10px] font-semibold"
                style={bad ? { background: "#fff7ed", color: "#ea580c", border: "1px solid rgba(251,146,60,0.3)" }
                           : { background: "#f0fdf4", color: "#16a34a", border: "1px solid rgba(74,222,128,0.3)" }}>
                {label}: {isText ? (value as string).toUpperCase() : fmtNumber(value as number)}
              </span>
            );
          })}

        </div>
        <div className="flex items-center gap-0.5 rounded-full p-0.5 ml-auto" style={{ background: "#f3f0ff" }}>
          {HEALTH_FILTERS.map(({ label, days }) => (
            <button key={label} onClick={() => setHealthDays(days)}
              className="rounded-full px-2 py-0.5 text-[10px] font-semibold transition-all cursor-pointer"
              style={healthDays === days
                ? { background: "linear-gradient(135deg, #9333ea, #7c3aed)", color: "#fff" }
                : { color: "#6b7280" }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Traffic + Latest release ── */}
      <div className="grid gap-3 lg:grid-cols-[1fr_320px] flex-1 min-h-0">

        {/* Traffic chart */}
        <div
          className="rounded-xl bg-white p-4 flex flex-col min-h-0"
          style={{ boxShadow: "0 2px 12px rgba(124,58,237,0.08)", border: "1px solid rgba(168,85,247,0.1)" }}
        >
          <div className="flex items-start justify-between gap-3 shrink-0 mb-2">
            <div className="flex items-center gap-2.5">
              <div className="flex size-7 items-center justify-center rounded-lg" style={{ background: "#ede9fe" }}>
                <Activity className="size-3.5 text-purple-600" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-gray-900">Traffic</h2>
                <p className="text-[11px] text-gray-500">Captured payments, created orders and dead-lettered events over the incident window.</p>
              </div>
            </div>
            <div className="flex items-center gap-0.5 rounded-full p-0.5 shrink-0" style={{ background: "#f3f0ff" }}>
              {TIME_FILTERS.map((t) => (
                <button
                  key={t} onClick={() => setTimeFilter(t)}
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-all cursor-pointer"
                  style={timeFilter === t
                    ? { background: "linear-gradient(135deg, #9333ea, #7c3aed)", color: "#fff", boxShadow: "0 2px 8px rgba(124,58,237,0.4)" }
                    : { color: "#6b7280" }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={series} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,85,247,0.1)" vertical={false} />
                <XAxis dataKey="bucket_start" tickFormatter={(v: string) => fmtTime(v)}
                  stroke="transparent" fontSize={10} tickLine={false} axisLine={false}
                  minTickGap={32} tick={{ fill: "#9ca3af" }} />
                <YAxis allowDecimals={false} stroke="transparent" fontSize={10}
                  tickLine={false} axisLine={false} tick={{ fill: "#9ca3af" }} />
                <Tooltip
                  labelFormatter={(v) => fmtDateTime(String(v))}
                  contentStyle={{ borderRadius: 10, border: "1px solid rgba(168,85,247,0.2)", fontSize: 11, boxShadow: "0 4px 16px rgba(124,58,237,0.15)" }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11, paddingTop: 4 }} />
                <Bar dataKey="payments_captured" name="Payments" fill="#7c3aed" radius={[3, 3, 0, 0]} maxBarSize={20} />
                <Bar dataKey="orders_created" name="Orders" fill="#c4b5fd" radius={[3, 3, 0, 0]} maxBarSize={20} />
                <Line dataKey="events_dead_lettered" name="Events" type="monotone"
                  stroke="#6d28d9" strokeWidth={2} dot={{ fill: "#6d28d9", r: 2.5 }} activeDot={{ r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Latest release */}
        <div
          className="rounded-xl bg-white p-4 flex flex-col gap-3 min-h-0 overflow-hidden"
          style={{ boxShadow: "0 2px 12px rgba(124,58,237,0.08)", border: "1px solid rgba(168,85,247,0.1)" }}
        >
          <div className="flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg" style={{ background: "#ede9fe" }}>
                <Zap className="size-3.5 text-purple-600" />
              </div>
              <h2 className="text-sm font-bold text-gray-900">Latest release</h2>
            </div>
            <Link to="/explore" className="flex items-center gap-1 text-[11px] font-semibold text-purple-600 hover:underline">
              View all <ExternalLink className="size-3" />
            </Link>
          </div>
          <p className="text-[11px] text-gray-500 -mt-1 shrink-0">
            The most recent deployment and errors observed since.
          </p>

          {summary.data?.latest_deployment ? (
            <>
              <div className="rounded-xl p-3 space-y-2 shrink-0" style={{ background: "#f9f7ff", border: "1px solid rgba(168,85,247,0.12)" }}>
                <div className="flex items-center gap-2.5">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-xl" style={{ background: "linear-gradient(135deg, #ede9fe, #ddd6fe)" }}>
                    <Rocket className="size-3.5 text-purple-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-gray-900">{summary.data.latest_deployment.service}</span>
                      <span className="rounded-md px-1.5 py-0.5 text-[9px] font-bold" style={{ background: "#ede9fe", color: "#7c3aed" }}>
                        {summary.data.latest_deployment.version}
                      </span>
                    </div>
                    <div className="text-[10px] text-gray-500 mt-0.5">
                      📅 {fmtDateTime(summary.data.latest_deployment.deployed_at)}
                    </div>
                  </div>
                </div>
                {summary.data.latest_deployment.summary && (
                  <div className="flex items-start gap-1.5 rounded-lg p-2" style={{ background: "rgba(168,85,247,0.06)" }}>
                    <RefreshCw className="size-3 text-purple-500 mt-0.5 shrink-0" />
                    <p className="text-[11px] text-gray-600">{summary.data.latest_deployment.summary}</p>
                  </div>
                )}
              </div>

              <div className="space-y-2 shrink-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="size-3.5 text-emerald-500" />
                    <span className="text-[9px] font-bold uppercase tracking-widest text-gray-500">Errors since deploy</span>
                  </div>
                  {summary.data.errors_since_latest_deployment.length > 0 && (
                    <span className="rounded-full px-2 py-0.5 text-[9px] font-bold text-white" style={{ background: "#ef4444" }}>
                      {summary.data.errors_since_latest_deployment.reduce((s, i) => s + i.count, 0)}
                    </span>
                  )}
                </div>
                {summary.data.errors_since_latest_deployment.length === 0 ? (
                  <div className="text-xs text-emerald-600 font-medium">No errors observed.</div>
                ) : (
                  <ul className="space-y-1">
                    {summary.data.errors_since_latest_deployment.map((item) => (
                      <li key={item.service}
                        className="flex items-center gap-2 rounded-xl px-3 py-2"
                        style={{ background: "#fffbeb", border: "1px solid rgba(251,191,36,0.3)" }}>
                        <AlertTriangle className="size-3 text-amber-500 shrink-0" />
                        <span className="text-[11px] font-semibold text-amber-600 truncate">{item.service}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          ) : (
            <div className="text-xs text-gray-400">No deployments recorded yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
