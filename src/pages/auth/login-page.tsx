import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  LoaderCircle, Zap, Brain, ShieldCheck, GitMerge, Wrench,
  MemoryStick, UserCheck, RefreshCw, Eye, Repeat2, ArrowRight,
  Mail, Lock, Info, ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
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
  { n: "01", label: "Investigate\nlogs" },
  { n: "02", label: "Reconcile\npayment" },
  { n: "03", label: "Identify\ntransactions" },
  { n: "04", label: "Obtain\napproval" },
  { n: "05", label: "Retrieve\nrunbooks" },
  { n: "05", label: "Develop &\nvalidate" },
  { n: "06", label: "Execute\nrecovery" },
  { n: "07", label: "Monitor\nprogress" },
  { n: "08", label: "Monifirm\nsuccess" },
  { n: "09", label: "Confirm\nsuccess" },
  { n: "10", label: "Notify\nstakeholders" },
];

const DEMO_USERS = [
  { role: "ADMIN", email: "admin@example.com", pass: "Admin12345" },
  { role: "OPERATOR", email: "operator@example.com", pass: "Operator12345" },
];

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? "/";

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const u = await login(email.trim(), password);
      toast.success(`✓  Welcome back, ${u.role.charAt(0) + u.role.slice(1).toLowerCase()}!`, {
        icon: null,
        classNames: {
          title: "font-semibold text-sm text-white",
        },
        style: {
          background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
          border: "1px solid rgba(22,163,74,0.5)",
          boxShadow: "0 8px 32px rgba(22,163,74,0.35)",
          color: "#fff",
        },
      });
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* ── Shine keyframes ── */}
      <style>{`
        @keyframes border-spin {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes shimmer-sweep {
          0%   { transform: translateX(-100%) skewX(-15deg); }
          100% { transform: translateX(300%) skewX(-15deg); }
        }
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
        .shine-border::before {
          content: '';
          position: absolute;
          inset: -2px;
          border-radius: 26px;
          background: linear-gradient(135deg, #e879f9, #a855f7, #6366f1, #2dd4bf, #a855f7, #e879f9);
          background-size: 300% 300%;
          animation: border-spin 4s ease infinite;
          z-index: -1;
        }
        .btn-shimmer::after {
          content: '';
          position: absolute;
          top: 0; left: 0;
          width: 40%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent);
          animation: shimmer-sweep 2.5s ease-in-out infinite;
        }
        .input-shine:focus-within {
          box-shadow: 0 0 0 2px rgba(168,85,247,0.4), 0 0 16px rgba(168,85,247,0.2);
        }
      `}</style>

      <div className="flex h-screen overflow-hidden">

        {/* ══════════════ LEFT PANEL ══════════════ */}
        <div
          className="relative hidden lg:flex lg:w-[62%] flex-col overflow-hidden text-white"
          style={{ background: "linear-gradient(135deg, #0f0a1e 0%, #1a0f3c 40%, #2d1060 70%, #1a0a2e 100%)" }}
        >
          {/* Glow orbs */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full opacity-40"
              style={{ background: "radial-gradient(circle, #7c3aed 0%, transparent 70%)", filter: "blur(80px)", animation: "float-orb 8s ease-in-out infinite" }} />
            <div className="absolute top-1/3 right-0 h-[400px] w-[400px] rounded-full opacity-30"
              style={{ background: "radial-gradient(circle, #9333ea 0%, transparent 70%)", filter: "blur(80px)", animation: "float-orb 10s ease-in-out infinite reverse" }} />
            <div className="absolute bottom-0 left-1/3 h-[350px] w-[350px] rounded-full opacity-25"
              style={{ background: "radial-gradient(circle, #6d28d9 0%, transparent 70%)", filter: "blur(80px)", animation: "float-orb 12s ease-in-out infinite" }} />
            {/* Extra bright accent orb */}
            <div className="absolute top-1/2 left-1/2 h-[200px] w-[200px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-15"
              style={{ background: "radial-gradient(circle, #e879f9 0%, transparent 70%)", filter: "blur(60px)" }} />
          </div>

          {/* Dot grid */}
          <div className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)", backgroundSize: "28px 28px" }} />

          {/* Twinkle stars */}
          {[
            { top: "15%", left: "20%", delay: "0s" }, { top: "30%", left: "70%", delay: "0.8s" },
            { top: "60%", left: "15%", delay: "1.4s" }, { top: "75%", left: "55%", delay: "0.4s" },
            { top: "45%", left: "40%", delay: "2s" },  { top: "20%", left: "85%", delay: "1.1s" },
          ].map((s, i) => (
            <div key={i} className="pointer-events-none absolute size-1 rounded-full bg-white"
              style={{ top: s.top, left: s.left, animation: `twinkle 3s ease-in-out ${s.delay} infinite` }} />
          ))}

          {/* Inner layout */}
          <div className="relative z-10 flex flex-col h-full px-10 py-7">

            {/* Logo */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="surface-glow flex size-8 items-center justify-center rounded-xl shadow-lg"
                style={{ boxShadow: "0 0 20px rgba(168,85,247,0.6), 0 0 40px rgba(168,85,247,0.2)" }}>
                <Zap className="size-3.5 text-white" />
              </div>
              <div className="leading-tight">
                <div className="text-[13px] font-semibold text-white">Incident Recovery Console</div>
                <div className="text-[10px] text-white/50">Checkout Recovery Agent · POC</div>
              </div>
            </div>

            {/* Middle: hero + mockup */}
            <div className="flex-1 flex items-center min-h-0">
              <div className="flex-1 space-y-3 pr-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-medium text-white/70"
                  style={{ boxShadow: "0 0 12px rgba(168,85,247,0.15)" }}>
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
                  </span>
                  Agentic AI · End-to-end autonomous recovery
                </div>

                <h1 className="text-[2rem] font-bold leading-[1.18] tracking-tight text-white"
                  style={{ textShadow: "0 0 40px rgba(168,85,247,0.3)" }}>
                  Payments captured,
                  <br />
                  <span style={{ background: "linear-gradient(90deg, #e879f9, #c084fc, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", filter: "drop-shadow(0 0 12px rgba(232,121,249,0.5))" }}>
                    orders missing.
                  </span>
                  <br />
                  Agent fixes it.
                </h1>

                <p className="text-[12px] leading-relaxed text-white/55 max-w-xs">
                  A new checkout release broke the payment → order pipeline.
                  The agent investigates logs, grounds itself in runbooks,
                  reconciles every transaction and recovers them — behind a
                  four-eyes approval gate.
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {CAPABILITIES.map(({ icon: Icon, label }) => (
                    <div key={label}
                      className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-white/65 transition-all hover:border-purple-400/40 hover:bg-purple-500/10 hover:text-white/90"
                      style={{ backdropFilter: "blur(8px)" }}>
                      <Icon className="size-2.5 text-purple-300" />
                      {label}
                    </div>
                  ))}
                </div>
              </div>

              {/* Floating mockup */}
              <div className="relative shrink-0 w-[240px]" style={{ animation: "float-orb 6s ease-in-out infinite" }}>
                {/* Pulse ring behind shield */}
                <div className="absolute -top-4 right-6 z-10 size-[46px]">
                  <div className="absolute inset-0 rounded-full bg-purple-500/40"
                    style={{ animation: "pulse-ring 2s ease-out infinite" }} />
                </div>
                {/* Shield badge */}
                <div className="absolute -top-4 right-6 z-20 flex size-[46px] items-center justify-center rounded-full shadow-xl"
                  style={{ background: "linear-gradient(135deg, #a78bfa, #7c3aed)", border: "2px solid rgba(167,139,250,0.5)", boxShadow: "0 0 20px rgba(167,139,250,0.5), 0 0 40px rgba(124,58,237,0.3)" }}>
                  <ShieldCheck className="size-5 text-white" strokeWidth={2.5} />
                </div>

                {/* Browser card */}
                <div className="rounded-2xl overflow-hidden shadow-2xl"
                  style={{
                    background: "linear-gradient(160deg, rgba(109,40,217,0.55) 0%, rgba(30,15,60,0.85) 100%)",
                    border: "1px solid rgba(167,139,250,0.35)",
                    backdropFilter: "blur(16px)",
                    boxShadow: "0 8px 32px rgba(109,40,217,0.4), 0 0 0 1px rgba(255,255,255,0.05) inset",
                  }}>
                  {/* Shine line at top */}
                  <div className="h-px w-full" style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)" }} />
                  <div className="flex items-center gap-1.5 px-3 py-2 border-b border-white/10">
                    <span className="size-1.5 rounded-full bg-white/25" />
                    <span className="size-1.5 rounded-full bg-white/25" />
                    <span className="size-1.5 rounded-full bg-white/25" />
                  </div>
                  <div className="p-5 space-y-3">
                    <div className="flex size-12 items-center justify-center rounded-full mx-auto"
                      style={{ background: "linear-gradient(135deg, #2dd4bf, #06b6d4)", boxShadow: "0 0 24px rgba(45,212,191,0.6), 0 0 48px rgba(45,212,191,0.2)" }}>
                      <svg className="size-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="text-center text-[12px] font-semibold text-white/90">Recovery in Progress...</p>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full rounded-full relative overflow-hidden" style={{ width: "65%", background: "linear-gradient(90deg, #2dd4bf, #06b6d4)" }}>
                        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)", animation: "shimmer-sweep 2s ease-in-out infinite" }} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Orbit ring */}
                <div className="absolute -inset-6 rounded-full pointer-events-none"
                  style={{ border: "1px solid rgba(139,92,246,0.25)", transform: "rotate(-15deg) scaleX(1.3)", boxShadow: "0 0 20px rgba(139,92,246,0.1)" }} />
              </div>
            </div>

            {/* 10-step timeline */}
            <div className="shrink-0 space-y-2">
              <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/30">
                The Agent's 10-Step Playbook
              </div>
              <div className="flex items-start">
                {STEPS.map((step, i) => (
                  <div key={i} className="flex flex-col items-center flex-1 min-w-0">
                    <div className="flex items-center w-full">
                      {i > 0 && <div className="flex-1 h-px" style={{ background: "linear-gradient(90deg, rgba(167,139,250,0.4), rgba(167,139,250,0.15))" }} />}
                      <div className="flex size-5 shrink-0 items-center justify-center rounded-full text-[7px] font-bold text-purple-300"
                        style={{ border: "1px solid rgba(167,139,250,0.45)", background: "rgba(109,40,217,0.3)", boxShadow: "0 0 8px rgba(167,139,250,0.2)" }}>
                        {step.n}
                      </div>
                      {i < STEPS.length - 1 && <div className="flex-1 h-px" style={{ background: "linear-gradient(90deg, rgba(167,139,250,0.15), rgba(167,139,250,0.4))" }} />}
                    </div>
                    <p className="mt-1 text-center text-[7px] leading-tight text-white/35 whitespace-pre-line">
                      {step.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ══════════════ RIGHT PANEL ══════════════ */}
        <div
          className="flex flex-1 items-center justify-center overflow-hidden relative"
          style={{ background: "linear-gradient(160deg, #f5f0ff 0%, #ede9fe 35%, #ddd6fe 65%, #c4b5fd 100%)" }}
        >
          {/* Background shine orbs */}
          <div className="pointer-events-none absolute right-0 top-0 h-[350px] w-[350px] opacity-40"
            style={{ background: "radial-gradient(circle, #a78bfa 0%, transparent 70%)", filter: "blur(70px)", animation: "float-orb 9s ease-in-out infinite" }} />
          <div className="pointer-events-none absolute left-0 bottom-0 h-[250px] w-[250px] opacity-25"
            style={{ background: "radial-gradient(circle, #7c3aed 0%, transparent 70%)", filter: "blur(60px)", animation: "float-orb 11s ease-in-out infinite reverse" }} />
          <div className="pointer-events-none absolute right-1/4 bottom-1/4 h-[180px] w-[180px] opacity-20"
            style={{ background: "radial-gradient(circle, #e879f9 0%, transparent 70%)", filter: "blur(50px)" }} />

          {/* Card wrapper with animated border */}
          <div className="shine-border relative z-10 w-full max-w-[400px] rounded-3xl animate-fade-up">
            <div
              className="relative rounded-3xl bg-white px-7 py-6 space-y-4 overflow-hidden"
              style={{ boxShadow: "0 20px 60px -10px rgba(109,40,217,0.25), 0 4px 20px -4px rgba(109,40,217,0.15)" }}
            >
              {/* Top shine line */}
              <div className="absolute top-0 left-[10%] right-[10%] h-px"
                style={{ background: "linear-gradient(90deg, transparent, rgba(168,85,247,0.6), rgba(232,121,249,0.4), transparent)" }} />

              {/* Subtle inner glow */}
              <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-40 w-40 rounded-full opacity-20"
                style={{ background: "radial-gradient(circle, #a855f7 0%, transparent 70%)", filter: "blur(30px)" }} />

              {/* Logo + heading */}
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="relative">
                  {/* Pulse ring behind logo */}
                  <div className="absolute inset-0 rounded-2xl bg-purple-500/30"
                    style={{ animation: "pulse-ring 2.5s ease-out infinite" }} />
                  <div className="surface-glow relative flex size-11 items-center justify-center rounded-2xl shadow-lg"
                    style={{ boxShadow: "0 0 20px rgba(168,85,247,0.5), 0 0 40px rgba(168,85,247,0.2)" }}>
                    <Zap className="size-5 text-white" />
                  </div>
                </div>
                <div>
                  <h2 className="text-sm font-bold tracking-tight text-gray-900">Welcome back</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Sign in to your console account</p>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={onSubmit} className="space-y-3">
                <div className="space-y-1">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-gray-700">
                    <Mail className="size-3 text-purple-400" /> Email
                  </label>
                  <div className="relative input-shine rounded-lg transition-all duration-200">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-purple-400" />
                    <Input
                      type="email" required autoComplete="email"
                      placeholder="you@example.com"
                      value={email} onChange={(e) => setEmail(e.target.value)}
                      className="pl-8 h-10 text-sm border-purple-100 bg-purple-50/30 focus-visible:ring-0 focus-visible:border-purple-400 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-gray-700">
                    <Lock className="size-3 text-purple-400" /> Password
                  </label>
                  <div className="relative input-shine rounded-lg transition-all duration-200">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-purple-400" />
                    <Input
                      type="password" required autoComplete="current-password"
                      placeholder="••••••••"
                      value={password} onChange={(e) => setPassword(e.target.value)}
                      className="pl-8 h-10 text-sm border-purple-100 bg-purple-50/30 focus-visible:ring-0 focus-visible:border-purple-400 transition-all"
                    />
                  </div>
                </div>

                {/* Shiny Sign in button */}
                <div className="relative rounded-xl overflow-hidden"
                  style={{ boxShadow: "0 4px 20px -4px rgba(124,58,237,0.7), 0 0 30px rgba(124,58,237,0.2)" }}>
                  <button
                    type="submit" disabled={submitting}
                    className="btn-shimmer relative w-full h-11 flex items-center justify-center gap-2 rounded-xl font-semibold text-white text-sm disabled:opacity-70 cursor-pointer overflow-hidden"
                    style={{ background: "linear-gradient(135deg, #c026d3, #9333ea 40%, #7c3aed 70%, #6d28d9)" }}
                  >
                    {/* Inner shine overlay */}
                    <div className="absolute inset-0 opacity-20"
                      style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.3) 0%, transparent 60%)" }} />
                    {submitting ? <LoaderCircle className="size-4 animate-spin relative z-10" /> : <ArrowRight className="size-4 relative z-10" />}
                    <span className="relative z-10">{submitting ? "Signing in…" : "Sign in"}</span>
                  </button>
                </div>
              </form>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(168,85,247,0.3))" }} />
                <span className="text-[11px] text-gray-400">or</span>
                <div className="flex-1 h-px" style={{ background: "linear-gradient(90deg, rgba(168,85,247,0.3), transparent)" }} />
              </div>

              {/* Demo credentials */}
              <div className="rounded-2xl overflow-hidden"
                style={{ border: "1px solid rgba(168,85,247,0.15)", boxShadow: "0 2px 12px rgba(168,85,247,0.08)" }}>
                <button
                  type="button"
                  onClick={() => setShowDemo(v => !v)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 transition-colors cursor-pointer"
                  style={{ background: "linear-gradient(135deg, rgba(245,240,255,0.8), rgba(237,233,254,0.8))" }}
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-purple-500">
                    <Info className="size-3" /> Demo Credentials
                  </div>
                  <ChevronDown
                    className="size-3.5 text-purple-400 transition-transform duration-300"
                    style={{ transform: showDemo ? "rotate(180deg)" : "rotate(0deg)" }}
                  />
                </button>
                <div
                  className="overflow-hidden transition-all duration-300 ease-in-out"
                  style={{ maxHeight: showDemo ? "200px" : "0px", opacity: showDemo ? 1 : 0 }}
                >
                  <div className="px-3.5 pb-3 pt-2 space-y-1.5"
                    style={{ background: "linear-gradient(135deg, rgba(250,245,255,0.9), rgba(243,240,255,0.9))" }}>
                    {DEMO_USERS.map(({ role, email: e, pass }) => (
                      <button
                        key={role} type="button"
                        onClick={() => { setEmail(e); setPassword(pass); setShowDemo(false); }}
                        className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left transition-all cursor-pointer"
                        style={{ border: "1px solid rgba(168,85,247,0.15)", background: "rgba(255,255,255,0.8)" }}
                        onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 0 12px rgba(168,85,247,0.2)")}
                        onMouseLeave={e => (e.currentTarget.style.boxShadow = "none")}
                      >
                        <span className="text-xs text-gray-600">{e}</span>
                        <span className="rounded-lg px-2 py-0.5 text-[9px] font-bold tracking-wide"
                          style={{ background: role === "ADMIN" ? "linear-gradient(135deg, #ede9fe, #ddd6fe)" : "linear-gradient(135deg, #f5f0ff, #ede9fe)", color: "#7c3aed" }}>
                          {role}
                        </span>
                      </button>
                    ))}
                    <p className="flex items-center gap-1 text-[10px] text-purple-400 pt-0.5">
                      <span>💡</span> Click a row to auto-fill credentials
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <p className="text-center text-xs text-gray-500">
                Need help?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-purple-600 hover:underline underline-offset-4 inline-flex items-center gap-0.5"
                  style={{ textShadow: "0 0 8px rgba(168,85,247,0.3)" }}
                >
                  Create one <ArrowRight className="size-3" />
                </Link>
              </p>

              {/* Bottom shine line */}
              <div className="absolute bottom-0 left-[20%] right-[20%] h-px"
                style={{ background: "linear-gradient(90deg, transparent, rgba(168,85,247,0.3), transparent)" }} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
