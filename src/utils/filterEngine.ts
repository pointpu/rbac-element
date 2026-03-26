import type { GroupedPermission, NonResourceUrlPermission, FilterState } from "../types";

interface AvailableOptions {
  apiGroups: string[];
  resources: string[];
  verbs: string[];
  resourceNames: string[];
  nonResourceURLs: string[];
}

function matchesFilter(values: string[], selected: string[]): boolean {
  return selected.length === 0 || values.some((v) => selected.includes(v));
}

/**
 * Flattens groups into per-resource entries for uniform filtering.
 */
function flatEntries(groups: GroupedPermission[]) {
  const entries: Array<{
    apiGroup: string;
    resource: string;
    verbs: string[];
    resourceNames: string[];
  }> = [];
  for (const g of groups) {
    for (const r of g.resources) {
      entries.push({
        apiGroup: g.apiGroup,
        resource: r.resource,
        verbs: [...r.verbs],
        resourceNames: r.resourceNames,
      });
    }
  }
  return entries;
}

/**
 * For each selector, compute available options by filtering entries
 * using all OTHER selectors' values.
 *
 * Resource selectors (apiGroups, resources, resourceNames) and nonResourceURLs
 * are mutually exclusive: when one side is active, the other side returns empty.
 * Verbs are scoped to the active context.
 */
export function computeAvailableOptions(
  groups: GroupedPermission[],
  nonResourceUrls: NonResourceUrlPermission[],
  filter: FilterState
): AvailableOptions {
  const hasResourceFilter =
    filter.apiGroups.length > 0 ||
    filter.resources.length > 0 ||
    filter.resourceNames.length > 0;
  const hasNonResourceFilter = filter.nonResourceURLs.length > 0;

  const apiGroups = new Set<string>();
  const resources = new Set<string>();
  const verbs = new Set<string>();
  const resourceNames = new Set<string>();
  const nonResURLs = new Set<string>();

  if (!hasNonResourceFilter) {
    const entries = flatEntries(groups);
    for (const e of entries) {
      const matchApiGroup = filter.apiGroups.length === 0 || filter.apiGroups.includes(e.apiGroup);
      const matchResource = filter.resources.length === 0 || filter.resources.includes(e.resource);
      const matchVerb = filter.verbs.length === 0 || e.verbs.some((v) => filter.verbs.includes(v));
      const matchResNames =
        filter.resourceNames.length === 0 ||
        e.resourceNames.some((rn) => filter.resourceNames.includes(rn));

      if (matchResource && matchVerb && matchResNames) apiGroups.add(e.apiGroup);
      if (matchApiGroup && matchVerb && matchResNames) resources.add(e.resource);
      if (matchApiGroup && matchResource && matchResNames) {
        for (const v of e.verbs) verbs.add(v);
      }
      if (matchApiGroup && matchResource && matchVerb) {
        for (const rn of e.resourceNames) resourceNames.add(rn);
      }
    }
  }

  if (!hasResourceFilter) {
    for (const p of nonResourceUrls) {
      const matchUrl = filter.nonResourceURLs.length === 0 || filter.nonResourceURLs.includes(p.url);
      const matchVerb = filter.verbs.length === 0 || [...p.verbs].some((v) => filter.verbs.includes(v));
      if (matchVerb) nonResURLs.add(p.url);
      if (matchUrl) {
        for (const v of p.verbs) verbs.add(v);
      }
    }
  }

  return {
    apiGroups: [...apiGroups].sort((a, b) => {
      if (a === "") return -1;
      if (b === "") return 1;
      return a.localeCompare(b);
    }),
    resources: [...resources].sort(),
    verbs: [...verbs].sort(),
    resourceNames: [...resourceNames].sort(),
    nonResourceURLs: [...nonResURLs].sort(),
  };
}

/**
 * Filter groups by all active selectors, removing non-matching groups/resources.
 */
export function applyFilters(
  groups: GroupedPermission[],
  filter: FilterState
): GroupedPermission[] {
  const hasFilter =
    filter.apiGroups.length > 0 ||
    filter.resources.length > 0 ||
    filter.verbs.length > 0 ||
    filter.resourceNames.length > 0;

  if (!hasFilter) return groups;

  return groups
    .filter((g) => matchesFilter([g.apiGroup], filter.apiGroups))
    .map((g) => {
      const filtered = g.resources.filter((r) => {
        if (!matchesFilter([r.resource], filter.resources)) return false;
        if (filter.verbs.length > 0 && !filter.verbs.some((v) => r.verbs.has(v))) return false;
        if (
          filter.resourceNames.length > 0 &&
          !r.resourceNames.some((rn) => filter.resourceNames.includes(rn))
        )
          return false;
        return true;
      });
      if (filtered.length === 0) return null;
      return { ...g, resources: filtered };
    })
    .filter((g): g is GroupedPermission => g !== null);
}

/**
 * Filter non-resource URLs by URL selector and verb selector.
 */
export function applyNonResourceFilters(
  permissions: NonResourceUrlPermission[],
  filter: FilterState
): NonResourceUrlPermission[] {
  const hasNonResFilter = filter.nonResourceURLs.length > 0 || filter.verbs.length > 0;
  if (!hasNonResFilter) return permissions;

  return permissions.filter((p) => {
    if (filter.nonResourceURLs.length > 0 && !filter.nonResourceURLs.includes(p.url))
      return false;
    if (filter.verbs.length > 0 && !filter.verbs.some((v) => p.verbs.has(v)))
      return false;
    return true;
  });
}
