import { useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import type { RuleOrigin } from "../types";
import { KindBadge } from "./KindBadge";
import "./RulePopover.css";

interface MatchContext {
  apiGroup?: string;
  resource?: string;
  verb: string;
  url?: string;
}

interface RulePopoverProps {
  origins: RuleOrigin[];
  anchorEl: HTMLElement;
  onClose: () => void;
  matchContext: MatchContext;
  kindMap: Map<string, string>;
}

function isMatch(item: string, matchValue: string): boolean {
  return item === "*" || item === matchValue;
}

function ResourceItem({
  item,
  matched,
  kindMap,
}: {
  item: string;
  matched: boolean;
  kindMap: Map<string, string>;
}) {
  const slashIdx = item.indexOf("/");
  const isSub = slashIdx !== -1;
  const parentPlural = isSub ? item.slice(0, slashIdx) : item;
  const subName = isSub ? item.slice(slashIdx + 1) : null;
  const kind = kindMap.get(parentPlural);

  const cls = `rule-popover__field-item rule-popover__field-item--resource${matched ? " rule-popover__field-item--matched" : ""}`;

  return (
    <li className={cls}>
      {kind && <KindBadge kind={kind} size="small" />}
      <span className="rule-popover__resource-name">{kind ?? parentPlural}</span>
      {subName && <span className="rule-popover__resource-sub">{subName}</span>}
    </li>
  );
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

function ResourcesField({
  items,
  matchValue,
  kindMap,
}: {
  items: string[];
  matchValue: string;
  kindMap: Map<string, string>;
}) {
  return (
    <div className="rule-popover__field">
      <span className="rule-popover__field-label">resources:</span>
      <ul className="rule-popover__field-list">
        {items.map((item, i) => (
          <ResourceItem
            key={i}
            item={item}
            matched={isMatch(item, matchValue)}
            kindMap={kindMap}
          />
        ))}
      </ul>
    </div>
  );
}

function RuleInfoField({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="rule-popover__field">
      <span className="rule-popover__field-label">{label}:</span>
      <ul className="rule-popover__field-list">
        {items.map((item, i) => (
          <li key={i} className="rule-popover__field-item rule-popover__field-item--info">{item}</li>
        ))}
      </ul>
    </div>
  );
}

function RuleBlock({
  rule,
  index,
  total,
  matchContext,
  kindMap,
}: {
  rule: RuleOrigin;
  index: number;
  total: number;
  matchContext: MatchContext;
  kindMap: Map<string, string>;
}) {
  return (
    <div className="rule-popover__rule">
      {total > 1 && (
        <div className="rule-popover__rule-index">
          Rule {index + 1} of {total}
        </div>
      )}
      {rule.apiGroups && rule.apiGroups.length > 0 && (
        <RuleValue label="apiGroups" items={rule.apiGroups} matchValue={matchContext.apiGroup ?? ""} />
      )}
      {rule.resources && rule.resources.length > 0 && (
        <ResourcesField items={rule.resources} matchValue={matchContext.resource ?? ""} kindMap={kindMap} />
      )}
      {rule.resourceNames && rule.resourceNames.length > 0 && (
        <RuleInfoField label="resourceNames" items={rule.resourceNames} />
      )}
      {rule.nonResourceURLs && rule.nonResourceURLs.length > 0 && (
        <RuleValue label="nonResourceURLs" items={rule.nonResourceURLs} matchValue={matchContext.url ?? ""} />
      )}
      <RuleValue label="verbs" items={rule.verbs} matchValue={matchContext.verb} />
    </div>
  );
}

export function RulePopover({ origins, anchorEl, onClose, matchContext, kindMap }: RulePopoverProps) {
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
            kindMap={kindMap}
          />
        ))}
      </div>
    </div>,
    document.body
  );
}
