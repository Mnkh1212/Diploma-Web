import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (error) {
      const msg = (error as { response?: { data?: { error?: string } } }).response?.data?.error ?? "Нэвтэрч чадсангүй";
      setErr(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm bg-card border border-border rounded-2xl p-8 space-y-4"
      >
        <div className="text-center">
          <div className="text-3xl">💰</div>
          <h1 className="text-2xl font-semibold mt-2">FinTrack</h1>
          <p className="text-gray-400 text-sm">Нэвтрэх</p>
        </div>

        {err && (
          <div className="rounded-lg border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">
            {err}
          </div>
        )}

        <div>
          <label className="text-sm text-gray-400">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg bg-surface border border-border px-3 py-2"
            placeholder="example@mail.mn"
          />
        </div>
        <div>
          <label className="text-sm text-gray-400">Нууц үг</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg bg-surface border border-border px-3 py-2"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-accent text-bg font-semibold py-2 disabled:opacity-50"
        >
          {submitting ? "Нэвтэрч байна..." : "Нэвтрэх"}
        </button>

        <div className="text-center text-sm text-gray-400">
          Шинэ хэрэглэгч үү? <Link className="text-accent" to="/register">Бүртгүүлэх</Link>
        </div>
      </form>
    </div>
  );
}
