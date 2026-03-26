import "./KindBadge.css";

export function kindInitials(kind: string): string {
  const caps = kind.match(/[A-Z]/g);
  if (!caps || caps.length === 0) return kind.charAt(0).toUpperCase();
  return caps.join("");
}

function kindHue(kind: string): number {
  let hash = 0;
  for (let i = 0; i < kind.length; i++) {
    hash = kind.charCodeAt(i) + ((hash << 5) - hash);
  }
  return ((hash % 360) + 360) % 360;
}

interface KindBadgeProps {
  kind: string;
  size?: "normal" | "small";
}

export function KindBadge({ kind, size = "normal" }: KindBadgeProps) {
  const hue = kindHue(kind);
  const style = { background: `hsl(${hue}, 50%, 38%)` };
  const cls = size === "small" ? "kind-badge kind-badge--small" : "kind-badge";

  return (
    <span className={cls} title={kind} style={style}>
      {kindInitials(kind)}
    </span>
  );
}
