import { useMemo, useState } from "react";
import { Collapse, Table, Tag, Typography, Popover } from "antd";
import { GlobalOutlined, CheckOutlined, MinusOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import type { NonResourceUrlPermission, RuleOrigin } from "../types";
import { VERB_ORDER, VERB_CATEGORIES } from "../types";
import { RulePopoverContent } from "./RulePopover";
import { useAppTheme } from "../theme/ThemeContext";

const { Text } = Typography;

function sortVerbs(verbs: Set<string>): string[] {
  const ordered = VERB_ORDER.filter((v) => verbs.has(v));
  const extra = [...verbs].filter((v) => !VERB_ORDER.includes(v)).sort();
  return ordered.concat(extra);
}

function NonResourceVerbCell({
  verb,
  url,
  allowed,
  origins,
  kindMap,
}: {
  verb: string;
  url: string;
  allowed: boolean;
  origins: RuleOrigin[] | null;
  kindMap: Map<string, string>;
}) {
  const { verbColor } = useAppTheme();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const cat = VERB_CATEGORIES[verb];
  const color = verbColor(cat?.category);
  const hasOrigins = origins !== null && origins.length > 0;

  if (!allowed) {
    return (
      <div className="permission-cell permission-cell--denied">
        <MinusOutlined style={{ fontSize: 14 }} />
      </div>
    );
  }

  const icon = (
    <div className={`permission-cell${hasOrigins ? " permission-cell--clickable" : ""}`} style={{ color }}>
      <CheckOutlined style={{ fontSize: 14 }} />
    </div>
  );

  if (!hasOrigins) return icon;

  return (
    <Popover
      content={
        <RulePopoverContent
          origins={origins!}
          matchContext={{ url, verb }}
          kindMap={kindMap}
          onRequestClose={() => setPopoverOpen(false)}
        />
      }
      title={`Granted by rule${origins!.length > 1 ? "s" : ""}`}
      trigger="click"
      placement="top"
      overlayStyle={{ maxWidth: 460 }}
      open={popoverOpen}
      onOpenChange={setPopoverOpen}
    >
      {icon}
    </Popover>
  );
}

interface NonResourceUrlsSectionProps {
  permissions: NonResourceUrlPermission[];
  kindMap: Map<string, string>;
  defaultExpanded?: boolean;
}

export function NonResourceUrlsSection({ permissions, kindMap, defaultExpanded = true }: NonResourceUrlsSectionProps) {
  const { verbColor } = useAppTheme();

  const allVerbs = useMemo(() => {
    const all = new Set<string>();
    for (const p of permissions) {
      for (const v of p.verbs) all.add(v);
    }
    return sortVerbs(all);
  }, [permissions]);

  const columns = useMemo<ColumnsType<NonResourceUrlPermission>>(() => {
    const urlCol: ColumnsType<NonResourceUrlPermission>[number] = {
      title: "URL",
      key: "url",
      fixed: "left" as const,
      width: 260,
      render: (_, p) => (
        <Text code style={{ fontSize: 12.5 }}>
          {p.url}
        </Text>
      ),
    };

    const verbCols: ColumnsType<NonResourceUrlPermission> = allVerbs.map((verb) => {
      const cat = VERB_CATEGORIES[verb];
      const color = verbColor(cat?.category);
      return {
        title: (
          <span style={{ color, fontSize: 11, textTransform: "uppercase" as const, fontWeight: 600 }}>{verb}</span>
        ),
        key: verb,
        width: 70,
        align: "center" as const,
        render: (_: unknown, p: NonResourceUrlPermission) => (
          <NonResourceVerbCell
            verb={verb}
            url={p.url}
            allowed={p.verbs.has(verb)}
            origins={p.verbOrigins.get(verb) ?? null}
            kindMap={kindMap}
          />
        ),
      };
    });

    return [urlCol, ...verbCols];
  }, [allVerbs, kindMap, verbColor]);

  if (permissions.length === 0) return null;

  const headerLabel = (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <GlobalOutlined />
      <span style={{ fontWeight: 600 }}>Non-Resource URLs</span>
      <Tag style={{ marginInlineEnd: 0 }}>{permissions.length} URLs</Tag>
    </span>
  );

  return (
    <Collapse
      defaultActiveKey={defaultExpanded ? ["non-resource-urls"] : []}
      items={[
        {
          key: "non-resource-urls",
          label: headerLabel,
          children: (
            <Table<NonResourceUrlPermission>
              columns={columns}
              dataSource={permissions}
              rowKey="url"
              pagination={false}
              size="small"
              bordered
              scroll={{ x: "max-content" }}
            />
          ),
        },
      ]}
    />
  );
}
