import { useState } from "react";
import { Popover } from "antd";
import { CheckOutlined, MinusOutlined, CheckCircleOutlined } from "@ant-design/icons";
import { VERB_CATEGORIES } from "../types";
import type { RuleOrigin } from "../types";
import { RulePopoverContent } from "./RulePopover";
import type { MatchContext } from "./RulePopover";
import { useAppTheme } from "../theme/ThemeContext";

interface PermissionCellProps {
  verb: string;
  resource: string;
  apiGroup: string;
  kindMap: Map<string, string>;
  allowed: boolean;
  existsInApi: boolean | null;
  origins: RuleOrigin[] | null;
}

export function PermissionCell({
  verb,
  resource,
  apiGroup,
  kindMap,
  allowed,
  existsInApi,
  origins,
}: PermissionCellProps) {
  const { verbColor } = useAppTheme();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const category = VERB_CATEGORIES[verb];
  const color = verbColor(category?.category);
  const hasOrigins = origins !== null && origins.length > 0;
  const isPhantom = existsInApi === false;

  if (!allowed) {
    return (
      <div className="permission-cell permission-cell--denied">
        <MinusOutlined style={{ fontSize: 14 }} />
      </div>
    );
  }

  const matchContext: MatchContext = { apiGroup, resource, verb };
  const icon = isPhantom ? (
    <CheckCircleOutlined style={{ fontSize: 16 }} />
  ) : (
    <CheckOutlined style={{ fontSize: 14 }} />
  );

  const content = (
    <div
      className={`permission-cell${isPhantom ? " permission-cell--phantom" : ""}${hasOrigins ? " permission-cell--clickable" : ""}`}
      style={{ color }}
    >
      {icon}
    </div>
  );

  if (!hasOrigins) return content;

  return (
    <Popover
      content={
        <RulePopoverContent
          origins={origins!}
          matchContext={matchContext}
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
      {content}
    </Popover>
  );
}
