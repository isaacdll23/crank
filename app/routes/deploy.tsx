import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  Server,
  Box,
  Globe,
  Key,
  Rocket,
  CheckCircle2,
  ChevronRight,
  ArrowLeft,
  Plus,
  X,
  Terminal,
  Loader2,
} from "lucide-react";
import { getHosts, addProject, getId, type Host as HostType } from "../store";

const STEPS = [
  { id: 1, label: "Server", icon: Server },
  { id: 2, label: "Project", icon: Box },
  { id: 3, label: "Domain", icon: Globe },
  { id: 4, label: "Secrets", icon: Key },
  { id: 5, label: "Deploy", icon: Rocket },
];

const QUICK_APPS = [
  { name: "plantuml", image: "plantuml/plantuml-server", port: 8080, tag: "latest" },
  { name: "uptime-kuma", image: "louislam/uptime-kuma", port: 3001, tag: "latest" },
  { name: "portainer", image: "portainer/portainer-ce", port: 9000, tag: "latest" },
  { name: "gitea", image: "gitea/gitea", port: 3000, tag: "latest" },
  { name: "vaultwarden", image: "vaultwarden/server", port: 80, tag: "latest" },
  { name: "nextcloud", image: "nextcloud", port: 80, tag: "latest" },
];

interface EnvVar { key: string; value: string }

export default function Deploy() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [servers, setServers] = useState<HostType[]>([]);
  const [deploying, setDeploying] = useState(false);
  const [done, setDone] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  const [selectedServer, setSelectedServer] = useState<HostType | null>(null);
  const [appForm, setAppForm] = useState({ name: "", image: "", port: "3000", tag: "latest" });
  const [domain, setDomain] = useState("");
  const [envVars, setEnvVars] = useState<EnvVar[]>([]);

  useEffect(() => {
    setServers(getHosts());
  }, []);

  function pickQuick(app: typeof QUICK_APPS[0]) {
    setAppForm({ name: app.name, image: app.image, port: String(app.port), tag: app.tag });
  }

  function canAdvance() {
    if (step === 1) return !!selectedServer;
    if (step === 2) return !!appForm.name && !!appForm.image;
    if (step === 3) return !!domain;
    return true;
  }

  async function startDeploy() {
    setDeploying(true);
    const lines = [
      `$ ssh ${selectedServer!.user}@${selectedServer!.host}`,
      `> Connected to ${selectedServer!.name}`,
      `> mkdir -p ~/docker/${appForm.name}`,
      `> Writing docker-compose.yml...`,
      `  APP_NAME=${appForm.name}`,
      `  IMAGE=${appForm.image}:${appForm.tag}`,
      `  DOMAIN=${domain}`,
      `  PORT=${appForm.port}`,
      `> Writing .env (${envVars.length} variables)...`,
      `> chmod 600 ~/docker/${appForm.name}/.env`,
      `> docker compose pull`,
      `  Pulling ${appForm.image}:${appForm.tag}...`,
      `  latest: Pulling from ${appForm.image}`,
      `  Status: Image is up to date`,
      `> docker compose up -d`,
      `  Container ${appForm.name} Started`,
      `> Waiting for Traefik to pick up route...`,
      `> Certificate issued for ${domain}`,
      `✓ ${appForm.name} is live at https://${domain}`,
    ];

    for (let i = 0; i < lines.length; i++) {
      await new Promise((r) => setTimeout(r, 180 + Math.random() * 120));
      setLog((prev) => [...prev, lines[i]]);
    }

    addProject(selectedServer!.id, {
      id: getId(),
      name: appForm.name,
      image: appForm.image,
      domain,
      port: parseInt(appForm.port),
      tag: appForm.tag,
      status: "running",
      envVars,
      createdAt: new Date().toISOString().slice(0, 10),
      lastDeployed: new Date().toISOString().slice(0, 10),
      uptime: "just now",
      cpu: 1,
      mem: 64,
      services: [],
    });

    setDeploying(false);
    setDone(true);
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="text-zinc-500 hover:text-zinc-200">
          <ArrowLeft size={16} />
        </button>
        <h1 className="text-xl font-semibold text-zinc-100">Deploy App</h1>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-1 mb-8">
        {STEPS.map((s, i) => {
          const active = s.id === step;
          const done = s.id < step;
          return (
            <div key={s.id} className="flex items-center gap-1">
              <button
                onClick={() => done && setStep(s.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  active
                    ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                    : done
                    ? "text-zinc-400 hover:text-zinc-200 cursor-pointer"
                    : "text-zinc-600 cursor-default"
                }`}
              >
                {done ? (
                  <CheckCircle2 size={13} className="text-emerald-400" />
                ) : (
                  <s.icon size={13} />
                )}
                {s.label}
              </button>
              {i < STEPS.length - 1 && (
                <ChevronRight size={13} className="text-zinc-700 shrink-0" />
              )}
            </div>
          );
        })}
      </div>

      {/* Step content */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 mb-5 min-h-64">
        {/* Step 1: Server */}
        {step === 1 && (
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-zinc-200 mb-4">Choose a server</h2>
            {servers.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedServer(s)}
                className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-lg border transition-colors ${
                  selectedServer?.id === s.id
                    ? "border-indigo-500/50 bg-indigo-500/10"
                    : "border-zinc-800 hover:border-zinc-600"
                }`}
              >
                <Server size={16} className="text-zinc-400 shrink-0" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-zinc-200">{s.name}</div>
                  <div className="text-xs font-mono text-zinc-500">{s.host}</div>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      s.status === "online" ? "bg-emerald-400" : "bg-zinc-600"
                    }`}
                  />
                  {s.projects.length} apps
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Step 2: App */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-zinc-200">App configuration</h2>
            <div>
              <p className="text-xs text-zinc-500 mb-2">Quick pick</p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_APPS.map((q) => (
                  <button
                    key={q.name}
                    onClick={() => pickQuick(q)}
                    className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${
                      appForm.name === q.name
                        ? "border-indigo-500/50 bg-indigo-500/10 text-indigo-300"
                        : "border-zinc-700 text-zinc-400 hover:border-zinc-500"
                    }`}
                  >
                    {q.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "App Name", key: "name", placeholder: "myapp" },
                { label: "Image", key: "image", placeholder: "nginx" },
                { label: "Port", key: "port", placeholder: "3000" },
                { label: "Tag", key: "tag", placeholder: "latest" },
              ].map(({ label, key, placeholder }) => (
                <div key={key} className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-400">{label}</label>
                  <input
                    value={appForm[key as keyof typeof appForm]}
                    onChange={(e) => setAppForm({ ...appForm, [key]: e.target.value })}
                    placeholder={placeholder}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Domain */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-zinc-200">Domain & routing</h2>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Domain</label>
              <input
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder={`${appForm.name || "myapp"}.example.com`}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
            {domain && (
              <div className="bg-zinc-800/60 rounded-md p-3 text-xs space-y-2 font-mono">
                <p className="text-zinc-500 font-sans font-medium">Traefik labels preview</p>
                <p className="text-zinc-400">traefik.enable=true</p>
                <p className="text-zinc-400">
                  traefik.http.routers.{appForm.name}.rule=Host(`{domain}`)
                </p>
                <p className="text-zinc-400">
                  traefik.http.routers.{appForm.name}.tls.certresolver=letsencrypt
                </p>
                <p className="text-zinc-400">
                  traefik.http.services.{appForm.name}.loadbalancer.server.port={appForm.port}
                </p>
              </div>
            )}
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-md p-3 text-xs text-amber-400">
              Ensure an A record for <strong>{domain || "your domain"}</strong> points to{" "}
              <strong>{selectedServer?.host}</strong> before deploying.
            </div>
          </div>
        )}

        {/* Step 4: Secrets */}
        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-zinc-200">Environment variables</h2>
            <p className="text-xs text-zinc-500">
              These will be written to <code className="font-mono">~/docker/{appForm.name}/.env</code> with
              chmod 600. Never committed to git.
            </p>
            <div className="space-y-2">
              {envVars.map((v, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    value={v.key}
                    onChange={(e) => {
                      const n = [...envVars];
                      n[i] = { ...n[i], key: e.target.value };
                      setEnvVars(n);
                    }}
                    placeholder="KEY"
                    className="w-2/5 bg-zinc-800 border border-zinc-700 rounded px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-indigo-500"
                  />
                  <input
                    value={v.value}
                    onChange={(e) => {
                      const n = [...envVars];
                      n[i] = { ...n[i], value: e.target.value };
                      setEnvVars(n);
                    }}
                    placeholder="value"
                    className="flex-1 bg-zinc-800 border border-zinc-700 rounded px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => setEnvVars(envVars.filter((_, j) => j !== i))}
                    className="text-zinc-600 hover:text-red-400 px-1"
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
              <button
                onClick={() => setEnvVars([...envVars, { key: "", value: "" }])}
                className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center gap-1.5"
              >
                <Plus size={12} /> Add variable
              </button>
            </div>
            {envVars.length === 0 && (
              <p className="text-xs text-zinc-600">No secrets needed? That's fine — continue.</p>
            )}
          </div>
        )}

        {/* Step 5: Deploy */}
        {step === 5 && (
          <div className="space-y-4">
            {!deploying && !done && (
              <>
                <h2 className="text-sm font-semibold text-zinc-200">Ready to deploy</h2>
                <div className="bg-zinc-800/60 rounded-lg p-4 space-y-2 text-sm">
                  {[
                    ["Host", selectedServer?.name],
                    ["Project", appForm.name],
                    ["Image", `${appForm.image}:${appForm.tag}`],
                    ["Domain", domain],
                    ["Port", appForm.port],
                    ["Secrets", `${envVars.length} variables`],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-zinc-500 text-xs">{k}</span>
                      <span className="text-zinc-200 text-xs font-mono">{v}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={startDeploy}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white font-medium rounded-lg transition-colors"
                >
                  <Rocket size={15} />
                  Deploy Now
                </button>
              </>
            )}

            {(deploying || done) && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  {deploying ? (
                    <Loader2 size={14} className="text-indigo-400 animate-spin" />
                  ) : (
                    <CheckCircle2 size={14} className="text-emerald-400" />
                  )}
                  <span className="text-sm font-medium text-zinc-200">
                    {deploying ? "Deploying..." : "Deployed!"}
                  </span>
                </div>
                <div className="bg-zinc-950 rounded-lg p-4 font-mono text-xs space-y-1 h-56 overflow-y-auto">
                  {log.map((line, i) => (
                    <div
                      key={i}
                      className={
                        line.startsWith("✓")
                          ? "text-emerald-400"
                          : line.startsWith("$")
                          ? "text-indigo-300"
                          : line.startsWith(">")
                          ? "text-zinc-200"
                          : "text-zinc-500"
                      }
                    >
                      {line}
                    </div>
                  ))}
                  {deploying && (
                    <div className="text-zinc-600 animate-pulse">▊</div>
                  )}
                </div>
                {done && (
                  <div className="mt-4 flex gap-2">
                    <a
                      href={`https://${domain}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 text-center text-sm py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-lg transition-colors"
                    >
                      Open {domain}
                    </a>
                    <button
                      onClick={() => navigate(`/hosts/${selectedServer?.id}`)}
                      className="flex-1 text-sm py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg transition-colors"
                    >
                      View Server
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Nav buttons */}
      {!(step === 5 && (deploying || done)) && (
        <div className="flex justify-between">
          <button
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 1}
            className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            Back
          </button>
          {step < 5 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              disabled={!canAdvance()}
              className="px-5 py-2 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-30 disabled:cursor-not-allowed text-white text-sm font-medium rounded-md transition-colors flex items-center gap-1.5"
            >
              Continue <ChevronRight size={14} />
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}
