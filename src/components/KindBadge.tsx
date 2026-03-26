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
  const isSmall = size === "small";

  return (
    <span
      title={kind}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        background: `hsl(${hue}, 50%, 38%)`,
        color: "#fff",
        fontSize: isSmall ? 9 : 10,
        fontWeight: 700,
        fontFamily: "var(--ant-font-family-code, monospace)",
        lineHeight: 1,
        minWidth: isSmall ? 16 : 22,
        height: isSmall ? 16 : 22,
        padding: isSmall ? "0 3px" : "0 5px",
        borderRadius: 11,
        flexShrink: 0,
        verticalAlign: "middle",
        letterSpacing: 0.3,
      }}
    >
      {kindInitials(kind)}
    </span>
  );
}
