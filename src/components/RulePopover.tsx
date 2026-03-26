import { useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import type { RuleOrigin } from "../types";
import "./RulePopover.css";

interface MatchContext {
  apiGroup: string;
  resource: string;
  verb: string;
}

interface RulePopoverProps {
  origins: RuleOrigin[];
  anchorEl: HTMLElement;
  onClose: () => void;
  matchContext: MatchContext;
}

function isMatch(item: string, matchValue: string): boolean {
  return item === "*" || item === matchValue;
}

function RuleValue({
  label,
  items,
  matchValue,
}: {
  label: string;
  items: string[];
  matchValue: string;
}) {
  return (
    <div className="rule-popover__field">
      <span className="rule-popover__field-label">{label}:</span>
      <ul className="rule-popover__field-list">
        {items.map((item, i) => {
          const matched = isMatch(item, matchValue);
          return (
            <li
              key={i}
              className={`rule-popover__field-item${matched ? " rule-popover__field-item--matched" : ""}`}
            >
              {item === "" ? (
                <span className={matched ? "" : "rule-popover__empty-string"}>&quot;&quot;</span>
              ) : (
                item
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function RuleBlock({
  rule,
  index,
  total,
  matchContext,
}: {
  rule: RuleOrigin;
  index: number;
  total: number;
  matchContext: MatchContext;
}) {
  return (
    <div className="rule-popover__rule">
      {total > 1 && (
        <div className="rule-popover__rule-index">
          Rule {index + 1} of {total}
        </div>
      )}
      <RuleValue label="apiGroups" items={rule.apiGroups} matchValue={matchContext.apiGroup} />
      <RuleValue label="resources" items={rule.resources} matchValue={matchContext.resource} />
      <RuleValue label="verbs" items={rule.verbs} matchValue={matchContext.verb} />
    </div>
  );
}

export function RulePopover({ origins, anchorEl, onClose, matchContext }: RulePopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);

  const reposition = useCallback(() => {
    const pop = popoverRef.current;
    if (!pop) return;

    const anchorRect = anchorEl.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();

    let top = anchorRect.top - popRect.height - 10;
    let left = anchorRect.left + anchorRect.width / 2 - popRect.width / 2;

    if (top < 8) {
      top = anchorRect.bottom + 10;
      pop.dataset.placement = "below";
    } else {
      pop.dataset.placement = "above";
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
    const onScroll = () => reposition();
    const onResize = () => reposition();

    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [reposition]);

  const stopBubble = (e: React.MouseEvent) => e.stopPropagation();

  return createPortal(
    <div
      ref={popoverRef}
      className="rule-popover"
      style={{ visibility: "hidden" }}
      onMouseDown={stopBubble}
      onClick={stopBubble}
    >
      <div className="rule-popover__header">
        <span>Granted by rule{origins.length > 1 ? "s" : ""}</span>
        <button className="rule-popover__close" onClick={onClose} aria-label="Close">
          <X size={14} />
        </button>
      </div>
      <div className="rule-popover__body">
        {origins.map((rule, i) => (
          <RuleBlock
            key={i}
            rule={rule}
            index={i}
            total={origins.length}
            matchContext={matchContext}
          />
        ))}
      </div>
    </div>,
    document.body
  );
}
