import { useEffect, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  analyzeStatement,
  deleteAnalysis,
  getAnalysis,
  listAnalyses,
} from "../services/api";
import { formatDate, formatMNT } from "../components/formatters";
import type { AIAnalysisResponse } from "../types";

const COLORS = [
  "#00C853",
  "#FF6B35",
  "#448AFF",
  "#7C4DFF",
  "#FFD600",
  "#E056A0",
  "#4ECDC4",
  "#F39C12",
  "#FF4444",
  "#A29BFE",
];

export function AIAnalysisPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [history, setHistory] = useState<AIAnalysisResponse[]>([]);
  const [active, setActive] = useState<AIAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const reloadHistory = async () => {
    const { data } = await listAnalyses();
    setHistory(data);
    if (!active && data[0]) {
      setActive(data[0]);
    }
  };

  useEffect(() => {
    void reloadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onFileSelected = async (file: File) => {
    setErr(null);
    setLoading(true);
    try {
      const { data } = await analyzeStatement(file);
      setActive(data);
      await reloadHistory();
    } catch (e) {
      setErr(
        (e as { response?: { data?: { error?: string } } }).response?.data?.error ??
          "Анализ хийж чадсангүй"
      );
    } finally {
      setLoading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const select = async (id: number) => {
    const { data } = await getAnalysis(id);
    setActive(data);
  };

  const remove = async (id: number) => {
    if (!confirm("Анализыг устгах уу?")) return;
    await deleteAnalysis(id);
    if (active?.id === id) setActive(null);
    await reloadHistory();
  };

  const incomeExpenseData = active
    ? [
        { name: "Орлого", value: active.total_income },
        { name: "Зарлага", value: active.total_expenses },
      ]
    : [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">AI анализ</h1>
          <p className="text-sm text-gray-400">
            Банкны хуулга (PDF / Excel / CSV) оруулмагц балансыг тооцоолж зарлага/орлого/ангилалаар нь зурахгүй задална.
          </p>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.xlsx,.xls,.csv"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onFileSelected(f);
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={loading}
          className="rounded-lg bg-accent text-bg font-semibold px-4 py-2 disabled:opacity-50"
        >
          {loading ? "Шинжилж байна..." : "+ Хуулга оруулах"}
        </button>
      </div>

      {err && (
        <div className="rounded-lg border border-danger bg-danger/10 px-4 py-3 text-sm text-danger">
          {err}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-2">
          <div className="bg-card border border-border rounded-2xl p-4">
            <h2 className="font-semibold mb-2">Өмнөх анализууд</h2>
            <div className="space-y-1 max-h-[60vh] overflow-auto">
              {history.length === 0 && (
                <div className="text-sm text-gray-400">Өмнөх анализ байхгүй.</div>
              )}
              {history.map((h) => (
                <div
                  key={h.id}
                  onClick={() => select(h.id)}
                  className={`p-2 rounded-lg cursor-pointer flex items-center justify-between text-sm ${
                    active?.id === h.id ? "bg-surface" : "hover:bg-surface/60"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium">{h.filename}</div>
                    <div className="text-xs text-gray-400">
                      {h.bank_name} · {formatDate(h.created_at)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void remove(h.id);
                    }}
                    className="text-gray-500 hover:text-danger ml-2"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Active analysis */}
        <div className="lg:col-span-3 space-y-4">
          {!active && !loading && (
            <div className="bg-card border border-border rounded-2xl p-10 text-center">
              <div className="text-4xl">📂</div>
              <p className="mt-2 text-gray-400">
                Хуулга оруулна уу. Python parser / AI анализаар балансыг тооцоолно.
              </p>
            </div>
          )}

          {loading && (
            <div className="bg-card border border-border rounded-2xl p-10 text-center text-gray-400">
              Файлыг шинжилж байна... 30 секунд хүртэл хугацаа орж болно.
            </div>
          )}

          {active && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Stat
                  title="Эцсийн үлдэгдэл"
                  value={formatMNT(active.closing_balance)}
                  accent="text-accent"
                />
                <Stat
                  title="Орлого"
                  value={formatMNT(active.total_income)}
                  accent="text-info"
                />
                <Stat
                  title="Зарлага"
                  value={formatMNT(active.total_expenses)}
                  accent="text-warning"
                />
                <Stat
                  title="Цэвэр өсөлт"
                  value={formatMNT(active.net_cashflow)}
                  accent={active.net_cashflow >= 0 ? "text-accent" : "text-danger"}
                />
              </div>

              <div className="bg-card border border-border rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-gray-400">Файл</div>
                    <div className="font-medium">{active.filename}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400">{active.bank_name}</div>
                    <div className="text-xs text-gray-500">
                      {active.period_start} — {active.period_end} · {active.transaction_count} гүйлгээ
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-card border border-border rounded-2xl p-5">
                  <h2 className="font-semibold mb-3">Орлого vs Зарлага</h2>
                  <div className="h-64">
                    <ResponsiveContainer>
                      <BarChart data={incomeExpenseData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2A2A3E" />
                        <XAxis dataKey="name" stroke="#9CA3AF" />
                        <YAxis stroke="#9CA3AF" tickFormatter={(v: number) => formatMNT(v)} />
                        <Tooltip
                          contentStyle={{ background: "#16213E", border: "1px solid #2A2A3E" }}
                          formatter={(v: number) => formatMNT(v)}
                        />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                          {incomeExpenseData.map((d, i) => (
                            <Cell key={d.name} fill={i === 0 ? "#00C853" : "#FF6B35"} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-card border border-border rounded-2xl p-5">
                  <h2 className="font-semibold mb-3">Зарлагын ангилал</h2>
                  {active.categories.length === 0 ? (
                    <div className="text-sm text-gray-400">Ангилал гарсангүй.</div>
                  ) : (
                    <div className="h-64">
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie
                            data={active.categories.slice(0, 8)}
                            dataKey="amount"
                            nameKey="category"
                            innerRadius={50}
                            outerRadius={90}
                            paddingAngle={2}
                          >
                            {active.categories.slice(0, 8).map((_, i) => (
                              <Cell key={i} fill={COLORS[i % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{ background: "#16213E", border: "1px solid #2A2A3E" }}
                            formatter={(v: number) => formatMNT(v)}
                          />
                          <Legend wrapperStyle={{ fontSize: 12 }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-card border border-border rounded-2xl p-5">
                <h2 className="font-semibold mb-3">AI зөвлөмж</h2>
                {active.ai_summary && (
                  <p className="text-sm text-gray-300 mb-3">{active.ai_summary}</p>
                )}
                <ul className="space-y-2 text-sm">
                  {active.recommendations.map((r, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-accent">•</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-card border border-border rounded-2xl p-5">
                <h2 className="font-semibold mb-3">Гүйлгээний жагсаалт</h2>
                <div className="overflow-auto max-h-80">
                  <table className="w-full text-sm">
                    <thead className="text-gray-400 text-left sticky top-0 bg-card">
                      <tr className="border-b border-border">
                        <th className="py-2">Огноо</th>
                        <th>Тайлбар</th>
                        <th>Ангилал</th>
                        <th className="text-right">Дүн</th>
                      </tr>
                    </thead>
                    <tbody>
                      {active.transactions.slice(0, 200).map((t, i) => (
                        <tr key={i} className="border-b border-border/40">
                          <td className="py-2 text-gray-400">{t.date}</td>
                          <td className="truncate max-w-[260px]">{t.description}</td>
                          <td className="text-gray-400">{t.category}</td>
                          <td
                            className={`text-right ${
                              t.type === "income" ? "text-accent" : "text-warning"
                            }`}
                          >
                            {t.type === "income" ? "+" : "-"}
                            {formatMNT(t.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {active.transactions.length > 200 && (
                    <div className="text-xs text-gray-500 mt-2">
                      Эхний 200 гүйлгээг харуулсан. Нийт {active.transaction_count}.
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ title, value, accent }: { title: string; value: string; accent: string }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-4">
      <div className="text-xs text-gray-400">{title}</div>
      <div className={`text-lg font-semibold mt-1 ${accent}`}>{value}</div>
    </div>
  );
}
