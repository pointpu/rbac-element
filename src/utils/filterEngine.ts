import type { GroupedPermission, FilterState } from "../types";

interface AvailableOptions {
  apiGroups: string[];
  resources: string[];
  verbs: string[];
  resourceNames: string[];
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
 */
export function computeAvailableOptions(
  groups: GroupedPermission[],
  filter: FilterState
): AvailableOptions {
  const entries = flatEntries(groups);

  const apiGroups = new Set<string>();
  const resources = new Set<string>();
  const verbs = new Set<string>();
  const resourceNames = new Set<string>();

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

  return {
    apiGroups: [...apiGroups].sort((a, b) => {
      if (a === "") return -1;
      if (b === "") return 1;
      return a.localeCompare(b);
    }),
    resources: [...resources].sort(),
    verbs: [...verbs].sort(),
    resourceNames: [...resourceNames].sort(),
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
