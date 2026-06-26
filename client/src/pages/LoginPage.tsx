import { FormEvent, useState } from "react";
import { LockKeyhole, Mail, ShieldCheck, UserPlus } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login, token } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@enterprise.local");
  const [password, setPassword] = useState("Admin@12345");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to="/" replace />;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Email and password are required");
      return;
    }

    setLoading(true);
    try {
      await login(email, password, remember);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-[1fr_520px]">
      <section className="hidden bg-navy p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary p-3">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xl font-bold">Enterprise Knowledge Assistant</p>
            <p className="text-sm text-slate-300">Grounded AI for internal knowledge</p>
          </div>
        </div>
        <div className="max-w-2xl">
          <p className="text-4xl font-bold leading-tight">Ask questions against trusted company documents.</p>
          <p className="mt-5 text-base leading-7 text-slate-300">
            Secure document upload, automated processing, semantic retrieval, cited AI answers, monitoring, and evaluation in one enterprise workspace.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4 text-sm text-slate-300">
          <div className="rounded-lg border border-white/10 p-4">JWT sessions</div>
          <div className="rounded-lg border border-white/10 p-4">MySQL audit trail</div>
          <div className="rounded-lg border border-white/10 p-4">Grounded answers</div>
        </div>
      </section>
      <section className="flex items-center justify-center p-6">
        <form className="card w-full max-w-md p-6 sm:p-8" onSubmit={onSubmit}>
          <div className="mb-8">
            <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3 text-primary">
              <LockKeyhole className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-navy">Sign in</h1>
            <p className="mt-2 text-sm text-slate-500">Access the enterprise knowledge platform.</p>
          </div>

          {error ? <div className="mb-4 rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-red-700">{error}</div> : null}

          <label className="mb-4 block">
            <span className="mb-1.5 block text-sm font-semibold text-text">Email</span>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input className="input pl-10" value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
          </label>

          <label className="mb-4 block">
            <span className="mb-1.5 block text-sm font-semibold text-text">Password</span>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          <div className="mb-6 flex items-center justify-between gap-4 text-sm">
            <label className="inline-flex items-center gap-2 text-slate-600">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
                className="h-4 w-4 rounded border-border text-primary"
              />
              Remember me
            </label>
            <button type="button" className="font-semibold text-primary">
              Forgot password
            </button>
          </div>

          <Link className="btn-secondary mb-3 w-full" to="/signup">
            <UserPlus className="h-4 w-4" />
            Employee Signup
          </Link>

          <button className="btn-primary w-full" disabled={loading}>
            {loading ? "Signing in" : "Login"}
          </button>
          <p className="mt-5 text-center text-sm text-slate-500">
            New employee?{" "}
            <Link className="font-semibold text-primary" to="/signup">
              Create an account
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}
