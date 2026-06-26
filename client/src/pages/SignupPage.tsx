import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { BadgeCheck, LockKeyhole, Mail, ShieldCheck, UserRound } from "lucide-react";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function SignupPage() {
  const { register, token } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to="/" replace />;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (!name || !email || !password || !confirmPassword) {
      setError("All fields are required");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password);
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
          <div className="rounded-lg bg-accent p-3">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xl font-bold">Enterprise Knowledge Assistant</p>
            <p className="text-sm text-slate-300">Employee knowledge access</p>
          </div>
        </div>
        <div className="max-w-2xl">
          <p className="text-4xl font-bold leading-tight">Create an employee account for secure document Q&A.</p>
          <p className="mt-5 text-base leading-7 text-slate-300">
            New accounts are created with employee access and can search documents, ask grounded questions, and review cited sources.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4 text-sm text-slate-300">
          <div className="rounded-lg border border-white/10 p-4">User role</div>
          <div className="rounded-lg border border-white/10 p-4">Secure session</div>
          <div className="rounded-lg border border-white/10 p-4">Private knowledge</div>
        </div>
      </section>

      <section className="flex items-center justify-center p-6">
        <form className="card w-full max-w-md p-6 sm:p-8" onSubmit={onSubmit}>
          <div className="mb-8">
            <div className="mb-4 inline-flex rounded-lg bg-accent/10 p-3 text-teal-700">
              <BadgeCheck className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-navy">Employee sign up</h1>
            <p className="mt-2 text-sm text-slate-500">Create a secure user account.</p>
          </div>

          {error ? <div className="mb-4 rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-red-700">{error}</div> : null}

          <label className="mb-4 block">
            <span className="mb-1.5 block text-sm font-semibold text-text">Name</span>
            <div className="relative">
              <UserRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input className="input pl-10" value={name} onChange={(event) => setName(event.target.value)} />
            </div>
          </label>

          <label className="mb-4 block">
            <span className="mb-1.5 block text-sm font-semibold text-text">Email</span>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input className="input pl-10" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
          </label>

          <label className="mb-4 block">
            <span className="mb-1.5 block text-sm font-semibold text-text">Password</span>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input className="input pl-10" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
            </div>
          </label>

          <label className="mb-6 block">
            <span className="mb-1.5 block text-sm font-semibold text-text">Confirm Password</span>
            <input
              className="input"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </label>

          <button className="btn-primary w-full" disabled={loading}>
            {loading ? "Creating account" : "Create Account"}
          </button>
          <p className="mt-5 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link className="font-semibold text-primary" to="/login">
              Sign in
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}
