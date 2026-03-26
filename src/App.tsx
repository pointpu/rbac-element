import { useMemo, useState, useCallback, useEffect } from "react";
import {
  parseClusterRole,
  groupRules,
  collectAllVerbs,
  computeSummary,
  resolveWildcards,
  extractNonResourceUrls,
} from "./utils/dataTransformer";
import { applyFilters, applyNonResourceFilters } from "./utils/filterEngine";
import { buildResourceRegistry } from "./utils/k8sApiClient";
import type { ResourceRegistry } from "./utils/k8sApiClient";
import { SummaryHeader } from "./components/SummaryHeader";
import { FilterPanel } from "./components/FilterPanel";
import { ApiGroupSection } from "./components/ApiGroupSection";
import { NonResourceUrlsSection } from "./components/NonResourceUrlsSection";
import { LoadingState, ErrorState } from "./components/LoadingState";
import type { FilterState } from "./types";
import { EMPTY_FILTER } from "./types";
import roleYaml from "../role.yaml?raw";
import "./App.css";

export default function App() {
  const [filter, setFilter] = useState<FilterState>(EMPTY_FILTER);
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

  const { groups, allVerbs, summary, nonResourceUrls, kindMap } = useMemo(() => {
    const resolvedRules = registry
      ? resolveWildcards(role.rules, registry)
      : role.rules;

    const groups = groupRules(resolvedRules, role.rules, registry);
    const allVerbs = collectAllVerbs(groups);
    const summary = computeSummary(role, groups, allVerbs);
    const nonResourceUrls = extractNonResourceUrls(role.rules);

    const kindMap = new Map<string, string>();
    if (registry) {
      for (const [, groupInfo] of registry) {
        for (const [plural, kind] of groupInfo.kindByResource) {
          if (!kindMap.has(plural)) kindMap.set(plural, kind);
        }
      }
    }

    return { groups, allVerbs, summary, nonResourceUrls, kindMap };
  }, [role, registry]);

  const filteredGroups = useMemo(
    () => applyFilters(groups, filter),
    [groups, filter]
  );

  const filteredNonResourceUrls = useMemo(
    () => applyNonResourceFilters(nonResourceUrls, filter),
    [nonResourceUrls, filter]
  );

  const hasResourceFilter =
    filter.apiGroups.length > 0 ||
    filter.resources.length > 0 ||
    filter.resourceNames.length > 0;

  const hasNonResourceFilter = filter.nonResourceURLs.length > 0;

  const hasActiveFilter =
    hasResourceFilter ||
    hasNonResourceFilter ||
    filter.verbs.length > 0;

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
        <FilterPanel groups={groups} nonResourceUrls={nonResourceUrls} filter={filter} onChange={setFilter} />
        {hasActiveFilter && !hasNonResourceFilter && (
          <span className="app__filter-info">
            {filteredGroups.length} из {groups.length} групп
          </span>
        )}
        {hasActiveFilter && hasNonResourceFilter && !hasResourceFilter && (
          <span className="app__filter-info">
            {filteredNonResourceUrls.length} из {nonResourceUrls.length} URLs
          </span>
        )}
      </div>

      <main className="app__content">
        {!hasNonResourceFilter && (
          filteredGroups.length === 0 && hasActiveFilter ? (
            <div className="app__empty">Нет ресурсов, соответствующих фильтру.</div>
          ) : (
            filteredGroups.map((group) => (
              <ApiGroupSection
                key={group.apiGroup}
                group={group}
                allVerbs={allVerbs}
                kindMap={kindMap}
                defaultExpanded={filteredGroups.length <= 5 || hasActiveFilter}
              />
            ))
          )
        )}

        {!hasResourceFilter && filteredNonResourceUrls.length > 0 && (
          <NonResourceUrlsSection
            permissions={filteredNonResourceUrls}
            kindMap={kindMap}
            defaultExpanded={!hasActiveFilter || hasNonResourceFilter}
          />
        )}

        {hasNonResourceFilter && filteredNonResourceUrls.length === 0 && (
          <div className="app__empty">Нет Non-Resource URLs, соответствующих фильтру.</div>
        )}
      </main>
    </div>
  );
}
