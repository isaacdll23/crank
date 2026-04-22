import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Server, Plus, X, ArrowRight, Box } from "lucide-react";
import { getHosts, addHost, getId, type Host } from "../store";

function UsageBar({ value, label }: { value: number; label: string }) {
  const color = value > 80 ? "bg-red-400" : value > 60 ? "bg-amber-400" : "bg-indigo-400";
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-zinc-500">
        <span>{label}</span><span>{value}%</span>
      </div>
      <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function OnboardModal({ onClose, onAdd }: { onClose: () => void; onAdd: (h: Host) => void }) {
  const [form, setForm] = useState({ name: "", host: "", user: "isaac" });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.host) return;
    onAdd({ id: getId(), name: form.name, host: form.host, user: form.user, status: "unknown", projects: [], os: "Debian 12", cpuUsage: 0, memUsage: 0, disk: 0 });
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <h2 className="text-sm font-semibold text-zinc-100">Onboard Host</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300"><X size={16} /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          {[
            { label: "Host Name", key: "name", placeholder: "home-server-3" },
            { label: "IP / Hostname", key: "host", placeholder: "192.168.1.12" },
            { label: "SSH User", key: "user", placeholder: "isaac" },
          ].map(({ label, key, placeholder }) => (
            <div key={key} className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">{label}</label>
              <input
                value={form[key as keyof typeof form]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                placeholder={placeholder}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          ))}
          <div className="bg-zinc-800/60 rounded-md p-3 text-xs text-zinc-500 space-y-1">
            <p className="text-zinc-400 font-medium">Requirements</p>
            <p>• Debian-based host with Docker installed</p>
            <p>• DTFM worker agent installed</p>
            <p>• Traefik running with <code className="font-mono">proxy</code> network</p>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="px-3 py-1.5 text-sm text-zinc-400 hover:text-zinc-200 rounded-md">Cancel</button>
            <button type="submit" className="px-4 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium rounded-md transition-colors">Add Host</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Hosts() {
  const [hosts, setHosts] = useState<Host[]>([]);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => { setHosts(getHosts()); }, []);

  function handleAdd(host: Host) {
    addHost(host);
    setHosts(getHosts());
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {showModal && <OnboardModal onClose={() => setShowModal(false)} onAdd={handleAdd} />}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">Hosts</h1>
          <p className="text-sm text-zinc-500 mt-0.5">{hosts.length} registered</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium rounded-md transition-colors"
        >
          <Plus size={14} />
          Onboard Host
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {hosts.map((host) => (
          <Link
            key={host.id}
            to={`/hosts/${host.id}`}
            className="block bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-xl p-5 transition-all group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-zinc-800 flex items-center justify-center">
                  <Server size={16} className="text-zinc-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-zinc-100 group-hover:text-white">{host.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${host.status === "online" ? "bg-emerald-400/10 text-emerald-400" : host.status === "offline" ? "bg-red-400/10 text-red-400" : "bg-zinc-600/20 text-zinc-500"}`}>
                      {host.status}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-zinc-500 mt-0.5">{host.user}@{host.host}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-zinc-500 bg-zinc-800 px-2.5 py-1 rounded-md">
                <Box size={12} />
                {host.projects.length} projects
                <ArrowRight size={12} className="ml-1 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <UsageBar value={host.cpuUsage ?? 0} label="CPU" />
              <UsageBar value={host.memUsage ?? 0} label="Memory" />
              <UsageBar value={host.disk ?? 0} label="Disk" />
            </div>

            {host.projects.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {host.projects.map((p) => (
                  <span key={p.id} className={`text-xs px-2 py-0.5 rounded-full font-mono ${p.status === "running" ? "bg-emerald-400/10 text-emerald-400" : p.status === "error" ? "bg-red-400/10 text-red-400" : "bg-zinc-700/50 text-zinc-500"}`}>
                    {p.name}
                  </span>
                ))}
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
