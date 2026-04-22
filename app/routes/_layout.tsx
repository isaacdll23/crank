import { useState, useEffect } from "react";
import { NavLink, Link, Outlet, useNavigate, useLocation } from "react-router";
import {
  Server,
  LayoutDashboard,
  Rocket,
  Terminal,
  Settings,
  Plus,
  KeyRound,
  ChevronRight,
  ChevronDown,
  Network,
} from "lucide-react";
import { getHosts, type Host, type Project } from "../store";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/infrastructure", label: "Infrastructure", icon: Network },
  { to: "/hosts", label: "Hosts", icon: Server },
  { to: "/armory", label: "Armory", icon: KeyRound },
  { to: "/deploy", label: "Deploy", icon: Rocket },
];

const PROJECT_STATUS_DOT: Record<Project["status"], string> = {
  running: "bg-emerald-400",
  stopped: "bg-zinc-600",
  error: "bg-red-400 animate-pulse",
  deploying: "bg-amber-400 animate-pulse",
};

const HOST_STATUS_DOT: Record<Host["status"], string> = {
  online: "bg-emerald-400",
  offline: "bg-red-400",
  unknown: "bg-zinc-600",
};

function HostTree() {
  const [hosts, setHosts] = useState<Host[]>([]);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const location = useLocation();

  useEffect(() => { setHosts(getHosts()); }, [location.pathname]);

  function toggle(id: string) {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const activeHostId = location.pathname.startsWith("/hosts/")
    ? location.pathname.split("/")[2]
    : null;

  return (
    <div className="py-1">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600 px-3 mb-1.5">
        Hosts
      </p>
      {hosts.map((host) => {
        const isOpen = !collapsed[host.id];
        const isActive = activeHostId === host.id;

        return (
          <div key={host.id}>
            <div className={`flex items-center gap-1 px-1.5 py-1 rounded-md group transition-colors ${isActive ? "bg-zinc-800" : "hover:bg-zinc-800/60"}`}>
              <button onClick={() => toggle(host.id)} className="p-0.5 text-zinc-600 hover:text-zinc-400 shrink-0 transition-colors">
                {isOpen ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
              </button>
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${HOST_STATUS_DOT[host.status]}`} />
              <Link
                to={`/hosts/${host.id}`}
                className={`flex-1 text-xs truncate transition-colors ${isActive ? "text-zinc-100 font-medium" : "text-zinc-400 group-hover:text-zinc-200"}`}
              >
                {host.name}
              </Link>
              <span className="text-[10px] text-zinc-700 shrink-0 pr-1">{host.projects.length}</span>
            </div>

            {isOpen && (
              <div className="ml-4 border-l border-zinc-800 pl-2 mt-0.5 mb-1 space-y-0.5">
                {host.projects.length === 0 ? (
                  <p className="text-[10px] text-zinc-700 px-2 py-1">no projects</p>
                ) : (
                  host.projects.map((project) => (
                    <Link
                      key={project.id}
                      to={`/hosts/${host.id}`}
                      className="flex items-center gap-1.5 px-2 py-1 rounded transition-colors hover:bg-zinc-800/60 group"
                    >
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${PROJECT_STATUS_DOT[project.status]}`} />
                      <span className="text-[11px] text-zinc-500 group-hover:text-zinc-300 truncate transition-colors">{project.name}</span>
                      {project.status === "error" && (
                        <span className="text-[9px] text-red-400 ml-auto shrink-0">err</span>
                      )}
                    </Link>
                  ))
                )}
                <Link to={`/hosts/${host.id}`} className="flex items-center gap-1.5 px-2 py-1 rounded transition-colors hover:bg-zinc-800/60 group">
                  <Plus size={9} className="text-zinc-700 group-hover:text-zinc-500 transition-colors" />
                  <span className="text-[11px] text-zinc-700 group-hover:text-zinc-500 transition-colors">add project</span>
                </Link>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Layout() {
  const navigate = useNavigate();

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-950">
      <aside className="w-56 flex flex-col border-r border-zinc-800 bg-zinc-900 shrink-0">
        <div className="flex items-center gap-2.5 px-4 h-14 border-b border-zinc-800 shrink-0">
          <div className="w-7 h-7 rounded bg-indigo-500 flex items-center justify-center shrink-0">
            <Terminal size={14} className="text-white" />
          </div>
          <span className="font-semibold text-sm tracking-wide text-zinc-100">Homelab</span>
          <span className="ml-auto text-[10px] font-mono text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded">POC</span>
        </div>

        <div className="flex-1 overflow-y-auto">
          <nav className="px-2 py-3 space-y-0.5">
            {nav.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors ${
                    isActive ? "bg-indigo-500/15 text-indigo-300 font-medium" : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                  }`
                }
              >
                <Icon size={15} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="mx-3 border-t border-zinc-800" />

          <div className="px-2 py-2">
            <HostTree />
          </div>
        </div>

        <div className="px-2 pb-3 space-y-0.5 border-t border-zinc-800 pt-3 shrink-0">
          <button
            onClick={() => navigate("/deploy")}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
          >
            <Plus size={15} />
            New Deploy
          </button>
          <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors">
            <Settings size={15} />
            Settings
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
