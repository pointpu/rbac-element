import { useMemo, useCallback } from "react";
import { X } from "lucide-react";
import { MultiSelect } from "./MultiSelect";
import { computeAvailableOptions } from "../utils/filterEngine";
import type { GroupedPermission, FilterState } from "../types";
import { EMPTY_FILTER } from "../types";
import "./FilterPanel.css";

interface FilterPanelProps {
  groups: GroupedPermission[];
  filter: FilterState;
  onChange: (filter: FilterState) => void;
}

export function FilterPanel({ groups, filter, onChange }: FilterPanelProps) {
  const available = useMemo(
    () => computeAvailableOptions(groups, filter),
    [groups, filter]
  );

  const hasAny =
    filter.apiGroups.length > 0 ||
    filter.resources.length > 0 ||
    filter.verbs.length > 0 ||
    filter.resourceNames.length > 0;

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
      />
      <MultiSelect
        label="Resource"
        options={available.resources}
        selected={filter.resources}
        onChange={(v) => update("resources", v)}
      />
      <MultiSelect
        label="Verb"
        options={available.verbs}
        selected={filter.verbs}
        onChange={(v) => update("verbs", v)}
      />
      {available.resourceNames.length > 0 && (
        <MultiSelect
          label="Resource Name"
          options={available.resourceNames}
          selected={filter.resourceNames}
          onChange={(v) => update("resourceNames", v)}
        />
      )}

      {hasAny && (
        <button className="filter-panel__reset" onClick={resetAll} type="button">
          <X size={14} />
          Сбросить всё
        </button>
      )}
    </div>
  );
}
