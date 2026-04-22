import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  ChevronRight,
  ChevronDown,
  Server,
  Box,
  Layers,
  Container,
  ExternalLink,
  AlertTriangle,
  RefreshCw,
  ChevronsDownUp,
  ChevronsUpDown,
} from "lucide-react";
import { getHosts, type Host, type Project, type Service, type Container as ContainerType } from "../store";

// ── Status helpers ─────────────────────────────────────────────────────────────

type AnyStatus = string;

function StatusDot({ status, pulse = false }: { status: AnyStatus; pulse?: boolean }) {
  const color: Record<string, string> = {
    online: "bg-emerald-400",
    running: "bg-emerald-400",
    stopped: "bg-zinc-600",
    offline: "bg-red-400",
    error: "bg-red-400",
    restarting: "bg-amber-400",
    deploying: "bg-amber-400",
    unknown: "bg-zinc-600",
  };
  const isPulsing = ["error", "restarting", "deploying"].includes(status);
  return (
    <span className={`inline-block w-2 h-2 rounded-full shrink-0 ${color[status] ?? "bg-zinc-600"} ${isPulsing ? "animate-pulse" : ""}`} />
  );
}

function StatusBadge({ status }: { status: AnyStatus }) {
  const map: Record<string, string> = {
    running: "text-emerald-400 bg-emerald-400/10",
    online: "text-emerald-400 bg-emerald-400/10",
    stopped: "text-zinc-500 bg-zinc-700/40",
    error: "text-red-400 bg-red-400/10",
    restarting: "text-amber-400 bg-amber-400/10",
    deploying: "text-amber-400 bg-amber-400/10",
    offline: "text-red-400 bg-red-400/10",
    unknown: "text-zinc-500 bg-zinc-700/40",
  };
  return (
    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${map[status] ?? "text-zinc-500 bg-zinc-700/40"}`}>
      {status}
    </span>
  );
}

// ── Expand state helpers ───────────────────────────────────────────────────────

type ExpandMap = Record<string, boolean>;

function allKeys(hosts: Host[]): string[] {
  const keys: string[] = [];
  for (const h of hosts) {
    keys.push(h.id);
    for (const p of h.projects) {
      keys.push(`${h.id}:${p.id}`);
      for (const s of p.services) {
        keys.push(`${h.id}:${p.id}:${s.name}`);
      }
    }
  }
  return keys;
}

// ── Container row ──────────────────────────────────────────────────────────────

function ContainerRow({ container }: { container: ContainerType }) {
  return (
    <div className="flex items-center gap-3 py-1.5 pl-4 pr-3 hover:bg-zinc-800/30 rounded transition-colors group">
      {/* tree line */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="w-px h-3 bg-zinc-800" />
        <div className="w-3 h-px bg-zinc-800" />
      </div>

      <Container size={12} className="text-zinc-600 shrink-0" />
      <StatusDot status={container.status} />

      <span className="text-xs font-mono text-zinc-300 flex-1 truncate">{container.name}</span>

      <div className="flex items-center gap-3 text-[11px] text-zinc-600 shrink-0">
        {container.status === "running" && (
          <>
            <span>{container.cpu}% CPU</span>
            <span>{container.mem} MB</span>
            <span className="text-zinc-700">{container.uptime}</span>
          </>
        )}
        <StatusBadge status={container.status} />
      </div>
    </div>
  );
}

// ── Service row ────────────────────────────────────────────────────────────────

function ServiceRow({
  service, hostId, projectId, expandKey, expanded, onToggle,
}: {
  service: Service;
  hostId: string;
  projectId: string;
  expandKey: string;
  expanded: boolean;
  onToggle: (key: string) => void;
}) {
  const allRunning = service.containers.every((c) => c.status === "running");
  const hasError = service.containers.some((c) => c.status === "error");
  const derivedStatus = hasError ? "error" : allRunning ? "running" : "stopped";

  return (
    <div>
      <div
        className="flex items-center gap-2 py-1.5 pl-2 pr-3 hover:bg-zinc-800/30 rounded transition-colors cursor-pointer group"
        onClick={() => onToggle(expandKey)}
      >
        {/* tree line */}
        <div className="flex items-center gap-1 shrink-0">
          <div className="w-px h-3 bg-zinc-800" />
          <div className="w-2 h-px bg-zinc-800" />
        </div>

        <button className="text-zinc-600 hover:text-zinc-400 shrink-0">
          {expanded ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
        </button>

        <Layers size={12} className="text-zinc-500 shrink-0" />
        <StatusDot status={derivedStatus} />

        <span className="text-xs font-medium text-zinc-400 flex-1">{service.name}</span>

        <div className="flex items-center gap-2 text-[11px] text-zinc-600 shrink-0">
          <span className="font-mono truncate max-w-48">{service.image}</span>
          <span>{service.containers.length} container{service.containers.length !== 1 ? "s" : ""}</span>
          <StatusBadge status={derivedStatus} />
        </div>
      </div>

      {expanded && (
        <div className="ml-6">
          {service.containers.map((c) => (
            <ContainerRow key={c.id} container={c} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Project row ────────────────────────────────────────────────────────────────

function ProjectRow({
  project, hostId, expandKey, expanded, expandMap, onToggle,
}: {
  project: Project;
  hostId: string;
  expandKey: string;
  expanded: boolean;
  expandMap: ExpandMap;
  onToggle: (key: string) => void;
}) {
  return (
    <div>
      <div
        className="flex items-center gap-2 py-2 pl-1 pr-3 hover:bg-zinc-800/40 rounded-md transition-colors cursor-pointer group"
        onClick={() => onToggle(expandKey)}
      >
        <button className="text-zinc-600 hover:text-zinc-400 shrink-0 p-0.5">
          {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        </button>

        <Box size={13} className="text-zinc-400 shrink-0" />
        <StatusDot status={project.status} />

        <span className="text-sm font-medium text-zinc-200 flex-1">{project.name}</span>

        <div className="flex items-center gap-3 text-xs text-zinc-500 shrink-0">
          <span className="font-mono text-zinc-600 hidden xl:block truncate max-w-48">{project.domain}</span>
          <span className="text-zinc-600 font-mono">{project.tag}</span>
          {project.status === "running" && (
            <span className="text-zinc-600">{project.cpu}% · {project.mem}MB</span>
          )}
          <span className="text-zinc-600">{project.services.length} service{project.services.length !== 1 ? "s" : ""}</span>
          <StatusBadge status={project.status} />
          <a
            href={`https://${project.domain}`}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-zinc-600 hover:text-zinc-300 transition-colors"
          >
            <ExternalLink size={12} />
          </a>
          <Link
            to={`/hosts/${hostId}`}
            onClick={(e) => e.stopPropagation()}
            className="text-zinc-700 hover:text-indigo-400 transition-colors opacity-0 group-hover:opacity-100"
          >
            <RefreshCw size={12} />
          </Link>
        </div>
      </div>

      {expanded && (
        <div className="ml-5 border-l border-zinc-800/80 pl-1 space-y-0.5">
          {project.services.length === 0 ? (
            <p className="text-xs text-zinc-600 px-4 py-1.5">no services defined</p>
          ) : (
            project.services.map((svc) => {
              const svcKey = `${expandKey}:${svc.name}`;
              return (
                <ServiceRow
                  key={svc.name}
                  service={svc}
                  hostId={hostId}
                  projectId={project.id}
                  expandKey={svcKey}
                  expanded={!!expandMap[svcKey]}
                  onToggle={onToggle}
                />
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

// ── Host row ───────────────────────────────────────────────────────────────────

function HostRow({
  host, expandKey, expanded, expandMap, onToggle,
}: {
  host: Host;
  expandKey: string;
  expanded: boolean;
  expandMap: ExpandMap;
  onToggle: (key: string) => void;
}) {
  const totalContainers = host.projects.flatMap((p) => p.services.flatMap((s) => s.containers)).length;
  const runningContainers = host.projects
    .flatMap((p) => p.services.flatMap((s) => s.containers))
    .filter((c) => c.status === "running").length;
  const hasError = host.projects.some((p) => p.status === "error");

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
      {/* Host header */}
      <div
        className="flex items-center gap-3 px-4 py-3.5 cursor-pointer hover:bg-zinc-800/40 transition-colors group"
        onClick={() => onToggle(expandKey)}
      >
        <button className="text-zinc-500 hover:text-zinc-300 shrink-0">
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>

        <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">
          <Server size={14} className="text-zinc-400" />
        </div>

        <StatusDot status={host.status} />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-zinc-100">{host.name}</span>
            {hasError && <AlertTriangle size={12} className="text-red-400" />}
          </div>
          <span className="text-xs font-mono text-zinc-500">{host.user}@{host.host}</span>
        </div>

        <div className="flex items-center gap-4 text-xs text-zinc-500 shrink-0">
          <div className="hidden md:flex items-center gap-3">
            <span>CPU {host.cpuUsage}%</span>
            <span>MEM {host.memUsage}%</span>
            <span>DISK {host.disk}%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Box size={12} className="text-zinc-600" />
            <span>{host.projects.length} project{host.projects.length !== 1 ? "s" : ""}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Container size={12} className="text-zinc-600" />
            <span>{runningContainers}/{totalContainers} containers</span>
          </div>
          <StatusBadge status={host.status} />
          <Link
            to={`/hosts/${host.id}`}
            onClick={(e) => e.stopPropagation()}
            className="text-zinc-600 hover:text-indigo-400 transition-colors opacity-0 group-hover:opacity-100 text-[11px]"
          >
            manage →
          </Link>
        </div>
      </div>

      {/* Projects */}
      {expanded && (
        <div className="border-t border-zinc-800 px-4 py-3 space-y-1">
          {host.projects.length === 0 ? (
            <p className="text-xs text-zinc-600 py-2">No compose projects on this host.</p>
          ) : (
            host.projects.map((project) => {
              const projKey = `${expandKey}:${project.id}`;
              return (
                <ProjectRow
                  key={project.id}
                  project={project}
                  hostId={host.id}
                  expandKey={projKey}
                  expanded={!!expandMap[projKey]}
                  expandMap={expandMap}
                  onToggle={onToggle}
                />
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

// ── Legend ─────────────────────────────────────────────────────────────────────

function Legend() {
  const levels = [
    { icon: Server, label: "Host", color: "text-zinc-400", desc: "Physical or virtual machine" },
    { icon: Box, label: "Compose Project", color: "text-zinc-400", desc: "~/docker/<name>/ directory" },
    { icon: Layers, label: "Service", color: "text-zinc-500", desc: "Service in docker-compose.yml" },
    { icon: Container, label: "Container", color: "text-zinc-600", desc: "Running container instance" },
  ];
  return (
    <div className="flex items-center gap-5 flex-wrap">
      {levels.map(({ icon: Icon, label, color, desc }, i) => (
        <div key={label} className="flex items-center gap-1.5 text-xs text-zinc-500">
          {i > 0 && <ChevronRight size={11} className="text-zinc-700" />}
          <Icon size={12} className={color} />
          <span className="font-medium text-zinc-400">{label}</span>
          <span className="text-zinc-600 hidden lg:block">— {desc}</span>
        </div>
      ))}
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────

export default function Infrastructure() {
  const [hosts, setHosts] = useState<Host[]>([]);
  const [expandMap, setExpandMap] = useState<ExpandMap>({});

  useEffect(() => {
    const h = getHosts();
    setHosts(h);
    // default: expand all hosts, collapse projects/services
    const defaults: ExpandMap = {};
    for (const host of h) {
      defaults[host.id] = true;
    }
    setExpandMap(defaults);
  }, []);

  function toggle(key: string) {
    setExpandMap((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function expandAll() {
    const all: ExpandMap = {};
    for (const k of allKeys(hosts)) all[k] = true;
    setExpandMap(all);
  }

  function collapseAll() {
    setExpandMap({});
  }

  const totalProjects = hosts.reduce((n, h) => n + h.projects.length, 0);
  const totalContainers = hosts.flatMap((h) => h.projects.flatMap((p) => p.services.flatMap((s) => s.containers))).length;
  const runningContainers = hosts
    .flatMap((h) => h.projects.flatMap((p) => p.services.flatMap((s) => s.containers)))
    .filter((c) => c.status === "running").length;
  const errorProjects = hosts.flatMap((h) => h.projects).filter((p) => p.status === "error").length;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">Infrastructure</h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            {hosts.length} host{hosts.length !== 1 ? "s" : ""} · {totalProjects} projects · {runningContainers}/{totalContainers} containers running
            {errorProjects > 0 && <span className="text-red-400 ml-2">· {errorProjects} error{errorProjects !== 1 ? "s" : ""}</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={expandAll}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 bg-zinc-800 hover:bg-zinc-700 rounded-md transition-colors"
          >
            <ChevronsUpDown size={12} />
            Expand all
          </button>
          <button
            onClick={collapseAll}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 bg-zinc-800 hover:bg-zinc-700 rounded-md transition-colors"
          >
            <ChevronsDownUp size={12} />
            Collapse all
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3">
        <Legend />
      </div>

      {/* Tree */}
      <div className="space-y-3">
        {hosts.map((host) => (
          <HostRow
            key={host.id}
            host={host}
            expandKey={host.id}
            expanded={!!expandMap[host.id]}
            expandMap={expandMap}
            onToggle={toggle}
          />
        ))}
      </div>
    </div>
  );
}
