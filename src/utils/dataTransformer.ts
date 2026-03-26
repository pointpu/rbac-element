import yaml from "js-yaml";
import type {
  ClusterRole,
  GroupedPermission,
  ResourcePermissions,
  RoleSummary,
  KubernetesRule,
  RuleOrigin,
  NonResourceUrlPermission,
} from "../types";
import { VERB_ORDER } from "../types";
import type { ResourceRegistry } from "./k8sApiClient";

function getDisplayName(apiGroup: string): string {
  if (apiGroup === "") return "core (v1)";
  return apiGroup;
}

export interface RuleLineRange {
  start: number; // 1-based
  end: number; // 1-based, inclusive
}

export function parseClusterRole(yamlContent: string): ClusterRole {
  return yaml.load(yamlContent) as ClusterRole;
}

/**
 * Scan raw YAML to compute 1-based line ranges for each rule in the `rules:` array.
 * Works by finding the `rules:` key, then detecting each list item (`- `) at the
 * appropriate indentation level.
 */
export function computeRuleLineRanges(yamlContent: string): RuleLineRange[] {
  const lines = yamlContent.split("\n");
  const ranges: RuleLineRange[] = [];

  let rulesLineIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^rules:\s*$/.test(lines[i])) {
      rulesLineIdx = i;
      break;
    }
  }
  if (rulesLineIdx === -1) return ranges;

  let itemIndent = -1;
  const itemStarts: number[] = [];

  for (let i = rulesLineIdx + 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === "") continue;

    const indent = line.search(/\S/);
    if (indent === -1) continue;

    // First non-empty line after `rules:` sets the list item indent
    if (itemIndent === -1) {
      if (!line.trimStart().startsWith("- ")) break;
      itemIndent = indent;
      itemStarts.push(i);
      continue;
    }

    // A line at a lower indent than the list items means `rules:` block ended
    if (indent < itemIndent) break;

    // A `- ` at exactly the item indent = new rule
    if (indent === itemIndent && line.trimStart().startsWith("- ")) {
      itemStarts.push(i);
    }
  }

  for (let i = 0; i < itemStarts.length; i++) {
    const start = itemStarts[i] + 1; // convert to 1-based
    const end =
      i + 1 < itemStarts.length
        ? itemStarts[i + 1] // next item start (0-based), which is line before in 1-based
        : findBlockEnd(lines, itemStarts[i], itemIndent) + 1; // 1-based
    ranges.push({ start, end });
  }

  return ranges;
}

function findBlockEnd(lines: string[], startIdx: number, itemIndent: number): number {
  let lastContentLine = startIdx;
  for (let i = startIdx + 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === "") continue;
    const indent = line.search(/\S/);
    if (indent < itemIndent) break;
    lastContentLine = i;
  }
  return lastContentLine;
}

export function groupRules(
  rules: KubernetesRule[],
  originalRules: KubernetesRule[],
  registry?: ResourceRegistry | null,
  lineRanges?: RuleLineRange[],
): GroupedPermission[] {
  const groupMap = new Map<string, Map<string, Set<string>>>();
  const originsMap = new Map<string, Map<string, Map<string, RuleOrigin[]>>>();
  const resourceNamesMap = new Map<string, Map<string, Set<string>>>();

  for (const rule of rules) {
    if (!rule.apiGroups || !rule.resources) continue;
    for (const apiGroup of rule.apiGroups) {
      if (!groupMap.has(apiGroup)) {
        groupMap.set(apiGroup, new Map());
        originsMap.set(apiGroup, new Map());
        resourceNamesMap.set(apiGroup, new Map());
      }
      const resourceMap = groupMap.get(apiGroup)!;
      const resourceOrigins = originsMap.get(apiGroup)!;
      const resNamesForGroup = resourceNamesMap.get(apiGroup)!;

      for (const resource of rule.resources) {
        if (!resourceMap.has(resource)) {
          resourceMap.set(resource, new Set());
          resourceOrigins.set(resource, new Map());
          resNamesForGroup.set(resource, new Set());
        }
        const verbSet = resourceMap.get(resource)!;
        for (const verb of rule.verbs) {
          verbSet.add(verb);
        }
        if (rule.resourceNames) {
          const namesSet = resNamesForGroup.get(resource)!;
          for (const rn of rule.resourceNames) {
            namesSet.add(rn);
          }
        }
      }
    }
  }

  for (let ruleIdx = 0; ruleIdx < originalRules.length; ruleIdx++) {
    const origRule = originalRules[ruleIdx];
    if (!origRule.apiGroups || !origRule.resources) continue;
    const lr = lineRanges?.[ruleIdx];
    const snapshot: RuleOrigin = {
      apiGroups: origRule.apiGroups,
      resources: origRule.resources,
      verbs: origRule.verbs,
      ...(origRule.resourceNames ? { resourceNames: origRule.resourceNames } : {}),
      ...(lr ? { lineStart: lr.start, lineEnd: lr.end } : {}),
    };

    const matchesAllApiGroups = origRule.apiGroups.includes("*");
    const matchesAllResources = origRule.resources.includes("*");
    const matchesAllVerbs = origRule.verbs.includes("*");

    const apiGroupsToCheck = matchesAllApiGroups ? [...originsMap.keys()] : origRule.apiGroups;

    for (const apiGroup of apiGroupsToCheck) {
      const resourceOrigins = originsMap.get(apiGroup);
      if (!resourceOrigins) continue;

      for (const [resource, verbOriginsForRes] of resourceOrigins) {
        if (!matchesAllResources && !origRule.resources.includes(resource)) continue;
        const verbSet = groupMap.get(apiGroup)?.get(resource);
        if (!verbSet) continue;

        for (const verb of verbSet) {
          if (!matchesAllVerbs && !origRule.verbs.includes(verb)) continue;
          if (!verbOriginsForRes.has(verb)) {
            verbOriginsForRes.set(verb, []);
          }
          verbOriginsForRes.get(verb)!.push(snapshot);
        }
      }
    }
  }

  const result: GroupedPermission[] = [];

  const sortedGroups = [...groupMap.keys()].sort((a, b) => {
    if (a === "") return -1;
    if (b === "") return 1;
    return a.localeCompare(b);
  });

  for (const apiGroup of sortedGroups) {
    const resourceMap = groupMap.get(apiGroup)!;
    const resourceOrigins = originsMap.get(apiGroup)!;
    const resNamesForGroup = resourceNamesMap.get(apiGroup)!;
    const groupInfo = registry?.get(apiGroup) ?? null;

    const resources: ResourcePermissions[] = [...resourceMap.entries()]
      .sort(([a], [b]) => {
        const aParent = a.includes("/") ? a.split("/")[0] : a;
        const bParent = b.includes("/") ? b.split("/")[0] : b;
        if (aParent !== bParent) return aParent.localeCompare(bParent);
        const aIsSub = a.includes("/");
        const bIsSub = b.includes("/");
        if (!aIsSub && bIsSub) return -1;
        if (aIsSub && !bIsSub) return 1;
        return a.localeCompare(b);
      })
      .map(([resource, verbs]) => {
        const rawApiVerbs = groupInfo?.verbsByResource.get(resource) ?? null;
        const apiVerbs = rawApiVerbs ? new Set(rawApiVerbs) : null;
        const kind = groupInfo?.kindByResource.get(resource) ?? null;
        const existsInApi = groupInfo ? groupInfo.resources.includes(resource) : registry ? false : null;
        const verbOrigins = resourceOrigins.get(resource) ?? new Map();
        const namesSet = resNamesForGroup.get(resource);
        const resourceNames = namesSet ? [...namesSet].sort() : [];
        return { resource, kind, verbs, apiVerbs, existsInApi, verbOrigins, resourceNames };
      });

    const groupExistsInApi = groupInfo ? true : registry ? false : null;

    result.push({
      apiGroup,
      displayName: getDisplayName(apiGroup),
      resources,
      existsInApi: groupExistsInApi,
    });
  }

  return result;
}

export function collectAllVerbs(groups: GroupedPermission[]): string[] {
  const allVerbs = new Set<string>();
  for (const group of groups) {
    for (const res of group.resources) {
      for (const verb of res.verbs) {
        allVerbs.add(verb);
      }
    }
  }
  return VERB_ORDER.filter((v) => allVerbs.has(v)).concat([...allVerbs].filter((v) => !VERB_ORDER.includes(v)).sort());
}

export function resolveWildcards(rules: KubernetesRule[], registry: ResourceRegistry): KubernetesRule[] {
  const resolved: KubernetesRule[] = [];

  for (const rule of rules) {
    if (!rule.apiGroups || !rule.resources) {
      resolved.push(rule);
      continue;
    }
    const hasWildcardApiGroups = rule.apiGroups.includes("*");
    const hasWildcardResources = rule.resources.includes("*");
    const hasWildcardVerbs = rule.verbs.includes("*");

    if (!hasWildcardApiGroups && !hasWildcardResources && !hasWildcardVerbs) {
      resolved.push(rule);
      continue;
    }

    const expandedApiGroups = hasWildcardApiGroups ? [...registry.keys()] : rule.apiGroups;

    for (const apiGroup of expandedApiGroups) {
      const groupInfo = registry.get(apiGroup);

      let expandedResources = rule.resources;
      if (hasWildcardResources && groupInfo) {
        expandedResources = groupInfo.resources;
      } else if (hasWildcardApiGroups && !hasWildcardResources && groupInfo) {
        expandedResources = rule.resources.filter((r) => groupInfo.resources.includes(r));
        if (expandedResources.length === 0) continue;
      }

      let expandedVerbs = rule.verbs;
      if (hasWildcardVerbs && groupInfo) {
        const allVerbs = new Set<string>();
        for (const res of expandedResources) {
          const verbs = groupInfo.verbsByResource.get(res);
          if (verbs) verbs.forEach((v) => allVerbs.add(v));
        }
        expandedVerbs = [...allVerbs];
      }

      resolved.push({
        apiGroups: [apiGroup],
        resources: expandedResources,
        verbs: expandedVerbs,
        ...(rule.resourceNames ? { resourceNames: rule.resourceNames } : {}),
        ...(rule.nonResourceURLs ? { nonResourceURLs: rule.nonResourceURLs } : {}),
      });
    }
  }

  return resolved;
}

export function extractNonResourceUrls(
  rules: KubernetesRule[],
  lineRanges?: RuleLineRange[],
): NonResourceUrlPermission[] {
  const urlMap = new Map<string, Set<string>>();
  const originsMap = new Map<string, Map<string, RuleOrigin[]>>();

  for (let ruleIdx = 0; ruleIdx < rules.length; ruleIdx++) {
    const rule = rules[ruleIdx];
    if (!rule.nonResourceURLs || rule.nonResourceURLs.length === 0) continue;
    const lr = lineRanges?.[ruleIdx];

    const snapshot: RuleOrigin = {
      verbs: rule.verbs,
      nonResourceURLs: rule.nonResourceURLs,
      ...(rule.apiGroups ? { apiGroups: rule.apiGroups } : {}),
      ...(rule.resources ? { resources: rule.resources } : {}),
      ...(rule.resourceNames ? { resourceNames: rule.resourceNames } : {}),
      ...(lr ? { lineStart: lr.start, lineEnd: lr.end } : {}),
    };

    for (const url of rule.nonResourceURLs) {
      if (!urlMap.has(url)) {
        urlMap.set(url, new Set());
        originsMap.set(url, new Map());
      }
      const verbSet = urlMap.get(url)!;
      const verbOrigins = originsMap.get(url)!;
      for (const v of rule.verbs) {
        verbSet.add(v);
        if (!verbOrigins.has(v)) verbOrigins.set(v, []);
        verbOrigins.get(v)!.push(snapshot);
      }
    }
  }

  return [...urlMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([url, verbs]) => ({
      url,
      verbs,
      verbOrigins: originsMap.get(url) ?? new Map(),
    }));
}

export function computeSummary(role: ClusterRole, groups: GroupedPermission[], allVerbs: string[]): RoleSummary {
  let resourceCount = 0;
  for (const g of groups) {
    resourceCount += g.resources.length;
  }

  return {
    roleName: role.metadata.name,
    roleKind: role.kind,
    apiGroupCount: groups.length,
    resourceCount,
    uniqueVerbs: allVerbs,
  };
}
