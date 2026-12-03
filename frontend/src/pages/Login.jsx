import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/useAuth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Enter your email and password to continue.");
      return;
    }

    try {
      setLoading(true);
      await login({ email: email.trim(), password });
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-950 px-4 py-10 text-zinc-100 sm:px-6">
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-rose-900/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 -right-32 h-96 w-96 rounded-full bg-rose-950/30 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 shadow-2xl shadow-black/40 lg:grid-cols-2">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-rose-950 via-zinc-900 to-zinc-950 p-10 lg:flex">
          <div className="pointer-events-none absolute -bottom-20 -right-24 h-80 w-80 rounded-full border border-rose-200/10" />
          <div className="pointer-events-none absolute -bottom-10 -right-14 h-60 w-60 rounded-full border border-rose-200/10" />
          <div className="relative flex items-center gap-3">
            <span className="rounded-xl border border-rose-200/15 bg-rose-200/10 p-2.5">
              <CalendarDays className="text-rose-200" size={23} />
            </span>
            <span className="text-xl font-bold tracking-tight text-white">SlotSync</span>
          </div>
          <div className="relative max-w-sm py-12">
            <p className="text-xs font-semibold tracking-[0.2em] text-rose-200/80">
              YOUR SPACE, YOUR SCHEDULE
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-white">
              Make time for what matters.
            </h1>
            <p className="mt-5 leading-7 text-zinc-300">
              Find a space, plan your next session, and keep every booking in one place.
            </p>
          </div>
          <p className="relative text-xs text-zinc-500">A calmer way to manage your workspace.</p>
        </section>

        <section className="p-6 sm:p-10 lg:p-12">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="rounded-xl bg-rose-950 p-2.5">
              <CalendarDays className="text-rose-300" size={22} />
            </span>
            <span className="text-xl font-bold tracking-tight text-white">SlotSync</span>
          </div>

          <div>
            <p className="text-sm font-medium text-rose-300">Welcome back</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
              Sign in to your account
            </h2>
            <p className="mt-3 text-sm leading-6 text-zinc-400">
              Enter your details below to continue to your workspace.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-900/80 bg-red-950/50 px-4 py-3 text-sm leading-5 text-red-200"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="login-email" className="mb-2 block text-sm font-medium text-zinc-200">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-rose-700 focus:ring-2 focus:ring-rose-900/50"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="mb-2 block text-sm font-medium text-zinc-200">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 pr-12 text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-rose-700 focus:ring-2 focus:ring-rose-900/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-rose-200"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-rose-800 py-3 font-semibold text-white shadow-lg shadow-rose-950/30 transition hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2 focus:ring-offset-zinc-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-zinc-400">
            Don&apos;t have an account?{" "}
            <Link to="/register" className="font-semibold text-rose-300 transition hover:text-rose-200">
              Create an account
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
