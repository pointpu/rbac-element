import { useState } from "react";
import { ChevronDown, ChevronRight, Layers } from "lucide-react";
import type { GroupedPermission } from "../types";
import { MatrixTable } from "./MatrixTable";
import "./ApiGroupSection.css";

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
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <section className="api-group-section">
      <button
        className="api-group-section__header"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
      >
        <span className="api-group-section__chevron">
          {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
        </span>
        <Layers size={16} className="api-group-section__icon" />
        <span className="api-group-section__name">{group.displayName}</span>
        <span className="api-group-section__badge">{group.resources.length} resources</span>
      </button>

      {expanded && (
        <MatrixTable
          resources={group.resources}
          allVerbs={allVerbs}
          apiGroup={group.apiGroup}
          kindMap={kindMap}
        />
      )}
    </section>
  );
}
