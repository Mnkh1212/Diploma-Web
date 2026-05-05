import { useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { updateProfile } from "../services/api";

export function SettingsPage() {
  const { user, refresh, logout } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [currency, setCurrency] = useState(user?.currency ?? "MNT");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      await updateProfile({ name, phone, currency });
      await refresh();
      setMsg("Хадгалагдлаа.");
    } catch (e) {
      setMsg(
        (e as { response?: { data?: { error?: string } } }).response?.data?.error ?? "Алдаа гарлаа"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Тохиргоо</h1>

      <form onSubmit={save} className="bg-card border border-border rounded-2xl p-5 space-y-3">
        <h2 className="font-semibold">Профайл</h2>

        {msg && (
          <div className="text-sm text-accent">{msg}</div>
        )}

        <div>
          <label className="text-sm text-gray-400">Нэр</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-lg bg-surface border border-border px-3 py-2"
          />
        </div>

        <div>
          <label className="text-sm text-gray-400">Email</label>
          <input
            value={user?.email ?? ""}
            disabled
            className="mt-1 w-full rounded-lg bg-surface border border-border px-3 py-2 text-gray-500"
          />
        </div>

        <div>
          <label className="text-sm text-gray-400">Утас</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full rounded-lg bg-surface border border-border px-3 py-2"
          />
        </div>

        <div>
          <label className="text-sm text-gray-400">Валют</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="mt-1 w-full rounded-lg bg-surface border border-border px-3 py-2"
          >
            <option value="MNT">MNT (₮)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-accent text-bg font-semibold px-4 py-2 disabled:opacity-50"
        >
          {saving ? "Хадгалж байна..." : "Хадгалах"}
        </button>
      </form>

      <div className="bg-card border border-border rounded-2xl p-5">
        <h2 className="font-semibold">Аккаунт</h2>
        <p className="text-sm text-gray-400 mt-1">
          Гарахдаа {user?.email}-ээс гарна.
        </p>
        <button
          type="button"
          onClick={logout}
          className="mt-3 rounded-lg border border-border px-4 py-2 hover:bg-surface"
        >
          Гарах
        </button>
      </div>
    </div>
  );
}
