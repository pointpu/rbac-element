import { useState, useRef, useCallback } from "react";
import { Check, Minus, CircleCheck } from "lucide-react";
import { VERB_CATEGORIES } from "../types";
import type { RuleOrigin } from "../types";
import { RulePopover } from "./RulePopover";
import "./PermissionCell.css";

interface PermissionCellProps {
  verb: string;
  resource: string;
  apiGroup: string;
  kindMap: Map<string, string>;
  allowed: boolean;
  existsInApi: boolean | null;
  origins: RuleOrigin[] | null;
}

export function PermissionCell({ verb, resource, apiGroup, kindMap, allowed, existsInApi, origins }: PermissionCellProps) {
  const category = VERB_CATEGORIES[verb];
  const colorVar = category?.color ?? "var(--color-other)";
  const [open, setOpen] = useState(false);
  const cellRef = useRef<HTMLTableCellElement>(null);
  const hasOrigins = origins !== null && origins.length > 0;
  const isPhantom = existsInApi === false;

  const handleCellClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!open && hasOrigins) {
        setOpen(true);
      }
    },
    [open, hasOrigins]
  );

  const handleClose = useCallback(() => setOpen(false), []);

  if (!allowed) {
    return (
      <td className="permission-cell permission-cell--denied">
        <Minus size={14} />
      </td>
    );
  }

  const stateClass = isPhantom ? "permission-cell--phantom" : "permission-cell--allowed";
  const activeClass = open ? " permission-cell--active" : "";
  const clickableClass = hasOrigins ? " permission-cell--clickable" : "";

  return (
    <td
      ref={cellRef}
      className={`permission-cell ${stateClass}${activeClass}${clickableClass}`}
      style={{ color: colorVar }}
      onClick={hasOrigins ? handleCellClick : undefined}
    >
      {isPhantom ? (
        <CircleCheck size={16} strokeWidth={2} />
      ) : (
        <Check size={14} strokeWidth={3} />
      )}
      {open && hasOrigins && cellRef.current && (
        <RulePopover
          origins={origins!}
          anchorEl={cellRef.current}
          onClose={handleClose}
          matchContext={{ apiGroup, resource, verb }}
          kindMap={kindMap}
        />
      )}
    </td>
  );
}
