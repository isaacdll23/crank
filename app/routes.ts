import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/_layout.tsx", [
    index("routes/_index.tsx"),
    route("infrastructure", "routes/infrastructure.tsx"),
    route("hosts", "routes/hosts.tsx"),
    route("hosts/:id", "routes/host.$id.tsx"),
    route("deploy", "routes/deploy.tsx"),
    route("armory", "routes/armory.tsx"),
  ]),
] satisfies RouteConfig;
