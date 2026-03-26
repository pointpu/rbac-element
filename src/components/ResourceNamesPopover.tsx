import { Tag, Typography } from "antd";

const { Text } = Typography;

interface ResourceNamesContentProps {
  resourceNames: string[];
}

export function ResourceNamesContent({ resourceNames }: ResourceNamesContentProps) {
  return (
    <div style={{ maxWidth: 320 }}>
      <Text type="secondary" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5 }}>
        resourceNames ({resourceNames.length})
      </Text>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6 }}>
        {resourceNames.map((rn) => (
          <Tag key={rn} color="purple" style={{ fontFamily: "var(--ant-font-family-code, monospace)", fontSize: 12 }}>
            {rn}
          </Tag>
        ))}
      </div>
    </div>
  );
}
