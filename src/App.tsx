import { useMemo, useState, useCallback, useEffect } from "react";
import { Layout, Typography, Flex, Empty, Divider } from "antd";
import {
  parseClusterRole,
  computeRuleLineRanges,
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
import { YamlViewerProvider } from "./components/YamlViewerContext";
import { YamlDrawer } from "./components/YamlDrawer";
import type { FilterState } from "./types";
import { EMPTY_FILTER } from "./types";
import roleYaml from "../role.yaml?raw";

const { Content } = Layout;
const { Text } = Typography;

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
    let cancelled = false;
    buildResourceRegistry()
      .then((reg) => {
        if (!cancelled) {
          setRegistry(reg);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("Failed to load K8s API resources:", err);
          setError(String(err));
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const role = useMemo(() => parseClusterRole(roleYaml), []);
  const lineRanges = useMemo(() => computeRuleLineRanges(roleYaml), []);

  const { groups, allVerbs, summary, nonResourceUrls, kindMap } = useMemo(() => {
    const resolvedRules = registry ? resolveWildcards(role.rules, registry) : role.rules;

    const groups = groupRules(resolvedRules, role.rules, registry, lineRanges);
    const allVerbs = collectAllVerbs(groups);
    const summary = computeSummary(role, groups, allVerbs);
    const nonResourceUrls = extractNonResourceUrls(role.rules, lineRanges);

    const kindMap = new Map<string, string>();
    if (registry) {
      for (const [, groupInfo] of registry) {
        for (const [plural, kind] of groupInfo.kindByResource) {
          if (!kindMap.has(plural)) kindMap.set(plural, kind);
        }
      }
    }

    return { groups, allVerbs, summary, nonResourceUrls, kindMap };
  }, [role, registry, lineRanges]);

  const filteredGroups = useMemo(() => applyFilters(groups, filter), [groups, filter]);

  const filteredNonResourceUrls = useMemo(
    () => applyNonResourceFilters(nonResourceUrls, filter),
    [nonResourceUrls, filter],
  );

  const hasResourceFilter =
    filter.apiGroups.length > 0 || filter.resources.length > 0 || filter.resourceNames.length > 0;

  const hasNonResourceFilter = filter.nonResourceURLs.length > 0;

  const hasActiveFilter = hasResourceFilter || hasNonResourceFilter || filter.verbs.length > 0;

  if (loading) {
    return (
      <Layout style={{ minHeight: "100vh" }}>
        <Content style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px" }}>
          <LoadingState />
        </Content>
      </Layout>
    );
  }

  if (error && !registry) {
    return (
      <Layout style={{ minHeight: "100vh" }}>
        <Content style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px" }}>
          <ErrorState error={error} onRetry={loadRegistry} />
        </Content>
      </Layout>
    );
  }

  return (
    <YamlViewerProvider yamlContent={roleYaml}>
      <Layout style={{ minHeight: "100vh" }}>
        <Content style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px 80px" }}>
          <SummaryHeader summary={summary} />

          <Divider />

          <Flex vertical gap={16}>
            <Flex align="center" gap={16} wrap>
              <FilterPanel groups={groups} nonResourceUrls={nonResourceUrls} filter={filter} onChange={setFilter} />
              {hasActiveFilter && !hasNonResourceFilter && (
                <Text type="secondary" style={{ fontSize: 13 }}>
                  {filteredGroups.length} из {groups.length} групп
                </Text>
              )}
              {hasActiveFilter && hasNonResourceFilter && !hasResourceFilter && (
                <Text type="secondary" style={{ fontSize: 13 }}>
                  {filteredNonResourceUrls.length} из {nonResourceUrls.length} URLs
                </Text>
              )}
            </Flex>

            {!hasNonResourceFilter &&
              (filteredGroups.length === 0 && hasActiveFilter ? (
                <Empty description="Нет ресурсов, соответствующих фильтру" />
              ) : (
                <Flex vertical gap={12}>
                  {filteredGroups.map((group) => (
                    <ApiGroupSection
                      key={group.apiGroup}
                      group={group}
                      allVerbs={allVerbs}
                      kindMap={kindMap}
                      defaultExpanded={filteredGroups.length <= 5 || hasActiveFilter}
                    />
                  ))}
                </Flex>
              ))}

            {!hasResourceFilter && filteredNonResourceUrls.length > 0 && (
              <NonResourceUrlsSection
                permissions={filteredNonResourceUrls}
                kindMap={kindMap}
                defaultExpanded={!hasActiveFilter || hasNonResourceFilter}
              />
            )}

            {hasNonResourceFilter && filteredNonResourceUrls.length === 0 && (
              <Empty description="Нет Non-Resource URLs, соответствующих фильтру" />
            )}
          </Flex>
        </Content>
      </Layout>
      <YamlDrawer />
    </YamlViewerProvider>
  );
}
