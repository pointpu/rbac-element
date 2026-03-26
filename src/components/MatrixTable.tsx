import type { ResourcePermissions } from "../types";
import { VERB_CATEGORIES } from "../types";
import { PermissionCell } from "./PermissionCell";
import "./MatrixTable.css";

interface MatrixTableProps {
  resources: ResourcePermissions[];
  allVerbs: string[];
  apiGroup: string;
}

function verbCategoryClass(verb: string): string {
  const cat = VERB_CATEGORIES[verb];
  if (!cat) return "verb-other";
  return `verb-${cat.label.toLowerCase()}`;
}

export function MatrixTable({ resources, allVerbs, apiGroup }: MatrixTableProps) {
  return (
    <div className="matrix-table-wrapper">
      <table className="matrix-table">
        <thead>
          <tr>
            <th className="matrix-table__resource-header">Resource</th>
            {allVerbs.map((verb) => (
              <th key={verb} className={`matrix-table__verb-header ${verbCategoryClass(verb)}`}>
                <span>{verb}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {resources.map((res) => (
            <tr key={res.resource} className="matrix-table__row">
              <td className="matrix-table__resource-name">
                <code>{res.resource}</code>
              </td>
              {allVerbs.map((verb) => (
                <PermissionCell
                  key={verb}
                  verb={verb}
                  resource={res.resource}
                  apiGroup={apiGroup}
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
