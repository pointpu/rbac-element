const BASE = "/k8s";

interface ApiGroupInfo {
  name: string;
  preferredVersion: { groupVersion: string; version: string };
}

interface ApiResourceEntry {
  name: string;
  kind: string;
  verbs: string[];
}

export interface GroupResourceInfo {
  resources: string[];
  verbsByResource: Map<string, string[]>;
  kindByResource: Map<string, string>;
}

export type ResourceRegistry = Map<string, GroupResourceInfo>;

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`K8s API error: ${res.status} ${res.statusText} for ${url}`);
  return res.json() as Promise<T>;
}

async function fetchApiGroups(): Promise<ApiGroupInfo[]> {
  const data = await fetchJson<{ groups: ApiGroupInfo[] }>(`${BASE}/apis`);
  return data.groups;
}

async function fetchGroupResources(groupVersion: string): Promise<ApiResourceEntry[]> {
  const data = await fetchJson<{ resources: ApiResourceEntry[] }>(
    `${BASE}/apis/${groupVersion}`
  );
  return data.resources ?? [];
}

async function fetchCoreResources(): Promise<ApiResourceEntry[]> {
  const data = await fetchJson<{ resources: ApiResourceEntry[] }>(`${BASE}/api/v1`);
  return data.resources ?? [];
}

export async function buildResourceRegistry(): Promise<ResourceRegistry> {
  const registry: ResourceRegistry = new Map();

  const [groups, coreResources] = await Promise.all([
    fetchApiGroups(),
    fetchCoreResources(),
  ]);

  const coreInfo: GroupResourceInfo = {
    resources: coreResources.map((r) => r.name),
    verbsByResource: new Map(coreResources.map((r) => [r.name, r.verbs])),
    kindByResource: new Map(coreResources.map((r) => [r.name, r.kind])),
  };
  registry.set("", coreInfo);

  const groupResults = await Promise.allSettled(
    groups.map(async (g) => {
      const resources = await fetchGroupResources(g.preferredVersion.groupVersion);
      const info: GroupResourceInfo = {
        resources: resources.map((r) => r.name),
        verbsByResource: new Map(resources.map((r) => [r.name, r.verbs])),
        kindByResource: new Map(resources.map((r) => [r.name, r.kind])),
      };
      return { name: g.name, info };
    })
  );

  for (const result of groupResults) {
    if (result.status === "fulfilled") {
      registry.set(result.value.name, result.value.info);
    }
  }

  return registry;
}
