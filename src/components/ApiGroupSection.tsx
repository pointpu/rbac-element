import { Collapse, Tag, Typography } from "antd";
import { AppstoreOutlined, WarningOutlined } from "@ant-design/icons";
import type { GroupedPermission } from "../types";
import { MatrixTable } from "./MatrixTable";
import { useAppTheme } from "../theme/ThemeContext";

const { Text } = Typography;

interface ApiGroupSectionProps {
  group: GroupedPermission;
  allVerbs: string[];
  kindMap: Map<string, string>;
  defaultExpanded?: boolean;
}

export function ApiGroupSection({
  group,
  allVerbs,
  kindMap,
  defaultExpanded = true,
}: ApiGroupSectionProps) {
  const { semantic } = useAppTheme();
  const groupMissing = group.existsInApi === false;

  const headerLabel = (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, opacity: groupMissing ? 0.55 : 1 }}>
      {groupMissing ? (
        <WarningOutlined style={{ color: semantic.warning }} />
      ) : (
        <AppstoreOutlined style={{ color: semantic.accent }} />
      )}
      <Text
        strong
        style={{
          fontFamily: "var(--ant-font-family-code, monospace)",
          fontSize: 14,
        }}
      >
        {group.displayName}
      </Text>
      {groupMissing && (
        <Text type="warning" style={{ fontSize: 11 }}>
          not found in API
        </Text>
      )}
      <Tag style={{ marginInlineEnd: 0 }}>{group.resources.length} resources</Tag>
    </span>
  );

  return (
    <Collapse
      defaultActiveKey={defaultExpanded ? [group.apiGroup] : []}
      style={groupMissing ? { borderColor: semantic.warning, opacity: 0.7 } : undefined}
      items={[
        {
          key: group.apiGroup,
          label: headerLabel,
          children: (
            <MatrixTable
              resources={group.resources}
              allVerbs={allVerbs}
              apiGroup={group.apiGroup}
              kindMap={kindMap}
            />
          ),
        },
      ]}
    />
  );
}
