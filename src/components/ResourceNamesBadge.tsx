import { useState, useRef, useCallback } from "react";
import { Filter } from "lucide-react";
import { ResourceNamesPopover } from "./ResourceNamesPopover";
import "./ResourceNamesBadge.css";

interface ResourceNamesBadgeProps {
  resourceNames: string[];
}

export function ResourceNamesBadge({ resourceNames }: ResourceNamesBadgeProps) {
  const [open, setOpen] = useState(false);
  const badgeRef = useRef<HTMLButtonElement>(null);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!open) setOpen(true);
    },
    [open]
  );

  const handleClose = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        ref={badgeRef}
        className={`resource-names-badge${open ? " resource-names-badge--active" : ""}`}
        onClick={handleClick}
        title={`Restricted to ${resourceNames.length} resource name${resourceNames.length > 1 ? "s" : ""}`}
      >
        <Filter size={10} />
        <span>{resourceNames.length}</span>
      </button>
      {open && badgeRef.current && (
        <ResourceNamesPopover
          resourceNames={resourceNames}
          anchorEl={badgeRef.current}
          onClose={handleClose}
        />
      )}
    </>
  );
}
