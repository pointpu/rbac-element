import { useMemo } from "react";
import { TriangleAlert } from "lucide-react";
import type { ResourcePermissions } from "../types";
import { VERB_CATEGORIES } from "../types";
import { KindBadge } from "./KindBadge";
import { PermissionCell } from "./PermissionCell";
import { ResourceNamesBadge } from "./ResourceNamesBadge";
import "./MatrixTable.css";

interface MatrixTableProps {
  resources: ResourcePermissions[];
  allVerbs: string[];
  apiGroup: string;
  kindMap: Map<string, string>;
}

function verbCategoryClass(verb: string): string {
  const cat = VERB_CATEGORIES[verb];
  if (!cat) return "verb-other";
  return `verb-${cat.label.toLowerCase()}`;
}

function ResourceLabel({
  res,
  kindMap,
}: {
  res: ResourcePermissions;
  kindMap: Map<string, string>;
}) {
  const slashIdx = res.resource.indexOf("/");
  const isSub = slashIdx !== -1;
  const unresolved = res.existsInApi === false;

  if (isSub) {
    const parentPlural = res.resource.slice(0, slashIdx);
    const subName = res.resource.slice(slashIdx + 1);
    const parentKind = kindMap.get(parentPlural) ?? res.kind;
    const hasKind = parentKind !== null;

    return (
      <>
        {unresolved && (
          <TriangleAlert size={14} className="matrix-table__warning-icon" />
        )}
        {hasKind && <KindBadge kind={parentKind} />}
        <code>{parentKind ?? parentPlural}</code>
        <span className="matrix-table__sub-tag">{subName}</span>
      </>
    );
  }

  const hasKind = res.kind !== null;
  return (
    <>
      {unresolved && (
        <TriangleAlert size={14} className="matrix-table__warning-icon" />
      )}
      {hasKind ? <KindBadge kind={res.kind!} /> : null}
      <code>{res.kind ?? res.resource}</code>
    </>
  );
}

export function MatrixTable({ resources, allVerbs, apiGroup, kindMap }: MatrixTableProps) {
  const activeVerbs = useMemo(() => {
    const used = new Set<string>();
    for (const res of resources) {
      for (const v of res.verbs) used.add(v);
    }
    return allVerbs.filter((v) => used.has(v));
  }, [resources, allVerbs]);

  return (
    <div className="matrix-table-wrapper">
      <table className="matrix-table">
        <thead>
          <tr>
            <th className="matrix-table__resource-header">Resource</th>
            {activeVerbs.map((verb) => (
              <th key={verb} className={`matrix-table__verb-header ${verbCategoryClass(verb)}`}>
                <span>{verb}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {resources.map((res) => (
            <tr key={res.resource} className={`matrix-table__row${res.existsInApi === false ? " matrix-table__row--unresolved" : ""}`}>
              <td className="matrix-table__resource-name">
                <ResourceLabel res={res} kindMap={kindMap} />
                {res.resourceNames.length > 0 && (
                  <ResourceNamesBadge resourceNames={res.resourceNames} />
                )}
              </td>
              {activeVerbs.map((verb) => (
                <PermissionCell
                  key={verb}
                  verb={verb}
                  resource={res.resource}
                  apiGroup={apiGroup}
                  kindMap={kindMap}
                  allowed={res.verbs.has(verb)}
                  existsInApi={res.apiVerbs === null ? null : res.apiVerbs.has(verb)}
                  origins={res.verbOrigins.get(verb) ?? null}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
