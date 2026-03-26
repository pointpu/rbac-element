import { Tag, Typography, Space, Divider } from "antd";
import type { RuleOrigin } from "../types";
import { KindBadge } from "./KindBadge";
import { useAppTheme } from "../theme/ThemeContext";

const { Text } = Typography;

export interface MatchContext {
  apiGroup?: string;
  resource?: string;
  verb: string;
  url?: string;
}

export interface RulePopoverContentProps {
  origins: RuleOrigin[];
  matchContext: MatchContext;
  kindMap: Map<string, string>;
}

function isMatch(item: string, matchValue: string): boolean {
  return item === "*" || item === matchValue;
}

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function ResourceItem({
  item,
  matched,
  kindMap,
}: {
  item: string;
  matched: boolean;
  kindMap: Map<string, string>;
}) {
  const { semantic } = useAppTheme();
  const slashIdx = item.indexOf("/");
  const isSub = slashIdx !== -1;
  const parentPlural = isSub ? item.slice(0, slashIdx) : item;
  const subName = isSub ? item.slice(slashIdx + 1) : null;
  const kind = kindMap.get(parentPlural);

  return (
    <Tag
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        background: matched ? hexToRgba(semantic.accent, 0.18) : undefined,
        borderColor: matched ? hexToRgba(semantic.accent, 0.5) : undefined,
        color: matched ? semantic.accent : undefined,
        fontWeight: matched ? 600 : 400,
      }}
    >
      {kind && <KindBadge kind={kind} size="small" />}
      <span style={{ fontFamily: "var(--ant-font-family-code, monospace)", fontSize: 12 }}>
        {kind ?? parentPlural}
      </span>
      {subName && (
        <span style={{ fontSize: 10, opacity: 0.7, fontFamily: "var(--ant-font-family-code, monospace)" }}>
          /{subName}
        </span>
      )}
    </Tag>
  );
}

function RuleValue({
  label,
  items,
  matchValue,
}: {
  label: string;
  items: string[];
  matchValue: string;
}) {
  const { semantic } = useAppTheme();
  return (
    <div style={{ marginBottom: 6 }}>
      <Text
        type="secondary"
        style={{ fontSize: 11, fontFamily: "var(--ant-font-family-code, monospace)", textTransform: "uppercase", letterSpacing: 0.5 }}
      >
        {label}:
      </Text>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 2 }}>
        {items.map((item, i) => {
          const matched = isMatch(item, matchValue);
          return (
            <Tag
              key={i}
              style={{
                fontFamily: "var(--ant-font-family-code, monospace)",
                fontSize: 12,
                background: matched ? hexToRgba(semantic.accent, 0.18) : undefined,
                borderColor: matched ? hexToRgba(semantic.accent, 0.5) : undefined,
                color: matched ? semantic.accent : undefined,
                fontWeight: matched ? 600 : 400,
              }}
            >
              {item === "" ? '""' : item}
            </Tag>
          );
        })}
      </div>
    </div>
  );
}

function ResourcesField({
  items,
  matchValue,
  kindMap,
}: {
  items: string[];
  matchValue: string;
  kindMap: Map<string, string>;
}) {
  return (
    <div style={{ marginBottom: 6 }}>
      <Text
        type="secondary"
        style={{ fontSize: 11, fontFamily: "var(--ant-font-family-code, monospace)", textTransform: "uppercase", letterSpacing: 0.5 }}
      >
        resources:
      </Text>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 2 }}>
        {items.map((item, i) => (
          <ResourceItem
            key={i}
            item={item}
            matched={isMatch(item, matchValue)}
            kindMap={kindMap}
          />
        ))}
      </div>
    </div>
  );
}

function RuleInfoField({ label, items }: { label: string; items: string[] }) {
  return (
    <div style={{ marginBottom: 6 }}>
      <Text
        type="secondary"
        style={{ fontSize: 11, fontFamily: "var(--ant-font-family-code, monospace)", textTransform: "uppercase", letterSpacing: 0.5 }}
      >
        {label}:
      </Text>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 2 }}>
        {items.map((item, i) => (
          <Tag key={i} color="purple" style={{ fontFamily: "var(--ant-font-family-code, monospace)", fontSize: 12 }}>
            {item}
          </Tag>
        ))}
      </div>
    </div>
  );
}

function RuleBlock({
  rule,
  index,
  total,
  matchContext,
  kindMap,
}: {
  rule: RuleOrigin;
  index: number;
  total: number;
  matchContext: MatchContext;
  kindMap: Map<string, string>;
}) {
  return (
    <div>
      {total > 1 && (
        <Text type="secondary" style={{ fontSize: 10 }}>
          Rule {index + 1} of {total}
        </Text>
      )}
      <Space direction="vertical" size={0} style={{ width: "100%", marginTop: total > 1 ? 4 : 0 }}>
        {rule.apiGroups && rule.apiGroups.length > 0 && (
          <RuleValue label="apiGroups" items={rule.apiGroups} matchValue={matchContext.apiGroup ?? ""} />
        )}
        {rule.resources && rule.resources.length > 0 && (
          <ResourcesField items={rule.resources} matchValue={matchContext.resource ?? ""} kindMap={kindMap} />
        )}
        {rule.resourceNames && rule.resourceNames.length > 0 && (
          <RuleInfoField label="resourceNames" items={rule.resourceNames} />
        )}
        {rule.nonResourceURLs && rule.nonResourceURLs.length > 0 && (
          <RuleValue label="nonResourceURLs" items={rule.nonResourceURLs} matchValue={matchContext.url ?? ""} />
        )}
        <RuleValue label="verbs" items={rule.verbs} matchValue={matchContext.verb} />
      </Space>
    </div>
  );
}

export function RulePopoverContent({ origins, matchContext, kindMap }: RulePopoverContentProps) {
  return (
    <div style={{ maxWidth: 420, maxHeight: 400, overflow: "auto" }}>
      {origins.map((rule, i) => (
        <div key={i}>
          {i > 0 && <Divider style={{ margin: "8px 0" }} />}
          <RuleBlock rule={rule} index={i} total={origins.length} matchContext={matchContext} kindMap={kindMap} />
        </div>
      ))}
    </div>
  );
}
