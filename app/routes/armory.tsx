import { useState, useEffect, useRef } from "react";
import { Link } from "react-router";
import {
  Key,
  Plus,
  Trash2,
  Copy,
  Check,
  Link2,
  LinkIcon,
  X,
  Eye,
  EyeOff,
  Clock,
  CheckCircle2,
  Box,
  Server,
  ArrowRight,
} from "lucide-react";
import {
  getEnvFiles,
  saveEnvFile,
  deleteEnvFile,
  generateLink,
  revokeLink,
  getId,
  getHosts,
  type EnvFile,
  type EnvVar,
  type SingleUseLink,
  type EnvFileEnv,
  type Host as HostType,
  type Project,
} from "../store";

const ENV_COLORS: Record<EnvFileEnv, string> = {
  prod: "text-red-400 bg-red-400/10 border-red-400/20",
  dev: "text-sky-400 bg-sky-400/10 border-sky-400/20",
  staging: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  custom: "text-purple-400 bg-purple-400/10 border-purple-400/20",
};

function EnvBadge({ env }: { env: EnvFileEnv }) {
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${ENV_COLORS[env]}`}>
      {env}
    </span>
  );
}

function CopyButton({ text, size = 13 }: { text: string; size?: number }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <button
      onClick={copy}
      className="text-zinc-500 hover:text-zinc-200 transition-colors p-1 rounded hover:bg-zinc-700"
    >
      {copied ? <Check size={size} className="text-emerald-400" /> : <Copy size={size} />}
    </button>
  );
}

function NewVaultModal({ onClose, onSave }: { onClose: () => void; onSave: (f: EnvFile) => void }) {
  const [servers, setServers] = useState<HostType[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string>("__manual");
  const [form, setForm] = useState({ name: "", appName: "", environment: "prod" as EnvFileEnv });

  useEffect(() => { setServers(getHosts()); }, []);

  const allProjects = servers.flatMap((s) => s.projects.map((a) => ({ ...a, serverName: s.name, serverId: s.id })));

  function handleAppSelect(appId: string) {
    setSelectedAppId(appId);
    if (appId === "__manual") return;
    const app = allProjects.find((a) => a.id === appId);
    if (app) setForm((f) => ({ ...f, appName: app.name }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.appName) return;
    const linkedApp = selectedAppId !== "__manual" ? selectedAppId : undefined;
    const now = new Date().toISOString().slice(0, 10);
    onSave({
      id: getId(),
      name: form.name || `${form.appName} · ${form.environment}`,
      appName: form.appName,
      environment: form.environment,
      linkedAppId: linkedApp,
      vars: [],
      links: [],
      createdAt: now,
      updatedAt: now,
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <h2 className="text-sm font-semibold text-zinc-100">New Env Vault</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300"><X size={15} /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Link to App</label>
            <select
              value={selectedAppId}
              onChange={(e) => handleAppSelect(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            >
              <option value="__manual">— manual entry —</option>
              {servers.map((s) => (
                <optgroup key={s.id} label={s.name}>
                  {s.projects.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">App Name</label>
            <input
              value={form.appName}
              onChange={(e) => setForm({ ...form, appName: e.target.value })}
              placeholder="myapp"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Environment</label>
            <select
              value={form.environment}
              onChange={(e) => setForm({ ...form, environment: e.target.value as EnvFileEnv })}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            >
              <option value="prod">prod</option>
              <option value="dev">dev</option>
              <option value="staging">staging</option>
              <option value="custom">custom</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Label (optional)</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={`${form.appName || "myapp"} · ${form.environment}`}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="px-3 py-1.5 text-sm text-zinc-400 hover:text-zinc-200 rounded-md">Cancel</button>
            <button type="submit" className="px-4 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium rounded-md transition-colors">
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function GenerateLinkModal({
  fileId,
  onClose,
  onGenerated,
}: {
  fileId: string;
  onClose: () => void;
  onGenerated: (link: SingleUseLink) => void;
}) {
  const [label, setLabel] = useState("");
  const [ttl, setTtl] = useState<string>("24");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const link = generateLink(fileId, label || "manual", ttl === "0" ? null : parseInt(ttl));
    onGenerated(link);
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <h2 className="text-sm font-semibold text-zinc-100">Generate Curl Link</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300"><X size={15} /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Label</label>
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="deploy home-server-2"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Expires after</label>
            <select
              value={ttl}
              onChange={(e) => setTtl(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            >
              <option value="1">1 hour</option>
              <option value="6">6 hours</option>
              <option value="24">24 hours</option>
              <option value="72">3 days</option>
              <option value="0">Never</option>
            </select>
          </div>
          <p className="text-xs text-zinc-500">
            Link is consumed on first request. After use it returns 410 Gone.
          </p>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="px-3 py-1.5 text-sm text-zinc-400 hover:text-zinc-200 rounded-md">Cancel</button>
            <button type="submit" className="px-4 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium rounded-md transition-colors">
              Generate
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function LinkRow({
  link,
  onRevoke,
}: {
  link: SingleUseLink;
  onRevoke: (id: string) => void;
}) {
  const curlCmd = `curl -fsSL https://armory.example.com/e/${link.token} > .env && chmod 600 .env`;
  const isExpired = link.expiresAt && new Date(link.expiresAt) < new Date();
  const status = link.used ? "used" : isExpired ? "expired" : "active";

  return (
    <div className={`rounded-lg border p-3 space-y-2 ${
      status === "active"
        ? "border-zinc-700 bg-zinc-800/40"
        : "border-zinc-800 bg-zinc-900/40 opacity-60"
    }`}>
      <div className="flex items-center gap-2">
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
          status === "active" ? "bg-emerald-400" : status === "used" ? "bg-zinc-500" : "bg-red-400"
        }`} />
        <span className="text-xs font-medium text-zinc-300 flex-1 truncate">{link.label}</span>
        <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${
          status === "active"
            ? "bg-emerald-400/10 text-emerald-400"
            : status === "used"
            ? "bg-zinc-700 text-zinc-400"
            : "bg-red-400/10 text-red-400"
        }`}>
          {status}
        </span>
        {status === "active" && (
          <button
            onClick={() => onRevoke(link.id)}
            className="text-zinc-600 hover:text-red-400 transition-colors"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {status === "active" && (
        <div className="flex items-center gap-1 bg-zinc-950 rounded px-2.5 py-2 font-mono text-xs">
          <span className="text-zinc-400 flex-1 truncate">{curlCmd}</span>
          <CopyButton text={curlCmd} size={12} />
        </div>
      )}

      <div className="flex items-center gap-3 text-xs text-zinc-600">
        <span className="flex items-center gap-1">
          <Clock size={10} />
          {new Date(link.createdAt).toLocaleString()}
        </span>
        {link.expiresAt && (
          <span className="flex items-center gap-1">
            expires {new Date(link.expiresAt).toLocaleString()}
          </span>
        )}
        {link.used && link.usedAt && (
          <span className="flex items-center gap-1 text-zinc-500">
            <CheckCircle2 size={10} />
            consumed {new Date(link.usedAt).toLocaleString()}
          </span>
        )}
      </div>
    </div>
  );
}

function VaultDetail({
  file,
  onUpdate,
  onDelete,
}: {
  file: EnvFile;
  onUpdate: (f: EnvFile) => void;
  onDelete: (id: string) => void;
}) {
  const [vars, setVars] = useState<EnvVar[]>(file.vars);
  const [showVals, setShowVals] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [links, setLinks] = useState<SingleUseLink[]>(file.links);
  const [activeTab, setActiveTab] = useState<"vars" | "links" | "preview">("vars");
  const [servers, setServers] = useState<HostType[]>([]);
  const [linkedAppId, setLinkedAppId] = useState<string | undefined>(file.linkedAppId);

  useEffect(() => { setServers(getHosts()); }, []);

  const allProjects = servers.flatMap((s) =>
    s.projects.map((a) => ({ ...a, serverName: s.name, serverId: s.id }))
  );
  const linkedApp = allProjects.find((a) => a.id === linkedAppId);
  const linkedServer = linkedApp ? servers.find((s) => s.id === linkedApp.serverId) : undefined;

  function updateVar(i: number, field: "key" | "value", val: string) {
    const next = vars.map((v, j) => (j === i ? { ...v, [field]: val } : v));
    setVars(next);
    setDirty(true);
  }

  function addVar() {
    setVars([...vars, { key: "", value: "" }]);
    setDirty(true);
  }

  function removeVar(i: number) {
    setVars(vars.filter((_, j) => j !== i));
    setDirty(true);
  }

  function save() {
    const updated = { ...file, vars, links, linkedAppId };
    onUpdate(updated);
    setDirty(false);
  }

  function handleAppLink(appId: string) {
    const next = appId === "__none" ? undefined : appId;
    setLinkedAppId(next);
    onUpdate({ ...file, vars, links, linkedAppId: next });
  }

  function handleLinkGenerated(link: SingleUseLink) {
    setLinks((prev) => [...prev, link]);
  }

  function handleRevoke(linkId: string) {
    revokeLink(file.id, linkId);
    setLinks((prev) => prev.filter((l) => l.id !== linkId));
  }

  const rawEnv = vars.map((v) => `${v.key}=${v.value}`).join("\n");
  const activeLinks = links.filter(
    (l) => !l.used && (!l.expiresAt || new Date(l.expiresAt) > new Date())
  );

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {showLinkModal && (
        <GenerateLinkModal
          fileId={file.id}
          onClose={() => setShowLinkModal(false)}
          onGenerated={handleLinkGenerated}
        />
      )}

      {/* Detail header */}
      <div className="px-5 py-4 border-b border-zinc-800 shrink-0 space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-zinc-100">{file.name}</h2>
              <EnvBadge env={file.environment} />
            </div>
            <p className="text-xs text-zinc-500 mt-0.5 font-mono">
              ~/docker/{file.appName}/.env · updated {file.updatedAt}
            </p>
          </div>
          <button
            onClick={() => onDelete(file.id)}
            className="text-zinc-600 hover:text-red-400 transition-colors p-1"
          >
            <Trash2 size={14} />
          </button>
        </div>

        {/* App linkage */}
        <div className="flex items-center gap-2">
          <Box size={12} className="text-zinc-500 shrink-0" />
          <span className="text-xs text-zinc-500">Linked app:</span>
          {linkedApp ? (
            <Link
              to={`/hosts/${linkedApp.serverId}`}
              className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20 transition-colors"
            >
              <Server size={10} />
              {linkedServer?.name} / {linkedApp.name}
              <ArrowRight size={10} />
            </Link>
          ) : (
            <span className="text-xs text-zinc-600">not linked</span>
          )}
          <select
            value={linkedAppId ?? "__none"}
            onChange={(e) => handleAppLink(e.target.value)}
            className="ml-auto text-xs bg-zinc-800 border border-zinc-700 rounded px-2 py-0.5 text-zinc-400 focus:outline-none focus:border-indigo-500"
          >
            <option value="__none">— unlinked —</option>
            {servers.map((s) => (
              <optgroup key={s.id} label={s.name}>
                {s.projects.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-zinc-800 shrink-0">
        {(["vars", "links", "preview"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-xs font-medium transition-colors relative ${
              activeTab === tab
                ? "text-indigo-300"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {tab === "links" && activeLinks.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-emerald-400 rounded-full" />
            )}
            {tab === "vars" && `Variables (${vars.length})`}
            {tab === "links" && `Curl Links (${links.length})`}
            {tab === "preview" && ".env Preview"}
            {activeTab === tab && (
              <span className="absolute bottom-0 left-0 right-0 h-px bg-indigo-400" />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-5">
        {/* Variables tab */}
        {activeTab === "vars" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">{vars.length} variables</span>
              <button
                onClick={() => setShowVals(!showVals)}
                className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300"
              >
                {showVals ? <EyeOff size={12} /> : <Eye size={12} />}
                {showVals ? "Hide" : "Reveal"} values
              </button>
            </div>

            <div className="space-y-2">
              {vars.map((v, i) => (
                <div key={i} className="flex gap-2 group">
                  <input
                    value={v.key}
                    onChange={(e) => updateVar(i, "key", e.target.value)}
                    placeholder="KEY"
                    spellCheck={false}
                    className="w-2/5 bg-zinc-800 border border-zinc-700 rounded px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                  <div className="flex-1 relative">
                    <input
                      value={v.value}
                      type={showVals ? "text" : "password"}
                      onChange={(e) => updateVar(i, "value", e.target.value)}
                      placeholder="value"
                      spellCheck={false}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors pr-8"
                    />
                    {showVals && v.value && (
                      <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
                        <CopyButton text={v.value} size={11} />
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => removeVar(i)}
                    className="text-zinc-700 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 px-1"
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={addVar}
              className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 mt-1"
            >
              <Plus size={12} /> Add variable
            </button>

            {dirty && (
              <div className="flex items-center gap-2 pt-2 border-t border-zinc-800">
                <button
                  onClick={save}
                  className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-medium rounded-md transition-colors"
                >
                  Save changes
                </button>
                <button
                  onClick={() => { setVars(file.vars); setDirty(false); }}
                  className="text-xs text-zinc-500 hover:text-zinc-300"
                >
                  Discard
                </button>
              </div>
            )}
          </div>
        )}

        {/* Links tab */}
        {activeTab === "links" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-zinc-500">
                Single-use links. Consumed on first curl. Then 410.
              </p>
              <button
                onClick={() => setShowLinkModal(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-medium rounded-md transition-colors"
              >
                <Plus size={12} /> Generate link
              </button>
            </div>

            {links.length === 0 ? (
              <div className="border border-dashed border-zinc-700 rounded-lg p-6 text-center">
                <Link2 size={20} className="text-zinc-600 mx-auto mb-2" />
                <p className="text-sm text-zinc-500">No links yet</p>
                <p className="text-xs text-zinc-600 mt-1">
                  Generate a link to curl this .env file anywhere
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {[...links]
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                  .map((link) => (
                    <LinkRow key={link.id} link={link} onRevoke={handleRevoke} />
                  ))}
              </div>
            )}

            {activeLinks.length > 0 && (
              <div className="bg-zinc-800/50 rounded-lg p-3 text-xs text-zinc-500">
                <p className="font-medium text-zinc-400 mb-1.5">Usage on server</p>
                <div className="font-mono space-y-1">
                  <p className="text-zinc-400">
                    curl -fsSL https://armory.example.com/e/{activeLinks[0].token} {">"} ~/docker/{file.appName}/.env
                  </p>
                  <p className="text-zinc-500">chmod 600 ~/docker/{file.appName}/.env</p>
                  <p className="text-zinc-500">cd ~/docker/{file.appName} && docker compose up -d</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Preview tab */}
        {activeTab === "preview" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-zinc-500 font-mono">~/docker/{file.appName}/.env</p>
              <div className="flex items-center gap-1">
                <CopyButton text={rawEnv} size={13} />
              </div>
            </div>
            <div className="bg-zinc-950 rounded-lg border border-zinc-800 p-4 font-mono text-xs space-y-1 overflow-x-auto">
              <p className="text-zinc-600 mb-2"># ── {file.appName} · {file.environment} ────────────────</p>
              {vars.length === 0 ? (
                <p className="text-zinc-600 italic">No variables defined</p>
              ) : (
                vars.map((v, i) => (
                  <p key={i}>
                    <span className="text-sky-400">{v.key}</span>
                    <span className="text-zinc-500">=</span>
                    <span className="text-emerald-300">
                      {showVals ? v.value : "•".repeat(Math.min(v.value.length, 20))}
                    </span>
                  </p>
                ))
              )}
            </div>
            <button
              onClick={() => setShowVals(!showVals)}
              className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300"
            >
              {showVals ? <EyeOff size={12} /> : <Eye size={12} />}
              {showVals ? "Mask" : "Reveal"} values
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Armory() {
  const [files, setFiles] = useState<EnvFile[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const f = getEnvFiles();
    setFiles(f);
    if (f.length > 0) setSelected(f[0].id);
  }, []);

  function handleSave(file: EnvFile) {
    saveEnvFile(file);
    setFiles(getEnvFiles());
  }

  function handleDelete(id: string) {
    deleteEnvFile(id);
    const remaining = getEnvFiles();
    setFiles(remaining);
    setSelected(remaining[0]?.id ?? null);
  }

  function handleNew(file: EnvFile) {
    saveEnvFile(file);
    const next = getEnvFiles();
    setFiles(next);
    setSelected(file.id);
  }

  const filtered = files.filter(
    (f) =>
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.appName.toLowerCase().includes(search.toLowerCase())
  );

  const selectedFile = files.find((f) => f.id === selected);

  const grouped = filtered.reduce<Record<string, EnvFile[]>>((acc, f) => {
    if (!acc[f.appName]) acc[f.appName] = [];
    acc[f.appName].push(f);
    return acc;
  }, {});

  return (
    <div className="flex h-full">
      {showNew && <NewVaultModal onClose={() => setShowNew(false)} onSave={handleNew} />}

      {/* Sidebar list */}
      <div className="w-60 shrink-0 border-r border-zinc-800 flex flex-col bg-zinc-900/50">
        <div className="px-3 pt-5 pb-3 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h1 className="text-sm font-semibold text-zinc-200">Armory</h1>
            <button
              onClick={() => setShowNew(true)}
              className="w-6 h-6 flex items-center justify-center rounded text-zinc-500 hover:text-zinc-200 hover:bg-zinc-700 transition-colors"
            >
              <Plus size={14} />
            </button>
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vaults..."
            className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-2.5 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-3">
          {Object.entries(grouped).map(([appName, appFiles]) => (
            <div key={appName}>
              <p className="text-xs font-medium text-zinc-600 px-2 mb-1">{appName}</p>
              {appFiles.map((f) => {
                const activeLinks = f.links.filter(
                  (l) => !l.used && (!l.expiresAt || new Date(l.expiresAt) > new Date())
                );
                return (
                  <button
                    key={f.id}
                    onClick={() => setSelected(f.id)}
                    className={`w-full text-left px-2.5 py-2 rounded-md transition-colors ${
                      selected === f.id
                        ? "bg-indigo-500/15 text-indigo-300"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium truncate">{f.name}</span>
                      {activeLinks.length > 0 && (
                        <span className="text-xs text-emerald-400 flex items-center gap-0.5 shrink-0">
                          <LinkIcon size={10} />{activeLinks.length}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className={`text-[10px] font-medium ${
                        f.environment === "prod" ? "text-red-400" :
                        f.environment === "dev" ? "text-sky-400" :
                        f.environment === "staging" ? "text-amber-400" : "text-purple-400"
                      }`}>{f.environment}</span>
                      <span className="text-[10px] text-zinc-600">{f.vars.length} vars</span>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}

          {filtered.length === 0 && (
            <p className="text-xs text-zinc-600 px-2 py-4">No vaults found</p>
          )}
        </div>
      </div>

      {/* Detail panel */}
      {selectedFile ? (
        <VaultDetail
          key={selectedFile.id}
          file={selectedFile}
          onUpdate={handleSave}
          onDelete={handleDelete}
        />
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-3">
            <Key size={32} className="text-zinc-700 mx-auto" />
            <p className="text-sm text-zinc-500">Select a vault or create one</p>
            <button
              onClick={() => setShowNew(true)}
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 mx-auto"
            >
              <Plus size={12} /> New vault
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
