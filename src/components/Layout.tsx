import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/", label: "Нүүр", icon: "🏠" },
  { to: "/transactions", label: "Гүйлгээ", icon: "💸" },
  { to: "/ai-chat", label: "AI чат", icon: "🤖" },
  { to: "/ai-analysis", label: "AI анализ", icon: "📊" },
  { to: "/settings", label: "Тохиргоо", icon: "⚙️" },
];

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-bg text-white">
      <aside className="hidden md:flex w-60 flex-col border-r border-border bg-card">
        <div className="flex items-center gap-2 px-6 py-5 border-b border-border">
          <span className="text-2xl">💰</span>
          <span className="text-lg font-semibold">FinTrack</span>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive
                    ? "bg-accent/15 text-accent"
                    : "text-gray-300 hover:bg-surface hover:text-white"
                }`
              }
            >
              <span>{it.icon}</span>
              <span>{it.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-border p-4">
          <div className="text-sm text-gray-400">Нэвтэрсэн</div>
          <div className="font-medium truncate">{user?.name ?? "—"}</div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="mt-3 w-full text-sm rounded-lg border border-border py-2 hover:bg-surface"
          >
            Гарах
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col">
        <header className="md:hidden flex items-center justify-between px-4 py-3 border-b border-border bg-card">
          <span className="font-semibold">💰 FinTrack</span>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="text-sm text-gray-300"
          >
            Гарах
          </button>
        </header>
        <div className="flex-1 overflow-auto">
          <Outlet />
        </div>
        <nav className="md:hidden grid grid-cols-5 border-t border-border bg-card">
          {navItems.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.to === "/"}
              className={({ isActive }) =>
                `flex flex-col items-center py-2 text-xs ${
                  isActive ? "text-accent" : "text-gray-400"
                }`
              }
            >
              <span>{it.icon}</span>
              <span>{it.label}</span>
            </NavLink>
          ))}
        </nav>
      </main>
    </div>
  );
}
