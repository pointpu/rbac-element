import { Popover, Tag } from "antd";
import { FilterOutlined } from "@ant-design/icons";
import { ResourceNamesContent } from "./ResourceNamesPopover";

interface ResourceNamesBadgeProps {
  resourceNames: string[];
}

export function ResourceNamesBadge({ resourceNames }: ResourceNamesBadgeProps) {
  return (
    <Popover
      content={<ResourceNamesContent resourceNames={resourceNames} />}
      title={null}
      trigger="click"
      placement="bottom"
    >
      <Tag
        color="purple"
        style={{
          cursor: "pointer",
          fontSize: 11,
          display: "inline-flex",
          alignItems: "center",
          gap: 3,
          marginInlineEnd: 0,
          verticalAlign: "middle",
        }}
      >
        <FilterOutlined style={{ fontSize: 10 }} />
        {resourceNames.length}
      </Tag>
    </Popover>
  );
}
