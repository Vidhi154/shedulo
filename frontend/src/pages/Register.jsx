import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/useAuth";

const initialForm = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const passwordRequirements =
  "Use 8–128 characters with an uppercase letter, lowercase letter, number, and symbol.";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError("Complete all required fields to create your account.");
      return;
    }

    const passwordIsValid =
      form.password.length >= 8 &&
      form.password.length <= 128 &&
      /[a-z]/.test(form.password) &&
      /[A-Z]/.test(form.password) &&
      /\d/.test(form.password) &&
      /[^A-Za-z0-9]/.test(form.password);

    if (!passwordIsValid) {
      setError(passwordRequirements);
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Your passwords don’t match. Please check and try again.");
      return;
    }

    try {
      setLoading(true);
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: "name", label: "Full name", type: "text", autocomplete: "name", placeholder: "Your name" },
    { name: "email", label: "Email address", type: "email", autocomplete: "email", placeholder: "you@example.com" },
  ];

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
              GET STARTED
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-white">
              A better way to plan your space.
            </h1>
            <p className="mt-5 leading-7 text-zinc-300">
              Create your account to discover resources and keep your bookings organized.
            </p>
          </div>
          <p className="relative text-xs text-zinc-500">Your workspace, all in sync.</p>
        </section>

        <section className="p-6 sm:p-10 lg:p-12">
          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <span className="rounded-xl bg-rose-950 p-2.5">
              <CalendarDays className="text-rose-300" size={22} />
            </span>
            <span className="text-xl font-bold tracking-tight text-white">SlotSync</span>
          </div>

          <div>
            <p className="text-sm font-medium text-rose-300">Create your account</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
              Join SlotSync
            </h2>
            <p className="mt-3 text-sm leading-6 text-zinc-400">
              A few details and you’ll be ready to manage your bookings.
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

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {fields.map((field) => (
              <div key={field.name}>
                <label htmlFor={`register-${field.name}`} className="mb-2 block text-sm font-medium text-zinc-200">
                  {field.label}
                </label>
                <input
                  id={`register-${field.name}`}
                  name={field.name}
                  type={field.type}
                  autoComplete={field.autocomplete}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  required
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-rose-700 focus:ring-2 focus:ring-rose-900/50"
                />
              </div>
            ))}

            <div>
              <label htmlFor="register-password" className="mb-2 block text-sm font-medium text-zinc-200">
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Create a strong password"
                  minLength={8}
                  maxLength={128}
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
              {/* <p className="mt-2 text-xs leading-5 text-zinc-500">{passwordRequirements}</p> */}
            </div>

            <div>
              <label htmlFor="register-confirm-password" className="mb-2 block text-sm font-medium text-zinc-200">
                Confirm password
              </label>
              <div className="relative">
                <input
                  id="register-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Enter your password again"
                  required
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 pr-12 text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-rose-700 focus:ring-2 focus:ring-rose-900/50"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((visible) => !visible)}
                  aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-rose-200"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-rose-800 py-3 font-semibold text-white shadow-lg shadow-rose-950/30 transition hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2 focus:ring-offset-zinc-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-zinc-400">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-rose-300 transition hover:text-rose-200">
              Sign in
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
