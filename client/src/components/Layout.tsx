import {
  BarChart3,
  Bot,
  FileArchive,
  Home,
  Library,
  LogOut,
  Search,
  Settings2,
  Upload
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { StatusBadge } from "./StatusBadge";

const nav = [
  { to: "/", label: "Dashboard", icon: Home },
  { to: "/upload", label: "Upload", icon: Upload },
  { to: "/library", label: "Library", icon: Library },
  { to: "/processing", label: "Processing", icon: Settings2 },
  { to: "/search", label: "Search", icon: Search },
  { to: "/assistant", label: "Assistant", icon: Bot },
  { to: "/evaluation", label: "Evaluation", icon: BarChart3 }
];

export function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-surface">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-border bg-white lg:block">
        <div className="flex h-full flex-col">
          <div className="flex h-20 items-center gap-3 border-b border-border px-6">
            <div className="rounded-lg bg-primary p-2 text-white">
              <FileArchive className="h-6 w-6" />
            </div>
            <div>
              <p className="text-base font-bold text-navy">Knowledge AI</p>
              <p className="text-xs text-slate-500">Enterprise RAG System</p>
            </div>
          </div>
          <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-5">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                    isActive ? "bg-primary text-white" : "text-slate-600 hover:bg-slate-100 hover:text-navy"
                  }`
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="border-t border-border p-4">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-navy">{user?.name}</p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
              {user?.role ? <StatusBadge value={user.role} /> : null}
            </div>
            <button className="btn-secondary w-full" onClick={logout}>
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-10 border-b border-border bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-bold text-navy">
              <FileArchive className="h-5 w-5 text-primary" />
              Knowledge AI
            </div>
            <button className="btn-secondary px-3" onClick={logout} aria-label="Logout">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${
                    isActive ? "bg-primary text-white" : "bg-slate-100 text-slate-600"
                  }`
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
