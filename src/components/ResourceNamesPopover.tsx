import { useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import "./ResourceNamesPopover.css";

interface ResourceNamesPopoverProps {
  resourceNames: string[];
  anchorEl: HTMLElement;
  onClose: () => void;
}

export function ResourceNamesPopover({ resourceNames, anchorEl, onClose }: ResourceNamesPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);

  const reposition = useCallback(() => {
    const pop = popoverRef.current;
    if (!pop) return;

    const anchorRect = anchorEl.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();

    let top = anchorRect.bottom + 6;
    let left = anchorRect.left;

    if (top + popRect.height > window.innerHeight - 8) {
      top = anchorRect.top - popRect.height - 6;
    }
    left = Math.max(8, Math.min(left, window.innerWidth - popRect.width - 8));

    pop.style.top = `${top}px`;
    pop.style.left = `${left}px`;
    pop.style.visibility = "visible";
  }, [anchorEl]);

  useEffect(() => {
    reposition();
  }, [reposition]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    const frame = requestAnimationFrame(() => {
      document.addEventListener("mousedown", handleClick);
      document.addEventListener("keydown", handleKey);
    });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  useEffect(() => {
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);
    return () => {
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [reposition]);

  const stopBubble = (e: React.MouseEvent) => e.stopPropagation();

  return createPortal(
    <div
      ref={popoverRef}
      className="rn-popover"
      style={{ visibility: "hidden" }}
      onMouseDown={stopBubble}
      onClick={stopBubble}
    >
      <div className="rn-popover__header">
        <span>resourceNames ({resourceNames.length})</span>
        <button className="rn-popover__close" onClick={onClose} aria-label="Close">
          <X size={14} />
        </button>
      </div>
      <ul className="rn-popover__list">
        {resourceNames.map((rn) => (
          <li key={rn} className="rn-popover__item">{rn}</li>
        ))}
      </ul>
    </div>,
    document.body
  );
}
