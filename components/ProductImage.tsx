import Image from "next/image";
import { woodParams } from "@/lib/placeholder";

/**
 * The swap-ready product image. Real files are resolved server-side (see
 * lib/productImages.ts): `images` contains only paths that exist on disk.
 * When it's empty — no product photography yet — we render a generated
 * wood-plaque placeholder: an SVG wood slice with procedural rings and grain,
 * a burnt rim, and the product name in the engraved display face. Everything
 * is seeded from the slug, so each product gets its own distinct slice.
 *
 * Drop real photos into public/media/products/{slug}-1.jpg (then -2, -3) and
 * they replace the placeholder automatically. No code changes.
 */
export default function ProductImage({
  slug,
  name,
  images,
  index = 0,
  className,
  sizes = "(max-width: 768px) 100vw, 33vw",
  priority = false,
  imgClassName,
}: {
  slug: string;
  name: string;
  images: string[];
  index?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
  imgClassName?: string;
}) {
  const src = images[index] ?? images[0];
  if (src) {
    return (
      <div className={`relative overflow-hidden ${className ?? ""}`}>
        <Image
          src={src}
          alt={name}
          fill
          sizes={sizes}
          priority={priority}
          className={`object-cover ${imgClassName ?? ""}`}
        />
      </div>
    );
  }
  return (
    <div className={`relative overflow-hidden bg-paper ${className ?? ""}`}>
      <WoodPlaceholder slug={slug} name={name} variant={index} className={`absolute inset-0 h-full w-full ${imgClassName ?? ""}`} />
    </div>
  );
}

/* ── procedural wood slice ─────────────────────────────────────────────── */

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Irregular closed blob around (cx, cy): a wood slice is never a circle. */
function blobPath(
  cx: number,
  cy: number,
  r: number,
  wobble: number,
  squash: number,
  rand: () => number
): string {
  const points: [number, number][] = [];
  const n = 14;
  for (let i = 0; i < n; i++) {
    const angle = (i / n) * Math.PI * 2;
    const radius = r * (1 + (rand() - 0.5) * 2 * wobble);
    points.push([
      cx + Math.cos(angle) * radius * squash,
      cy + Math.sin(angle) * radius,
    ]);
  }
  // Smooth closed Catmull-Rom-ish curve via midpoint quadratics
  let d = "";
  for (let i = 0; i < n; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % n];
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    if (i === 0) d += `M ${mx.toFixed(1)} ${my.toFixed(1)} `;
    else d += `Q ${x1.toFixed(1)} ${y1.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)} `;
  }
  const [fx, fy] = points[0];
  d += `Q ${fx.toFixed(1)} ${fy.toFixed(1)} ${d.split(" ")[1]} ${d.split(" ")[2]} Z`;
  return d;
}

export function WoodPlaceholder({
  slug,
  name,
  variant = 0,
  className,
}: {
  slug: string;
  name: string;
  variant?: number;
  className?: string;
}) {
  const p = woodParams(variant ? `${slug}#${variant}` : slug);
  const rand = mulberry32(p.seed * 7919 + 13);
  const uid = `wp-${slug.replace(/[^a-z0-9]/g, "")}-${variant}`;

  const rings: { d: string; stroke: string; width: number }[] = [];
  for (let i = 0; i < p.ringCount; i++) {
    const r = 150 - (i * 118) / p.ringCount - rand() * 8;
    rings.push({
      d: blobPath(200, 196, r, p.wobble, p.squash, rand),
      stroke: i % 2 === 0 ? p.dark : p.mid,
      width: 1 + rand() * 1.4,
    });
  }
  const knotX = 200 + (rand() - 0.5) * 130;
  const knotY = 196 + (rand() - 0.5) * 110;

  // Split long names onto two lines
  const words = name.split(" ");
  let line1 = name;
  let line2 = "";
  if (name.length > 16 && words.length > 1) {
    const mid = Math.ceil(words.length / 2);
    line1 = words.slice(0, mid).join(" ");
    line2 = words.slice(mid).join(" ");
  }
  const fontSize = Math.max(line1.length, line2.length) > 18 ? 21 : 26;

  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-label={name}>
      <defs>
        <radialGradient id={`${uid}-wood`} cx="48%" cy="46%" r="62%">
          <stop offset="0%" stopColor={p.light} />
          <stop offset="62%" stopColor={p.mid} />
          <stop offset="100%" stopColor={p.dark} />
        </radialGradient>
        {/* burnt-edge vignette */}
        <radialGradient id={`${uid}-burn`} cx="50%" cy="49%" r="52%">
          <stop offset="0%" stopColor={p.rim} stopOpacity="0" />
          <stop offset="80%" stopColor={p.rim} stopOpacity="0" />
          <stop offset="97%" stopColor={p.rim} stopOpacity="0.85" />
          <stop offset="100%" stopColor={p.rim} stopOpacity="1" />
        </radialGradient>
        {/* subtle grain */}
        <filter id={`${uid}-grain`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="turbulence" baseFrequency="0.012 0.11" numOctaves="3" seed={p.seed} result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale="7" />
        </filter>
        <filter id={`${uid}-noise`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed={p.seed + 3} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.18 0 0 0 0 0.10 0 0 0 0 0.04 0 0 0 0.06 0" />
          <feComposite operator="in" in2="SourceGraphic" />
        </filter>
      </defs>

      <g transform={`rotate(${p.rotation % 14 - 7} 200 196)`}>
        {/* bark rim */}
        <path d={blobPath(200, 196, 158, p.wobble * 1.3, p.squash, mulberry32(p.seed))} fill={p.rim} />
        {/* slice face */}
        <path
          d={blobPath(200, 196, 148, p.wobble, p.squash, mulberry32(p.seed + 1))}
          fill={`url(#${uid}-wood)`}
        />
        {/* growth rings, displaced for organic grain */}
        <g filter={`url(#${uid}-grain)`} opacity="0.5" fill="none">
          {rings.map((r, i) => (
            <path key={i} d={r.d} stroke={r.stroke} strokeWidth={r.width} />
          ))}
        </g>
        {/* knot */}
        <ellipse cx={knotX} cy={knotY} rx="7" ry="5" fill={p.rim} opacity="0.55" />
        <ellipse cx={knotX} cy={knotY} rx="3" ry="2" fill={p.rim} opacity="0.8" />
        {/* burnt edge shadowing */}
        <path
          d={blobPath(200, 196, 148, p.wobble, p.squash, mulberry32(p.seed + 1))}
          fill={`url(#${uid}-burn)`}
        />
        {/* speckle noise on the face */}
        <path
          d={blobPath(200, 196, 148, p.wobble, p.squash, mulberry32(p.seed + 1))}
          filter={`url(#${uid}-noise)`}
          fill={p.mid}
        />
      </g>

      {/* engraved product name */}
      <g
        style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}
        fill={p.rim}
        opacity="0.92"
      >
        <line x1="152" y1={line2 ? 158 : 172} x2="248" y2={line2 ? 158 : 172} stroke={p.rim} strokeWidth="1" opacity="0.6" />
        <text x="200" y={line2 ? 192 : 205} textAnchor="middle" fontSize={fontSize}>
          {line1}
        </text>
        {line2 ? (
          <text x="200" y={192 + fontSize + 8} textAnchor="middle" fontSize={fontSize}>
            {line2}
          </text>
        ) : null}
        <line
          x1="168"
          y1={line2 ? 192 + fontSize + 26 : 228}
          x2="232"
          y2={line2 ? 192 + fontSize + 26 : 228}
          stroke={p.rim}
          strokeWidth="1"
          opacity="0.6"
        />
      </g>
    </svg>
  );
}
