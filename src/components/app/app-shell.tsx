import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  BookOpen, Brain, ChartColumn, FileText,
  LayoutDashboard, LogOut, Menu, Search, ShieldCheck, Siren,
  Wrench, Zap, type LucideIcon,
} from "lucide-react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import type { Role } from "@/api/types";
import * as runsApi from "@/api/runs";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  roles?: Role[];
}

const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Monitor",
    items: [
      { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
      { to: "/incidents", label: "Incidents", icon: Siren },
      { to: "/explore", label: "Explore", icon: Search },
    ],
  },
  {
    title: "Agent",
    items: [
      { to: "/tools", label: "Tools", icon: Wrench },
      { to: "/knowledge", label: "Knowledge", icon: BookOpen },
      { to: "/memory", label: "Memory", icon: Brain },
    ],
  },
  {
    title: "Governance",
    items: [
      { to: "/reports", label: "Reports", icon: FileText },
      { to: "/metrics", label: "Metrics", icon: ChartColumn },
      { to: "/admin", label: "Admin", icon: ShieldCheck, roles: ["ADMIN"] },
    ],
  },
];

export function AppShell() {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) =>
      item.roles ? hasRole(...item.roles) : true
    ),
  })).filter((section) => section.items.length > 0);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const pendingApprovals = useQuery({
    queryKey: ["runs", "WAITING_APPROVAL"],
    queryFn: () => runsApi.listRuns({ status: "WAITING_APPROVAL", limit: 10 }),
    refetchInterval: 10_000,
  });

  const pendingRuns = pendingApprovals.data?.items ?? [];

  const initials =
    (user?.full_name ?? user?.email ?? "?")
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?";

  const sidebar = (
    <div
      className="flex h-full flex-col relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #0f0a1e 0%, #1a0f3c 40%, #2d1060 70%, #1a0a2e 100%)" }}
    >
      {/* Glow orbs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-20 -left-20 h-[300px] w-[300px] rounded-full opacity-40"
          style={{ background: "radial-gradient(circle, #7c3aed 0%, transparent 70%)", filter: "blur(60px)", animation: "float-orb 8s ease-in-out infinite" }} />
        <div className="absolute bottom-0 right-0 h-[250px] w-[250px] rounded-full opacity-30"
          style={{ background: "radial-gradient(circle, #9333ea 0%, transparent 70%)", filter: "blur(60px)", animation: "float-orb 10s ease-in-out infinite reverse" }} />
        <div className="absolute top-1/2 left-1/2 h-[150px] w-[150px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-15"
          style={{ background: "radial-gradient(circle, #e879f9 0%, transparent 70%)", filter: "blur(40px)" }} />
      </div>

      {/* Top shine line */}
      <div className="absolute top-0 left-0 right-0 h-px z-10"
        style={{ background: "linear-gradient(90deg, transparent, rgba(168,85,247,0.6), rgba(232,121,249,0.4), transparent)" }} />
      {/* Logo */}
      <div className="relative z-10 flex shrink-0 items-center gap-2.5 px-4 pt-4 pb-3">
        <div className="relative">
          <div className="absolute inset-0 rounded-xl bg-purple-500/40"
            style={{ animation: "pulse-ring 2.5s ease-out infinite" }} />
          <div
            className="relative flex size-8 shrink-0 items-center justify-center rounded-xl"
            style={{ background: "linear-gradient(135deg, #a855f7, #7c3aed)", boxShadow: "0 0 20px rgba(168,85,247,0.6), 0 0 40px rgba(168,85,247,0.2)" }}
          >
            <Zap className="size-4 text-white" />
          </div>
        </div>
        <div className="leading-tight">
          <div className="text-xs font-bold text-white">Incident Recovery</div>
          <div className="text-xs font-bold text-white">Console</div>
          <div className="text-[9px] text-white/40 mt-0.5">Checkout Recovery Agent - POC</div>
        </div>
      </div>

      {/* Agent online badge */}
      <div className="relative z-10 px-4 pb-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-2.5 py-1">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
          </span>
          <span className="text-[11px] font-medium">
            <span className="text-emerald-400 font-semibold">Agent</span>
            <span className="text-white/70"> online</span>
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex-1 overflow-y-auto px-3 space-y-2">
        {sections.map((section) => (
          <div key={section.title}>
            <div className="px-2 pb-1 text-[9px] font-semibold tracking-widest uppercase text-white/30">
              {section.title}
            </div>
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-150",
                      isActive
                        ? "text-white"
                        : "text-white/50 hover:text-white/80 hover:bg-white/5"
                    )
                  }
                  style={({ isActive }) => isActive ? {
                    background: "linear-gradient(135deg, rgba(124,58,237,0.8), rgba(109,40,217,0.6))",
                    boxShadow: "0 2px 12px rgba(124,58,237,0.3)",
                  } : {}}
                >
                  <item.icon className="size-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom: user + sign out */}
      <div className="relative z-10 shrink-0 p-2 space-y-2">
        {/* User card + sign out */}
        <div
          className="relative overflow-hidden rounded-xl p-2.5"
          style={{
            background: "linear-gradient(135deg, rgba(124,58,237,0.25), rgba(109,40,217,0.15))",
            border: "1px solid rgba(168,85,247,0.25)",
            boxShadow: "0 0 20px rgba(124,58,237,0.15), 0 0 0 1px rgba(255,255,255,0.04) inset",
          }}
        >
          {/* Top shine line */}
          <div className="absolute top-0 left-[10%] right-[10%] h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)" }} />

          <div className="flex items-center gap-2.5 mb-2">
            {/* Avatar */}
            <div
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{
                background: "linear-gradient(135deg, #a855f7, #7c3aed)",
                boxShadow: "0 0 12px rgba(168,85,247,0.5)",
              }}
            >
              {initials}
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-[11px] font-semibold text-white">{user?.full_name ?? user?.email}</div>
              <div className="truncate text-[9px] text-white/40">{user?.email}</div>
            </div>
          </div>

          {/* Sign out button */}
          <button
            onClick={handleLogout}
            className="relative w-full overflow-hidden flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-semibold text-white/80 transition-all hover:text-white cursor-pointer"
            style={{
              background: "linear-gradient(135deg, rgba(192,38,211,0.3), rgba(124,58,237,0.4), rgba(109,40,217,0.3))",
              border: "1px solid rgba(168,85,247,0.3)",
              boxShadow: "0 2px 12px rgba(124,58,237,0.2)",
            }}
          >
            {/* Shimmer */}
            <div
              className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity"
              style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)" }}
            />
            <LogOut className="size-3 relative z-10" />
            <span className="relative z-10">Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        @keyframes float-orb {
          0%, 100% { transform: translateY(0px) scale(1); }
          50%       { transform: translateY(-12px) scale(1.05); }
        }
        @keyframes pulse-ring {
          0%   { transform: scale(0.95); opacity: 0.7; }
          70%  { transform: scale(1.15); opacity: 0; }
          100% { transform: scale(1.15); opacity: 0; }
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; transform: scale(0.8); }
          50%       { opacity: 1;   transform: scale(1.2); }
        }
        @keyframes shimmer-sweep {
          0%   { transform: translateX(-100%) skewX(-15deg); }
          100% { transform: translateX(300%) skewX(-15deg); }
        }
      `}</style>
      <div className="flex h-screen overflow-hidden" style={{ background: "linear-gradient(160deg, #f5f0ff 0%, #ede9fe 40%, #ddd6fe 100%)" }}>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 lg:block" style={{ borderRight: "1px solid rgba(255,255,255,0.08)" }}>
        {sidebar}
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 shadow-xl">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-60 h-full overflow-hidden">
        {/* Header - mobile only */}
        <header
          className="lg:hidden sticky top-0 z-30 flex h-14 items-center gap-3 px-6"
          style={{ background: "rgba(245,240,255,0.7)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(168,85,247,0.1)" }}
        >
          <button className="p-1.5 rounded-lg text-gray-500 hover:bg-white/50" onClick={() => setMobileOpen(true)}>
            <Menu className="size-5" />
          </button>
        </header>

        {/* ── Approval banner ── */}
        {pendingRuns.length > 0 && (
          <div
            className="shrink-0 flex items-center gap-2 px-4 py-1.5"
            style={{ background: "rgba(124,58,237,0.08)", borderBottom: "1px solid rgba(124,58,237,0.15)" }}
          >
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-purple-500 opacity-75" />
              <span className="relative inline-flex size-1.5 rounded-full bg-purple-500" />
            </span>
            <span className="text-[11px] font-medium text-purple-700">
              {pendingRuns.length} awaiting approval
            </span>
            <div className="flex items-center gap-1.5 ml-1">
              {pendingRuns.map((run) => (
                <Link
                  key={run.run_id}
                  to={`/incidents/${run.run_id}`}
                  className="rounded-md px-2 py-0.5 text-[10px] font-semibold text-purple-600 hover:text-purple-800 transition-colors"
                  style={{ background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)" }}
                >
                  {run.run_id}
                </Link>
              ))}
            </div>
          </div>
        )}

        <main className="w-full flex-1 min-h-0 animate-fade-up">
          <ErrorBoundary key={location.pathname}>
            <div className={location.pathname === "/" ? "h-full overflow-hidden p-3 md:p-4" : "overflow-y-auto h-full p-3 md:p-4"}>
              <Outlet />
            </div>
          </ErrorBoundary>
        </main>
      </div>
    </div>
    </>
  );
}
