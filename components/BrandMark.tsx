/**
 * Arabic-first bilingual brand mark. The Arabic name leads; the Latin name
 * sits beneath as a letterspaced caption between two hairlines with a small
 * wood-slice glyph. `variant="burn"` (hero) draws the strokes like a burning
 * pen via CSS, then fills — see BurnIn wrapper in the hero.
 */
export default function BrandMark({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  const main = tone === "dark" ? "var(--color-burnt)" : "var(--color-paper)";
  const accent = "var(--color-brass)";
  return (
    <svg
      viewBox="0 0 260 96"
      className={className}
      role="img"
      aria-label="نقش سيوة — Naqsh Siwa"
    >
      <text
        x="130"
        y="46"
        textAnchor="middle"
        fill={main}
        style={{
          fontFamily: "var(--font-aref-ruqaa), serif",
          fontSize: "40px",
          fontWeight: 700,
        }}
      >
        نقش سيوة
      </text>
      <line x1="52" y1="66" x2="106" y2="66" stroke={accent} strokeWidth="1" />
      <line x1="154" y1="66" x2="208" y2="66" stroke={accent} strokeWidth="1" />
      {/* wood-slice glyph between the hairlines */}
      <circle cx="130" cy="66" r="7.5" fill="none" stroke={accent} strokeWidth="1.2" />
      <circle cx="130" cy="66" r="4" fill="none" stroke={accent} strokeWidth="0.9" />
      <circle cx="130" cy="66" r="1" fill={accent} />
      <text
        x="130"
        y="86"
        textAnchor="middle"
        fill={main}
        style={{
          fontFamily: "var(--font-fraunces), serif",
          fontSize: "13px",
          letterSpacing: "0.42em",
        }}
      >
        NAQSH SIWA
      </text>
    </svg>
  );
}
