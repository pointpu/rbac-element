import { Shield, Database, Key, Zap, Check, CircleCheck } from "lucide-react";
import type { RoleSummary } from "../types";
import "./SummaryHeader.css";

interface SummaryHeaderProps {
  summary: RoleSummary;
}

export function SummaryHeader({ summary }: SummaryHeaderProps) {
  return (
    <div className="summary-header">
      <div className="summary-header__title-row">
        <Shield size={28} className="summary-header__shield" />
        <div>
          <h1 className="summary-header__name">{summary.roleName}</h1>
          <span className="summary-header__kind">{summary.roleKind}</span>
        </div>
      </div>

      <div className="summary-header__stats">
        <div className="summary-header__stat">
          <Database size={16} />
          <span className="summary-header__stat-value">{summary.apiGroupCount}</span>
          <span className="summary-header__stat-label">API Groups</span>
        </div>
        <div className="summary-header__stat">
          <Key size={16} />
          <span className="summary-header__stat-value">{summary.resourceCount}</span>
          <span className="summary-header__stat-label">Resources</span>
        </div>
        <div className="summary-header__stat">
          <Zap size={16} />
          <span className="summary-header__stat-value">{summary.uniqueVerbs.length}</span>
          <span className="summary-header__stat-label">Verbs</span>
        </div>
      </div>

      <div className="summary-header__legend">
        <span className="summary-header__legend-item legend-read">Read</span>
        <span className="summary-header__legend-item legend-write">Write</span>
        <span className="summary-header__legend-item legend-delete">Delete</span>
        <span className="summary-header__legend-item legend-other">Other</span>
        <span className="summary-header__legend-divider" />
        <span className="summary-header__legend-item legend-icon-hint">
          <Check size={12} strokeWidth={3} /> Granted &amp; supported
        </span>
        <span className="summary-header__legend-item legend-icon-hint legend-phantom">
          <CircleCheck size={14} strokeWidth={2} /> Granted, not supported by API
        </span>
      </div>
    </div>
  );
}
