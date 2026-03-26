import { useMemo, useCallback } from "react";
import { Select, Button, Flex } from "antd";
import { ClearOutlined } from "@ant-design/icons";
import { computeAvailableOptions } from "../utils/filterEngine";
import type { GroupedPermission, NonResourceUrlPermission, FilterState } from "../types";
import { EMPTY_FILTER } from "../types";

const CORE_SENTINEL = "__core__";

function encodeApiGroup(v: string): string {
  return v === "" ? CORE_SENTINEL : v;
}

function decodeApiGroup(v: string): string {
  return v === CORE_SENTINEL ? "" : v;
}

interface FilterPanelProps {
  groups: GroupedPermission[];
  nonResourceUrls: NonResourceUrlPermission[];
  filter: FilterState;
  onChange: (filter: FilterState) => void;
}

export function FilterPanel({ groups, nonResourceUrls, filter, onChange }: FilterPanelProps) {
  const available = useMemo(
    () => computeAvailableOptions(groups, nonResourceUrls, filter),
    [groups, nonResourceUrls, filter],
  );

  const hasResourceFilter =
    filter.apiGroups.length > 0 || filter.resources.length > 0 || filter.resourceNames.length > 0;

  const hasNonResourceFilter = filter.nonResourceURLs.length > 0;

  const hasAny = hasResourceFilter || hasNonResourceFilter || filter.verbs.length > 0;

  const update = useCallback(
    (key: keyof FilterState, values: string[]) => {
      onChange({ ...filter, [key]: values });
    },
    [filter, onChange],
  );

  const resetAll = useCallback(() => {
    onChange(EMPTY_FILTER);
  }, [onChange]);

  const toOptions = (items: string[], formatter?: (v: string) => string) =>
    items.map((v) => ({ label: formatter ? formatter(v) : v, value: v }));

  const apiGroupOptions = useMemo(
    () =>
      available.apiGroups.map((v) => ({
        label: v || "(core)",
        value: encodeApiGroup(v),
      })),
    [available.apiGroups],
  );

  const apiGroupValue = useMemo(() => filter.apiGroups.map(encodeApiGroup), [filter.apiGroups]);

  const handleApiGroupChange = useCallback(
    (values: string[]) => {
      update("apiGroups", values.map(decodeApiGroup));
    },
    [update],
  );

  const selectStyle = { width: 200 };

  return (
    <Flex gap={12} align="center" wrap>
      <Select
        mode="multiple"
        placeholder="API Group"
        options={apiGroupOptions}
        value={apiGroupValue}
        onChange={handleApiGroupChange}
        disabled={hasNonResourceFilter}
        style={selectStyle}
        maxTagCount={1}
        maxTagPlaceholder={(omitted) => `+${omitted.length}`}
        popupMatchSelectWidth={false}
        allowClear
        showSearch
        filterOption={(input, option) =>
          String(option?.label ?? "")
            .toLowerCase()
            .includes(input.toLowerCase())
        }
      />
      <Select
        mode="multiple"
        placeholder="Resource"
        options={toOptions(available.resources)}
        value={filter.resources}
        onChange={(v) => update("resources", v)}
        disabled={hasNonResourceFilter}
        style={selectStyle}
        maxTagCount={1}
        maxTagPlaceholder={(omitted) => `+${omitted.length}`}
        popupMatchSelectWidth={false}
        allowClear
        showSearch
        filterOption={(input, option) =>
          String(option?.label ?? "")
            .toLowerCase()
            .includes(input.toLowerCase())
        }
      />
      <Select
        mode="multiple"
        placeholder="Verb"
        options={toOptions(available.verbs)}
        value={filter.verbs}
        onChange={(v) => update("verbs", v)}
        style={{ width: 160 }}
        maxTagCount={1}
        maxTagPlaceholder={(omitted) => `+${omitted.length}`}
        popupMatchSelectWidth={false}
        allowClear
        showSearch
      />
      <Select
        mode="multiple"
        placeholder="Resource Name"
        options={toOptions(available.resourceNames)}
        value={filter.resourceNames}
        onChange={(v) => update("resourceNames", v)}
        disabled={hasNonResourceFilter}
        style={selectStyle}
        maxTagCount={1}
        maxTagPlaceholder={(omitted) => `+${omitted.length}`}
        popupMatchSelectWidth={false}
        allowClear
        showSearch
      />
      <Select
        mode="multiple"
        placeholder="Non-Resource URL"
        options={toOptions(available.nonResourceURLs)}
        value={filter.nonResourceURLs}
        onChange={(v) => update("nonResourceURLs", v)}
        disabled={hasResourceFilter}
        style={selectStyle}
        maxTagCount={1}
        maxTagPlaceholder={(omitted) => `+${omitted.length}`}
        popupMatchSelectWidth={false}
        allowClear
        showSearch
      />
      {hasAny && (
        <Button type="text" icon={<ClearOutlined />} onClick={resetAll} size="small">
          Сбросить
        </Button>
      )}
    </Flex>
  );
}
