import { useMemo, useCallback } from "react";
import { X } from "lucide-react";
import { MultiSelect } from "./MultiSelect";
import { computeAvailableOptions } from "../utils/filterEngine";
import type { GroupedPermission, NonResourceUrlPermission, FilterState } from "../types";
import { EMPTY_FILTER } from "../types";
import "./FilterPanel.css";

interface FilterPanelProps {
  groups: GroupedPermission[];
  nonResourceUrls: NonResourceUrlPermission[];
  filter: FilterState;
  onChange: (filter: FilterState) => void;
}

export function FilterPanel({ groups, nonResourceUrls, filter, onChange }: FilterPanelProps) {
  const available = useMemo(
    () => computeAvailableOptions(groups, nonResourceUrls, filter),
    [groups, nonResourceUrls, filter]
  );

  const hasResourceFilter =
    filter.apiGroups.length > 0 ||
    filter.resources.length > 0 ||
    filter.resourceNames.length > 0;

  const hasNonResourceFilter = filter.nonResourceURLs.length > 0;

  const hasAny = hasResourceFilter || hasNonResourceFilter || filter.verbs.length > 0;

  const update = useCallback(
    (key: keyof FilterState, values: string[]) => {
      onChange({ ...filter, [key]: values });
    },
    [filter, onChange]
  );

  const resetAll = useCallback(() => {
    onChange(EMPTY_FILTER);
  }, [onChange]);

  return (
    <div className="filter-panel">
      <MultiSelect
        label="API Group"
        options={available.apiGroups}
        selected={filter.apiGroups}
        onChange={(v) => update("apiGroups", v)}
        formatOption={(v) => v || "(core)"}
        disabled={hasNonResourceFilter}
      />
      <MultiSelect
        label="Resource"
        options={available.resources}
        selected={filter.resources}
        onChange={(v) => update("resources", v)}
        disabled={hasNonResourceFilter}
      />
      <MultiSelect
        label="Verb"
        options={available.verbs}
        selected={filter.verbs}
        onChange={(v) => update("verbs", v)}
      />
      <MultiSelect
        label="Resource Name"
        options={available.resourceNames}
        selected={filter.resourceNames}
        onChange={(v) => update("resourceNames", v)}
        disabled={hasNonResourceFilter}
      />
      <MultiSelect
        label="Non-Resource URL"
        options={available.nonResourceURLs}
        selected={filter.nonResourceURLs}
        onChange={(v) => update("nonResourceURLs", v)}
        disabled={hasResourceFilter}
      />

      {hasAny && (
        <button className="filter-panel__reset" onClick={resetAll} type="button">
          <X size={14} />
          Сбросить всё
        </button>
      )}
    </div>
  );
}
