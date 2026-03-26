import { useState } from "react";
import { ChevronDown, ChevronRight, Globe } from "lucide-react";
import type { NonResourceUrlPermission } from "../types";
import "./NonResourceUrlsSection.css";

interface NonResourceUrlsSectionProps {
  permissions: NonResourceUrlPermission[];
  defaultExpanded?: boolean;
}

export function NonResourceUrlsSection({
  permissions,
  defaultExpanded = true,
}: NonResourceUrlsSectionProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  if (permissions.length === 0) return null;

  return (
    <section className="nonresource-section">
      <button
        className="nonresource-section__header"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
      >
        <span className="nonresource-section__chevron">
          {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
        </span>
        <Globe size={16} className="nonresource-section__icon" />
        <span className="nonresource-section__name">Non-Resource URLs</span>
        <span className="nonresource-section__badge">{permissions.length} URLs</span>
      </button>

      {expanded && (
        <div className="nonresource-section__body">
          <table className="nonresource-table">
            <thead>
              <tr>
                <th>URL</th>
                <th>Verbs</th>
              </tr>
            </thead>
            <tbody>
              {permissions.map((p) => (
                <tr key={p.url}>
                  <td>
                    <code className="nonresource-table__url">{p.url}</code>
                  </td>
                  <td>
                    <div className="nonresource-table__verbs">
                      {[...p.verbs].map((v) => (
                        <span key={v} className="nonresource-table__verb">
                          {v}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
