import { useMemo } from "react";
import { Table, Typography } from "antd";
import { WarningOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import type { ResourcePermissions } from "../types";
import { VERB_CATEGORIES } from "../types";
import { KindBadge } from "./KindBadge";
import { PermissionCell } from "./PermissionCell";
import { ResourceNamesBadge } from "./ResourceNamesBadge";
import { useAppTheme } from "../theme/ThemeContext";

const { Text } = Typography;

interface MatrixTableProps {
  resources: ResourcePermissions[];
  allVerbs: string[];
  apiGroup: string;
  kindMap: Map<string, string>;
}

function ResourceLabel({ res, kindMap }: { res: ResourcePermissions; kindMap: Map<string, string> }) {
  const { semantic } = useAppTheme();
  const slashIdx = res.resource.indexOf("/");
  const isSub = slashIdx !== -1;
  const unresolved = res.existsInApi === false;

  if (isSub) {
    const parentPlural = res.resource.slice(0, slashIdx);
    const subName = res.resource.slice(slashIdx + 1);
    const parentKind = kindMap.get(parentPlural) ?? res.kind;
    const hasKind = parentKind !== null;

    return (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        {unresolved && <WarningOutlined style={{ color: semantic.warning, fontSize: 14 }} />}
        {hasKind && <KindBadge kind={parentKind} />}
        <Text code style={{ fontSize: 12.5 }}>
          {parentKind ?? parentPlural}
        </Text>
        <Text
          style={{
            fontSize: 10.5,
            fontFamily: "var(--ant-font-family-code, monospace)",
            color: semantic.other,
            background: `${semantic.other}12`,
            padding: "1px 5px",
            borderRadius: 4,
          }}
        >
          {subName}
        </Text>
      </span>
    );
  }

  const hasKind = res.kind !== null;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      {unresolved && <WarningOutlined style={{ color: semantic.warning, fontSize: 14 }} />}
      {hasKind ? <KindBadge kind={res.kind!} /> : null}
      <Text code style={{ fontSize: 12.5 }}>
        {res.kind ?? res.resource}
      </Text>
    </span>
  );
}

export function MatrixTable({ resources, allVerbs, apiGroup, kindMap }: MatrixTableProps) {
  const { verbColor } = useAppTheme();

  const activeVerbs = useMemo(() => {
    const used = new Set<string>();
    for (const res of resources) {
      for (const v of res.verbs) used.add(v);
    }
    return allVerbs.filter((v) => used.has(v));
  }, [resources, allVerbs]);

  const columns = useMemo<ColumnsType<ResourcePermissions>>(() => {
    const resourceCol: ColumnsType<ResourcePermissions>[number] = {
      title: "Resource",
      key: "resource",
      fixed: "left" as const,
      width: 260,
      render: (_, res) => (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <ResourceLabel res={res} kindMap={kindMap} />
          {res.resourceNames.length > 0 && <ResourceNamesBadge resourceNames={res.resourceNames} />}
        </span>
      ),
    };

    const verbCols: ColumnsType<ResourcePermissions> = activeVerbs.map((verb) => {
      const cat = VERB_CATEGORIES[verb];
      const color = verbColor(cat?.category);
      return {
        title: (
          <span style={{ color, fontSize: 11, textTransform: "uppercase" as const, fontWeight: 600 }}>{verb}</span>
        ),
        key: verb,
        width: 70,
        align: "center" as const,
        onHeaderCell: () => ({
          style: { textAlign: "center" as const },
        }),
        render: (_: unknown, res: ResourcePermissions) => (
          <PermissionCell
            verb={verb}
            resource={res.resource}
            apiGroup={apiGroup}
            kindMap={kindMap}
            allowed={res.verbs.has(verb)}
            existsInApi={res.apiVerbs === null ? null : res.apiVerbs.has(verb)}
            origins={res.verbOrigins.get(verb) ?? null}
          />
        ),
      };
    });

    return [resourceCol, ...verbCols];
  }, [activeVerbs, apiGroup, kindMap, verbColor]);

  return (
    <Table<ResourcePermissions>
      columns={columns}
      dataSource={resources}
      rowKey="resource"
      pagination={false}
      size="small"
      bordered
      scroll={{ x: "max-content" }}
      rowClassName={(record) => (record.existsInApi === false ? "row-unresolved" : "")}
    />
  );
}
