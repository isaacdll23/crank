export type HostStatus = "online" | "offline" | "unknown";
export type ProjectStatus = "running" | "stopped" | "error" | "deploying";
export type ContainerStatus = "running" | "stopped" | "error" | "restarting";

export interface EnvVar {
  key: string;
  value: string;
}

export interface Container {
  id: string;
  name: string;
  status: ContainerStatus;
  cpu: number;
  mem: number;
  uptime: string;
  image: string;
}

export interface Service {
  name: string;
  image: string;
  containers: Container[];
}

export interface Project {
  id: string;
  name: string;
  image: string;
  domain: string;
  port: number;
  status: ProjectStatus;
  envVars: EnvVar[];
  tag: string;
  createdAt: string;
  lastDeployed?: string;
  uptime?: string;
  cpu?: number;
  mem?: number;
  services: Service[];
}

export interface Host {
  id: string;
  name: string;
  host: string;
  user: string;
  status: HostStatus;
  projects: Project[];
  os?: string;
  cpuUsage?: number;
  memUsage?: number;
  disk?: number;
}

const initialHosts: Host[] = [
  {
    id: "s1",
    name: "cloud-server-1",
    host: "203.0.113.10",
    user: "isaac",
    status: "online",
    os: "Debian 12",
    cpuUsage: 23,
    memUsage: 41,
    disk: 68,
    projects: [
      {
        id: "a1",
        name: "dtfm",
        image: "ghcr.io/isaac/dtfm",
        domain: "dtfm.example.com",
        port: 3000,
        status: "running",
        tag: "sha-4f2a1c3",
        createdAt: "2026-03-10",
        lastDeployed: "2026-04-18",
        uptime: "3d 4h",
        cpu: 4,
        mem: 128,
        envVars: [],
        services: [
          {
            name: "app",
            image: "ghcr.io/isaac/dtfm:sha-4f2a1c3",
            containers: [
              { id: "c1", name: "dtfm_app_1", status: "running", cpu: 4, mem: 128, uptime: "3d 4h", image: "ghcr.io/isaac/dtfm:sha-4f2a1c3" },
            ],
          },
          {
            name: "db",
            image: "postgres:16",
            containers: [
              { id: "c2", name: "dtfm_db_1", status: "running", cpu: 1, mem: 64, uptime: "3d 4h", image: "postgres:16" },
            ],
          },
        ],
      },
      {
        id: "a2",
        name: "hydrobot",
        image: "ghcr.io/isaac/hydrobot",
        domain: "hydrobot.example.com",
        port: 4000,
        status: "running",
        tag: "latest",
        createdAt: "2026-02-14",
        lastDeployed: "2026-04-15",
        uptime: "6d 1h",
        cpu: 7,
        mem: 256,
        envVars: [],
        services: [
          {
            name: "app",
            image: "ghcr.io/isaac/hydrobot:latest",
            containers: [
              { id: "c3", name: "hydrobot_app_1", status: "running", cpu: 7, mem: 256, uptime: "6d 1h", image: "ghcr.io/isaac/hydrobot:latest" },
            ],
          },
        ],
      },
      {
        id: "a3",
        name: "armory",
        image: "ghcr.io/isaac/armory",
        domain: "armory.example.com",
        port: 5000,
        status: "running",
        tag: "sha-9b3c2d1",
        createdAt: "2026-04-01",
        lastDeployed: "2026-04-20",
        uptime: "1d 2h",
        cpu: 2,
        mem: 64,
        envVars: [],
        services: [
          {
            name: "app",
            image: "ghcr.io/isaac/armory:sha-9b3c2d1",
            containers: [
              { id: "c4", name: "armory_app_1", status: "running", cpu: 2, mem: 64, uptime: "1d 2h", image: "ghcr.io/isaac/armory:sha-9b3c2d1" },
            ],
          },
          {
            name: "db",
            image: "postgres:16",
            containers: [
              { id: "c5", name: "armory_db_1", status: "running", cpu: 0, mem: 32, uptime: "1d 2h", image: "postgres:16" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "s2",
    name: "home-server-1",
    host: "192.168.1.10",
    user: "isaac",
    status: "online",
    os: "Debian 12",
    cpuUsage: 8,
    memUsage: 22,
    disk: 34,
    projects: [
      {
        id: "a4",
        name: "plantuml",
        image: "plantuml/plantuml-server",
        domain: "uml.local.example.com",
        port: 8080,
        status: "running",
        tag: "latest",
        createdAt: "2026-04-10",
        lastDeployed: "2026-04-10",
        uptime: "11d 3h",
        cpu: 1,
        mem: 512,
        envVars: [],
        services: [
          {
            name: "app",
            image: "plantuml/plantuml-server:latest",
            containers: [
              { id: "c6", name: "plantuml_app_1", status: "running", cpu: 1, mem: 512, uptime: "11d 3h", image: "plantuml/plantuml-server:latest" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "s3",
    name: "home-server-2",
    host: "192.168.1.11",
    user: "isaac",
    status: "online",
    os: "Debian 12",
    cpuUsage: 55,
    memUsage: 60,
    disk: 45,
    projects: [
      {
        id: "a5",
        name: "dtfm-dev",
        image: "ghcr.io/isaac/dtfm",
        domain: "dtfm.dev.example.com",
        port: 3000,
        status: "running",
        tag: "main",
        createdAt: "2026-04-01",
        lastDeployed: "2026-04-21",
        uptime: "2h 14m",
        cpu: 5,
        mem: 128,
        envVars: [],
        services: [
          {
            name: "app",
            image: "ghcr.io/isaac/dtfm:main",
            containers: [
              { id: "c7", name: "dtfm-dev_app_1", status: "running", cpu: 5, mem: 128, uptime: "2h 14m", image: "ghcr.io/isaac/dtfm:main" },
            ],
          },
          {
            name: "db",
            image: "postgres:16",
            containers: [
              { id: "c8", name: "dtfm-dev_db_1", status: "running", cpu: 0, mem: 64, uptime: "2h 14m", image: "postgres:16" },
            ],
          },
        ],
      },
      {
        id: "a6",
        name: "hydrobot-dev",
        image: "ghcr.io/isaac/hydrobot",
        domain: "hydrobot.dev.example.com",
        port: 4000,
        status: "error",
        tag: "main",
        createdAt: "2026-04-01",
        lastDeployed: "2026-04-21",
        uptime: "-",
        cpu: 0,
        mem: 0,
        envVars: [],
        services: [
          {
            name: "app",
            image: "ghcr.io/isaac/hydrobot:main",
            containers: [
              { id: "c9", name: "hydrobot-dev_app_1", status: "error", cpu: 0, mem: 0, uptime: "-", image: "ghcr.io/isaac/hydrobot:main" },
            ],
          },
        ],
      },
      {
        id: "a7",
        name: "armory-dev",
        image: "ghcr.io/isaac/armory",
        domain: "armory.dev.example.com",
        port: 5000,
        status: "stopped",
        tag: "main",
        createdAt: "2026-04-01",
        lastDeployed: "2026-04-19",
        uptime: "-",
        cpu: 0,
        mem: 0,
        envVars: [],
        services: [
          {
            name: "app",
            image: "ghcr.io/isaac/armory:main",
            containers: [
              { id: "c10", name: "armory-dev_app_1", status: "stopped", cpu: 0, mem: 0, uptime: "-", image: "ghcr.io/isaac/armory:main" },
            ],
          },
        ],
      },
    ],
  },
];

let _hosts: Host[] = JSON.parse(
  typeof localStorage !== "undefined"
    ? localStorage.getItem("hl_hosts") ?? JSON.stringify(initialHosts)
    : JSON.stringify(initialHosts)
);

function persist() {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem("hl_hosts", JSON.stringify(_hosts));
  }
}

export function getHosts(): Host[] { return _hosts; }

export function getHost(id: string): Host | undefined {
  return _hosts.find((h) => h.id === id);
}

export function addHost(host: Omit<Host, "projects">): void {
  _hosts.push({ ...host, projects: [] });
  persist();
}

export function addProject(hostId: string, project: Project): void {
  const h = _hosts.find((h) => h.id === hostId);
  if (h) { h.projects.push(project); persist(); }
}

export function updateProjectStatus(hostId: string, projectId: string, status: ProjectStatus): void {
  const h = _hosts.find((h) => h.id === hostId);
  if (h) {
    const p = h.projects.find((p) => p.id === projectId);
    if (p) { p.status = status; persist(); }
  }
}

export function removeProject(hostId: string, projectId: string): void {
  const h = _hosts.find((h) => h.id === hostId);
  if (h) { h.projects = h.projects.filter((p) => p.id !== projectId); persist(); }
}

export function reorderProjects(hostId: string, projects: Project[]): void {
  const h = _hosts.find((h) => h.id === hostId);
  if (h) { h.projects = projects; persist(); }
}

export function getId(): string {
  return Math.random().toString(36).slice(2, 10);
}

// ── Armory: env file vaults ───────────────────────────────────────────────────

export type EnvFileEnv = "prod" | "dev" | "staging" | "custom";

export interface SingleUseLink {
  id: string;
  token: string;
  createdAt: string;
  expiresAt: string | null;
  used: boolean;
  usedAt: string | null;
  label: string;
}

export interface EnvFile {
  id: string;
  name: string;
  appName: string;
  environment: EnvFileEnv;
  linkedAppId?: string;
  vars: EnvVar[];
  links: SingleUseLink[];
  createdAt: string;
  updatedAt: string;
}

const initialEnvFiles: EnvFile[] = [
  {
    id: "ef1",
    name: "dtfm · prod",
    appName: "dtfm",
    environment: "prod",
    linkedAppId: "a1",
    createdAt: "2026-03-10",
    updatedAt: "2026-04-18",
    vars: [
      { key: "DATABASE_URL", value: "postgres://dtfm:s3cr3t@db:5432/dtfm" },
      { key: "SECRET_KEY", value: "prod-super-secret-key-abc123" },
      { key: "NODE_ENV", value: "production" },
      { key: "PORT", value: "3000" },
    ],
    links: [
      { id: "l1", token: "tk_4f2a1c3d8e9b", createdAt: "2026-04-18T10:22:00Z", expiresAt: null, used: true, usedAt: "2026-04-18T10:23:14Z", label: "deploy cloud-server-1" },
    ],
  },
  {
    id: "ef2",
    name: "dtfm · dev",
    appName: "dtfm",
    environment: "dev",
    linkedAppId: "a5",
    createdAt: "2026-04-01",
    updatedAt: "2026-04-21",
    vars: [
      { key: "DATABASE_URL", value: "postgres://dtfm:devpass@db:5432/dtfm_dev" },
      { key: "SECRET_KEY", value: "dev-key-not-secret" },
      { key: "NODE_ENV", value: "development" },
      { key: "PORT", value: "3000" },
      { key: "DEBUG", value: "true" },
    ],
    links: [
      { id: "l2", token: "tk_9b3c2d1a5f7e", createdAt: "2026-04-21T08:00:00Z", expiresAt: "2026-04-22T08:00:00Z", used: false, usedAt: null, label: "CI deploy home-server-2" },
    ],
  },
  {
    id: "ef3",
    name: "hydrobot · prod",
    appName: "hydrobot",
    environment: "prod",
    linkedAppId: "a2",
    createdAt: "2026-02-14",
    updatedAt: "2026-04-15",
    vars: [
      { key: "DISCORD_TOKEN", value: "MTIz.abc.xyz_discord_bot_token" },
      { key: "GUILD_ID", value: "123456789012345678" },
      { key: "NODE_ENV", value: "production" },
    ],
    links: [],
  },
  {
    id: "ef4",
    name: "armory · prod",
    appName: "armory",
    environment: "prod",
    linkedAppId: "a3",
    createdAt: "2026-04-01",
    updatedAt: "2026-04-20",
    vars: [
      { key: "MASTER_KEY", value: "armory-master-encryption-key-xyz" },
      { key: "DATABASE_URL", value: "postgres://armory:s3cr3t@db:5432/armory" },
      { key: "BASE_URL", value: "https://armory.example.com" },
    ],
    links: [],
  },
];

let _envFiles: EnvFile[] = JSON.parse(
  typeof localStorage !== "undefined"
    ? localStorage.getItem("hl_envfiles") ?? JSON.stringify(initialEnvFiles)
    : JSON.stringify(initialEnvFiles)
);

function persistEnv() {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem("hl_envfiles", JSON.stringify(_envFiles));
  }
}

export function getEnvFiles(): EnvFile[] { return _envFiles; }
export function getEnvFile(id: string): EnvFile | undefined { return _envFiles.find((f) => f.id === id); }

export function saveEnvFile(file: EnvFile): void {
  const idx = _envFiles.findIndex((f) => f.id === file.id);
  if (idx >= 0) { _envFiles[idx] = { ...file, updatedAt: new Date().toISOString().slice(0, 10) }; }
  else { _envFiles.push(file); }
  persistEnv();
}

export function deleteEnvFile(id: string): void {
  _envFiles = _envFiles.filter((f) => f.id !== id);
  persistEnv();
}

export function generateLink(fileId: string, label: string, ttlHours: number | null): SingleUseLink {
  const link: SingleUseLink = {
    id: getId(),
    token: "tk_" + Math.random().toString(36).slice(2, 14),
    createdAt: new Date().toISOString(),
    expiresAt: ttlHours ? new Date(Date.now() + ttlHours * 3600_000).toISOString() : null,
    used: false,
    usedAt: null,
    label,
  };
  const file = _envFiles.find((f) => f.id === fileId);
  if (file) { file.links.push(link); persistEnv(); }
  return link;
}

export function revokeLink(fileId: string, linkId: string): void {
  const file = _envFiles.find((f) => f.id === fileId);
  if (file) { file.links = file.links.filter((l) => l.id !== linkId); persistEnv(); }
}
