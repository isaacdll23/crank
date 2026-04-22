import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router";
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowLeft, GripVertical, Play, Square, RefreshCw, Trash2, ExternalLink, Plus, X,
  ChevronDown, ChevronUp, Terminal, KeyRound, ArrowRight, AlertTriangle,
} from "lucide-react";
import {
  getHost, getEnvFiles, updateProjectStatus, removeProject, reorderProjects, addProject, getId,
  type Project, type Host, type EnvFile,
} from "../store";

function StatusBadge({ status }: { status: Project["status"] }) {
  const map: Record<string, string> = {
    running: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    stopped: "text-zinc-400 bg-zinc-400/10 border-zinc-700",
    error: "text-red-400 bg-red-400/10 border-red-400/20",
    deploying: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  };
  return <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${map[status]}`}>{status}</span>;
}

function VaultChip({ vault }: { vault: EnvFile }) {
  const envColor: Record<string, string> = {
    prod: "text-red-400 border-red-400/30 bg-red-400/10",
    dev: "text-sky-400 border-sky-400/30 bg-sky-400/10",
    staging: "text-amber-400 border-amber-400/30 bg-amber-400/10",
    custom: "text-purple-400 border-purple-400/30 bg-purple-400/10",
  };
  return (
    <Link to="/armory" className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium transition-opacity hover:opacity-80 ${envColor[vault.environment] ?? envColor.custom}`}>
      <KeyRound size={11} />
      {vault.name}
      <ArrowRight size={10} />
    </Link>
  );
}

function ProjectCard({
  project, vault, onStatusChange, onRemove,
}: {
  project: Project;
  vault: EnvFile | undefined;
  onStatusChange: (id: string, status: Project["status"]) => void;
  onRemove: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: project.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 };

  return (
    <div ref={setNodeRef} style={style} className={`bg-zinc-900 border rounded-lg overflow-hidden transition-colors ${isDragging ? "border-indigo-500/50 shadow-lg shadow-indigo-500/10" : "border-zinc-800"}`}>
      <div className="flex items-center gap-3 px-3 py-3">
        <button {...attributes} {...listeners} className="text-zinc-700 hover:text-zinc-400 cursor-grab active:cursor-grabbing touch-none">
          <GripVertical size={16} />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm text-zinc-100">{project.name}</span>
            <StatusBadge status={project.status} />
            {vault ? <VaultChip vault={vault} /> : (
              <Link to="/armory" className="flex items-center gap-1 text-xs text-zinc-600 hover:text-zinc-400 transition-colors">
                <AlertTriangle size={11} />no vault
              </Link>
            )}
          </div>
          <div className="flex items-center gap-3 mt-0.5">
            <span className="text-xs font-mono text-zinc-500 truncate">{project.domain}</span>
            <span className="text-xs font-mono text-zinc-600">{project.tag}</span>
          </div>
        </div>

        {project.status === "running" && (
          <div className="text-xs text-zinc-500 text-right shrink-0">
            <div>{project.cpu}% CPU</div>
            <div>{project.mem}MB</div>
          </div>
        )}

        <div className="flex items-center gap-1 shrink-0">
          <a href={`https://${project.domain}`} target="_blank" rel="noreferrer" className="p-1.5 text-zinc-500 hover:text-zinc-200 rounded hover:bg-zinc-800 transition-colors">
            <ExternalLink size={13} />
          </a>
          <button onClick={() => onStatusChange(project.id, project.status === "running" ? "stopped" : "running")} className={`p-1.5 rounded hover:bg-zinc-800 transition-colors ${project.status === "running" ? "text-zinc-500 hover:text-amber-400" : "text-zinc-500 hover:text-emerald-400"}`}>
            {project.status === "running" ? <Square size={13} /> : <Play size={13} />}
          </button>
          <button onClick={() => onStatusChange(project.id, "running")} className="p-1.5 text-zinc-500 hover:text-indigo-400 rounded hover:bg-zinc-800 transition-colors">
            <RefreshCw size={13} />
          </button>
          <button onClick={() => setExpanded(!expanded)} className="p-1.5 text-zinc-500 hover:text-zinc-200 rounded hover:bg-zinc-800 transition-colors">
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
          <button onClick={() => onRemove(project.id)} className="p-1.5 text-zinc-600 hover:text-red-400 rounded hover:bg-zinc-800 transition-colors">
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-zinc-800 px-4 py-4 space-y-4 bg-zinc-950/40">
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div><span className="text-zinc-500 block">Image</span><span className="font-mono text-zinc-300">{project.image}</span></div>
            <div><span className="text-zinc-500 block">Port</span><span className="font-mono text-zinc-300">{project.port}</span></div>
            <div><span className="text-zinc-500 block">Uptime</span><span className="text-zinc-300">{project.uptime ?? "-"}</span></div>
          </div>

          {/* Services */}
          {project.services.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-zinc-400">Services ({project.services.length})</span>
              {project.services.map((svc) => (
                <div key={svc.name} className="bg-zinc-900 border border-zinc-800 rounded px-3 py-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-zinc-300">{svc.name}</span>
                    <span className="font-mono text-zinc-600">{svc.image}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <span className="text-xs font-medium text-zinc-400">Environment</span>
            {vault ? (
              <div className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <KeyRound size={13} className="text-zinc-500" />
                  <div>
                    <p className="text-xs font-medium text-zinc-200">{vault.name}</p>
                    <p className="text-xs text-zinc-500 font-mono mt-0.5">{vault.vars.length} variables · ~/docker/{project.name}/.env</p>
                  </div>
                </div>
                <Link to="/armory" className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                  Manage <ArrowRight size={11} />
                </Link>
              </div>
            ) : (
              <div className="flex items-center justify-between bg-zinc-900 border border-dashed border-zinc-700 rounded-lg px-3 py-2.5">
                <div className="flex items-center gap-2 text-zinc-500">
                  <KeyRound size={13} />
                  <p className="text-xs">No Armory vault linked</p>
                </div>
                <Link to="/armory" className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                  Create vault <ArrowRight size={11} />
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 bg-zinc-800 hover:bg-zinc-700 px-2.5 py-1.5 rounded transition-colors">
              <Terminal size={12} />Logs
            </button>
            <button className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 bg-zinc-800 hover:bg-zinc-700 px-2.5 py-1.5 rounded transition-colors">
              <RefreshCw size={12} />Pull & Redeploy
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AddProjectModal({ onClose, onAdd }: { onClose: () => void; onAdd: (p: Project) => void }) {
  const [form, setForm] = useState({ name: "", image: "", domain: "", port: "3000", tag: "latest" });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    onAdd({
      id: getId(), name: form.name, image: form.image, domain: form.domain,
      port: parseInt(form.port), tag: form.tag, status: "stopped", envVars: [],
      createdAt: new Date().toISOString().slice(0, 10), uptime: "-", cpu: 0, mem: 0, services: [],
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Add Compose Project</h2>
            <p className="text-xs text-zinc-500 mt-0.5">Scaffolds ~/docker/{"<name>"}/</p>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300"><X size={16} /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          {[
            { label: "Project Name", key: "name", placeholder: "plantuml" },
            { label: "Image", key: "image", placeholder: "plantuml/plantuml-server" },
            { label: "Domain", key: "domain", placeholder: "uml.example.com" },
            { label: "Container Port", key: "port", placeholder: "3000" },
            { label: "Image Tag", key: "tag", placeholder: "latest" },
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
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="px-3 py-1.5 text-sm text-zinc-400 hover:text-zinc-200 rounded-md">Cancel</button>
            <button type="submit" className="px-4 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium rounded-md transition-colors">Add Project</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function HostDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [host, setHost] = useState<Host | undefined>();
  const [projects, setProjects] = useState<Project[]>([]);
  const [envFiles, setEnvFiles] = useState<EnvFile[]>([]);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    const h = getHost(id!);
    setHost(h);
    setProjects(h?.projects ?? []);
    setEnvFiles(getEnvFiles());
  }, [id]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = projects.findIndex((p) => p.id === active.id);
    const newIndex = projects.findIndex((p) => p.id === over.id);
    const reordered = arrayMove(projects, oldIndex, newIndex);
    setProjects(reordered);
    reorderProjects(id!, reordered);
  }

  function handleStatusChange(projectId: string, status: Project["status"]) {
    updateProjectStatus(id!, projectId, status);
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, status } : p)));
  }

  function handleRemove(projectId: string) {
    removeProject(id!, projectId);
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
  }

  function handleAdd(project: Project) {
    addProject(id!, project);
    setProjects((prev) => [...prev, project]);
    setShowAdd(false);
  }

  if (!host) return <div className="p-6"><p className="text-zinc-500 text-sm">Host not found.</p></div>;

  const running = projects.filter((p) => p.status === "running").length;
  const errored = projects.filter((p) => p.status === "error").length;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-5">
      {showAdd && <AddProjectModal onClose={() => setShowAdd(false)} onAdd={handleAdd} />}

      <div className="flex items-center gap-3">
        <button onClick={() => navigate("/hosts")} className="text-zinc-500 hover:text-zinc-200 transition-colors">
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-zinc-100">{host.name}</h1>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${host.status === "online" ? "bg-emerald-400/10 text-emerald-400" : "bg-red-400/10 text-red-400"}`}>
              {host.status}
            </span>
          </div>
          <p className="text-xs font-mono text-zinc-500 mt-0.5">{host.user}@{host.host} · {host.os}</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-3 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium rounded-md transition-colors">
          <Plus size={14} />Add Project
        </button>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "CPU", value: `${host.cpuUsage}%`, bar: host.cpuUsage },
          { label: "Memory", value: `${host.memUsage}%`, bar: host.memUsage },
          { label: "Disk", value: `${host.disk}%`, bar: host.disk },
          { label: "Projects", value: `${running}/${projects.length} up`, bar: null },
        ].map(({ label, value, bar }) => (
          <div key={label} className="bg-zinc-900 border border-zinc-800 rounded-lg p-3">
            <div className="text-xs text-zinc-500 mb-1">{label}</div>
            <div className="text-sm font-semibold text-zinc-100 mb-2">{value}</div>
            {bar !== null && (
              <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${(bar ?? 0) > 80 ? "bg-red-400" : (bar ?? 0) > 60 ? "bg-amber-400" : "bg-indigo-400"}`} style={{ width: `${bar}%` }} />
              </div>
            )}
          </div>
        ))}
      </div>

      {errored > 0 && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-sm text-red-400">
          {errored} project{errored > 1 ? "s" : ""} in error state — check logs
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium text-zinc-300">Compose Projects</h2>
          <span className="text-xs text-zinc-600">drag to reorder</span>
        </div>

        {projects.length === 0 ? (
          <div className="bg-zinc-900 border border-dashed border-zinc-700 rounded-lg p-8 text-center">
            <p className="text-zinc-500 text-sm mb-3">No projects on this host yet</p>
            <button onClick={() => setShowAdd(true)} className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 mx-auto">
              <Plus size={12} /> Add first project
            </button>
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={projects.map((p) => p.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2">
                {projects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    vault={envFiles.find((f) => f.linkedAppId === project.id)}
                    onStatusChange={handleStatusChange}
                    onRemove={handleRemove}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
}
