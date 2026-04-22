import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  Server,
  Activity,
  Box,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  Cpu,
  MemoryStick,
  ArrowRight,
  Rocket,
  RefreshCw,
} from "lucide-react";
import { getHosts, type Host as HostType, type Project } from "../store";

function StatusDot({ status }: { status: string }) {
  const map: Record<string, string> = {
    running: "bg-emerald-400",
    online: "bg-emerald-400",
    stopped: "bg-zinc-500",
    error: "bg-red-400 animate-pulse",
    deploying: "bg-amber-400 animate-pulse",
    offline: "bg-zinc-600",
    unknown: "bg-zinc-600",
  };
  return (
    <span className={`inline-block w-2 h-2 rounded-full ${map[status] ?? "bg-zinc-600"}`} />
  );
}

function AppStatusBadge({ status }: { status: Project["status"] }) {
  const map: Record<string, string> = {
    running: "text-emerald-400 bg-emerald-400/10",
    stopped: "text-zinc-400 bg-zinc-400/10",
    error: "text-red-400 bg-red-400/10",
    deploying: "text-amber-400 bg-amber-400/10",
  };
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${map[status]}`}>
      {status}
    </span>
  );
}

function MiniBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
    </div>
  );
}

export default function Dashboard() {
  const [servers, setServers] = useState<HostType[]>([]);

  useEffect(() => {
    setServers(getHosts());
  }, []);

  const allProjects = servers.flatMap((s) => s.projects);
  const running = allProjects.filter((a) => a.status === "running").length;
  const errored = allProjects.filter((a) => a.status === "error").length;
  const stopped = allProjects.filter((a) => a.status === "stopped").length;
  const onlineServers = servers.filter((s) => s.status === "online").length;

  const recentProjects = [...allProjects]
    .filter((a) => a.lastDeployed)
    .sort((a, b) => (b.lastDeployed ?? "").localeCompare(a.lastDeployed ?? ""))
    .slice(0, 5);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">Dashboard</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Home lab overview</p>
        </div>
        <Link
          to="/deploy"
          className="flex items-center gap-2 px-3 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium rounded-md transition-colors"
        >
          <Rocket size={14} />
          Deploy App
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Hosts", value: onlineServers + "/" + servers.length, icon: Server, color: "text-indigo-400" },
          { label: "Running", value: running, icon: CheckCircle2, color: "text-emerald-400" },
          { label: "Errors", value: errored, icon: XCircle, color: "text-red-400" },
          { label: "Stopped", value: stopped, icon: AlertCircle, color: "text-zinc-400" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-zinc-500">{label}</span>
              <Icon size={14} className={color} />
            </div>
            <span className="text-2xl font-semibold text-zinc-100">{value}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Servers overview */}
        <div className="col-span-2 bg-zinc-900 border border-zinc-800 rounded-lg">
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
            <h2 className="text-sm font-medium text-zinc-200">Servers</h2>
            <Link to="/hosts" className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-zinc-800">
            {servers.map((server) => (
              <Link
                key={server.id}
                to={`/hosts/${server.id}`}
                className="flex items-center gap-4 px-4 py-3 hover:bg-zinc-800/50 transition-colors group"
              >
                <div className="flex items-center gap-2 w-40 shrink-0">
                  <StatusDot status={server.status} />
                  <span className="text-sm font-medium text-zinc-200 group-hover:text-white truncate">
                    {server.name}
                  </span>
                </div>
                <span className="text-xs font-mono text-zinc-500 w-32 shrink-0">{server.host}</span>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>CPU {server.cpuUsage}%</span>
                    <span>MEM {server.memUsage}%</span>
                  </div>
                  <MiniBar
                    value={server.cpuUsage ?? 0}
                    color={
                      (server.cpuUsage ?? 0) > 80
                        ? "bg-red-400"
                        : (server.cpuUsage ?? 0) > 50
                        ? "bg-amber-400"
                        : "bg-indigo-400"
                    }
                  />
                </div>
                <div className="flex items-center gap-1 text-xs text-zinc-500 shrink-0">
                  <Box size={12} />
                  {server.projects.length} apps
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent deploys */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg">
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
            <h2 className="text-sm font-medium text-zinc-200">Recent Deploys</h2>
            <Activity size={13} className="text-zinc-500" />
          </div>
          <div className="divide-y divide-zinc-800">
            {recentProjects.map((app) => (
              <div key={app.id} className="px-4 py-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-200 font-medium">{app.name}</span>
                  <AppStatusBadge status={app.status} />
                </div>
                <div className="flex items-center gap-1 text-xs text-zinc-500">
                  <Clock size={11} />
                  {app.lastDeployed}
                </div>
                <div className="flex items-center gap-1 text-xs font-mono text-zinc-600">
                  <RefreshCw size={10} />
                  {app.tag}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* All apps table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg">
        <div className="px-4 py-3 border-b border-zinc-800">
          <h2 className="text-sm font-medium text-zinc-200">All Projects</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-zinc-500 border-b border-zinc-800">
              <th className="text-left px-4 py-2 font-medium">Project</th>
              <th className="text-left px-4 py-2 font-medium">Server</th>
              <th className="text-left px-4 py-2 font-medium">Domain</th>
              <th className="text-left px-4 py-2 font-medium">Tag</th>
              <th className="text-left px-4 py-2 font-medium">Status</th>
              <th className="text-left px-4 py-2 font-medium">Uptime</th>
              <th className="text-right px-4 py-2 font-medium">CPU / MEM</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {servers.flatMap((server) =>
              server.projects.map((app) => (
                <tr key={app.id} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="px-4 py-2.5 font-medium text-zinc-200">{app.name}</td>
                  <td className="px-4 py-2.5">
                    <Link
                      to={`/hosts/${server.id}`}
                      className="text-zinc-400 hover:text-indigo-300 text-xs"
                    >
                      {server.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs text-zinc-400">{app.domain}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-zinc-500">{app.tag}</td>
                  <td className="px-4 py-2.5">
                    <AppStatusBadge status={app.status} />
                  </td>
                  <td className="px-4 py-2.5 text-xs text-zinc-500">{app.uptime ?? "-"}</td>
                  <td className="px-4 py-2.5 text-right text-xs text-zinc-500">
                    {app.status === "running"
                      ? `${app.cpu}% / ${app.mem}MB`
                      : "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
