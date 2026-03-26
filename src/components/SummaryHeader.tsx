import { Typography, Space, Card, Statistic, Tag, Switch, Flex } from "antd";
import {
  SafetyOutlined,
  DatabaseOutlined,
  KeyOutlined,
  ThunderboltOutlined,
  CheckOutlined,
  CheckCircleOutlined,
  SunOutlined,
  MoonOutlined,
} from "@ant-design/icons";
import type { RoleSummary } from "../types";
import { useAppTheme, hexToRgba } from "../theme/ThemeContext";

const { Title, Text } = Typography;

interface SummaryHeaderProps {
  summary: RoleSummary;
}

export function SummaryHeader({ summary }: SummaryHeaderProps) {
  const { isDark, toggle, semantic } = useAppTheme();

  return (
    <Space direction="vertical" size={20} style={{ width: "100%" }}>
      <Flex justify="space-between" align="flex-start">
        <Space size={16} align="center">
          <SafetyOutlined style={{ fontSize: 28, color: semantic.accent }} />
          <div>
            <Title level={3} style={{ margin: 0 }}>
              {summary.roleName}
            </Title>
            <Text type="secondary" style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 1 }}>
              {summary.roleKind}
            </Text>
          </div>
        </Space>
        <Switch
          checkedChildren={<MoonOutlined />}
          unCheckedChildren={<SunOutlined />}
          checked={isDark}
          onChange={toggle}
        />
      </Flex>

      <Flex gap={16} wrap>
        <Card size="small" style={{ minWidth: 140 }}>
          <Statistic
            title="API Groups"
            value={summary.apiGroupCount}
            prefix={<DatabaseOutlined />}
            valueStyle={{ fontSize: 18 }}
          />
        </Card>
        <Card size="small" style={{ minWidth: 140 }}>
          <Statistic
            title="Resources"
            value={summary.resourceCount}
            prefix={<KeyOutlined />}
            valueStyle={{ fontSize: 18 }}
          />
        </Card>
        <Card size="small" style={{ minWidth: 140 }}>
          <Statistic
            title="Verbs"
            value={summary.uniqueVerbs.length}
            prefix={<ThunderboltOutlined />}
            valueStyle={{ fontSize: 18 }}
          />
        </Card>
      </Flex>

      <Flex gap={8} align="center" wrap>
        {(["read", "write", "delete", "other"] as const).map((cat) => {
          const color = semantic[cat];
          return (
            <Tag
              key={cat}
              bordered
              style={{
                color,
                background: hexToRgba(color, 0.1),
                borderColor: hexToRgba(color, 0.35),
                fontWeight: 600,
                textTransform: "capitalize",
              }}
            >
              {cat === "read" ? "Read" : cat === "write" ? "Write" : cat === "delete" ? "Delete" : "Other"}
            </Tag>
          );
        })}
        <span style={{ width: 1, height: 16, background: "var(--ant-color-border, #30363d)", margin: "0 4px" }} />
        <Space size={4}>
          <CheckOutlined style={{ fontSize: 12, color: semantic.accent }} />
          <Text type="secondary" style={{ fontSize: 12 }}>
            Granted &amp; supported
          </Text>
        </Space>
        <Space size={4}>
          <CheckCircleOutlined style={{ fontSize: 14, opacity: 0.55, color: semantic.accent }} />
          <Text type="secondary" style={{ fontSize: 12 }}>
            Granted, not supported by API
          </Text>
        </Space>
      </Flex>
    </Space>
  );
}
