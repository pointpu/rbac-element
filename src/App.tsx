import { useMemo, useState, useCallback, useEffect } from "react";
import {
  parseClusterRole,
  groupRules,
  collectAllVerbs,
  computeSummary,
  resolveWildcards,
} from "./utils/dataTransformer";
import { buildResourceRegistry } from "./utils/k8sApiClient";
import type { ResourceRegistry } from "./utils/k8sApiClient";
import { SummaryHeader } from "./components/SummaryHeader";
import { SearchBar } from "./components/SearchBar";
import { ApiGroupSection } from "./components/ApiGroupSection";
import { LoadingState, ErrorState } from "./components/LoadingState";
import type { GroupedPermission } from "./types";
import roleYaml from "../role.yaml?raw";
import "./App.css";

function filterGroups(groups: GroupedPermission[], query: string): GroupedPermission[] {
  if (!query.trim()) return groups;
  const q = query.toLowerCase();
  return groups
    .map((group) => {
      const groupNameMatch =
        group.displayName.toLowerCase().includes(q) || group.apiGroup.toLowerCase().includes(q);
      if (groupNameMatch) return group;

      const filtered = group.resources.filter((r) => r.resource.toLowerCase().includes(q));
      if (filtered.length === 0) return null;
      return { ...group, resources: filtered };
    })
    .filter((g): g is GroupedPermission => g !== null);
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [registry, setRegistry] = useState<ResourceRegistry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRegistry = useCallback(() => {
    setLoading(true);
    setError(null);
    buildResourceRegistry()
      .then((reg) => {
        setRegistry(reg);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load K8s API resources:", err);
        setError(String(err));
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadRegistry();
  }, [loadRegistry]);

  const role = useMemo(() => parseClusterRole(roleYaml), []);

  const { groups, allVerbs, summary } = useMemo(() => {
    const resolvedRules = registry
      ? resolveWildcards(role.rules, registry)
      : role.rules;

    const groups = groupRules(resolvedRules, role.rules, registry);
    const allVerbs = collectAllVerbs(groups);
    const summary = computeSummary(role, groups, allVerbs);
    return { groups, allVerbs, summary };
  }, [role, registry]);

  const handleSearch = useCallback((q: string) => {
    setSearchQuery(q);
  }, []);

  const filteredGroups = useMemo(
    () => filterGroups(groups, searchQuery),
    [groups, searchQuery]
  );

  if (loading) {
    return (
      <div className="app">
        <LoadingState />
      </div>
    );
  }

  if (error && !registry) {
    return (
      <div className="app">
        <ErrorState error={error} onRetry={loadRegistry} />
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app__header">
        <SummaryHeader summary={summary} />
      </header>

      <div className="app__toolbar">
        <SearchBar onSearch={handleSearch} />
        {searchQuery && (
          <span className="app__filter-info">
            {filteredGroups.length} of {groups.length} groups
          </span>
        )}
      </div>

      <main className="app__content">
        {filteredGroups.length === 0 ? (
          <div className="app__empty">No matching resources found.</div>
        ) : (
          filteredGroups.map((group) => (
            <ApiGroupSection
              key={group.apiGroup}
              group={group}
              allVerbs={allVerbs}
              defaultExpanded={filteredGroups.length <= 5 || searchQuery.length > 0}
            />
          ))
        )}
      </main>
    </div>
  );
}
