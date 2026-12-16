import { lazy, Suspense, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { useAuth } from "@/hooks/use-auth";
import type { Role } from "@/api/types";

// Pages are code-split so the initial bundle stays small.
const AdminPage = lazy(() =>
  import("@/pages/admin-page").then((m) => ({ default: m.AdminPage })),
);
const LoginPage = lazy(() =>
  import("@/pages/auth/login-page").then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import("@/pages/auth/register-page").then((m) => ({ default: m.RegisterPage })),
);
const DashboardPage = lazy(() =>
  import("@/pages/dashboard-page").then((m) => ({ default: m.DashboardPage })),
);
const ExplorePage = lazy(() =>
  import("@/pages/explore-page").then((m) => ({ default: m.ExplorePage })),
);
const IncidentDetailPage = lazy(() =>
  import("@/pages/incident-detail-page").then((m) => ({ default: m.IncidentDetailPage })),
);
const IncidentsPage = lazy(() =>
  import("@/pages/incidents-page").then((m) => ({ default: m.IncidentsPage })),
);
const KnowledgePage = lazy(() =>
  import("@/pages/knowledge-page").then((m) => ({ default: m.KnowledgePage })),
);
const MemoryPage = lazy(() =>
  import("@/pages/memory-page").then((m) => ({ default: m.MemoryPage })),
);
const MetricsPage = lazy(() =>
  import("@/pages/metrics-page").then((m) => ({ default: m.MetricsPage })),
);
const NotFoundPage = lazy(() =>
  import("@/pages/not-found-page").then((m) => ({ default: m.NotFoundPage })),
);
const ReportsPage = lazy(() =>
  import("@/pages/reports-page").then((m) => ({ default: m.ReportsPage })),
);
const ToolsPage = lazy(() =>
  import("@/pages/tools-page").then((m) => ({ default: m.ToolsPage })),
);

function PageSpinner() {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <LoaderCircle className="text-muted-foreground size-6 animate-spin" />
    </div>
  );
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <PageSpinner />;
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
}

function RequireRole({
  roles,
  children,
}: {
  roles: Role[];
  children: ReactNode;
}) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/incidents" element={<IncidentsPage />} />
        <Route path="/incidents/:runId" element={<IncidentDetailPage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/tools" element={<ToolsPage />} />
        <Route path="/knowledge" element={<KnowledgePage />} />
        <Route path="/memory" element={<MemoryPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/metrics" element={<MetricsPage />} />
        <Route
          path="/admin"
          element={
            <RequireRole roles={["ADMIN"]}>
              <AdminPage />
            </RequireRole>
          }
        />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </Suspense>
  );
}
