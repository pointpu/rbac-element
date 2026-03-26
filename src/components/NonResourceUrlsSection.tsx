import { useState, useRef, useMemo, useCallback } from "react";
import { ChevronDown, ChevronRight, Globe, Check, Minus } from "lucide-react";
import type { NonResourceUrlPermission, RuleOrigin } from "../types";
import { VERB_ORDER, VERB_CATEGORIES } from "../types";
import { RulePopover } from "./RulePopover";
import "./NonResourceUrlsSection.css";

interface NonResourceUrlsSectionProps {
  permissions: NonResourceUrlPermission[];
  kindMap: Map<string, string>;
  defaultExpanded?: boolean;
}

function sortVerbs(verbs: Set<string>): string[] {
  const ordered = VERB_ORDER.filter((v) => verbs.has(v));
  const extra = [...verbs].filter((v) => !VERB_ORDER.includes(v)).sort();
  return ordered.concat(extra);
}

function verbCategoryClass(verb: string): string {
  const cat = VERB_CATEGORIES[verb];
  if (!cat) return "verb-other";
  return `verb-${cat.label.toLowerCase()}`;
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
  const cat = VERB_CATEGORIES[verb];
  const colorVar = cat?.color ?? "var(--color-other)";
  const [open, setOpen] = useState(false);
  const cellRef = useRef<HTMLTableCellElement>(null);
  const hasOrigins = origins !== null && origins.length > 0;

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!open && hasOrigins) setOpen(true);
    },
    [open, hasOrigins]
  );

  const handleClose = useCallback(() => setOpen(false), []);

  if (!allowed) {
    return (
      <td className="nonresource-table__cell nonresource-table__cell--denied">
        <Minus size={14} />
      </td>
    );
  }

  const activeClass = open ? " nonresource-table__cell--active" : "";
  const clickableClass = hasOrigins ? " nonresource-table__cell--clickable" : "";

  return (
    <td
      ref={cellRef}
      className={`nonresource-table__cell nonresource-table__cell--allowed${activeClass}${clickableClass}`}
      style={{ color: colorVar }}
      onClick={hasOrigins ? handleClick : undefined}
    >
      <Check size={14} strokeWidth={3} />
      {open && hasOrigins && cellRef.current && (
        <RulePopover
          origins={origins!}
          anchorEl={cellRef.current}
          onClose={handleClose}
          matchContext={{ url, verb }}
          kindMap={kindMap}
        />
      )}
    </td>
  );
}

export function NonResourceUrlsSection({
  permissions,
  kindMap,
  defaultExpanded = true,
}: NonResourceUrlsSectionProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const allVerbs = useMemo(() => {
    const all = new Set<string>();
    for (const p of permissions) {
      for (const v of p.verbs) all.add(v);
    }
    return sortVerbs(all);
  }, [permissions]);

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
                <th className="nonresource-table__url-header">URL</th>
                {allVerbs.map((verb) => (
                  <th
                    key={verb}
                    className={`nonresource-table__verb-header ${verbCategoryClass(verb)}`}
                  >
                    {verb}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {permissions.map((p) => (
                <tr key={p.url}>
                  <td className="nonresource-table__url-cell">
                    <code className="nonresource-table__url">{p.url}</code>
                  </td>
                  {allVerbs.map((verb) => (
                    <NonResourceVerbCell
                      key={verb}
                      verb={verb}
                      url={p.url}
                      allowed={p.verbs.has(verb)}
                      origins={p.verbOrigins.get(verb) ?? null}
                      kindMap={kindMap}
                    />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
