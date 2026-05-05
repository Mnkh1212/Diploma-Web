import { useEffect, useMemo, useState } from "react";
import {
  createTransaction,
  deleteTransaction,
  getAccounts,
  getCategories,
  getTransactions,
} from "../services/api";
import { formatDate, formatMNT } from "../components/formatters";
import type { Account, Category, Transaction } from "../types";

type TabKey = "all" | "income" | "expense";

export function TransactionsPage() {
  const [tab, setTab] = useState<TabKey>("all");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const limit = 20;

  const load = async (currentTab: TabKey, currentPage: number) => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page: currentPage, limit };
      if (currentTab !== "all") params.type = currentTab;
      const { data } = await getTransactions(params);
      setItems(data.data);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(tab, page);
  }, [tab, page]);

  const remove = async (id: number) => {
    if (!confirm("Энэ гүйлгээг устгах уу?")) return;
    await deleteTransaction(id);
    void load(tab, page);
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Гүйлгээ</h1>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="rounded-lg bg-accent text-bg font-semibold px-4 py-2"
        >
          + Шинэ гүйлгээ
        </button>
      </div>

      <div className="flex gap-2 text-sm">
        {(["all", "income", "expense"] as TabKey[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setTab(t);
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg border ${
              tab === t ? "border-accent text-accent" : "border-border text-gray-400"
            }`}
          >
            {t === "all" ? "Бүгд" : t === "income" ? "Орлого" : "Зарлага"}
          </button>
        ))}
      </div>

      <div className="bg-card border border-border rounded-2xl divide-y divide-border">
        {loading && <div className="p-4 text-gray-400">Уншиж байна...</div>}
        {!loading && items.length === 0 && (
          <div className="p-4 text-gray-400 text-sm">Гүйлгээ алга.</div>
        )}
        {items.map((tx) => (
          <div key={tx.id} className="flex items-center justify-between p-4">
            <div>
              <div className="font-medium">
                {tx.description || tx.category?.name || "—"}
              </div>
              <div className="text-xs text-gray-400">
                {tx.category?.name} · {tx.account?.name} · {formatDate(tx.date)}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className={tx.type === "income" ? "text-accent" : "text-warning"}>
                {tx.type === "income" ? "+" : "-"}
                {formatMNT(tx.amount)}
              </div>
              <button
                type="button"
                className="text-xs text-gray-400 hover:text-danger"
                onClick={() => remove(tx.id)}
              >
                Устгах
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-sm text-gray-400">
        <span>Нийт: {total}</span>
        <div className="flex gap-2">
          <button
            type="button"
            className="px-3 py-1 rounded border border-border disabled:opacity-40"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ←
          </button>
          <span>
            {page} / {totalPages}
          </span>
          <button
            type="button"
            className="px-3 py-1 rounded border border-border disabled:opacity-40"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            →
          </button>
        </div>
      </div>

      {showAdd && (
        <AddTransactionModal
          onClose={() => setShowAdd(false)}
          onCreated={() => {
            setShowAdd(false);
            void load(tab, 1);
            setPage(1);
          }}
        />
      )}
    </div>
  );
}

function AddTransactionModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [accountId, setAccountId] = useState<number | null>(null);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [accs, cats] = await Promise.all([getAccounts(), getCategories(type)]);
      setAccounts(accs.data);
      setCategories(cats.data);
      if (accs.data[0]) setAccountId(accs.data[0].id);
      if (cats.data[0]) setCategoryId(cats.data[0].id);
    })();
  }, [type]);

  const filteredCats = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  const submit = async () => {
    if (!accountId || !categoryId || !amount) {
      setErr("Бүх талбарыг бөглөнө үү");
      return;
    }
    setErr(null);
    setSubmitting(true);
    try {
      await createTransaction({
        account_id: accountId,
        category_id: categoryId,
        amount: Number(amount),
        type,
        description,
        date,
      });
      onCreated();
    } catch (e) {
      setErr((e as { response?: { data?: { error?: string } } }).response?.data?.error ?? "Алдаа гарлаа");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-lg">Шинэ гүйлгээ</h2>
          <button type="button" className="text-gray-400" onClick={onClose}>
            ✕
          </button>
        </div>

        {err && (
          <div className="rounded-lg border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">
            {err}
          </div>
        )}

        <div className="flex gap-2">
          {(["expense", "income"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`flex-1 py-2 rounded-lg border ${
                type === t ? "border-accent text-accent" : "border-border text-gray-400"
              }`}
            >
              {t === "expense" ? "Зарлага" : "Орлого"}
            </button>
          ))}
        </div>

        <div>
          <label className="text-sm text-gray-400">Дүн (₮)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="mt-1 w-full rounded-lg bg-surface border border-border px-3 py-2"
          />
        </div>

        <div>
          <label className="text-sm text-gray-400">Тайлбар</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-lg bg-surface border border-border px-3 py-2"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-gray-400">Данс</label>
            <select
              value={accountId ?? ""}
              onChange={(e) => setAccountId(Number(e.target.value))}
              className="mt-1 w-full rounded-lg bg-surface border border-border px-3 py-2"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-400">Ангилал</label>
            <select
              value={categoryId ?? ""}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              className="mt-1 w-full rounded-lg bg-surface border border-border px-3 py-2"
            >
              {filteredCats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-400">Огноо</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-lg bg-surface border border-border px-3 py-2"
          />
        </div>

        <button
          type="button"
          onClick={submit}
          disabled={submitting}
          className="w-full rounded-lg bg-accent text-bg font-semibold py-2 disabled:opacity-50"
        >
          {submitting ? "Хадгалж байна..." : "Хадгалах"}
        </button>
      </div>
    </div>
  );
}
