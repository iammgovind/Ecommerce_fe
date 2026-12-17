import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  LoaderCircle,
  Zap,
  Brain,
  ShieldCheck,
  GitMerge,
  Wrench,
  MemoryStick,
  UserCheck,
  RefreshCw,
  Eye,
  Repeat2,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { errorMessage } from "@/api/client";
import { useAuth } from "@/hooks/use-auth";

const CAPABILITIES = [
  { icon: Brain, label: "Autonomous reasoning" },
  { icon: GitMerge, label: "RAG grounding" },
  { icon: ShieldCheck, label: "Hypothesis validation" },
  { icon: Wrench, label: "Tool calling" },
  { icon: MemoryStick, label: "Memory" },
  { icon: UserCheck, label: "Human-in-the-loop" },
  { icon: Repeat2, label: "Idempotency" },
  { icon: RefreshCw, label: "Self-correction" },
  { icon: Eye, label: "Observability" },
];

const STEPS = [
  "Investigate logs & deployment history",
  "Retrieve runbooks & past incidents",
  "Reconcile payment, order & event records",
  "Develop & validate root causes",
  "Identify transactions eligible for recovery",
  "Prepare a remediation plan",
  "Obtain human approval",
  "Execute the approved recovery",
  "Verify the outcome",
  "Recommend preventive improvements",
];

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname ?? "/";

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      toast.success("Signed in");
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-svh">
      {/* ── Left hero panel ── */}
      <div className="relative hidden lg:flex lg:w-[58%] flex-col justify-between overflow-hidden bg-[oklch(0.18_0.06_290)] p-12 text-white">
        {/* Background glow orbs */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 -left-32 h-[480px] w-[480px] rounded-full bg-[oklch(0.56_0.24_296/28%)] blur-[120px]" />
          <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-[oklch(0.52_0.21_288/20%)] blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[oklch(0.68_0.2_310/12%)] blur-[80px]" />
        </div>

        {/* Subtle grid overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(oklch(1 0 0) 1px, transparent 1px), linear-gradient(90deg, oklch(1 0 0) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="surface-glow flex size-9 items-center justify-center rounded-xl shadow-lg">
            <Zap className="size-4 text-white" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-tight text-white">
              Incident Recovery Console
            </div>
            <div className="text-[11px] text-white/50">
              Checkout Recovery Agent · POC
            </div>
          </div>
        </div>

        {/* Hero copy */}
        <div className="relative space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/70 backdrop-blur-sm">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[oklch(0.64_0.16_162)] opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-[oklch(0.64_0.16_162)]" />
              </span>
              Agentic AI · End-to-end autonomous recovery
            </div>

            <h1 className="text-4xl font-bold leading-[1.15] tracking-tight text-white">
              Payments captured,
              <br />
              <span className="bg-gradient-to-r from-[oklch(0.78_0.16_310)] to-[oklch(0.68_0.2_296)] bg-clip-text text-transparent">
                orders missing.
              </span>
              <br />
              Agent fixes it.
            </h1>

            <p className="max-w-md text-sm leading-relaxed text-white/55">
              A new checkout release broke the payment→order pipeline. The agent
              investigates logs, grounds itself in runbooks, reconciles every
              transaction and recovers them — behind a four-eyes approval gate.
            </p>
          </div>

          {/* Capability pills */}
          <div className="flex flex-wrap gap-2">
            {CAPABILITIES.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/65 backdrop-blur-sm"
              >
                <Icon className="size-3 text-[oklch(0.78_0.16_310)]" />
                {label}
              </div>
            ))}
          </div>

          {/* 10-step playbook */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-widest text-white/30">
              The agent's 10-step playbook
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
              {STEPS.map((step, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-white/50">
                  <span className="mt-px shrink-0 font-mono text-[10px] font-semibold text-[oklch(0.68_0.2_296)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="leading-snug">{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom tagline */}
        <div className="relative text-[11px] text-white/25">
          Four-eyes approval · SSE live timeline · Idempotent recovery
        </div>
      </div>

      {/* ── Right sign-in panel ── */}
      <div className="flex flex-1 flex-col items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-[360px] space-y-7 animate-fade-up">
          {/* Mobile logo */}
          <div className="flex flex-col items-center gap-2 text-center lg:hidden">
            <div className="surface-glow flex size-10 items-center justify-center rounded-xl">
              <Zap className="size-5 text-white" />
            </div>
            <h1 className="text-lg font-semibold tracking-tight">
              Incident Recovery Console
            </h1>
            <p className="text-muted-foreground text-sm">
              Checkout incident triage &amp; recovery agent
            </p>
          </div>

          {/* Heading */}
          <div className="space-y-1 lg:block">
            <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
            <p className="text-muted-foreground text-sm">
              Sign in to your console account
            </p>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-medium">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-10"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-10 gap-2"
              disabled={submitting}
            >
              {submitting ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <ArrowRight className="size-4" />
              )}
              {submitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          {/* Demo credentials */}
          <div className="rounded-xl border border-border/60 bg-muted/30 p-4 space-y-2">
            <div className="text-xs font-semibold text-foreground/70 uppercase tracking-wide">
              Demo credentials
            </div>
            <div className="space-y-1.5">
              {[
                { role: "ADMIN", email: "admin@example.com", pass: "Admin12345" },
                { role: "OPERATOR", email: "operator@example.com", pass: "Operator12345" },
              ].map(({ role, email: e, pass }) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    setEmail(e);
                    setPassword(pass);
                  }}
                  className="w-full flex items-center justify-between rounded-lg border border-border/50 bg-background/60 px-3 py-2 text-left text-xs transition-colors hover:bg-accent/50 hover:border-primary/30 cursor-pointer"
                >
                  <span className="font-mono text-foreground/70">{e}</span>
                  <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                    {role}
                  </span>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Click a row to auto-fill credentials
            </p>
          </div>

          <p className="text-muted-foreground text-center text-sm">
            No account?{" "}
            <Link
              to="/register"
              className="text-primary font-medium underline-offset-4 hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
