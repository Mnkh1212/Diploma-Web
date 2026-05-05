import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { getDashboard, getExpensesSummary } from "../services/api";
import { formatDate, formatMNT } from "../components/formatters";
import type { CategoryExpense, DashboardResponse } from "../types";

export function DashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [categories, setCategories] = useState<CategoryExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [dash, exp] = await Promise.all([
          getDashboard(),
          getExpensesSummary("month"),
        ]);
        if (cancelled) return;
        setData(dash.data);
        setCategories(exp.data.categories);
      } catch (e) {
        setErr((e as { message?: string }).message ?? "Алдаа гарлаа");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <div className="p-6 text-gray-400">Уншиж байна...</div>;
  if (err) return <div className="p-6 text-danger">{err}</div>;
  if (!data) return null;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Нүүр хуудас</h1>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card title="Нийт үлдэгдэл" value={formatMNT(data.balance)} accent="text-accent" />
        <Card title="Энэ сарын орлого" value={formatMNT(data.total_income)} accent="text-info" />
        <Card title="Энэ сарын зарлага" value={formatMNT(data.total_expenses)} accent="text-warning" />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Сүүлийн гүйлгээ</h2>
            <Link to="/transactions" className="text-sm text-accent">Бүгд</Link>
          </div>
          <div className="divide-y divide-border">
            {data.recent_transactions.length === 0 && (
              <div className="text-sm text-gray-400 py-3">Гүйлгээ байхгүй байна.</div>
            )}
            {data.recent_transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-medium">{tx.description || tx.category?.name || "—"}</div>
                  <div className="text-xs text-gray-400">
                    {tx.category?.name} · {formatDate(tx.date)}
                  </div>
                </div>
                <div className={tx.type === "income" ? "text-accent" : "text-warning"}>
                  {tx.type === "income" ? "+" : "-"}
                  {formatMNT(tx.amount)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-semibold mb-3">Зарлагын ангилал</h2>
          {categories.length === 0 ? (
            <div className="text-sm text-gray-400">Энэ сард зарлага байхгүй.</div>
          ) : (
            <>
              <div className="h-48">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={categories.slice(0, 6)}
                      dataKey="amount"
                      nameKey="category_name"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={2}
                    >
                      {categories.slice(0, 6).map((c) => (
                        <Cell key={c.category_id} fill={c.color || "#7C4DFF"} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "#16213E", border: "1px solid #2A2A3E" }}
                      formatter={(val: number) => formatMNT(val)}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-3 space-y-1 text-sm">
                {categories.slice(0, 6).map((c) => (
                  <li key={c.category_id} className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <span
                        className="inline-block w-2 h-2 rounded-full"
                        style={{ background: c.color || "#7C4DFF" }}
                      />
                      {c.category_name}
                    </span>
                    <span className="text-gray-300">{formatMNT(c.amount)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      <section className="bg-card border border-border rounded-2xl p-5">
        <h2 className="font-semibold mb-3">Данснууд</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {data.accounts.map((acc) => (
            <div
              key={acc.id}
              className="rounded-xl border border-border bg-surface px-4 py-3"
            >
              <div className="text-sm text-gray-400">{acc.type}</div>
              <div className="font-medium">{acc.name}</div>
              <div className="text-accent font-semibold mt-1">{formatMNT(acc.balance)}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Card({ title, value, accent }: { title: string; value: string; accent: string }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5">
      <div className="text-sm text-gray-400">{title}</div>
      <div className={`text-2xl font-semibold mt-1 ${accent}`}>{value}</div>
    </div>
  );
}
